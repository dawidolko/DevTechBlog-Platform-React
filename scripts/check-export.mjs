/* Reads the finished files and fails when a page breaks a rule: titles, descriptions, one h1, links, pictures, structured data, sitemap. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'build';
const ORIGIN = 'https://devtechblog.dawidolko.pl';
const faults = [];
const files = readdirSync(OUT, { recursive: true }).map(String).filter((file) => file.endsWith('.html') && !file.startsWith('google'));
const read = (file) => readFileSync(join(OUT, file), 'utf8');
const decode = (text) => text.replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const sitemap = [...readFileSync(join(OUT, 'sitemap.xml'), 'utf8').matchAll(/<loc>(.*?)<\/loc><lastmod>\d{4}-\d\d-\d\d</g)].map((match) => match[1]);
const seen = { title: new Map(), description: new Map(), picture: new Map() };
const linked = new Set();
const ids = new Map(files.map((file) => [file, new Set([...read(file).matchAll(/ id="([^"]+)"/g)].map((match) => match[1]))]));
const fileOf = (path) => (path.endsWith('/') ? `${path}index.html` : path).slice(1);

for (const file of files) {
  const html = read(file);
  const fail = (text) => faults.push(`${file}: ${text}`);
  const once = (kind, value) => {
    if (seen[kind].has(value)) fail(`${kind} is the same as in ${seen[kind].get(value)}`);
    seen[kind].set(value, file);
  };
  const title = decode(/<title>(.*?)<\/title>/.exec(html)?.[1] ?? '');
  const description = decode(/<meta name="description" content="(.*?)">/.exec(html)?.[1] ?? '');
  if (!title || title.length > 60) fail(`title has ${title.length} characters: ${title}`);
  if (description.length < 90 || description.length > 155) fail(`description has ${description.length} characters`);
  once('title', title);
  once('description', description);
  const headings = [...html.matchAll(/<h([1-6])[ >]/g)].map((match) => Number(match[1]));
  if (headings.filter((level) => level === 1).length !== 1) fail('there must be exactly one h1');
  headings.reduce((before, level) => { if (level > before + 1) fail(`heading level jumps from ${before} to ${level}`); return level; }, 0);
  for (const [, tag] of html.matchAll(/(<img [^>]*>)/g)) if (!/ alt="/.test(tag) || !/ width=/.test(tag)) fail(`picture without alt or size: ${tag.slice(0, 80)}`);
  if (/[—–]/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail('long dash in the text');
  if (/(?:src|srcset)="https?:|<link rel="(?:stylesheet|preload)" href="https?:/.test(html)) fail('file from another server');

  for (const [, href] of html.matchAll(/ (?:href|src)="(\/[^"]*|#[^"]*)"/g)) {
    const [path, hash] = href.split('#');
    const target = path ? fileOf(path.split('?')[0]) : file;
    if (!existsSync(join(OUT, target)) || statSync(join(OUT, target)).isDirectory()) fail(`broken link ${href}`);
    else if (hash && !ids.get(target)?.has(hash)) fail(`no element with the id of ${href}`);
    if (path && file !== target) linked.add(path);
  }

  if (file === '404.html') { if (!/noindex/.test(html)) fail('has to be noindex'); continue; }
  const address = ORIGIN + (file === 'index.html' ? '/' : `/${file.replace(/index\.html$/, '')}`);
  if (/<link rel="canonical" href="(.*?)">/.exec(html)?.[1] !== address) fail('wrong canonical');
  if (!sitemap.includes(address)) fail('missing in the sitemap');
  const picture = /property="og:image" content="(.*?)"/.exec(html)?.[1] ?? '';
  once('picture', picture);
  if (!existsSync(join(OUT, picture.replace(ORIGIN, '')))) fail(`share picture ${picture} does not exist`);
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) {
    const graph = JSON.parse(json)['@graph'];
    if (!graph.length) fail('empty structured data');
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    for (const question of graph.find((item) => item['@type'] === 'FAQPage')?.mainEntity ?? []) if (!decode(text).includes(question.name)) fail(`question not on the page: ${question.name}`);
  }
}
for (const address of sitemap) if (!linked.has(address.replace(ORIGIN, ''))) faults.push(`no page links to ${address}`);
if (sitemap.length !== files.length - 1) faults.push(`sitemap has ${sitemap.length} addresses for ${files.length - 1} pages`);

if (faults.length) { console.error(faults.join('\n')); process.exit(1); }
console.log(`${files.length} pages checked, no faults`);
