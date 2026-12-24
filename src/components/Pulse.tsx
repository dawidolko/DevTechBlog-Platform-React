/* The pulse line of one article, drawn from its sections. Used as the picture of an article in lists. */
import type { Article } from '../lib/model';
import { pulsePoints, toPath } from '../lib/pulse';

export const LONGEST = 220;

export function Pulse({ article, height = 88, className = '' }: { article: Pick<Article, 'sections'>; height?: number; className?: string }) {
  const cell = 48;
  // Eleven cells for every article: a short one ends earlier, so lengths can be compared in a list.
  const width = cell * 11;
  const line = pulsePoints(article.sections, { cell, height, longest: LONGEST });
  const end = article.sections.length * cell;
  return (
    <svg className={`pulse ${className}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="rest" d={`M${end} ${height * 0.7}H${width}`} />
      <path className="beat" d={toPath(line)} />
    </svg>
  );
}
