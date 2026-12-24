# Search plan

One page answers one intent. The blog is in English only, so there is one language and no `hreflang`. Titles and descriptions of articles live in `src/data/posts.ts`, those of topics in `src/data/topics.ts` and the rest in `src/server/index.ts`. `tests/content.test.ts` keeps titles under 60 characters and descriptions under 155, and `scripts/check-export.mjs` reads the built pages.

The phrases were chosen by reading what people type for these subjects, not from a paid keyword tool, so they carry no volumes. Search Console should decide the next changes.

## Rules

- The phrase comes first in the title and stands in the single `h1`.
- Every page is a finished HTML file: text, links and structured data are there without scripts.
- Structured data says only what a visitor can see: `WebSite`, `Blog` and `Organization` on the home page, `BlogPosting` on articles, `FAQPage` where an article ends with questions, `CollectionPage` with `ItemList` on lists, `DefinedTermSet` on topics, `BreadcrumbList` below the home page.
- An article is signed by DevPulse as the publisher. It carries the day it was published and the day of the last real change; the second date is also `lastmod` in the sitemap.
- Every page has a canonical address and its own 1200 x 630 picture drawn from its own pulse line (`npm run images og`).
- `sitemap.xml`, `robots.txt`, `rss.xml` and `llms.txt` are written during the build from the same list of pages.
- No orphans: an article is linked from the list, its topics, its reading path and three related articles.
- Addresses of the nine older articles did not change, so there is nothing to redirect. An article that changes its `id` needs a redirect page.

## Pages

| Address | Intent | Phrases | Title | Description |
| --- | --- | --- | --- | --- |
| `/` | check the brand, browse | developer blog, programming blog react typescript node.js | Developer blog: React, TypeScript, Node.js &#124; DevPulse | Practical articles on React, TypeScript, Node.js, Docker, Kubernetes, system design and AI. Working examples, no sign-up and an RSS feed. |
| `/articles/` | browse | developer articles, programming articles by topic | All developer articles by topic and length &#124; DevPulse | Every article on DevPulse in one list. Filter by topic, sort by reading time and hide the ones you have read. React, Node.js, Docker, AI and more. |
| `/topics/` | browse | programming topics | Programming topics: from React to careers &#124; DevPulse | Eight topics with short introductions and the terms worth knowing: React, TypeScript, Node.js, DevOps, system design, AI, performance and career. |
| `/topics/react/` | learn | react articles | React articles: components, servers, speed &#124; DevPulse | Articles on React: Server and Client Components, fast pages, and shipping a React app in a small container. Examples you can copy. |
| `/topics/typescript/` | learn | typescript articles, typescript examples | TypeScript articles with tested examples &#124; DevPulse | TypeScript explained on short programs that run: the satisfies operator, standard decorators, inference and where types stop helping. |
| `/topics/nodejs/` | learn | node.js articles, node.js in production | Node.js articles for production services &#124; DevPulse | Node.js in production: graceful shutdown, small images, events and queues, and command-line tools. Working code and the reasons behind it. |
| `/topics/devops/` | learn | devops for developers, docker and kubernetes for developers | DevOps for developers: Docker, Kubernetes &#124; DevPulse | Docker and Kubernetes from the side of the person who writes the application: small images, a local cluster, probes and safe deployments. |
| `/topics/system-design/` | learn | system design patterns, system design trade-offs | System design: patterns and trade-offs &#124; DevPulse | System design for working developers: events, the outbox, read models, search for language models and how to propose a design to a team. |
| `/topics/ai/` | learn | building with llms, ai for developers | AI for developers: building with LLMs &#124; DevPulse | Building with language models: a code review tool in Node.js and retrieval that finds the right passage. How to measure it, cost and limits. |
| `/topics/web-performance/` | learn | web performance articles | Web performance articles for developers &#124; DevPulse | Faster pages step by step: Core Web Vitals from real visits, less script with Server Components, and which change has the largest effect. |
| `/topics/career/` | learn | developer career, feedback for developers | Developer career: reviews and feedback &#124; DevPulse | The part of the work between people: code review comments, technical proposals and feedback, with texts you can copy and change. |
| `/reading-paths/` | plan learning | learning path for developers | Learning paths for developers: what to read &#124; DevPulse | Five short learning paths: a Node.js service in production, a faster React app, better TypeScript, language models and teamwork, with reading times. |
| `/post/graceful-shutdown-nodejs/` | solve a problem | graceful shutdown node.js, node.js sigterm | Graceful shutdown in Node.js with SIGTERM &#124; DevPulse | How to handle SIGTERM in Node.js: stop new connections, finish requests, close the database. With Docker and Kubernetes settings and a tested example. |
| `/post/typescript-satisfies-operator/` | learn, solve a problem | typescript satisfies, satisfies operator, satisfies vs as | TypeScript satisfies operator with examples &#124; DevPulse | What satisfies does in TypeScript, how it differs from an annotation and from as, how to use it with as const, and when a plain annotation is better. |
| `/post/code-review-comments/` | learn | code review comments, how to write code review comments | How to write good code review comments &#124; DevPulse | Labels that show how serious a comment is, examples before and after, the order in which to read a change, and a pull request template to copy. |
| `/post/react-server-components-2025/` | learn | react server components, server vs client components | React Server Components: a practical guide &#124; DevPulse | What React Server Components are, when to use a Client Component instead, where to put "use client", common mistakes and the security fix to check. |
| `/post/typescript-5-decorators/` | learn | typescript 5 decorators, typescript decorators example | TypeScript 5 decorators with examples &#124; DevPulse | Standard decorators in TypeScript 5: how they differ from experimentalDecorators, tested patterns for logging and validation, and when not to switch. |
| `/post/building-ai-powered-cli/` | build a thing | ai code review cli, node.js cli claude | Build an AI code review CLI in Node.js &#124; DevPulse | Step by step: a Node.js command-line tool that sends a git diff to Claude and prints a review. Prompts, streaming, secrets, cost and how to test it. |
| `/post/docker-multi-stage-builds/` | solve a problem | docker multi-stage build node.js, small node docker image | Docker multi-stage builds for Node.js &#124; DevPulse | Dockerfiles for Node.js and React that leave the build tools behind, with measured image sizes: slim, Alpine, distroless and nginx compared. |
| `/post/event-driven-architecture-node/` | learn | event-driven architecture node.js, redis streams node.js, outbox pattern | Event-driven architecture in Node.js &#124; DevPulse | Redis Streams, idempotent consumers, the outbox, event sourcing and CQRS in Node.js: what each pattern solves, what it costs and where to start. |
| `/post/core-web-vitals-react/` | solve a problem | core web vitals react, improve lcp inp react | Core Web Vitals in React: LCP, INP, CLS &#124; DevPulse | How to improve LCP, INP and CLS in a React app: measure real visits, load the main picture early, keep typing fast and stop layout shifts. |
| `/post/kubernetes-dev-workflow/` | solve a problem | local kubernetes development, k3d tilt | Local Kubernetes with k3d and Tilt &#124; DevPulse | A local Kubernetes cluster for developers: k3d, a registry, Tilt with live update, a debugger for Node.js and commands for a pod that does not start. |
| `/post/senior-engineer-communication/` | learn | communication for software engineers, technical proposal template | Communication for software engineers &#124; DevPulse | Proposals on one page, opinions at 30, 60 and 90 percent, and feedback people can use. Three frameworks for engineers, each with a text to copy. |
| `/post/rag-patterns-production/` | learn | rag in production, hybrid search rag, rag evaluation | RAG in production: patterns that matter &#124; DevPulse | Retrieval-augmented generation that people can rely on: measuring recall, chunking, hybrid search with rank fusion, reranking, sources and permissions. |
| `/about/` | check the brand | devpulse blog (brand) | About DevPulse, an open source developer blog | Who makes DevPulse, how the pulse line is drawn from the articles, how the site is built and how to report a mistake or suggest a topic. |
| `/guidelines/` | check the brand | none, a page of trust | Editorial guidelines: how articles are made &#124; DevPulse | How DevPulse articles are written, which examples are run by tests, how sources and corrections are handled, and how to propose an article. |
| `/privacy/` | check the brand | none, a page of trust | Privacy: no accounts, no trackers, no cookies &#124; DevPulse | DevPulse has no accounts, no analytics and no cookies. What the site keeps in your browser, what the hosting provider sees and how to remove it. |

The page for a missing address (`404.html`) is `noindex` and stays out of the sitemap.

## What to write next

Subjects that fit the present topics and have no page yet: testing with the runner built into Node.js, transactions and retries in PostgreSQL, forms in React without a library, reading a flame graph. Add one only with an example that runs or a source that can be opened.
