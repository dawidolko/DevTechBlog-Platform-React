/*
 * Turns the Markdown of an article into HTML during the build: headings with addresses, highlighted code with a copy button,
 * tables that scroll on their own. It also measures the sections, collects the questions and finds the examples that tests run.
 */
import { Marked, type Tokens } from 'marked';
import { createHighlighter } from 'shiki';
import type { Section } from '../lib/model.ts';

const LANGUAGES = ['ts', 'tsx', 'bash', 'dockerfile', 'yaml', 'json', 'sql', 'nginx', 'python', 'markdown'];
const NAMES: Record<string, string> = { ts: 'TypeScript', tsx: 'TSX', bash: 'Terminal', dockerfile: 'Dockerfile', yaml: 'YAML', json: 'JSON', sql: 'SQL', nginx: 'nginx', python: 'Tiltfile', markdown: 'Markdown', text: 'Text' };
const highlighter = await createHighlighter({ themes: ['github-light-high-contrast', 'github-dark-high-contrast'], langs: LANGUAGES });

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const escapeHtml = (text: string) => text.replace(/[&<>"]/g, (sign) => ESCAPES[sign]);
export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const plain = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const count = (text: string) => text.split(/\s+/).filter(Boolean).length;

export interface Fence { lang: string; title: string; run: boolean }
/** Reads the first line of a code block: ```ts title="server.ts" run */
export function readFence(info = ''): Fence {
  const lang = info.split(/\s/)[0] || 'text';
  return { lang, title: /title="([^"]+)"/.exec(info)?.[1] ?? '', run: /\srun\b/.test(info) };
}

const ICON = (paths: string) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const COPY = ICON('<path d="M7 9.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/>');
const CHECK = ICON('<path d="M5 12l5 5l10 -10"/>');

export interface Rendered {
  html: string;
  sections: Section[];
  /** Text of each section for the search index. The text before the first heading belongs to the empty id. */
  texts: { id: string; title: string; text: string }[];
  questions: { question: string; answer: string }[];
  words: number;
  codeLines: number;
  checked: number;
}

export function renderArticle(source: string): Rendered {
  const result: Rendered = { html: '', sections: [], texts: [{ id: '', title: '', text: '' }], questions: [], words: 0, codeLines: 0, checked: 0 };
  let asking = false;
  const say = (html: string) => {
    const text = plain(html).replace(/\s+/g, ' ').trim();
    const section = result.sections.at(-1);
    if (section) section.words += count(text);
    result.words += count(text);
    const here = result.texts.at(-1)!;
    here.text = `${here.text} ${text}`.trim();
  };

  const md = new Marked({
    renderer: {
      heading({ tokens, depth }: Tokens.Heading) {
        const inner = this.parser.parseInline(tokens);
        const title = plain(inner);
        const id = slug(title);
        if (depth === 2) {
          result.sections.push({ id, title, words: 0, code: 0 });
          result.texts.push({ id, title, text: '' });
          asking = title === 'Common questions';
        } else if (asking) result.questions.push({ question: title, answer: '' });
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-label="Link to this section: ${escapeHtml(title)}">#</a>${inner}</h${depth}>\n`;
      },
      paragraph({ tokens }: Tokens.Paragraph) {
        const inner = this.parser.parseInline(tokens);
        say(inner);
        const question = result.questions.at(-1);
        if (asking && question) question.answer = `${question.answer} ${plain(inner)}`.trim();
        return `<p>${inner}</p>\n`;
      },
      listitem(item: Tokens.ListItem) {
        const inner = this.parser.parse(item.tokens);
        say(inner);
        return `<li>${inner}</li>\n`;
      },
      table(token: Tokens.Table) {
        const head = token.header.map((cell) => this.parser.parseInline(cell.tokens));
        const body = token.rows.map((row) => row.map((cell) => this.parser.parseInline(cell.tokens)));
        say([...head, ...body.flat()].filter(Boolean).join('; '));
        return `<div class="tablebox" tabindex="0" role="region" aria-label="Table: ${escapeHtml(plain(head.filter(Boolean).join(', ')))}"><table><thead><tr>${head.map((cell) => (cell ? `<th scope="col">${cell}</th>` : '<td></td>')).join('')}</tr></thead><tbody>${body.map((row) => `<tr>${row.map((cell, index) => (index ? `<td>${cell}</td>` : `<th scope="row">${cell}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>\n`;
      },
      link({ href, tokens }: Tokens.Link) {
        const inner = this.parser.parseInline(tokens);
        return href.startsWith('http') ? `<a href="${escapeHtml(href)}" rel="noopener">${inner}</a>` : `<a href="${escapeHtml(href)}">${inner}</a>`;
      },
      code({ text, lang }: Tokens.Code) {
        const fence = readFence(lang);
        const output = fence.lang === 'text' && fence.title === 'Output';
        const section = result.sections.at(-1);
        if (section && !output) section.code += 1;
        if (fence.run) result.checked += 1;
        result.codeLines += text.split('\n').length;
        const code = LANGUAGES.includes(fence.lang)
          ? highlighter.codeToHtml(text, { lang: fence.lang, themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' }, defaultColor: false })
          : `<pre class="shiki" tabindex="0"><code>${escapeHtml(text)}</code></pre>`;
        const name = fence.title || NAMES[fence.lang] || fence.lang;
        return `<figure class="code${output ? ' output' : ''}"><figcaption><span class="codename">${escapeHtml(name)}</span>${fence.run ? `<a class="checked" href="/guidelines/#checked-examples">${CHECK}Checked</a>` : ''}${output ? '' : `<button type="button" class="btn quiet s32 copy" data-copy>${COPY}<span>Copy</span></button>`}</figcaption>${code}</figure>\n`;
      },
    },
  });
  result.html = md.parse(source, { async: false });
  return result;
}

/** Minutes of reading: 220 words a minute, and three seconds for a line of code. */
export const readingMinutes = (words: number, codeLines: number) => Math.max(1, Math.round(words / 220 + codeLines / 20));

/** Examples marked with "run", each with the output printed below it. */
export function runnableExamples(source: string): { title: string; code: string; output: string }[] {
  const blocks = [...source.matchAll(/^```([^\n]*)\n([\s\S]*?)^```$/gm)].map(([, info, code]) => ({ fence: readFence(info), code }));
  return blocks.flatMap(({ fence, code }, index) => {
    if (!fence.run) return [];
    const next = blocks[index + 1];
    return [{ title: fence.title, code, output: next?.fence.title === 'Output' ? next.code.trim() : '' }];
  });
}
