/* The shapes of the content: what an article and a topic are made of. */
export type TopicId = 'react' | 'typescript' | 'nodejs' | 'devops' | 'system-design' | 'ai' | 'web-performance' | 'career';

export interface Post {
  /** Part of the address /post/<id>/ and the name of the text in src/data/articles. Never change it after publishing. */
  id: string;
  title: string;
  /** Title for search results, under 60 characters, the phrase first. */
  seoTitle: string;
  /** Description for search results, under 155 characters. */
  description: string;
  excerpt: string;
  topic: TopicId;
  /** Other topics on whose pages the article is listed too. */
  also: TopicId[];
  tags: string[];
  date: string;
  updated: string;
}

export interface Topic {
  id: TopicId;
  name: string;
  /** Heading of the topic page. */
  heading: string;
  seoTitle: string;
  description: string;
  /** One line for the menu and the lists. */
  line: string;
  intro: string[];
  terms: [term: string, meaning: string][];
}

export interface ReadingPath {
  id: string;
  title: string;
  reason: string;
  posts: string[];
}
