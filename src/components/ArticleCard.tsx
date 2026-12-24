/* An article in a list: its pulse line as the picture, title, summary and the facts a reader chooses by. */
import { topics } from '../data/topics';
import type { Article } from '../lib/model';
import { longDate, postPath } from '../lib/site';
import { useRead } from '../lib/store';
import { Pulse } from './Pulse';
import { Icon } from './ui/Icon';

export function ArticleCard({ article, as: Heading = 'h3', row }: { article: Article; as?: 'h2' | 'h3'; row?: boolean }) {
  const read = useRead().includes(article.id);
  const topic = topics.find((item) => item.id === article.topic)!;
  return (
    <article className={`card${row ? ' row' : ''}`}>
      <Pulse article={article} height={row ? 96 : 104} />
      <div>
        <p className="meta"><span>{topic.name}</span><span>{article.minutes} min</span>{read && <span className="readmark"><Icon name="check" size={16} />Read</span>}</p>
        <Heading><a href={postPath(article.id)}>{article.title}</a></Heading>
        <p className="cardtext">{article.excerpt}</p>
        <p className="meta small"><span>Published <time dateTime={article.date}>{longDate(article.date)}</time></span>{article.checked > 0 && <span>{article.checked} checked {article.checked === 1 ? 'example' : 'examples'}</span>}</p>
      </div>
    </article>
  );
}
