/* Home page: the pulse line of all articles, the newest ones, the topics and the reading paths. */
import { ArticleCard } from '../components/ArticleCard';
import { HeroPulse } from '../components/HeroPulse';
import { TOPIC_ICONS } from '../components/marks';
import { PathList } from '../components/PathList';
import { LinkButton } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { topics } from '../data/topics';
import { inTopic } from '../lib/list';
import type { Article } from '../lib/model';
import { PATHS, topicPath } from '../lib/site';

export function HomePage({ articles }: { articles: Article[] }) {
  return (
    <>
      <section className="hero">
        <div className="wrap"><h1>Articles for developers who build with React, TypeScript and Node.js</h1></div>
        <HeroPulse articles={articles} />
      </section>
      <section className="wrap block" aria-labelledby="new">
        <div className="blockhead"><h2 id="new">New articles</h2><LinkButton look="quiet" after="arrowRight" href={PATHS.articles}>All {articles.length} articles</LinkButton></div>
        <div className="cards">{articles.slice(0, 6).map((article) => <ArticleCard key={article.id} article={article} />)}</div>
      </section>
      <section className="band" aria-labelledby="topics">
        <div className="wrap block">
          <h2 id="topics">Topics</h2>
          <ul className="topiclist">
            {topics.map((topic) => (
              <li key={topic.id}><a href={topicPath(topic.id)}><Icon name={TOPIC_ICONS[topic.id]} size={28} /><span><strong>{topic.name}</strong><span>{topic.line}</span></span><span className="amount">{articles.filter((article) => inTopic(article, topic.id)).length}</span></a></li>
            ))}
          </ul>
        </div>
      </section>
      <section className="wrap block" aria-labelledby="paths">
        <div className="blockhead"><h2 id="paths">Reading paths</h2><LinkButton look="quiet" after="arrowRight" href={PATHS.paths}>All reading paths</LinkButton></div>
        <PathList articles={articles} limit={2} />
      </section>
      <section className="wrap block promise" aria-labelledby="promise">
        <h2 id="promise">Examples that were run</h2>
        <div>
          <p>An example with the label “Checked” is a complete program. The test suite of this site runs it and compares what it prints with the output shown in the article, each time the site is published.</p>
          <p>Facts come with a link to their source, usually the documentation. When something changes, the article is corrected and gets a new date.</p>
          <LinkButton after="arrowRight" href={PATHS.guidelines}>How articles are made</LinkButton>
        </div>
      </section>
    </>
  );
}
