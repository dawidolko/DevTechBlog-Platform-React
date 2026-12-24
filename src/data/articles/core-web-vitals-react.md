Core Web Vitals are three measurements of how a page feels to the person using it. Google collects them from real visits in Chrome, and a page passes when 75% of visits are good in each of the three.

| Metric | What it measures | Good |
| --- | --- | --- |
| LCP, Largest Contentful Paint | when the main content appears | 2.5 s or less |
| INP, Interaction to Next Paint | how fast the page reacts to a click or a key | 200 ms or less |
| CLS, Cumulative Layout Shift | how much the content jumps | 0.1 or less |

About search: Google says that good values match what its ranking systems want to reward. They do not replace a useful answer on the page. Treat them as something you do for readers, with search as a bonus.

## Measure real visits before you change anything

Lighthouse runs one visit on one simulated device. It is a good tool for finding causes and a poor one for deciding whether there is a problem. It also cannot measure INP, because nobody clicks during the test.

Look at the field data in Search Console or PageSpeed Insights first. A small site may have none, because there are too few visits. Then collect your own with the `web-vitals` package:

```ts title="vitals.ts"
import { onCLS, onINP, onLCP } from 'web-vitals/attribution';

function send(metric: { name: string; value: number; rating: string }) {
  navigator.sendBeacon('/api/vitals', JSON.stringify({
    name: metric.name,
    value: Math.round(metric.value * 1000) / 1000,
    rating: metric.rating,
    page: location.pathname,
  }));
}

onLCP(send);
onINP(send);
onCLS(send);
```

The `attribution` build also tells you which element was the largest, or which handler was slow. That saves hours of guessing.

## LCP: get the main content into the first response

A React application rendered only in the browser has a hard limit. The browser downloads an empty page, then the script, then runs it, then asks for data, and only then for the picture. Each step waits for the one before.

In order of effect:

1. **Send HTML with content in it.** Static generation or server rendering removes most of the chain. For a page that rarely changes, build it ahead of time.
2. **Let the browser find the main picture early.** A picture set by CSS or inserted by a script is found late. Use an `img` in the HTML with `fetchPriority="high"`.
3. **Never lazy-load the main picture.** `loading="lazy"` is for things below the first screen.
4. **Send a picture of the right size**, in AVIF or WebP, with `srcSet` and `sizes`.

```tsx title="Hero.tsx"
export function Hero() {
  return (
    <img
      src="/hero-1280.avif"
      srcSet="/hero-640.avif 640w, /hero-1280.avif 1280w, /hero-1920.avif 1920w"
      sizes="100vw"
      width={1280}
      height={720}
      alt="The dashboard with this week's orders"
      fetchPriority="high"
    />
  );
}
```

Use it for one picture on a page. If everything has high priority, nothing has.

## INP: let the browser paint before the heavy work

INP looks at the whole visit and reports roughly the slowest reaction. The usual cause in React is a state change near the top of the tree that renders everything below it while the reader waits for a letter to show up in a field.

First make the work smaller. Move the state down to the component that uses it, show 50 rows instead of 5000, or draw only the visible ones. If you use the React Compiler, it skips many needless renders for you.

Then mark what can wait. `useDeferredValue` lets the field update at once and renders the list right after, interrupting that work when the next key comes:

```tsx title="ProductSearch.tsx"
import { useDeferredValue, useState } from 'react';
import { ProductList } from './ProductList';

export function ProductSearch() {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  return (
    <>
      <label>
        Search products
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div style={{ opacity: query === deferredQuery ? 1 : 0.6 }}>
        <ProductList query={deferredQuery} />
      </div>
    </>
  );
}
```

`ProductList` has to be wrapped in `memo`, or compiled, for this to help. Otherwise it renders with the first update anyway. And this is not a debounce: it does not wait a fixed time and it does not reduce the number of requests to a server.

A long loop outside React needs a break by hand. Put `await scheduler.yield()` inside it where the browser supports that, or move the work to a Web Worker.

## CLS: reserve the space

Things jump for four reasons, and each has a plain fix:

- **Pictures without dimensions.** Write `width` and `height`. The browser works out the ratio before the file arrives.
- **Content that loads later.** Give the placeholder the height of the finished content. A spinner of 40 pixels replaced by a table of 600 is the classic case.
- **Banners inserted at the top.** Lay them over the page or keep a place for them.
- **A web font with other proportions.** Adjust the fallback with `size-adjust` so the lines break in the same places.

Movement within half a second after a click does not count, so opening a menu is fine.

## A weekend plan

1. **Friday evening:** write down the field values of the five most visited pages and the worst metric of each.
2. **Saturday:** fix the main picture and the missing dimensions. They are small changes with a visible effect.
3. **Sunday:** split code by route with `React.lazy`, find the slowest interaction in the Performance panel and repair that one.
4. **Four weeks later:** read the field data again. It covers the last 28 days, so an improvement shows up slowly.

Not every page will be green after two days. An application rendered in the browser with a slow API behind it needs a change of architecture for LCP, and it is better to know that than to polish around it.

## Common questions

### Does a Lighthouse score of 100 mean good Core Web Vitals?

No. Lighthouse is one laboratory visit. Core Web Vitals come from real visits on real phones and networks, and they include INP, which Lighthouse does not measure.

### What replaced FID?

INP replaced First Input Delay in March 2024. FID measured only the wait before the first event, INP looks at all interactions up to the next paint.

### Is React too slow for good results?

No. Most failures come from what surrounds it: an empty first response, large pictures and too much script on every page.

## Sources

- [web.dev: Web Vitals](https://web.dev/articles/vitals)
- [Google Search Central: Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [React: useDeferredValue](https://react.dev/reference/react/useDeferredValue)
- [web-vitals library](https://github.com/GoogleChrome/web-vitals)
