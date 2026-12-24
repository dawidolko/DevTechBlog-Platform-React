/* Reading paths as numbered steps. Articles marked as read are ticked, so the list also shows how far the reader is. */
import { paths } from '../data/paths';
import type { Article } from '../lib/model';
import { postPath } from '../lib/site';
import { useRead } from '../lib/store';
import { Icon } from './ui/Icon';

export function PathList({ articles, limit, as: Heading = 'h3' }: { articles: Article[]; limit?: number; as?: 'h2' | 'h3' }) {
  const read = useRead();
  return (
    <div className="paths">
      {paths.slice(0, limit).map((path) => {
        const steps = path.posts.map((id) => articles.find((article) => article.id === id)!);
        const done = steps.filter((article) => read.includes(article.id)).length;
        return (
          <section key={path.id} id={path.id} className="path" aria-labelledby={`${path.id}-title`}>
            <div>
              <Heading id={`${path.id}-title`}>{path.title}</Heading>
              <p>{path.reason}</p>
              <p className="meta"><span>{steps.length} articles</span><span>{steps.reduce((sum, article) => sum + article.minutes, 0)} min</span>{done > 0 && <span className="readmark">{done} read</span>}</p>
            </div>
            <ol>
              {steps.map((article) => (
                <li key={article.id} className={read.includes(article.id) ? 'done' : ''}>
                  <span className="stop">{read.includes(article.id) && <><Icon name="check" size={16} /><span className="sr">Read: </span></>}</span>
                  <a href={postPath(article.id)}>{article.title}</a><span className="time">{article.minutes} min</span>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
