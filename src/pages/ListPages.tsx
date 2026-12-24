/* The pages that lead to articles: the full list with filters, the topics, one topic, and the reading paths. */
import { useEffect, useState } from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { Crumbs } from '../components/Crumbs';
import { TOPIC_ICONS } from '../components/marks';
import { PathList } from '../components/PathList';
import { Button, LinkButton } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { Select } from '../components/ui/Select';
import { paths } from '../data/paths';
import { topics } from '../data/topics';
import type { TopicId } from '../data/types';
import { DEFAULT_LIST, inTopic, listed, listQuery, ORDERS, parseList, type ListState } from '../lib/list';
import type { Article } from '../lib/model';
import { PATHS, topicPath } from '../lib/site';
import { useRead } from '../lib/store';

export function ArticlesPage({ articles }: { articles: Article[] }) {
  const read = useRead();
  const [state, setState] = useState(DEFAULT_LIST);
  // The address is known only in the browser, so filters from it are applied after the page has been taken over.
  useEffect(() => {
    const apply = () => setState(parseList(location.search, topics.map((topic) => topic.id)));
    apply();
    addEventListener('popstate', apply);
    return () => removeEventListener('popstate', apply);
  }, []);
  const change = (part: Partial<ListState>) => {
    const next = { ...state, ...part };
    setState(next);
    history.replaceState(null, '', location.pathname + listQuery(next));
  };
  const shown = listed(articles, state, read);

  return (
    <div className="wrap page">
      <Crumbs items={[]} here="Articles" />
      <h1>All developer articles</h1>
      <div className="toolbar">
        <div className="chips" role="group" aria-label="Topic">
          <button type="button" className="chip" aria-pressed={!state.topic} onClick={() => change({ topic: '' })}>All<span>{articles.length}</span></button>
          {topics.map((topic) => <button key={topic.id} type="button" className="chip" aria-pressed={state.topic === topic.id} onClick={() => change({ topic: state.topic === topic.id ? '' : topic.id })}>{topic.name}<span>{articles.filter((article) => inTopic(article, topic.id)).length}</span></button>)}
        </div>
        <div className="toolend">
          <label className="switch"><input type="checkbox" role="switch" checked={state.unread} onChange={(event) => change({ unread: event.target.checked })} /><span className="track" aria-hidden="true" />Only unread</label>
          <Select label="Order" value={state.order} options={ORDERS} onChange={(order) => change({ order })} />
        </div>
      </div>
      <p className="sr" role="status">{shown.length} articles shown</p>
      {shown.length
        ? <div className="rows">{shown.map((article) => <ArticleCard key={article.id} article={article} as="h2" row />)}</div>
        : <div className="empty"><h2>You have read them all</h2><p>There is no unread article in this view.</p><Button look="main" onClick={() => change(DEFAULT_LIST)}>Show all articles</Button></div>}
    </div>
  );
}

export function TopicsPage({ articles }: { articles: Article[] }) {
  return (
    <div className="wrap page">
      <Crumbs items={[]} here="Topics" />
      <h1>Programming topics on DevPulse</h1>
      <p className="lead">Each topic has a short introduction, the terms worth knowing and all articles that touch it.</p>
      <div className="topicgrid">
        {topics.map((topic) => (
          <section key={topic.id} aria-labelledby={`t-${topic.id}`}>
            <h2 id={`t-${topic.id}`}><a href={topicPath(topic.id)}><Icon name={TOPIC_ICONS[topic.id]} size={26} />{topic.name}</a></h2>
            <p>{topic.intro[0]}</p>
            <ul>{articles.filter((article) => article.topic === topic.id).map((article) => <li key={article.id}><a href={`/post/${article.id}/`}>{article.title}</a></li>)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}

export function TopicPage({ id, articles }: { id: TopicId; articles: Article[] }) {
  const topic = topics.find((item) => item.id === id)!;
  const own = articles.filter((article) => article.topic === id);
  const others = articles.filter((article) => article.topic !== id && article.also.includes(id));
  const path = paths.find((item) => own.some((article) => item.posts.includes(article.id)));
  return (
    <div className="wrap page">
      <Crumbs items={[['Topics', PATHS.topics]]} here={topic.name} />
      <h1>{topic.heading}</h1>
      <div className="topichead">
        <div className="topicintro">{topic.intro.map((text) => <p key={text}>{text}</p>)}</div>
        <section className="terms" aria-labelledby="terms"><h2 id="terms">Terms worth knowing</h2><dl>{topic.terms.map(([term, meaning]) => <div key={term}><dt>{term}</dt><dd>{meaning}</dd></div>)}</dl></section>
      </div>
      <div className="rows">{own.map((article) => <ArticleCard key={article.id} article={article} as="h2" row />)}</div>
      {others.length > 0 && <section aria-labelledby="also" className="also"><h2 id="also">Also about {topic.name}</h2><div className="cards">{others.map((article) => <ArticleCard key={article.id} article={article} />)}</div></section>}
      {path && <p className="pathhint">These articles are part of a reading path. <LinkButton look="quiet" after="arrowRight" href={`${PATHS.paths}#${path.id}`}>{path.title}</LinkButton></p>}
    </div>
  );
}

export function PathsPage({ articles }: { articles: Article[] }) {
  return (
    <div className="wrap page">
      <Crumbs items={[]} here="Reading paths" />
      <h1>Learning paths for developers</h1>
      <p className="lead">Articles that make sense one after another. Mark an article as read at its end and it gets a tick here. The marks stay in this browser.</p>
      <PathList articles={articles} as="h2" />
    </div>
  );
}
