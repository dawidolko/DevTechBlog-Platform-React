/* Site navigation: a wide menu of topics on a computer, one full-height sheet on a phone, and the search that opens with / or Ctrl K. */
import { useEffect, useRef, useState } from 'react';
import { topics } from '../data/topics';
import { inTopic } from '../lib/list';
import type { PageData } from '../lib/page';
import { PATHS, postPath, SITE, topicPath } from '../lib/site';
import { toggleTheme, useDark } from '../lib/store';
import { Logo, TOPIC_ICONS } from './marks';
import { Pulse } from './Pulse';
import { SearchDialog } from './SearchDialog';
import { Button, IconButton, LinkButton } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { Icon, type IconName } from './ui/Icon';
import { openAccessibility } from './widgets';

const MORE: [name: string, path: string, icon: IconName][] = [
  ['Reading paths', PATHS.paths, 'route'], ['About', PATHS.about, 'info'], ['Editorial guidelines', PATHS.guidelines, 'shield'], ['RSS feed', PATHS.feed, 'rss'],
];

export function Header({ data }: { data: PageData }) {
  const { view, articles, path } = data;
  const [mega, setMega] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [searching, setSearching] = useState(false);
  const [moved, setMoved] = useState(false);
  const root = useRef<HTMLElement>(null);
  const megaButton = useRef<HTMLButtonElement>(null);
  const dark = useDark();
  const newest = articles[0];
  const here = (target: string) => (path === target ? ('page' as const) : undefined);
  const inTopics = view.kind === 'topics' || view.kind === 'topic';

  useEffect(() => {
    const scroll = () => setMoved(scrollY > 4);
    scroll();
    addEventListener('scroll', scroll, { passive: true });
    return () => removeEventListener('scroll', scroll);
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const typing = (event.target as Element).closest?.('input, textarea, [contenteditable]');
      if ((event.key === '/' && !typing && !event.ctrlKey && !event.metaKey) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault();
        setMega(false);
        setSheet(false);
        setSearching(true);
      }
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (!mega) return;
    const outside = (event: Event) => { if (!root.current?.contains(event.target as Node)) setMega(false); };
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') { setMega(false); megaButton.current?.focus(); } };
    addEventListener('pointerdown', outside);
    addEventListener('focusin', outside);
    addEventListener('keydown', key);
    return () => { removeEventListener('pointerdown', outside); removeEventListener('focusin', outside); removeEventListener('keydown', key); };
  }, [mega]);

  const amount = (id: (typeof topics)[number]['id']) => articles.filter((article) => inTopic(article, id)).length;
  const themeLabel = dark ? 'Light theme' : 'Dark theme';

  return (
    <header ref={root} className={`head${moved || mega ? ' moved' : ''}`}>
      <div className="wrap headrow">
        <a href={PATHS.home} className="logolink" aria-label="DevPulse, home" aria-current={here(PATHS.home)}><Logo /></a>
        <nav className="headnav" aria-label="Main">
          <a className={`navitem${view.kind === 'articles' ? ' here' : ''}`} href={PATHS.articles} aria-current={here(PATHS.articles)}>Articles</a>
          <button ref={megaButton} type="button" className={`navitem${inTopics ? ' here' : ''}`} aria-expanded={mega} aria-controls="nav-topics" onClick={() => setMega(!mega)}>Topics<Icon name="chevronDown" size={16} /></button>
          <a className={`navitem${view.kind === 'paths' ? ' here' : ''}`} href={PATHS.paths} aria-current={here(PATHS.paths)}>Reading paths</a>
          <a className={`navitem${view.kind === 'about' ? ' here' : ''}`} href={PATHS.about} aria-current={here(PATHS.about)}>About</a>
        </nav>
        <div className="headend">
          <button type="button" className="searchbutton" onClick={() => setSearching(true)} aria-keyshortcuts="/ Control+K"><Icon name="search" size={18} /><span>Search</span><kbd aria-hidden="true">/</kbd></button>
          <IconButton icon="search" label="Search" className="phoneonly" tip={false} onClick={() => setSearching(true)} />
          <IconButton icon={dark ? 'sun' : 'moon'} label={themeLabel} className="wideonly" onClick={toggleTheme} />
          <IconButton icon="accessible" label="Accessibility settings" onClick={openAccessibility} data-a11y-open="" />
          <LinkButton look="main" href={postPath(newest.id)} className="headmain">Read the latest</LinkButton>
          <IconButton icon="menu" label="Menu" className="phoneonly" tip={false} aria-haspopup="dialog" onClick={() => setSheet(true)} />
        </div>
      </div>

      <div id="nav-topics" className="mega" hidden={!mega}>
        <div className="wrap megabox">
          <div className="megagrid">
            {topics.map((topic) => (
              <a key={topic.id} href={topicPath(topic.id)} className="megarow" aria-current={here(topicPath(topic.id))}>
                <Icon name={TOPIC_ICONS[topic.id]} size={24} /><span><strong>{topic.name}</strong><span>{topic.line}</span></span>
              </a>
            ))}
          </div>
          <a className="meganew" href={postPath(newest.id)}><Pulse article={newest} height={72} /><span>Newest article</span><strong>{newest.title}</strong><span className="small">{newest.excerpt}</span></a>
        </div>
      </div>

      <Dialog open={sheet} onClose={() => setSheet(false)} label="Menu" className="menusheet">
        <div className="sheethead"><Logo /><IconButton icon="x" label="Close menu" size={44} tip={false} onClick={() => setSheet(false)} /></div>
        <nav className="sheetbody" aria-label="Menu">
          <LinkButton look="main" size={44} after="arrowRight" href={postPath(newest.id)}>Read the latest</LinkButton>
          <a className="sheetrow" href={PATHS.articles} aria-current={here(PATHS.articles)}><Icon name="list" size={22} />All articles<span className="amount">{articles.length}</span></a>
          <h2>Topics</h2>
          {topics.map((topic) => <a key={topic.id} className="sheetrow" href={topicPath(topic.id)} aria-current={here(topicPath(topic.id))}><Icon name={TOPIC_ICONS[topic.id]} size={22} />{topic.name}<span className="amount">{amount(topic.id)}</span></a>)}
          <h2>More</h2>
          {MORE.map(([name, target, icon]) => <a key={target} className="sheetrow" href={target} aria-current={here(target)}><Icon name={icon} size={22} />{name}</a>)}
          <h2>Settings</h2>
          <button type="button" className="sheetrow" onClick={toggleTheme}><Icon name={dark ? 'sun' : 'moon'} size={22} />{themeLabel}</button>
          <Button look="quiet" size={44} className="sheetrow" icon="accessible" onClick={() => { setSheet(false); setTimeout(openAccessibility, 60); }}>Accessibility settings</Button>
          <h2>Support the author</h2>
          <a className="sheetrow" href={SITE.sponsors} target="_blank" rel="noopener"><Icon name="heart" size={22} />GitHub Sponsors<span className="sr"> (opens in a new tab)</span></a>
          <a className="sheetrow" href={SITE.coffee} target="_blank" rel="noopener"><Icon name="coffee" size={22} />Buy Coffee<span className="sr"> (opens in a new tab)</span></a>
        </nav>
      </Dialog>
      <SearchDialog open={searching} onClose={() => setSearching(false)} />
    </header>
  );
}
