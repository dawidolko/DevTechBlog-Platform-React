/* Reads all articles from the disk, measures them and prepares the search index. Runs only on the server and in tests. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { posts } from '../data/posts.ts';
import { topics } from '../data/topics.ts';
import type { Article } from '../lib/model.ts';
import type { SearchEntry } from '../lib/search.ts';
import { readingMinutes, renderArticle, type Rendered } from './markdown.ts';

export const articleSource = (id: string) => readFileSync(resolve('src/data/articles', `${id}.md`), 'utf8');

export interface Content {
  articles: Article[];
  rendered: Map<string, Rendered>;
  index: SearchEntry[];
}

export function loadContent(): Content {
  const rendered = new Map(posts.map((post) => [post.id, renderArticle(articleSource(post.id))]));
  const articles = posts.map((post): Article => {
    const { words, codeLines, checked, sections } = rendered.get(post.id)!;
    return { ...post, words, checked, minutes: readingMinutes(words, codeLines), sections: sections.filter((section) => section.id !== 'sources') };
  });
  const index = articles.map((article): SearchEntry => ({
    id: article.id, title: article.title, tags: article.tags, minutes: article.minutes, excerpt: article.excerpt,
    topic: topics.find((topic) => topic.id === article.topic)!.name,
    sections: rendered.get(article.id)!.texts.filter((part) => part.id !== 'sources' && part.text),
  }));
  return { articles, rendered, index };
}
