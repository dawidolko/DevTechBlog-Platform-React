/* The mark of the site and the icon of each topic. */
import type { TopicId } from '../data/types';
import type { IconName } from './ui/Icon';

export const TOPIC_ICONS: Record<TopicId, IconName> = {
  react: 'react', typescript: 'typescript', nodejs: 'server', devops: 'docker', 'system-design': 'sitemap', ai: 'sparkles', 'web-performance': 'gauge', career: 'users',
};

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
        <rect width="32" height="32" rx="7" className="logobox" />
        <path d="M4 19h6.2l2 2.6L16.4 7l4 17 2.4-5H28" fill="none" stroke="#ff825c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span>DevPulse</span>
    </span>
  );
}
