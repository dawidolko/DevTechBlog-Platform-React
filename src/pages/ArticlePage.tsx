/* An article: heading, pulse line, contents, the text prepared during the build, and what to read next. */
import { useEffect, useRef } from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { Crumbs } from '../components/Crumbs';
import { notify } from '../components/Notices';
import { ReadingLine, StickyLine, useReading } from '../components/ReadingLine';
import { Button, LinkButton } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { paths } from '../data/paths';
import { topics } from '../data/topics';
import { related } from '../lib/list';
import type { Article } from '../lib/model';
import { issueUrl, longDate, PATHS, postPath, SITE, topicPath } from '../lib/site';
import { setRead, useRead } from '../lib/store';

async function copy(text: string, message: string) {
  try {
    await navigator.clipboard.writeText(text);
    notify(message);
  } catch {
    notify('The browser did not allow copying');
  }
}

export function ArticlePage({ article, articles, body }: { article: Article; articles: Article[]; body: string }) {
  const { current, started } = useReading(article);
  const read = useRead().includes(article.id);
  const text = useRef<HTMLDivElement>(null);
  const topic = topics.find((item) => item.id === article.topic)!;
  const path = paths.find((item) => item.posts.includes(article.id));
  const nextId = path?.posts[path.posts.indexOf(article.id) + 1];
  const next = articles.find((item) => item.id === nextId);
  const more = related(article, articles, next ? 4 : 3).filter((item) => item.id !== nextId).slice(0, 3);

  useEffect(() => {
    const root = text.current!;
    const click = (event: MouseEvent) => {
      const button = (event.target as Element).closest('[data-copy]');
      if (!button) return;
      void copy(button.closest('figure')!.querySelector('code')!.textContent ?? '', 'Code copied');
    };
    root.addEventListener('click', click);
    return () => root.removeEventListener('click', click);
  }, []);

  const contents = article.sections.map((section, index) => <li key={section.id}><a href={`#${section.id}`} aria-current={index === current ? 'true' : undefined}>{section.title}</a></li>);

  return (
    <>
      <StickyLine article={article} current={current} shown={started} />
      <article className="article">
        <header className="wrap arthead">
          <Crumbs items={[['Topics', PATHS.topics], [topic.name, topicPath(topic.id)]]} />
          <h1>{article.title}</h1>
          <p className="lead">{article.excerpt}</p>
          <p className="meta">
            <span>{article.minutes} min read</span>
            <span>Published <time dateTime={article.date}>{longDate(article.date)}</time></span>
            {article.updated !== article.date && <span>Updated <time dateTime={article.updated}>{longDate(article.updated)}</time></span>}
            {article.checked > 0 && <a href={`${PATHS.guidelines}#checked-examples`}>{article.checked} checked {article.checked === 1 ? 'example' : 'examples'}</a>}
          </p>
          <ReadingLine article={article} current={current} />
        </header>
        <div className="wrap artgrid">
          <aside className="contents" aria-label="Contents"><h2>Contents</h2><ol>{contents}</ol></aside>
          <div className="artmain">
            <details className="contentsfold"><summary>Contents<Icon name="chevronDown" size={18} /></summary><ol>{contents}</ol></details>
            {/* The text is not sent again with the scripts: the browser keeps the HTML that came with the page. */}
            <div ref={text} id="article-body" className="prose" dangerouslySetInnerHTML={{ __html: body }} suppressHydrationWarning />
            <div className="artend">
              <Button look={read ? 'line' : 'main'} size={44} icon={read ? 'check' : 'bookmark'} aria-pressed={read} onClick={() => setRead(article.id, !read)}>{read ? 'Marked as read' : 'Mark as read'}</Button>
              <Button size={44} icon="link" onClick={() => copy(SITE.origin + postPath(article.id), 'Address copied')}>Copy the address</Button>
              <LinkButton size={44} icon="github" href={issueUrl(article.title)} target="_blank" rel="noopener">Report a mistake</LinkButton>
            </div>
          </div>
        </div>
      </article>
      <section className="wrap more" aria-labelledby="more-title">
        {next && path && (
          <a className="nextup" href={postPath(next.id)}>
            <span><span className="meta">Next in “{path.title}”</span><strong>{next.title}</strong></span><Icon name="arrowRight" size={28} />
          </a>
        )}
        <h2 id="more-title">Related articles</h2>
        <div className="cards">{more.map((item) => <ArticleCard key={item.id} article={item} />)}</div>
      </section>
    </>
  );
}
