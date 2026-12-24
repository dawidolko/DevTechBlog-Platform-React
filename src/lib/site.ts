/* Facts about the site and the addresses of its pages, in one place. */
import type { TopicId } from '../data/types.ts';

export const SITE = {
  origin: 'https://devtechblog.dawidolko.pl',
  name: 'DevPulse',
  repo: 'https://github.com/dawidolko/DevTechBlog-Platform-React',
  mail: 'contact@dawidolko.pl',
  maker: { name: 'Dawid Olko', url: 'https://dawidolko.pl' },
  sponsors: 'https://github.com/sponsors/dawidolko',
  coffee: 'https://buycoffee.to/dawidolko',
};

export const PATHS = {
  home: '/',
  articles: '/articles/',
  topics: '/topics/',
  paths: '/reading-paths/',
  about: '/about/',
  guidelines: '/guidelines/',
  privacy: '/privacy/',
  feed: '/rss.xml',
};

export const postPath = (id: string) => `/post/${id}/`;
export const topicPath = (id: TopicId) => `/topics/${id}/`;
export const issueUrl = (title: string) => `${SITE.repo}/issues/new?title=${encodeURIComponent(`Correction: ${title}`)}`;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "24 December 2026". Written by hand, so the server and every browser print the same text. */
export function longDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
export const monthOf = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1].slice(0, 3)} ${iso.slice(0, 4)}`;
