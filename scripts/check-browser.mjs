/*
 * Clicks through the finished site in a headless browser, on a desktop and on a phone, in both themes. It also looks for sideways
 * scroll, small touch targets, console errors, requests to other servers, accessibility faults (axe-core) and slow or jumping pages.
 * Usage: npm run build, then PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/chrome AXE=/path/to/axe.min.js npm run test:browser
 * The three tools are not dependencies of the site, so the workflow does not run this file.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serve } from './serve.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const axe = process.env.AXE && readFileSync(process.env.AXE, 'utf8');
const base = 'http://localhost:4175';
const server = await serve(4175);
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const faults = [];
let passed = 0;

const DESKTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const PAGES = ['/', '/articles/', '/topics/', '/topics/nodejs/', '/topics/career/', '/reading-paths/', '/post/typescript-5-decorators/', '/post/docker-multi-stage-builds/', '/post/event-driven-architecture-node/', '/about/', '/guidelines/', '/privacy/', '/nothing-here/'];

async function check(name, options, run) {
  const context = await browser.newContext({ serviceWorkers: 'block', ...options });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('console', (message) => { if (['error', 'warning'].includes(message.type()) && !/blocked by Playwright|status of 404/.test(message.text())) errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => { if (!request.url().startsWith(base) && !/^(data|blob):/.test(request.url())) errors.push(`request to ${request.url()}`); });
  try {
    await run(page, context);
    assert.deepEqual(errors, [], 'console');
    passed += 1;
  } catch (error) {
    faults.push(`${name}: ${String(error.message).split('\n').slice(0, 14).join('\n   ')}`);
  }
  await context.close();
}
const go = async (page, path) => { await page.goto(base + path, { waitUntil: 'load' }); await page.waitForTimeout(400); };

for (const path of PAGES) {
  for (const colorScheme of ['light', 'dark']) await check(`${path} ${colorScheme}`, { ...DESKTOP, colorScheme, reducedMotion: 'reduce' }, async (page) => {
    await go(page, path);
    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(60);
      const [wide, head] = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.querySelector('header').getBoundingClientRect().height]);
      assert.ok(wide <= 0, `${width} px wide page scrolls sideways by ${wide}`);
      assert.ok(head <= 65, `header is ${head} px high at ${width}`);
      if (axe && (width === 390 || width === 1440)) {
        await page.evaluate(axe);
        const found = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
        assert.deepEqual(found.violations.map((item) => `${item.id}: ${item.nodes.slice(0, 3).map((node) => node.target.join(' ')).join(' | ')}`), [], `axe at ${width}`);
      }
    }
  });
  await check(`${path} touch`, PHONE, async (page) => {
    await go(page, path);
    const small = await page.evaluate(() => [...document.querySelectorAll('button, input, a.btn, .headend a, summary, .foot li a')].filter((item) => {
      const box = item.getBoundingClientRect();
      if (!box.width || !item.checkVisibility() || item.closest('.sr, .a11yp, .supb')) return false;
      return Math.max(box.height, item.closest('label')?.getBoundingClientRect().height ?? 0) < 43.5;
    }).map((item) => `${item.className} ${item.textContent.trim().slice(0, 24)} ${Math.round(item.getBoundingClientRect().height)}`));
    assert.deepEqual([...new Set(small)], [], 'touch targets under 44 px');
  });
}

for (const [device, options] of [['desktop', DESKTOP], ['phone', PHONE]]) {
  const phone = device === 'phone';
  await check(`${device}: pulse line`, options, async (page) => {
    await go(page, '/');
    const title = () => page.locator('.herostory h2').innerText();
    const first = await title();
    await page.getByRole('button', { name: 'Older article' }).click();
    assert.notEqual(await title(), first);
    await page.locator('.heroline button').nth(3).click();
    const third = await title();
    await page.keyboard.press('ArrowRight');
    assert.notEqual(await title(), third);
    assert.equal(await page.locator('.heroline [aria-pressed=true]').count(), 1);
    await page.getByRole('link', { name: 'Read the article' }).click();
    await page.waitForURL(/\/post\//);
  });
  await check(`${device}: search`, options, async (page) => {
    await go(page, '/about/');
    await page.getByRole('button', { name: 'Search' }).locator('visible=true').click();
    await page.keyboard.type('outbox');
    await page.waitForTimeout(300);
    assert.ok(await page.locator('.searchdlg [role=option]').count() > 0);
    await page.keyboard.press('Enter');
    await page.waitForURL(/event-driven-architecture-node\/#.*outbox/);
    await page.waitForTimeout(300);
    await page.keyboard.press('/');
    await page.keyboard.type('zzzz');
    await page.waitForTimeout(300);
    assert.match(await page.locator('.searchbody').innerText(), /Nothing found/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('dialog[open]').count(), 0);
  });
  await check(`${device}: list and select`, options, async (page) => {
    await go(page, '/articles/');
    const cards = page.locator('.rows .card');
    const all = await cards.count();
    await page.getByRole('button', { name: /^DevOps/ }).click();
    assert.ok(await cards.count() < all);
    assert.match(page.url(), /topic=devops/);
    await page.locator('.selectbutton').click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    assert.match(page.url(), /sort=shortest/);
    await page.reload();
    await page.waitForTimeout(300);
    assert.equal(await page.locator('.selectbutton').innerText(), 'Shortest first');
    const focus = await page.locator('.selectbutton');
    await focus.click();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator(':popover-open').count(), 0);
  });
  await check(`${device}: article tools`, options, async (page) => {
    await go(page, '/post/typescript-satisfies-operator/');
    await page.locator('[data-copy]').nth(1).click();
    await page.waitForTimeout(200);
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /satisfies Record<string, Route>/);
    await page.getByRole('button', { name: 'Mark as read' }).click();
    await go(page, '/reading-paths/');
    assert.equal(await page.locator('.path li.done').count(), 1);
    await go(page, '/articles/');
    const all = await page.locator('.rows .card').count();
    await page.locator('.switch').click();
    await page.waitForTimeout(100);
    assert.equal(await page.locator('.rows .card').count(), all - 1);
  });
  await check(`${device}: reading line follows the scroll`, options, async (page) => {
    await go(page, '/post/rag-patterns-production/');
    const done = () => page.evaluate(() => parseFloat(document.documentElement.style.getPropertyValue('--done')));
    assert.equal(await done(), 0);
    await page.evaluate(() => document.getElementById('sources').scrollIntoView({ behavior: 'instant' }));
    await page.waitForTimeout(300);
    assert.ok(await done() > 95, `${await done()}%`);
    assert.equal(await page.locator('.sticky.shown').count(), 1);
  });
  await check(`${device}: menus, theme, accessibility panel`, options, async (page) => {
    await go(page, '/');
    if (phone) await page.getByRole('button', { name: 'Menu' }).click();
    else await page.getByRole('button', { name: 'Topics' }).click();
    const link = page.locator(phone ? '.menusheet a' : '.mega a', { hasText: 'DevOps' }).first();
    assert.ok(await link.isVisible());
    await page.keyboard.press('Escape');
    await page.waitForTimeout(100);
    assert.equal(await link.isVisible().catch(() => false), false);
    if (phone) await page.getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('button', { name: 'Dark theme' }).locator('visible=true').click();
    await page.reload();
    await page.waitForTimeout(500);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), 'dark');
    await page.locator('.headend [data-a11y-open]').click();
    await page.waitForTimeout(200);
    assert.ok(await page.locator('.a11yp__panel').isVisible());
  });
}

await check('old addresses with # lead to the article', DESKTOP, async (page) => {
  await page.goto(`${base}/#/post/docker-multi-stage-builds`);
  await page.waitForURL(`${base}/post/docker-multi-stage-builds/`);
});
await check('text and links without scripts', { ...PHONE, javaScriptEnabled: false }, async (page) => {
  await page.goto(`${base}/post/rag-patterns-production/`);
  assert.ok((await page.locator('#article-body').innerText()).length > 4000);
  assert.ok(await page.locator('.foot a').count() > 15);
});
await check('notice about a new version', DESKTOP, async (page) => {
  await go(page, '/');
  await page.evaluate(() => dispatchEvent(new Event('devpulse:update')));
  assert.ok(await page.getByRole('button', { name: 'Reload' }).isVisible());
});

for (const path of ['/', '/articles/', '/post/docker-multi-stage-builds/']) await check(`speed of ${path}`, PHONE, async (page, context) => {
  const client = await context.newCDPSession(page);
  // The slow phone profile of Lighthouse: 1.6 Mbit/s, 150 ms, processor four times slower.
  await client.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 128, uploadThroughput: 750 * 128 });
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.seen = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => { window.seen.lcp = list.getEntries().at(-1).startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.seen.cls += entry.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const { lcp, cls } = await page.evaluate(() => window.seen);
  console.log(`${path} LCP ${Math.round(lcp)} ms, CLS ${cls.toFixed(4)}`);
  assert.ok(lcp > 0 && lcp < 2000, `LCP ${lcp}`);
  assert.ok(cls < 0.02, `CLS ${cls}`);
});

await browser.close();
server.close();
if (faults.length) { console.error(`${faults.join('\n')}\n${faults.length} failed, ${passed} passed`); process.exit(1); }
console.log(`${passed} browser checks passed`);
