/* Chooses the page for the data that came with the document and puts the header, footer and notices around it. */
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Notices } from './components/Notices';
import type { PageData } from './lib/page';
import { ArticlePage } from './pages/ArticlePage';
import { HomePage } from './pages/HomePage';
import { ArticlesPage, PathsPage, TopicPage, TopicsPage } from './pages/ListPages';
import { AboutPage, GuidelinesPage, MissingPage, PrivacyPage } from './pages/TextPages';

function Page({ data, body = '' }: { data: PageData; body?: string }) {
  const { view, articles } = data;
  switch (view.kind) {
    case 'home': return <HomePage articles={articles} />;
    case 'articles': return <ArticlesPage articles={articles} />;
    case 'topics': return <TopicsPage articles={articles} />;
    case 'topic': return <TopicPage id={view.id} articles={articles} />;
    case 'paths': return <PathsPage articles={articles} />;
    case 'about': return <AboutPage articles={articles} />;
    case 'guidelines': return <GuidelinesPage />;
    case 'privacy': return <PrivacyPage />;
    case 'article': return <ArticlePage article={articles.find((article) => article.id === view.id)!} articles={articles} body={body} />;
    case 'missing': return <MissingPage articles={articles} />;
  }
}

export function App({ data, body }: { data: PageData; body?: string }) {
  return (
    <>
      <a className="skip" href="#main-content">Skip to the content</a>
      <Header data={data} />
      <main id="main-content" tabIndex={-1}><Page data={data} body={body} /></main>
      <Footer />
      <Notices />
    </>
  );
}
