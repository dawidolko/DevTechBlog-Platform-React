/* Footer: every page of the site, the feed, the install button of the web app and the two ways to support the author. */
import { topics } from '../data/topics';
import { PATHS, SITE, topicPath } from '../lib/site';
import { Logo } from './marks';
import { Button, LinkButton } from './ui/Button';
import { Icon } from './ui/Icon';

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap footgrid">
        <div className="footlead">
          <Logo />
          <p>Practical articles for developers. The code of the site and the text of every article are open.</p>
          <div className="footbuttons">
            <LinkButton icon="rss" href={PATHS.feed}>RSS feed</LinkButton>
            <Button icon="download" className="install" data-pwa-install="" aria-expanded="false">Install the app</Button>
          </div>
          <p className="hint" data-pwa-hint="" hidden>On an iPhone or iPad open the Share menu in Safari and choose Add to Home Screen.</p>
        </div>
        <nav aria-label="Topics"><h2>Topics</h2><ul className="two">{topics.map((topic) => <li key={topic.id}><a href={topicPath(topic.id)}>{topic.name}</a></li>)}</ul></nav>
        <nav aria-label="Site"><h2>Site</h2><ul>
          <li><a href={PATHS.articles}>All articles</a></li><li><a href={PATHS.topics}>All topics</a></li><li><a href={PATHS.paths}>Reading paths</a></li><li><a href={PATHS.about}>About</a></li><li><a href={PATHS.guidelines}>Editorial guidelines</a></li><li><a href={PATHS.privacy}>Privacy</a></li>
        </ul></nav>
        <div><h2>Support the author</h2><ul>
          <li><a href={SITE.sponsors} target="_blank" rel="noopener"><Icon name="heart" size={18} />GitHub Sponsors<span className="sr"> (opens in a new tab)</span></a></li>
          <li><a href={SITE.coffee} target="_blank" rel="noopener"><Icon name="coffee" size={18} />Buy Coffee<span className="sr"> (opens in a new tab)</span></a></li>
          <li><a href={SITE.repo} target="_blank" rel="noopener"><Icon name="github" size={18} />Source code<span className="sr"> (opens in a new tab)</span></a></li>
        </ul></div>
      </div>
      <div className="wrap footend"><p>Made by <a href={SITE.maker.url}>{SITE.maker.name}</a>. MIT licence.</p></div>
    </footer>
  );
}
