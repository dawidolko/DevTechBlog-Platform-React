/*
 * Writes the finished site after both builds: one HTML file for each page, the search index, the feed,
 * sitemap.xml, robots.txt and llms.txt. Everything comes from the same list of pages, so nothing can be forgotten.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const OUT = 'build';
const site = await import(new URL('../.ssr/index.js', import.meta.url));
const { pages, missing, content, SITE, THEME_SCRIPT, escapeHtml } = site;

const manifest = JSON.parse(readFileSync(join(OUT, '.vite/manifest.json'), 'utf8'));
const entry = manifest['src/client.tsx'];
const assets = [
  ...entry.css.map((file) => `<link rel="stylesheet" href="/${file}">`),
  `<script type="module" src="/${entry.file}"></script>`,
].join('\n');
rmSync(join(OUT, '.vite'), { recursive: true });

const hash = createHash('sha256').update(THEME_SCRIPT).digest('base64');
const policy = `default-src 'self'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'`;

const write = (path, text) => {
  const file = join(OUT, path.endsWith('/') ? `${path}index.html` : path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};

for (const page of [...pages, missing]) write(page.path, site.renderDocument(page, assets, policy, THEME_SCRIPT));

write('/search-index.json', JSON.stringify(content.index));

const url = (path) => SITE.origin + path;
write('/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `<url><loc>${url(page.path)}</loc><lastmod>${page.lastmod}</lastmod></url>`).join('\n')}
</urlset>
`);
write('/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`);

const day = (iso) => new Date(`${iso}T08:00:00Z`).toUTCString();
const text = (id) => content.rendered.get(id).html
  .replace(/<a class="anchor"[^>]*>#<\/a>/g, '')
  .replace(/<button[\s\S]*?<\/button>/g, '')
  .replace(/<svg[\s\S]*?<\/svg>/g, '')
  .replace(/ (style|class|tabindex)="[^"]*"/g, '')
  .replaceAll('href="/', `href="${SITE.origin}/`)
  .replace(/href="#/g, `href="${url(`/post/${id}/`)}#`);
write('/rss.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
<title>${SITE.name}</title>
<link>${url('/')}</link>
<description>Practical articles on React, TypeScript, Node.js, DevOps, system design and AI.</description>
<language>en</language>
<lastBuildDate>${day(content.articles.map((article) => article.updated).sort().at(-1))}</lastBuildDate>
<atom:link href="${url('/rss.xml')}" rel="self" type="application/rss+xml"/>
${content.articles.map((article) => `<item>
<title>${escapeHtml(article.title)}</title>
<link>${url(`/post/${article.id}/`)}</link>
<guid isPermaLink="true">${url(`/post/${article.id}/`)}</guid>
<pubDate>${day(article.date)}</pubDate>
${article.tags.map((tag) => `<category>${escapeHtml(tag)}</category>`).join('')}
<description>${escapeHtml(article.excerpt)}</description>
<content:encoded><![CDATA[${text(article.id).replaceAll(']]>', ']]]]><![CDATA[>')}]]></content:encoded>
</item>`).join('\n')}
</channel>
</rss>
`);

const line = (page, name) => `- [${name}](${url(page.path)}): ${page.description}`;
const kind = (...kinds) => pages.filter((page) => kinds.includes(page.view.kind));
const nameOf = (page) => page.title.replace(/ \| DevPulse$/, '');
write('/llms.txt', `# DevPulse

> A developer blog with practical articles on React, TypeScript, Node.js, DevOps, system design, AI, web performance and teamwork. Made by ${SITE.maker.name}. Examples marked as checked are run by the test suite.

## Articles

${kind('article').map((page) => line(page, content.articles.find((article) => article.id === page.view.id).title)).join('\n')}

## Topics

${kind('topic').map((page) => line(page, nameOf(page))).join('\n')}

## Pages

${kind('home', 'articles', 'paths', 'about', 'guidelines', 'privacy').map((page) => line(page, nameOf(page))).join('\n')}

## Feed

- [RSS](${url('/rss.xml')}): full text of all articles
`);
console.log(`${pages.length} pages written to ${OUT}/`);
