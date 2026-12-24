/*
 * The pulse line. Each section of an article is one beat: a longer section makes a taller spike,
 * a code example pulls the line below its base. The shape is content, so the same article always has the same line.
 */
import type { Section } from './model.ts';

type Beat = Pick<Section, 'words' | 'code'>;

/** Height of a beat between 0 and 1. The shortest sections keep a height that can still be seen. */
export function beatHeight(words: number, longest: number): number {
  if (longest <= 0) return 0;
  return Math.max(0.12, Math.min(1, words / longest));
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Points of the line for `beats`, each `cell` wide, starting at x = `from`. The base line lies at 70% of the height. */
export function pulsePoints(beats: Beat[], { cell, height, from = 0, longest, fine = false }: { cell: number; height: number; from?: number; longest?: number; fine?: boolean }): [number, number][] {
  const top = longest ?? Math.max(...beats.map((beat) => beat.words), 1);
  const base = height * 0.7;
  const up = height * 0.64;
  const down = height * 0.24;
  const points: [number, number][] = [[round(from), round(base)]];
  beats.forEach((beat, index) => {
    const x = from + index * cell;
    const add = (part: number, y: number) => points.push([round(x + cell * part), round(y)]);
    const spike = beatHeight(beat.words, top);
    const notch = Math.min(1, 0.3 + beat.code * 0.24);
    if (fine) { add(0.12, base); add(0.18, base - up * 0.07); add(0.24, base); }
    add(0.36, base);
    add(0.41, base + down * 0.22);
    add(0.5, base - up * spike);
    add(0.59, base + down * (beat.code ? notch : 0.16));
    add(0.65, base);
    if (fine) { add(0.74, base); add(0.8, base - up * 0.11); add(0.87, base); }
    add(1, base);
  });
  return points;
}

export const toPath = (points: [number, number][]) => points.map(([x, y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join('');

/** Index of the section being read, from the tops of the section headings and the position of the reading line. */
export function currentSection(tops: number[], line: number): number {
  let current = -1;
  for (let index = 0; index < tops.length && tops[index] <= line; index += 1) current = index;
  return current;
}
