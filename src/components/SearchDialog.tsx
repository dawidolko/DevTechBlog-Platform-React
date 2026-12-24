/* Search in a window. The index is loaded when the window opens for the first time; the arrows move through the results. */
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { marked, search, type SearchEntry } from '../lib/search';
import { postPath } from '../lib/site';
import { IconButton } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Icon } from './ui/Icon';

let loaded: SearchEntry[] | null = null;
const IDEAS = ['docker image', 'use client', 'k8s', 'sigterm', 'code review'];

function Marked({ text, query }: { text: string; query: string }) {
  return <>{marked(text, query).map((piece, index) => (piece.hit ? <mark key={index}>{piece.text}</mark> : piece.text))}</>;
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [entries, setEntries] = useState(loaded);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    if (loaded) return;
    fetch('/search-index.json')
      .then((response) => { if (!response.ok) throw new Error(String(response.status)); return response.json(); })
      .then((data: SearchEntry[]) => { loaded = data; setEntries(data); setFailed(false); })
      .catch(() => setFailed(true));
  }, [open]);

  const hits = useMemo(() => (entries ? search(entries, query) : []), [entries, query]);
  const target = (index: number) => { const hit = hits[index]; return postPath(hit.entry.id) + (hit.section?.id ? `#${hit.section.id}` : ''); };
  const change = (text: string) => { setQuery(text); setActive(0); };
  const move = (to: number) => { setActive(to); list.current?.children[to]?.scrollIntoView({ block: 'nearest' }); };

  const onKey = (event: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (event.key === 'ArrowDown') { event.preventDefault(); move((active + 1) % hits.length); }
    if (event.key === 'ArrowUp') { event.preventDefault(); move((active - 1 + hits.length) % hits.length); }
    if (event.key === 'Enter') { event.preventDefault(); onClose(); location.href = target(active); }
  };

  return (
    <Dialog open={open} onClose={onClose} label="Search articles" className="searchdlg">
      <div className="searchhead">
        <Icon name="search" size={22} />
        <input ref={input} type="text" inputMode="search" enterKeyHint="search" autoComplete="off" spellCheck={false} placeholder="Search articles" aria-label="Search articles"
          role="combobox" aria-expanded={hits.length > 0} aria-controls={`${id}-list`} aria-activedescendant={hits.length ? `${id}-${active}` : undefined}
          value={query} onChange={(event) => change(event.target.value)} onKeyDown={onKey} />
        <IconButton icon="x" label="Close search" tip={false} onClick={onClose} />
      </div>
      <div className="searchbody">
        {failed && <p className="searchnote" role="alert">The search index did not load. Check the connection, or open the <a href="/articles/">list of all articles</a>.</p>}
        {query.trim() && !entries && !failed && <p className="searchnote" role="status">Loading the index</p>}
        {!query.trim() && !failed && (
          <div className="searchnote"><p>Search in titles, headings and the full text.</p><div className="chips">{IDEAS.map((idea) => <button key={idea} type="button" className="chip" onClick={() => { change(idea); input.current?.focus(); }}>{idea}</button>)}</div></div>
        )}
        {query.trim() && entries && !hits.length && <p className="searchnote" role="status">Nothing found for “{query.trim()}”. Try one word less, or look at the <a href="/topics/">topics</a>.</p>}
        <ul ref={list} id={`${id}-list`} role="listbox" aria-label="Results" hidden={!hits.length}>
          {hits.map((hit, index) => (
            <li key={hit.entry.id} id={`${id}-${index}`} role="option" aria-selected={index === active} className={index === active ? 'active' : ''} onPointerMove={() => setActive(index)} onClick={() => { onClose(); location.href = target(index); }}>
              <strong><Marked text={hit.entry.title} query={query} /></strong>
              <span className="where">{hit.entry.topic}{hit.section?.title ? `, section “${hit.section.title}”` : ''}</span>
              <span className="snippet"><Marked text={hit.snippet} query={query} /></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="sr" role="status">{query.trim() && entries ? `${hits.length} ${hits.length === 1 ? 'result' : 'results'}` : ''}</p>
    </Dialog>
  );
}
