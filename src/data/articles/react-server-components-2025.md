React Server Components run on the server and send their finished output to the browser. The code of the component itself never gets there. That one property explains most of what they are good for, and most of the errors people meet in the first week.

This guide uses the Next.js App Router in the examples, because that is where most teams meet Server Components. The rules about what crosses the boundary come from React and apply to other frameworks too.

## What a Server Component is

A Server Component is a component without a browser life. It can be `async`, it can read a file or query a database, and it renders once per request or once per build. The result travels to the browser as a serialized tree, called the RSC payload, and React places it in the page.

It has no state, no effects and no event handlers, because there is nothing in the browser to run them. Without them it also adds nothing to the JavaScript bundle. A date library or a Markdown parser used only here costs the reader zero kilobytes of script.

One thing is easy to mix up: this is not the same as server rendering. Classic server rendering makes HTML on the server and then sends the component code as well, so the page can hydrate. A Server Component skips the second part. Client Components are still rendered to HTML on the server for the first load and hydrated after it.

## Server or Client: how to choose

Start on the server and move to the client when a component needs something only a browser has.

| The component needs | Where it belongs |
| --- | --- |
| Data from a database or an internal API | Server |
| A secret, such as an API key | Server |
| A large library that only produces markup | Server |
| `useState`, `useEffect` or a custom hook with them | Client |
| `onClick`, `onChange` and other handlers | Client |
| `localStorage`, geolocation, `window` | Client |

In the App Router, pages and layouts are Server Components by default. A file becomes part of the client bundle when it starts with `'use client'` or when it is imported by a file that does.

## The boundary, and why it should sit low

`'use client'` does not mark one component. It marks a door: everything that file imports goes through to the browser with it. If you put the directive at the top of a page, the whole page is back in the bundle.

So the directive belongs on the smallest interactive piece. Here the product page stays on the server and only the button is shipped:

```tsx title="app/products/[id]/page.tsx"
import { AddToCart } from './add-to-cart';
import { getProduct } from '@/lib/products';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);

  return (
    <article>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <AddToCart productId={product.id} />
    </article>
  );
}
```

```tsx title="app/products/[id]/add-to-cart.tsx"
'use client';

import { useState } from 'react';

export function AddToCart({ productId }: { productId: string }) {
  const [added, setAdded] = useState(false);

  async function add() {
    const response = await fetch('/api/cart', { method: 'POST', body: JSON.stringify({ productId }) });
    setAdded(response.ok);
  }

  return <button onClick={add}>{added ? 'In the cart' : 'Add to cart'}</button>;
}
```

Notice what is passed: an id, not the whole product. Props that cross the boundary are written into the page, so an unused `costPrice` field on that object would be readable by anybody who opens the source.

## Put server content inside a client component

A Client Component cannot import a Server Component. It can receive one. Pass it as `children` and the server renders it first:

```tsx title="app/page.tsx"
import { Drawer } from './drawer';
import { Cart } from './cart';

export default function Page() {
  return (
    <Drawer label="Cart">
      <Cart />
    </Drawer>
  );
}
```

`Drawer` is a Client Component that opens and closes. `Cart` is a Server Component that reads the database. The drawer never sees the code of the cart, only its result. The same trick keeps a theme or session provider from pulling the whole application into the bundle.

## Mistakes that cost the most time

- **Fetching in a chain.** Three `await` lines one after another wait three times. Start the requests together with `Promise.all`, or give each slow part its own component inside `Suspense` so the rest of the page is not held back.
- **Passing a function as a prop.** Only serializable values cross the boundary: strings, numbers, plain objects, arrays, dates, promises. An ordinary function does not. A Server Function marked with `'use server'` does, because React passes a reference to it.
- **Leaking a server module.** Add `import 'server-only'` to files that read secrets. If a client file imports one by accident, the build stops instead of the secret leaving.
- **Trusting Server Functions.** Each of them is a public endpoint. Check the session and validate the input inside, exactly as in an API route.
- **Reaching for context.** Server Components cannot read React context. Pass props, or call the data function again where it is needed. `cache()` from React removes the repeated work within one request.

## Keep it patched

On 3 December 2025 the React team published CVE-2025-55182, a critical flaw in the packages that decode requests for Server Functions. It allowed code to be run on the server without signing in, with the highest possible score of 10.0. It affected the `react-server-dom-*` packages in versions 19.0, 19.1.0, 19.1.1 and 19.2.0, and the frameworks that include them. The first fixes were 19.0.1, 19.1.2 and 19.2.1; further problems of the same family were fixed in the weeks after.

If you run an application from that time, check the version of the framework first and rotate the secrets the server could read if it was exposed. A site exported to static files, without a server, was not affected.

## When it is not worth it

An internal panel behind a login, where every screen is a form or a live table, gains little. Most of it would be Client Components anyway, and a plain single-page application with a good API is easier to reason about. Server Components pay off on pages that are read more than they are operated: shops, documentation, dashboards with a lot of data and little input.

## Common questions

### Do Server Components replace Client Components?

No. They are two halves of one tree. A typical page is a Server Component with a few small Client Components in the places where somebody clicks or types.

### Does "use client" mean the component is not rendered on the server?

It is still rendered to HTML on the server during the first load. The directive says that its code is also sent to the browser, so it can hydrate and react to events.

### Can I use Server Components without Next.js?

Yes, with a framework or bundler that supports them, such as React Router, Waku or Parcel. React itself does not ship a ready server for them.

## Sources

- [React: Server Components](https://react.dev/reference/rsc/server-components)
- [Next.js: Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [React: Critical security vulnerability in React Server Components](https://react.dev/blog/2025/12/03/critical-security-vulnerability-in-react-server-components)
