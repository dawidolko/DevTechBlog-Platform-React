/* Filtering and ordering of the article list, and its state in the address so that a view can be shared. */
import type { TopicId } from '../data/types.ts';
import type { Article } from './model.ts';

export type Order = 'updated' | 'shortest' | 'longest' | 'title';
export const ORDERS: { value: Order; label: string }[] = [
  { value: 'updated', label: 'Newest first' },
  { value: 'shortest', label: 'Shortest first' },
  { value: 'longest', label: 'Longest first' },
  { value: 'title', label: 'By title' },
];
export interface ListState { topic: TopicId | ''; order: Order; unread: boolean }
export const DEFAULT_LIST: ListState = { topic: '', order: 'updated', unread: false };

export function parseList(query: string, topics: readonly string[]): ListState {
  const params = new URLSearchParams(query);
  const topic = params.get('topic') ?? '';
  const order = params.get('sort') ?? '';
  return {
    topic: topics.includes(topic) ? (topic as TopicId) : '',
    order: ORDERS.some((item) => item.value === order) ? (order as Order) : 'updated',
    unread: params.get('unread') === '1',
  };
}

export function listQuery(state: ListState): string {
  const params = new URLSearchParams();
  if (state.topic) params.set('topic', state.topic);
  if (state.order !== 'updated') params.set('sort', state.order);
  if (state.unread) params.set('unread', '1');
  const text = params.toString();
  return text ? `?${text}` : '';
}

export const inTopic = (article: Article, topic: TopicId) => article.topic === topic || article.also.includes(topic);

export function listed(articles: Article[], state: ListState, read: readonly string[]): Article[] {
  const compare: Record<Order, (a: Article, b: Article) => number> = {
    updated: (a, b) => b.date.localeCompare(a.date),
    shortest: (a, b) => a.minutes - b.minutes,
    longest: (a, b) => b.minutes - a.minutes,
    title: (a, b) => a.title.localeCompare(b.title),
  };
  return articles
    .filter((article) => (!state.topic || inTopic(article, state.topic)) && !(state.unread && read.includes(article.id)))
    .sort(compare[state.order]);
}

/** Articles to read next: the same topic counts most, then shared topics and tags. */
export function related(article: Article, all: Article[], count = 3): Article[] {
  const score = (other: Article) => {
    const topics = new Set([other.topic, ...other.also]);
    return (other.topic === article.topic ? 4 : 0)
      + [article.topic, ...article.also].filter((topic) => topics.has(topic)).length * 2
      + other.tags.filter((tag) => article.tags.includes(tag)).length;
  };
  return all.filter((other) => other.id !== article.id)
    .map((other) => ({ other, value: score(other) }))
    .sort((a, b) => b.value - a.value || b.other.date.localeCompare(a.other.date))
    .slice(0, count).map(({ other }) => other);
}
