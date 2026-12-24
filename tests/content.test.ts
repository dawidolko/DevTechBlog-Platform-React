/* Rules for the content: complete entries, lengths for search results, addresses that must stay, and links between articles. */
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { paths } from '../src/data/paths.ts';
import { posts } from '../src/data/posts.ts';
import { topics } from '../src/data/topics.ts';
import { articleSource, loadContent } from '../src/server/content.ts';

const { articles, rendered } = loadContent();

test('every article has a text and every text has an entry', () => {
  const files = readdirSync('src/data/articles').map((file) => file.replace(/\.md$/, '')).sort();
  assert.deepEqual(posts.map((post) => post.id).sort(), files);
});

test('addresses of the first version still exist', () => {
  const old = ['react-server-components-2025', 'typescript-5-decorators', 'building-ai-powered-cli', 'docker-multi-stage-builds', 'event-driven-architecture-node', 'core-web-vitals-react', 'kubernetes-dev-workflow', 'senior-engineer-communication', 'rag-patterns-production'];
  for (const id of old) assert.ok(posts.some((post) => post.id === id), id);
});

for (const item of [...posts.map((post) => ({ ...post, name: post.id })), ...topics.map((topic) => ({ ...topic, name: topic.name }))]) {
  test(`${item.name}: title and description fit the search results`, () => {
    assert.ok(item.seoTitle.length <= 60, `title has ${item.seoTitle.length} characters`);
    assert.ok(item.description.length <= 155 && item.description.length >= 90, `description has ${item.description.length} characters`);
  });
}

for (const article of articles) {
  test(`${article.id}: complete`, () => {
    const { questions, texts } = rendered.get(article.id)!;
    assert.ok(article.words >= 550, `${article.words} words`);
    assert.ok(article.sections.length >= 5 && article.sections.length <= 11, `${article.sections.length} sections`);
    assert.equal(new Set(article.sections.map((section) => section.id)).size, article.sections.length, 'two sections with one name');
    assert.ok(questions.length >= 3 && questions.every((item) => item.answer.length > 40));
    assert.ok(texts.some((part) => part.id === 'sources'), 'no sources');
    assert.doesNotMatch(articleSource(article.id), /[—–]/, 'long dash');
    assert.ok(article.updated >= article.date);
    assert.ok(!article.also.includes(article.topic));
  });
}

test('the newest article comes first', () => {
  assert.deepEqual(articles.map((article) => article.date), articles.map((article) => article.date).sort().reverse());
});

test('every topic has articles and terms, every path leads to existing articles', () => {
  for (const topic of topics) {
    assert.ok(articles.filter((article) => article.topic === topic.id || article.also.includes(topic.id)).length >= 2, topic.id);
    assert.equal(topic.terms.length, 4);
  }
  const inPaths = paths.flatMap((path) => path.posts);
  assert.deepEqual([...inPaths].sort(), posts.map((post) => post.id).sort(), 'each article belongs to one path');
});
