/* What the pages receive: an article without its text, and the measured sections from which its pulse line is drawn. */
import type { Post } from '../data/types.ts';

export interface Section {
  id: string;
  title: string;
  words: number;
  /** Number of code examples in the section. */
  code: number;
}

export interface Article extends Post {
  minutes: number;
  words: number;
  /** Examples that the test suite runs. */
  checked: number;
  sections: Section[];
}
