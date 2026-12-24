/*
 * Draws the pictures that are kept in the repository from the finished site: a share picture for every page (public/og),
 * the icons, and the screenshots of the README (docs). Run it after `npm run build` when a title, a text or the look changed.
 * Usage: PLAYWRIGHT=/path/to/playwright-core/index.mjs CHROME=/path/to/chrome PYTHON=python3 npm run images [og|icons|docs]
 * The browser and Pillow are not dependencies of the site, so the workflow does not run this file.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pulsePoints, toPath } from '../src/lib/pulse.ts';
import { serve } from './serve.mjs';

const wanted = process.argv.slice(2);
const wants = (part) => !wanted.length || wanted.includes(part);
const { chromium } = await import(process.env.PLAYWRIGHT ?? 'playwright-core');
const { pages, content, escapeHtml } = await import(new URL('../.ssr/index.js', import.meta.url));
const { topics } = await import('../src/data/topics.ts');
const base = 'http://localhost:4174';
const server = await serve(4174);
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const folder = mkdtempSync(join(tmpdir(), 'devpulse-'));
/** Pillow makes smaller files than the browser does. */
const save = (from, to, quality = 82, width = 0) => execFileSync(process.env.PYTHON ?? 'python3', ['-c', `
import sys
from PIL import Image
source, target, quality, width = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
image = Image.open(source)
image = image.convert('RGB') if not target.endswith('.png') else image
if width: image = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
image.save(target, quality=quality, optimize=True, **({'method': 6} if target.endswith('.webp') else {}))
`, from, to, String(quality), String(width)]);

const all = [...content.articles].reverse();
const line = (articles, { width, height, stroke, colour, base: flat = true }) => {
  const sections = articles.flatMap((article) => article.sections);
  const cell = width / sections.length;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow:visible"><path fill="none" stroke="${colour}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round" d="${toPath(pulsePoints(sections, { cell, height, longest: 220, fine: flat && sections.length < 14 }))}"/></svg>`;
};
const mark = readFileSync('public/favicon.svg', 'utf8').replace('<svg ', '<svg width="56" height="56" ');

if (wants('og')) {
  mkdirSync('public/og', { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  for (const item of pages) {
    const { view } = item;
    const article = view.kind === 'article' ? content.articles.find((one) => one.id === view.id) : undefined;
    const topic = view.kind === 'topic' ? topics.find((one) => one.id === view.id) : undefined;
    const title = article?.title ?? topic?.heading ?? item.title.replace(/ \| DevPulse$/, '');
    const note = article ? `${topics.find((one) => one.id === article.topic).name}, ${article.minutes} min read` : topic ? topic.line : 'devtechblog.dawidolko.pl';
    const shown = article ? [article] : topic ? content.articles.filter((one) => one.topic === topic.id || one.also.includes(topic.id)).slice(0, 2) : all;
    const single = Boolean(article ?? topic);
    await page.goto(`${base}/robots.txt`); // A page without the site scripts, on the same address, so that the font loads.
    await page.setContent(`<html data-theme="light"><head><style>
      @font-face{font-family:S;src:url(${base}/fonts/devpulse-sans.woff2);font-weight:400 800}
      body{margin:0;width:1200px;height:630px;background:#fff;color:#12183a;font-family:S;overflow:hidden;position:relative}
      .top{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:16px;font-weight:800;font-size:34px;letter-spacing:-.03em}
      .note{position:absolute;right:64px;top:62px;font-size:26px;font-weight:500;color:#535b7a}
      h1{position:absolute;left:64px;top:140px;width:1010px;margin:0;font-weight:800;font-size:${title.length > 52 ? 64 : 76}px;line-height:1.04;letter-spacing:-.034em;text-wrap:balance}
      .line{position:absolute;left:0;bottom:0}
    </style></head><body><div class="top">${mark}DevPulse</div><div class="note">${escapeHtml(note)}</div><h1>${escapeHtml(title)}</h1>
      <div class="line">${line(shown, { width: 1200, height: 230, stroke: single ? 7 : 3.5, colour: single ? '#ee4a30' : '#12183a' })}</div></body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(60);
    const file = join(folder, 'og.png');
    await page.screenshot({ path: file });
    save(file, `public/og/${item.picture}.jpg`, 84);
  }
  await page.close();
}

if (wants('icons')) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  const draw = async (target, size, { full = false } = {}) => {
    const svg = readFileSync('public/favicon.svg', 'utf8');
    const inner = full ? svg.replace('rx="7"', '').replace('<path ', '<path transform="translate(4.8 4.8) scale(0.7)" ') : svg;
    await page.setContent(`<style>body{margin:0}svg{display:block;width:512px;height:512px}</style>${inner}`);
    const file = join(folder, 'icon.png');
    await page.screenshot({ path: file, omitBackground: true });
    save(file, target, 90, size);
  };
  await draw('public/icon-192.png', 192);
  await draw('public/icon-512.png', 512);
  await draw('public/icon-maskable-512.png', 512, { full: true });
  await draw('public/apple-touch-icon.png', 180, { full: true });
  await draw('public/favicon.ico', 48);
  await page.close();
}

if (wants('docs')) {
  mkdirSync('docs/screenshots', { recursive: true });
  const shots = [
    ['home', '/', {}], ['home-dark', '/', { colorScheme: 'dark' }],
    ['article', '/post/typescript-5-decorators/', { then: () => window.scrollTo(0, 1480) }],
    ['articles', '/articles/', {}], ['topic', '/topics/nodejs/', {}], ['paths', '/reading-paths/', {}],
    ['phone-home', '/', { phone: true }], ['phone-article', '/post/graceful-shutdown-nodejs/', { phone: true, then: () => window.scrollTo(0, 2150) }], ['phone-dark', '/articles/', { phone: true, colorScheme: 'dark' }],
  ];
  for (const [name, path, { phone, then, ...options }] of shots) {
    const context = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce', ...options });
    const page = await context.newPage();
    await page.goto(base + path);
    if (then) await page.evaluate(then);
    await page.waitForTimeout(500);
    const file = join(folder, 'shot.png');
    await page.screenshot({ path: file });
    save(file, `docs/screenshots/${name}.webp`, 84, phone ? 780 : 1800);
    await context.close();
  }

  // The banner: the name over the pulse of all articles, the same drawing as on the home page.
  const banner = await browser.newPage({ viewport: { width: 1600, height: 500 } });
  await banner.goto(`${base}/robots.txt`);
  await banner.setContent(`<html><head><style>
    @font-face{font-family:S;src:url(${base}/fonts/devpulse-sans.woff2);font-weight:400 800}
    body{margin:0;width:1600px;height:500px;background:#131832;color:#fff;font-family:S;overflow:hidden;position:relative}
    .top{position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:24px;font-weight:800;font-size:84px;letter-spacing:-.04em}
    .top svg{width:84px;height:84px}
    p{position:absolute;left:80px;top:176px;margin:0;font-size:34px;font-weight:500;color:#c5cbe6}
    .line{position:absolute;left:0;bottom:0}
  </style></head><body><div class="top">${mark}DevPulse</div><p>${all.length} articles for developers. Every beat is one section.</p>
    <div class="line">${line(all, { width: 1600, height: 220, stroke: 4, colour: '#ff7c58' })}</div></body></html>`);
  await banner.evaluate(() => document.fonts.ready);
  await banner.screenshot({ path: join(folder, 'banner.png') });
  save(join(folder, 'banner.png'), 'docs/readme/banner.webp', 88);
  await banner.close();

  for (const [name, viewport, width] of [['desktop', { width: 1440, height: 900 }, 1440], ['mobile', { width: 390, height: 844 }, 520]]) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 2, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await page.goto(`${base}/`);
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(folder, 'shot.png') });
    save(join(folder, 'shot.png'), `docs/readme/${name}.webp`, 84, width);
    await page.close();
  }

  // The demonstration: choosing articles on the line, then reading one of them.
  const demo = await browser.newPage({ viewport: { width: 1200, height: 675 }, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const frames = [];
  const frame = async (time) => { const file = join(folder, `frame-${frames.length}.png`); await demo.screenshot({ path: file }); frames.push([file, time]); };
  await demo.goto(`${base}/`);
  await demo.waitForTimeout(500);
  await frame(1400);
  for (let step = 0; step < 4; step += 1) { await demo.locator('.heroend button').first().click(); await demo.waitForTimeout(500); await frame(900); }
  await demo.goto(`${base}/post/graceful-shutdown-nodejs/`);
  await demo.waitForTimeout(400);
  await frame(1200);
  for (let step = 1; step <= 12; step += 1) { await demo.evaluate((top) => window.scrollTo(0, top), step * 420); await demo.waitForTimeout(250); await frame(350); }
  await demo.close();
  execFileSync(process.env.PYTHON ?? 'python3', ['-c', `
import sys
from PIL import Image
target, *rest = sys.argv[1:]
images = [Image.open(name).convert('RGB').resize((960, 540), Image.LANCZOS) for name in rest[::2]]
images[0].save(target, save_all=True, append_images=images[1:], duration=[int(time) for time in rest[1::2]], loop=0, quality=72, method=6)
`, 'docs/readme/demo.webp', ...frames.flat().map(String)]);
}
await browser.close();
server.close();
rmSync(folder, { recursive: true });
