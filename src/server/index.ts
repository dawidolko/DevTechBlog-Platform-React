/* The server side of the site: the list of all pages with what search engines read, and the function that draws a page. */
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from '../App.tsx';
import { topics } from '../data/topics.ts';
import type { PageData, View } from '../lib/page.ts';
import { PATHS, postPath, SITE, topicPath } from '../lib/site.ts';
import { articleSource, loadContent } from './content.ts';
import { escapeHtml } from './markdown.ts';

export { THEME_SCRIPT } from './theme.ts';
export { articleSource, escapeHtml, SITE };

export interface PageDef {
  path: string;
  view: View;
  title: string;
  description: string;
  /** Name of the share picture in /og/. */
  picture: string;
  pictureAlt: string;
  lastmod: string;
  article?: { published: string; modified: string; section: string; tags: string[] };
  jsonLd: object[];
  noindex?: boolean;
}

const url = (path: string) => SITE.origin + path;
const publisher = { '@type': 'Organization', '@id': url('/#publisher'), name: SITE.name, url: url('/'), logo: url('/icon-512.png'), founder: { '@type': 'Person', ...SITE.maker } };
const crumbs = (...items: [name: string, path: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...items].map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: url(path) })),
});
const LAST = '2026-12-24';

const content = loadContent();
const { articles, rendered } = content;
export { content };

const listOf = (ids: { title: string; id: string }[]) => ({
  '@type': 'ItemList',
  itemListElement: ids.map((item, index) => ({ '@type': 'ListItem', position: index + 1, url: url(postPath(item.id)), name: item.title })),
});

export const pages: PageDef[] = [
  {
    path: PATHS.home, view: { kind: 'home' }, picture: 'home', pictureAlt: 'The pulse line of DevPulse, one beat for each section of each article', lastmod: LAST,
    title: 'Developer blog: React, TypeScript, Node.js | DevPulse',
    description: 'Practical articles on React, TypeScript, Node.js, Docker, Kubernetes, system design and AI. Working examples, no sign-up and an RSS feed.',
    jsonLd: [
      { '@type': 'Blog', '@id': url('/#blog'), name: SITE.name, url: url('/'), inLanguage: 'en', publisher, description: 'Practical articles for developers with working examples.', blogPost: articles.map((article) => ({ '@type': 'BlogPosting', headline: article.title, url: url(postPath(article.id)), datePublished: article.date, dateModified: article.updated })) },
      { '@type': 'WebSite', name: SITE.name, url: url('/'), inLanguage: 'en' },
    ],
  },
  {
    path: PATHS.articles, view: { kind: 'articles' }, picture: 'articles', pictureAlt: 'The list of DevPulse articles, each with its pulse line', lastmod: LAST,
    title: 'All developer articles by topic and length | DevPulse',
    description: 'Every article on DevPulse in one list. Filter by topic, sort by reading time and hide the ones you have read. React, Node.js, Docker, AI and more.',
    jsonLd: [{ '@type': 'CollectionPage', name: 'All articles', url: url(PATHS.articles), inLanguage: 'en', mainEntity: listOf(articles) }, crumbs(['Articles', PATHS.articles])],
  },
  {
    path: PATHS.topics, view: { kind: 'topics' }, picture: 'topics', pictureAlt: 'The eight topics of DevPulse', lastmod: LAST,
    title: 'Programming topics: from React to careers | DevPulse',
    description: 'Eight topics with short introductions and the terms worth knowing: React, TypeScript, Node.js, DevOps, system design, AI, performance and career.',
    jsonLd: [{ '@type': 'CollectionPage', name: 'Topics', url: url(PATHS.topics), inLanguage: 'en' }, crumbs(['Topics', PATHS.topics])],
  },
  ...topics.map((topic): PageDef => ({
    path: topicPath(topic.id), view: { kind: 'topic', id: topic.id }, picture: `topic-${topic.id}`, pictureAlt: `${topic.name} on DevPulse`, lastmod: LAST,
    title: topic.seoTitle, description: topic.description,
    jsonLd: [
      { '@type': 'CollectionPage', name: topic.heading, url: url(topicPath(topic.id)), inLanguage: 'en', mainEntity: listOf(articles.filter((article) => article.topic === topic.id || article.also.includes(topic.id))) },
      { '@type': 'DefinedTermSet', name: `${topic.name}: terms worth knowing`, hasDefinedTerm: topic.terms.map(([name, description]) => ({ '@type': 'DefinedTerm', name, description })) },
      crumbs(['Topics', PATHS.topics], [topic.name, topicPath(topic.id)]),
    ],
  })),
  {
    path: PATHS.paths, view: { kind: 'paths' }, picture: 'paths', pictureAlt: 'Five reading paths through the articles', lastmod: LAST,
    title: 'Learning paths for developers: what to read | DevPulse',
    description: 'Five short learning paths: a Node.js service in production, a faster React app, better TypeScript, language models and teamwork, with reading times.',
    jsonLd: [{ '@type': 'CollectionPage', name: 'Reading paths', url: url(PATHS.paths), inLanguage: 'en' }, crumbs(['Reading paths', PATHS.paths])],
  },
  ...articles.map((article): PageDef => {
    const topic = topics.find((item) => item.id === article.topic)!;
    const { questions } = rendered.get(article.id)!;
    return {
      path: postPath(article.id), view: { kind: 'article', id: article.id }, picture: article.id, pictureAlt: `${article.title}, with the pulse line of the article`, lastmod: article.updated,
      title: article.seoTitle, description: article.description,
      article: { published: article.date, modified: article.updated, section: topic.name, tags: article.tags },
      jsonLd: [
        {
          '@type': 'BlogPosting', headline: article.title, description: article.description, url: url(postPath(article.id)), mainEntityOfPage: url(postPath(article.id)),
          image: url(`/og/${article.id}.jpg`), datePublished: article.date, dateModified: article.updated, author: publisher, publisher, inLanguage: 'en',
          articleSection: topic.name, keywords: article.tags.join(', '), wordCount: article.words, timeRequired: `PT${article.minutes}M`, isAccessibleForFree: true,
        },
        ...(questions.length ? [{ '@type': 'FAQPage', mainEntity: questions.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })) }] : []),
        crumbs([topic.name, topicPath(topic.id)], [article.title, postPath(article.id)]),
      ],
    };
  }),
  {
    path: PATHS.about, view: { kind: 'about' }, picture: 'about', pictureAlt: 'About DevPulse', lastmod: LAST,
    title: 'About DevPulse, an open source developer blog',
    description: 'Who makes DevPulse, how the pulse line is drawn from the articles, how the site is built and how to report a mistake or suggest a topic.',
    jsonLd: [{ '@type': 'AboutPage', name: 'About DevPulse', url: url(PATHS.about), inLanguage: 'en', mainEntity: publisher }, crumbs(['About', PATHS.about])],
  },
  {
    path: PATHS.guidelines, view: { kind: 'guidelines' }, picture: 'guidelines', pictureAlt: 'Editorial guidelines of DevPulse', lastmod: LAST,
    title: 'Editorial guidelines: how articles are made | DevPulse',
    description: 'How DevPulse articles are written, which examples are run by tests, how sources and corrections are handled, and how to propose an article.',
    jsonLd: [{ '@type': 'WebPage', name: 'Editorial guidelines', url: url(PATHS.guidelines), inLanguage: 'en' }, crumbs(['Editorial guidelines', PATHS.guidelines])],
  },
  {
    path: PATHS.privacy, view: { kind: 'privacy' }, picture: 'privacy', pictureAlt: 'Privacy on DevPulse', lastmod: LAST,
    title: 'Privacy: no accounts, no trackers, no cookies | DevPulse',
    description: 'DevPulse has no accounts, no analytics and no cookies. What the site keeps in your browser, what the hosting provider sees and how to remove it.',
    jsonLd: [{ '@type': 'WebPage', name: 'Privacy', url: url(PATHS.privacy), inLanguage: 'en' }, crumbs(['Privacy', PATHS.privacy])],
  },
];

export const missing: PageDef = {
  path: '/404.html', view: { kind: 'missing' }, picture: 'home', pictureAlt: SITE.name, lastmod: LAST, noindex: true, jsonLd: [],
  title: 'Page not found | DevPulse', description: 'This address does not lead to an article. Search the blog or open the list of all articles.',
};

/** The HTML inside #root and the data the browser needs to take the page over. */
export function renderPage(page: PageDef): { html: string; data: PageData } {
  const data: PageData = { path: page.path, view: page.view, articles };
  const body = page.view.kind === 'article' ? rendered.get(page.view.id)!.html : undefined;
  return { html: renderToString(createElement(App, { data, body })), data };
}

/** The complete document. `assets` are the tags of the styles and scripts, which differ between development and the build. */
export function renderDocument(page: PageDef, assets: string, policy: string, themeScript: string): string {
  const { html, data } = renderPage(page);
  const picture = url(`/og/${page.picture}.jpg`);
  const json = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');
  const tag = (name: string, value: string) => `<meta property="${name}" content="${escapeHtml(value)}">`;
  const meta = [
    `<title>${escapeHtml(page.title)}</title>`,
    `<meta name="description" content="${escapeHtml(page.description)}">`,
    page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url(page.path)}">\n<meta name="robots" content="max-image-preview:large">`,
    tag('og:type', page.article ? 'article' : 'website'), tag('og:site_name', SITE.name), tag('og:locale', 'en_US'),
    tag('og:title', page.title.replace(/ \| DevPulse$/, '')), tag('og:description', page.description), tag('og:url', url(page.path)),
    tag('og:image', picture), tag('og:image:width', '1200'), tag('og:image:height', '630'), tag('og:image:alt', page.pictureAlt),
    '<meta name="twitter:card" content="summary_large_image">', `<meta name="twitter:image" content="${picture}">`,
    ...(page.article ? [tag('article:published_time', page.article.published), tag('article:modified_time', page.article.modified), tag('article:section', page.article.section), ...page.article.tags.map((item) => tag('article:tag', item))] : []),
    ...(page.jsonLd.length ? [`<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': page.jsonLd })}</script>`] : []),
  ].join('\n');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="strict-origin-when-cross-origin">
${meta}
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#131832" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.json">
<link rel="alternate" type="application/rss+xml" title="DevPulse articles" href="/rss.xml">
<link rel="preload" href="/fonts/devpulse-sans.woff2" as="font" type="font/woff2" crossorigin>
${page.view.kind === 'article' ? '<link rel="preload" href="/fonts/devpulse-serif.woff2" as="font" type="font/woff2" crossorigin>\n' : ''}<script>${themeScript}</script>
${assets}
<script src="/pwa.js" defer></script>
</head>
<body>
<div id="root">${html}</div>
<script type="application/json" id="page-data">${json(data)}</script>
</body>
</html>
`;
}
