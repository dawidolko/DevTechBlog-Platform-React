/*
 * Search over the articles, in the browser, without a server. The index is a file written during the build.
 * Every word of the question has to be found somewhere; a hit in a title weighs more than one in the text.
 */
export interface SearchEntry {
  id: string;
  title: string;
  topic: string;
  tags: string[];
  minutes: number;
  excerpt: string;
  sections: { id: string; title: string; text: string }[];
}
export interface SearchHit {
  entry: SearchEntry;
  score: number;
  /** The section with the best match, when the match is not only in the title. */
  section?: { id: string; title: string };
  /** Piece of text around the first match. */
  snippet: string;
}

export const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/g, 'l');
export const words = (query: string) => fold(query).split(/[^a-z0-9.#+]+/).map((word) => word.replace(/^\.+|\.+$/g, '')).filter(Boolean);

/** Place of a word that starts like this one: "use" is found in "users", not in "pause". */
export function startOf(text: string, word: string, from = 0): number {
  for (let at = text.indexOf(word, from); at >= 0; at = text.indexOf(word, at + 1)) if (!at || !/[a-z0-9]/.test(text[at - 1])) return at;
  return -1;
}
function count(text: string, word: string, most: number): number {
  let found = 0;
  for (let at = startOf(text, word); at >= 0 && found < most; at = startOf(text, word, at + word.length)) found += 1;
  return found;
}

/** Other spellings people type for the same thing. */
const SAME: Record<string, string> = { k8s: 'kubernetes', ts: 'typescript', rsc: 'server components', cwv: 'core web vitals', node: 'node.js', nodejs: 'node.js', reactjs: 'react', llm: 'language model', pr: 'pull request' };

function snippetAround(text: string, word: string): string {
  const at = startOf(fold(text), word);
  if (at < 0) return '';
  const start = at < 50 ? 0 : text.indexOf(' ', at - 50) + 1;
  const end = text.length - start < 150 ? text.length : text.lastIndexOf(' ', start + 150);
  return `${start ? '… ' : ''}${text.slice(start, end)}${end < text.length ? ' …' : ''}`;
}

export function search(entries: SearchEntry[], query: string, limit = 8): SearchHit[] {
  const wanted = words(query);
  if (!wanted.length) return [];
  const hits: SearchHit[] = [];
  for (const entry of entries) {
    const title = fold(entry.title);
    const labels = fold([entry.topic, ...entry.tags].join(' '));
    const excerpt = fold(entry.excerpt);
    const parts = entry.sections.map((section) => ({ section, title: fold(section.title), text: fold(section.text) }));
    let score = 0;
    let best: { value: number; index: number; word: string } = { value: 0, index: -1, word: '' };
    const complete = wanted.every((typed) => {
      let found = 0;
      for (const word of SAME[typed] ? [typed, SAME[typed]] : [typed]) {
        if (startOf(title, word) >= 0) found += 12;
        if (startOf(labels, word) >= 0) found += 6;
        if (startOf(excerpt, word) >= 0) found += 3;
        parts.forEach((part, index) => {
          const value = (startOf(part.title, word) >= 0 ? 5 : 0) + count(part.text, word, 3);
          if (value > best.value) best = { value, index, word };
          found += value;
        });
      }
      score += found;
      return found > 0;
    });
    if (!complete) continue;
    const section = best.index >= 0 ? entry.sections[best.index] : undefined;
    hits.push({
      entry, score,
      section: section && { id: section.id, title: section.title },
      snippet: (section && (snippetAround(section.text, best.word) || (section.id && snippetAround(section.text, fold(section.text.split(' ')[0]))))) || entry.excerpt,
    });
  }
  return hits.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title)).slice(0, limit);
}

/** Cuts a text into pieces, so that the words of the question can be marked. */
export function marked(text: string, query: string): { text: string; hit: boolean }[] {
  const wanted = words(query).filter((word) => word.length > 1);
  if (!wanted.length) return [{ text, hit: false }];
  const folded = fold(text);
  // Folding can change the length for letters outside the usual set; then nothing is marked rather than the wrong letters.
  if (folded.length !== text.length) return [{ text, hit: false }];
  const marks = new Array<boolean>(text.length).fill(false);
  for (const word of wanted) for (let at = startOf(folded, word); at >= 0; at = startOf(folded, word, at + word.length)) marks.fill(true, at, at + word.length);
  const pieces: { text: string; hit: boolean }[] = [];
  for (let index = 0; index < text.length; index += 1) {
    const last = pieces.at(-1);
    if (last && last.hit === marks[index]) last.text += text[index];
    else pieces.push({ text: text[index], hit: marks[index] });
  }
  return pieces;
}
