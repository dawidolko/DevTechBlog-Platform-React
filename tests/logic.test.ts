/* The logic without the interface: pulse line, search, list filters, related articles, Markdown. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DEFAULT_LIST, listed, listQuery, parseList, related } from '../src/lib/list.ts';
import { beatHeight, currentSection, pulsePoints, toPath } from '../src/lib/pulse.ts';
import { marked, search, words } from '../src/lib/search.ts';
import { longDate, monthOf } from '../src/lib/site.ts';
import { loadContent } from '../src/server/content.ts';
import { readFence, readingMinutes, renderArticle, runnableExamples } from '../src/server/markdown.ts';

const { articles, index } = loadContent();
const find = (query: string) => search(index, query).map((hit) => hit.entry.id);

test('a longer section makes a taller beat, code pulls the line down', () => {
  assert.ok(beatHeight(200, 300) > beatHeight(100, 300));
  assert.equal(beatHeight(900, 300), 1);
  assert.equal(beatHeight(0, 300), 0.12);
  const lowest = (code: number) => Math.max(...pulsePoints([{ words: 100, code }], { cell: 40, height: 100 }).map(([, y]) => y));
  assert.ok(lowest(3) > lowest(1) && lowest(1) > lowest(0));
});

test('the line starts and ends on its base and stays inside the picture', () => {
  const points = pulsePoints([{ words: 300, code: 5 }, { words: 20, code: 0 }], { cell: 40, height: 100, fine: true });
  assert.deepEqual(points[0], [0, 70]);
  assert.deepEqual(points.at(-1), [80, 70]);
  for (const [x, y] of points) assert.ok(x >= 0 && x <= 80 && y >= 0 && y <= 100, `${x},${y}`);
  assert.equal(toPath([[0, 1], [2, 3]]), 'M0 1L2 3');
});

test('the section being read', () => {
  assert.equal(currentSection([200, 500], 140), -1);
  assert.equal(currentSection([100, 500], 140), 0);
  assert.equal(currentSection([-400, 140], 140), 1);
});

test('search finds by title, tag, text and other spellings', () => {
  assert.equal(find('docker')[0], 'docker-multi-stage-builds');
  assert.equal(find('k8s')[0], 'kubernetes-dev-workflow');
  assert.equal(find('SIGTERM')[0], 'graceful-shutdown-nodejs');
  assert.ok(find('xautoclaim').includes('event-driven-architecture-node'));
  assert.deepEqual(find('zzzz'), []);
  assert.deepEqual(find('   '), []);
  assert.deepEqual(find('docker zzzz'), [], 'every word has to be found');
});

test('search points to the section with the match', () => {
  const [hit] = search(index, 'outbox');
  assert.equal(hit.entry.id, 'event-driven-architecture-node');
  assert.match(hit.section!.id, /outbox/);
  assert.match(hit.snippet.toLowerCase(), /outbox/);
});

test('words of the question are marked in the text', () => {
  assert.deepEqual(words('Node.js, C++ ?'), ['node.js', 'c++']);
  assert.deepEqual(marked('pause to use', 'use'), [{ text: 'pause to ', hit: false }, { text: 'use', hit: true }], 'only the start of a word counts');
  assert.deepEqual(marked('A Docker image', 'docker'), [{ text: 'A ', hit: false }, { text: 'Docker', hit: true }, { text: ' image', hit: false }]);
  assert.equal(marked('Zażółć', 'zolc').map((piece) => piece.text).join(''), 'Zażółć');
});

test('the state of the list goes into the address and back', () => {
  const topics = ['react', 'ai'];
  const state = { topic: 'ai', order: 'shortest', unread: true } as const;
  assert.deepEqual(parseList(listQuery(state), topics), state);
  assert.equal(listQuery(DEFAULT_LIST), '');
  assert.deepEqual(parseList('?topic=nonsense&sort=evil&unread=2', topics), DEFAULT_LIST);
});

test('list: topic, order and unread', () => {
  const node = listed(articles, { ...DEFAULT_LIST, topic: 'nodejs' }, []);
  assert.ok(node.length >= 3 && node.every((article) => article.topic === 'nodejs' || article.also.includes('nodejs')));
  const short = listed(articles, { ...DEFAULT_LIST, order: 'shortest' }, []).map((article) => article.minutes);
  assert.deepEqual(short, [...short].sort((a, b) => a - b));
  assert.equal(listed(articles, { ...DEFAULT_LIST, unread: true }, [articles[0].id]).length, articles.length - 1);
});

test('related articles leave out the article itself and prefer the same topic', () => {
  const docker = articles.find((article) => article.id === 'docker-multi-stage-builds')!;
  const next = related(docker, articles);
  assert.equal(next.length, 3);
  assert.ok(!next.includes(docker));
  assert.equal(next[0].id, 'kubernetes-dev-workflow');
});

test('Markdown: headings, code, questions and escaping', () => {
  const page = renderArticle('Intro.\n\n## One & two\n\nText `a<b`.\n\n```ts title="x.ts" run\nconst a = 1 < 2;\n```\n\n```text title="Output"\n1\n```\n\n## Common questions\n\n### Why?\n\nBecause.\n');
  assert.match(page.html, /<h2 id="one-two">/);
  assert.match(page.html, /a&lt;b/);
  assert.equal(page.checked, 1);
  assert.deepEqual(page.sections.map((section) => section.code), [1, 0], 'the output is not counted as an example');
  assert.deepEqual(page.questions, [{ question: 'Why?', answer: 'Because.' }]);
  assert.deepEqual(readFence('ts title="a b.ts" run'), { lang: 'ts', title: 'a b.ts', run: true });
  assert.equal(readFence('ts title="run.ts"').run, false);
  assert.deepEqual(runnableExamples('```ts title="x.ts" run\n1\n```\n\n```text title="Output"\n2\n```\n'), [{ title: 'x.ts', code: '1\n', output: '2' }]);
});

test('reading time and dates', () => {
  assert.equal(readingMinutes(10, 0), 1);
  assert.equal(readingMinutes(1100, 100), 10);
  assert.equal(longDate('2026-12-24'), '24 December 2026');
  assert.equal(monthOf('2025-02-20'), 'Feb 2025');
});
