/*
 * The pulse line of the open article as its table of contents and its progress bar. Each beat leads to its section;
 * the line fills with colour as the reader goes on. A small copy stays under the header while the article is read.
 */
import { useEffect, useRef, useState } from 'react';
import type { Article } from '../lib/model';
import { currentSection, pulsePoints, toPath } from '../lib/pulse';

const CELL = 60;

function Line({ article, height }: { article: Article; height: number }) {
  const count = article.sections.length;
  const d = toPath(pulsePoints(article.sections, { cell: CELL, height, fine: height > 100 }));
  return (
    <svg viewBox={`0 0 ${count * CELL} ${height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="ahead" d={d} />
      <path className="done" d={d} />
    </svg>
  );
}

/** Follows the scroll: writes the progress into --done on both lines and returns the section being read. */
export function useReading(article: Article): { current: number; started: boolean } {
  const [state, setState] = useState({ current: -1, started: false });
  const last = useRef(state);
  useEffect(() => {
    const headings = article.sections.map((section) => document.getElementById(section.id)!);
    const text = document.getElementById('article-body')!;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = 140;
      const tops = headings.map((heading) => heading.getBoundingClientRect().top);
      const end = document.getElementById('sources')?.getBoundingClientRect().top ?? text.getBoundingClientRect().bottom;
      const current = currentSection(tops, line);
      const next = tops[current + 1] ?? Math.min(end, end - innerHeight + line * 2);
      const part = current < 0 ? 0 : Math.min(1, Math.max(0, (line - tops[current]) / Math.max(1, next - tops[current])));
      document.documentElement.style.setProperty('--done', `${Math.min(100, ((Math.max(0, current) + part) / headings.length) * 100)}%`);
      const started = text.getBoundingClientRect().top < 64;
      if (last.current.current !== current || last.current.started !== started) { last.current = { current, started }; setState(last.current); }
    };
    const scroll = () => { frame ||= requestAnimationFrame(measure); };
    measure();
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', scroll);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', scroll); removeEventListener('resize', scroll); };
  }, [article]);
  return state;
}

export function ReadingLine({ article, current }: { article: Article; current: number }) {
  return (
    <div className="readline">
      <Line article={article} height={150} />
      <div className="readbeats">
        {article.sections.map((section, index) => (
          <a key={section.id} href={`#${section.id}`} aria-current={index === current ? 'true' : undefined} tabIndex={-1} aria-hidden="true"><span>{section.title}</span></a>
        ))}
      </div>
    </div>
  );
}

export function StickyLine({ article, current, shown }: { article: Article; current: number; shown: boolean }) {
  return (
    <div className={`sticky${shown ? ' shown' : ''}`} aria-hidden="true">
      <div className="wrap"><span className="stickytitle">{article.sections[Math.max(0, current)].title}</span><Line article={article} height={32} /></div>
    </div>
  );
}
