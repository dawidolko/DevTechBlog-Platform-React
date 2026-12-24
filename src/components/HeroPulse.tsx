/*
 * The first thing on the home page: one line made of all articles, oldest on the left. The chosen article is stretched,
 * so its beats can be told apart, and is described below. It is a group of buttons, so it works with a keyboard and on a phone.
 */
import { useRef, useState } from 'react';
import { topics } from '../data/topics';
import type { Article } from '../lib/model';
import { pulsePoints, toPath } from '../lib/pulse';
import { monthOf, postPath } from '../lib/site';
import { useRead } from '../lib/store';
import { LONGEST } from './Pulse';
import { IconButton, LinkButton } from './ui/Button';
import { Icon } from './ui/Icon';

const CELL = 40;
const HEIGHT = 300;

export function HeroPulse({ articles }: { articles: Article[] }) {
  // The list is newest first; turning it around keeps articles of one day in the same order as in the list.
  const parts = [...articles].reverse();
  const [chosen, setChosen] = useState(parts.length - 1);
  const buttons = useRef<HTMLDivElement>(null);
  const read = useRead();
  const article = parts[chosen];
  const topic = topics.find((item) => item.id === article.topic)!;
  const step = (by: number) => { const next = (chosen + by + parts.length) % parts.length; setChosen(next); return next; };

  const onKey = (event: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!by) return;
    event.preventDefault();
    buttons.current?.querySelectorAll('button')[step(by)]?.focus();
  };

  return (
    <div className="heropulse">
      <div ref={buttons} className="heroline" role="group" aria-label="Articles on the pulse line, oldest first" onKeyDown={onKey}>
        {parts.map((part, index) => {
          const width = part.sections.length * CELL;
          const now = index === chosen;
          return (
            <button key={part.id} type="button" className={now ? 'now' : ''} style={{ '--n': part.sections.length } as React.CSSProperties}
              aria-pressed={now} tabIndex={now ? 0 : -1} aria-label={part.title} onClick={() => setChosen(index)}>
              <svg viewBox={`0 0 ${width} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path d={toPath(pulsePoints(part.sections, { cell: CELL, height: HEIGHT, longest: LONGEST, fine: now }))} />
              </svg>
              <span className="heroname" aria-hidden="true">{part.title}</span>
            </button>
          );
        })}
      </div>
      <div className="herostory">
        <div className="wrap" aria-live="polite">
          <div className="herotext">
            <p className="meta"><a href={`/topics/${topic.id}/`}>{topic.name}</a><span>{monthOf(article.date)}</span><span>{article.minutes} min</span>{read.includes(article.id) && <span className="readmark"><Icon name="check" size={16} />Read</span>}</p>
            <h2><a href={postPath(article.id)}>{article.title}</a></h2>
            <p>{article.excerpt}</p>
          </div>
          <div className="heroend">
            <LinkButton look="main" size={44} after="arrowRight" href={postPath(article.id)}>Read the article</LinkButton>
            <div className="herostep">
              <IconButton icon="chevronLeft" look="line" size={44} label="Older article" tip={false} onClick={() => step(-1)} />
              <IconButton icon="chevronRight" look="line" size={44} label="Newer article" tip={false} onClick={() => step(1)} />
            </div>
          </div>
        </div>
      </div>
      <p className="wrap herokey"><strong>How to read the line.</strong> Every beat is a section of an article. A taller beat is a longer section, a dip under the line is a code example.</p>
    </div>
  );
}
