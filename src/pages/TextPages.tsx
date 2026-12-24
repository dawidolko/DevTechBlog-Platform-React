/* The pages about the site itself: about, editorial guidelines, privacy, and the page for a wrong address. */
import type { ReactNode } from 'react';
import { ArticleCard } from '../components/ArticleCard';
import { Crumbs } from '../components/Crumbs';
import { Pulse } from '../components/Pulse';
import { LinkButton } from '../components/ui/Button';
import type { Article } from '../lib/model';
import { PATHS, SITE } from '../lib/site';

const Text = ({ here, title, lead, children }: { here: string; title: string; lead: string; children: ReactNode }) => (
  <div className="wrap page"><Crumbs items={[]} here={here} /><h1>{title}</h1><p className="lead">{lead}</p><div className="prose narrow">{children}</div></div>
);

export function AboutPage({ articles }: { articles: Article[] }) {
  const example = articles.find((article) => article.id === 'event-driven-architecture-node')!;
  const checked = articles.reduce((sum, article) => sum + article.checked, 0);
  return (
    <Text here="About" title="About DevPulse" lead="A small developer blog that is also an open source project. You can read it, take its code and correct it.">
      <h2 id="who">Who makes it</h2>
      <p>DevPulse is made and published by <a href={SITE.maker.url}>{SITE.maker.name}</a>, a full stack and AI developer from Poland. Articles are signed by the site. Earlier versions showed four invented authors; they were removed in version 2, because a reader should be able to trust what stands next to a text.</p>
      <h2 id="line">What the line means</h2>
      <p>The line you see on the home page and next to every article is measured from the text during the build. Each section is one beat. The longer the section, the taller the beat, and a section with code pulls the line below its base.</p>
      <figure className="linefigure"><Pulse article={example} height={120} /><figcaption>“{example.title}” has {example.sections.length} sections. The deepest dips are the sections with the most examples.</figcaption></figure>
      <p>It is a quick way to see what you are about to open: a long explanation, a set of short steps or a page full of code. Inside an article the same line shows how far you are.</p>
      <h2 id="numbers">The blog today</h2>
      <div className="tablebox" tabIndex={0} role="region" aria-label="Table: the blog today"><table><tbody>
        <tr><th scope="row">Articles</th><td>{articles.length}</td></tr>
        <tr><th scope="row">Words</th><td>{articles.reduce((sum, article) => sum + article.words, 0).toLocaleString('en-GB')}</td></tr>
        <tr><th scope="row">Examples run by tests</th><td>{checked}</td></tr>
        <tr><th scope="row">Trackers, adverts, accounts</th><td>none</td></tr>
      </tbody></table></div>
      <h2 id="built">How it is built</h2>
      <p>Articles are Markdown files. During the build React draws each page to a finished HTML file, so it can be read without scripts, and Shiki colours the code. The result is served from GitHub Pages. The <a href={SITE.repo}>repository</a> contains everything, including the tests that run the examples.</p>
      <h2 id="contact">Contact and corrections</h2>
      <p>The fastest way to report a mistake is <a href={`${SITE.repo}/issues`}>an issue in the repository</a>. You can also write to <a href={`mailto:${SITE.mail}`}>{SITE.mail}</a>. New articles are announced in the <a href={PATHS.feed}>RSS feed</a>; there is no newsletter.</p>
    </Text>
  );
}

export const GuidelinesPage = () => (
  <Text here="Editorial guidelines" title="Editorial guidelines" lead="What an article has to meet before it is published here, and what happens when it turns out to be wrong.">
    <h2 id="articles">What an article contains</h2>
    <ul>
      <li><strong>One question.</strong> The title says which, and the first paragraph starts to answer it.</li>
      <li><strong>A complete example.</strong> Files can be copied as they stand. Parts that were left out are named.</li>
      <li><strong>The price.</strong> Every technique has a section on when not to use it.</li>
      <li><strong>Sources.</strong> At the end, usually the documentation. Numbers from other people carry a link; numbers without one were measured for the article, and the text says how.</li>
    </ul>
    <h2 id="checked-examples">Checked examples</h2>
    <p>An example labelled “Checked” is taken out of the article by the test suite, run in Node.js and compared with the output printed below it. If they differ, the site is not published.</p>
    <p>Examples without the label were not run in this way. Usually they need a database, a cluster or an account, so they are written against the current documentation. If one of them does not work for you, please report it.</p>
    <h2 id="corrections">Corrections</h2>
    <p>A mistake is corrected in the article and the date of the update changes. The history of every text is public in the <a href={`${SITE.repo}/commits/main/src/data/articles`}>repository</a>.</p>
    <p>In December 2026 all articles from the first version were written again. They had been outlines with reading times that were too long, and some claims had no source.</p>
    <h2 id="write">Propose an article</h2>
    <ol>
      <li>Open <a href={`${SITE.repo}/issues/new`}>an issue</a> with the question the article answers and three sentences on what the reader will be able to do.</li>
      <li>After a yes, send the text as a pull request: one Markdown file and one entry in the list of articles.</li>
      <li>Mark examples that can run on their own, and add their output.</li>
      <li>Do not send advertising or text taken from somewhere else.</li>
    </ol>
    <h2 id="independence">Independence</h2>
    <p>There are no sponsored articles and no affiliate links. The two support links lead to the author’s pages at GitHub Sponsors and Buy Coffee and have no influence on the content.</p>
  </Text>
);

export const PrivacyPage = () => (
  <Text here="Privacy" title="Privacy" lead="The site has no accounts, no analytics, no advertising and no cookies. This page says what remains.">
    <h2 id="browser">What stays in your browser</h2>
    <div className="tablebox" tabIndex={0} role="region" aria-label="Table: data kept in the browser"><table>
      <thead><tr><th scope="col">What</th><th scope="col">Why</th><th scope="col">Name in local storage</th></tr></thead>
      <tbody>
        <tr><th scope="row">Light or dark theme</th><td>to open the next page in the same one</td><td><code>devpulse.theme</code></td></tr>
        <tr><th scope="row">Articles marked as read</th><td>to show the ticks</td><td><code>devpulse.read</code></td></tr>
        <tr><th scope="row">Accessibility settings</th><td>to keep the text size and contrast you chose</td><td><code>a11y-panel</code></td></tr>
        <tr><th scope="row">Pages you have opened</th><td>to read them without a connection</td><td>cache of the site</td></tr>
      </tbody>
    </table></div>
    <p>Nothing from this table is sent anywhere. Clearing the data of the site in your browser removes all of it.</p>
    <h2 id="search">Search</h2>
    <p>The search downloads a list of the articles once and looks through it on your device. What you type does not leave it.</p>
    <h2 id="hosting">What the hosting provider sees</h2>
    <p>The files are served by GitHub Pages. As with every web server, GitHub receives the IP address of a visitor and may store it for security. The <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a> describes it.</p>
    <h2 id="mail">When you write</h2>
    <p>An e-mail to <a href={`mailto:${SITE.mail}`}>{SITE.mail}</a> is used to answer you. Issues in the repository are public.</p>
    <p>Last changed on 24 December 2026.</p>
  </Text>
);

export const MissingPage = ({ articles }: { articles: Article[] }) => (
  <div className="wrap page">
    <h1>This page does not exist</h1>
    <p className="lead">The address may have a typing mistake, or the page was moved. Press / to search, or start with one of these.</p>
    <p className="missinglinks"><LinkButton look="main" size={44} href={PATHS.articles}>All articles</LinkButton><LinkButton size={44} href={PATHS.topics}>Topics</LinkButton></p>
    <div className="cards">{articles.slice(0, 3).map((article) => <ArticleCard key={article.id} article={article} as="h2" />)}</div>
  </div>
);
