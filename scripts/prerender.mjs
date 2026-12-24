/*
  Writes real HTML for every route after the client build.

  The production bundle is opened in a headless Chrome, and what it renders is
  stored as <route>/index.html together with the head tags from scripts/routes.mjs,
  so a crawler gets the h1, title, description and canonical of each address in
  the first response. The application replaces that markup when it mounts.

  Search data of an article, such as its date and tags, is read from the rendered
  page, so it never states more than a reader can see. The share picture of an
  article is drawn here as well, from its title, topic and drawing.

  CHROME_PATH selects the browser. Without it the Chrome already installed on the
  machine or the CI runner is used, so no browser download is needed.
*/
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { site, routes, notFound, structuredData } from "./routes.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, "..", site.outDir);
const shell = fs.readFileSync(path.join(out, "index.html"), "utf8");
const TYPES = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

const escapeHtml = (text) =>
  String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function serve() {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = path.join(out, pathname);
    if (path.extname(pathname) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.writeHead(200, { "content-type": TYPES[path.extname(pathname)] || "application/octet-stream" });
      res.end(fs.readFileSync(file));
      return;
    }
    res.writeHead(200, { "content-type": "text/html" });
    res.end(shell);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve(server)));
}

function jsonLd(route, article) {
  return (route.noindex ? [] : structuredData(route, article))
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item).replace(/</g, "\\u003c")}</script>`)
    .join("");
}

function headTags(route, article) {
  const url = site.origin + route.path;
  const image = site.origin + (article ? article.image : site.image);
  const imageAlt = article ? `Cover of the article ${article.headline}` : site.imageAlt;
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}"/>`,
    route.noindex ? `<meta name="robots" content="noindex"/>` : `<link rel="canonical" href="${url}"/>`,
    `<meta property="og:type" content="${article ? "article" : "website"}"/>`,
    article ? `<meta property="article:published_time" content="${article.published}"/>` : "",
    `<meta property="og:site_name" content="${escapeHtml(site.name)}"/>`,
    `<meta property="og:locale" content="${site.locale}"/>`,
    `<meta property="og:title" content="${title}"/>`,
    `<meta property="og:description" content="${description}"/>`,
    route.noindex ? "" : `<meta property="og:url" content="${url}"/>`,
    `<meta property="og:image" content="${image}"/>`,
    `<meta property="og:image:width" content="1200"/>`,
    `<meta property="og:image:height" content="630"/>`,
    `<meta property="og:image:alt" content="${escapeHtml(imageAlt)}"/>`,
    `<meta name="twitter:card" content="summary_large_image"/>`,
    `<meta name="twitter:title" content="${title}"/>`,
    `<meta name="twitter:description" content="${description}"/>`,
    `<meta name="twitter:image" content="${image}"/>`,
    jsonLd(route, article),
  ].join("");
}

function render(route, { html, css, article }) {
  const stripped = shell
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta[^>]+name=["']description["'][^>]*>/g, "")
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/g, "")
    .replace(/<meta[^>]+property=["'](?:og|twitter):[^>]*>/g, "")
    .replace(/<meta[^>]+name=["']twitter:[^>]*>/g, "")
    .replace(/<script[^>]+application\/ld\+json[\s\S]*?<\/script>/g, "");
  const style = css ? `<style data-prerender>${css}</style>` : "";
  return stripped
    .replace("</head>", () => `${headTags(route, article)}${style}</head>`)
    .replace(new RegExp(`(<div id="${site.rootId}">)\\s*(</div>)`), (_, open, close) => open + html + close);
}

async function capture(browser, origin, address) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  await page.route("**/*", (route) =>
    route.request().url().startsWith(origin) ? route.continue() : route.abort(),
  );
  await page.goto(origin + address, { waitUntil: "load" });
  await page.waitForFunction((id) => document.getElementById(id)?.querySelector("h1"), site.rootId, {
    timeout: 20000,
  });
  const result = await page.evaluate((id) => {
    const root = document.getElementById(id);
    const css = [...document.styleSheets]
      .filter((sheet) => !sheet.href)
      .flatMap((sheet) => [...sheet.cssRules].map((rule) => rule.cssText))
      .join("");
    const post = root.querySelector("article header")?.parentElement;
    const text = (selector) => post.querySelector(selector).textContent.trim();
    return {
      html: root.innerHTML,
      css,
      headings: root.querySelectorAll("h1").length,
      article: post && {
        headline: text("h1"),
        section: text("[data-category]"),
        published: post.querySelector("time").dateTime,
        tags: [...post.querySelectorAll("[data-tag]")].map((tag) => tag.textContent),
        drawing: post.querySelector("img").getAttribute("src"),
      },
    };
  }, site.rootId);
  await page.close();
  return result;
}

async function drawShareImage(browser, origin, { headline, section, drawing, image }) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.route(`${origin}/share-image`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><style>
        @font-face { font-family: "DM Sans"; src: url("/fonts/dm-sans-700-latin.woff2"); }
        body { display: grid; grid-template-columns: 1fr 420px; align-items: center; gap: 48px;
          box-sizing: border-box; height: 630px; margin: 0; padding: 0 64px 0 72px;
          border-bottom: 14px solid #ff825c; background: #18216d; color: #fff; font-family: "DM Sans"; }
        p { margin: 0; font-size: 30px; }
        h1 { margin: 20px 0 36px; font-size: 58px; line-height: 1.15; text-wrap: balance; }
      </style>
      <div><p style="color:#ff825c">${escapeHtml(section)}</p><h1>${escapeHtml(headline)}</h1><p>${escapeHtml(site.name)}</p></div>
      <img src="${drawing}" width="420" height="336">`,
    }),
  );
  await page.goto(`${origin}/share-image`, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(path.join(out, image)), { recursive: true });
  await page.screenshot({ path: path.join(out, image), type: "jpeg", quality: 85 });
  await page.close();
}

function sitemap() {
  const entries = routes
    .map((route) => `  <url><loc>${site.origin}${route.path}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

const server = await serve();
const origin = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({
  args: ["--no-sandbox"],
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
});

let failed = false;
for (const route of routes) {
  const page = await capture(browser, origin, route.path);
  if (page.headings !== 1) {
    console.error(`prerender: ${route.path} has ${page.headings} h1 elements.`);
    failed = true;
  }
  if (page.article) {
    page.article.image = `/og/${route.path.split("/")[2]}.jpg`;
    await drawShareImage(browser, origin, page.article);
  }
  const dir = path.join(out, route.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), render(route, page));
}
if (notFound) {
  const page = await capture(browser, origin, notFound.probe);
  fs.writeFileSync(path.join(out, "404.html"), render({ ...notFound, noindex: true }, page));
}
fs.writeFileSync(path.join(out, "sitemap.xml"), sitemap());

await browser.close();
server.close();
if (failed) process.exit(1);
console.log(`prerender: wrote ${routes.length} routes.`);
