/* Takes over the page drawn on the server, then adds the shared widgets. */
import { hydrateRoot } from 'react-dom/client';
import { App } from './App';
import { addWidgets, returnFocus } from './components/widgets';
import type { PageData } from './lib/page';
import './styles/index.css';

/* The first version used addresses such as /#/post/<id>. Links to them still work. */
const old = /^#\/(post\/[a-z0-9-]+|privacy|guidelines)\/?$/.exec(location.hash);
if (old) location.replace(`/${old[1]}/`);

const root = document.getElementById('root')!;
const data = JSON.parse(document.getElementById('page-data')!.textContent!) as PageData;
/* The text of an article is long and does not change, so it is read from the page instead of being sent a second time. */
const body = document.getElementById('article-body')?.innerHTML;

hydrateRoot(root, <App data={data} body={body} />);
requestIdleCallback?.(addWidgets) ?? setTimeout(addWidgets, 200);
returnFocus();
