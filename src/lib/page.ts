/* The data written into each page: the server draws the page from it and the browser takes the page over with the same data. */
import type { TopicId } from '../data/types.ts';
import type { Article } from './model.ts';

export type View =
  | { kind: 'home' }
  | { kind: 'articles' }
  | { kind: 'topics' }
  | { kind: 'topic'; id: TopicId }
  | { kind: 'paths' }
  | { kind: 'about' }
  | { kind: 'guidelines' }
  | { kind: 'privacy' }
  | { kind: 'article'; id: string }
  | { kind: 'missing' };

export interface PageData {
  path: string;
  view: View;
  articles: Article[];
}
