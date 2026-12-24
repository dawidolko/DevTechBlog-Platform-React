/* The eight topics of the blog with the text of their pages. */
import type { Topic } from './types.ts';

export const topics: Topic[] = [
  {
    id: 'react', name: 'React', heading: 'React articles and guides',
    seoTitle: 'React articles: components, servers, speed | DevPulse',
    description: 'Articles on React: Server and Client Components, fast pages, and shipping a React app in a small container. Examples you can copy.',
    line: 'Server Components, fast pages, shipping an app',
    intro: [
      'React itself is small. The questions that take time start around it: what runs on the server and what in the browser, how much script a page may carry, and how the finished application gets to people.',
      'The articles here deal with those decisions. They assume you have written a few components and know what state and props are. Start with Server Components if you use a framework such as Next.js, and with Core Web Vitals if your application already works and feels slow.',
    ],
    terms: [
      ['Server Component', 'A component that runs only on the server. The browser receives its result, never its code.'],
      ['Hydration', 'React connecting event handlers to HTML that came ready from the server.'],
      ['Suspense', 'A boundary that shows a placeholder while the part inside is still waiting for data or code.'],
      ['React Compiler', 'A build step that adds memoization, so components skip needless renders without useMemo written by hand.'],
    ],
  },
  {
    id: 'typescript', name: 'TypeScript', heading: 'TypeScript articles with tested examples',
    seoTitle: 'TypeScript articles with tested examples | DevPulse',
    description: 'TypeScript explained on short programs that run: the satisfies operator, standard decorators, inference and where types stop helping.',
    line: 'satisfies, decorators, inference',
    intro: [
      'Good types find a mistake while you are still in the file where you made it. Bad ones take an afternoon and find nothing. The difference is usually in how much the compiler is allowed to work out by itself.',
      'Each article takes one feature of the language and shows it on programs of a few lines. The examples marked as checked are run by the test suite of this site, so what you copy does what the text says.',
    ],
    terms: [
      ['Inference', 'The compiler working out a type from the value, without an annotation.'],
      ['Widening', 'A precise type such as "red" becoming a general one such as string.'],
      ['Narrowing', 'A general type becoming precise after a check such as typeof or in.'],
      ['Type stripping', 'Running a TypeScript file by removing its types. Node.js does this without a build step.'],
    ],
  },
  {
    id: 'nodejs', name: 'Node.js', heading: 'Node.js articles for services in production',
    seoTitle: 'Node.js articles for production services | DevPulse',
    description: 'Node.js in production: graceful shutdown, small images, events and queues, and command-line tools. Working code and the reasons behind it.',
    line: 'Shutdown, images, queues, command-line tools',
    intro: [
      'Writing an endpoint in Node.js takes minutes. Running it for a year takes attention to things a tutorial leaves out: what happens during a deployment, what happens when a message arrives twice, how large the image is and who gets the signal to stop.',
      'These articles cover that second part. If you are about to put your first service into production, read about shutdown and images first. The article on events is for the moment when one request has started to do too many things.',
    ],
    terms: [
      ['Event loop', 'The mechanism that runs callbacks one after another in a single thread.'],
      ['SIGTERM', 'The signal with which a system asks a process to end. It can be handled, unlike SIGKILL.'],
      ['Backpressure', 'A slow reader telling a fast writer to wait, so that memory does not fill up.'],
      ['Idempotent', 'Safe to repeat: doing it twice has the same result as doing it once.'],
    ],
  },
  {
    id: 'devops', name: 'DevOps', heading: 'DevOps for developers: Docker and Kubernetes',
    seoTitle: 'DevOps for developers: Docker, Kubernetes | DevPulse',
    description: 'Docker and Kubernetes from the side of the person who writes the application: small images, a local cluster, probes and safe deployments.',
    line: 'Docker images, a local cluster, safe deployments',
    intro: [
      'You do not have to run the platform to be good at using it. A developer who can write a clean Dockerfile, read the events of a pod and stop a service without losing requests solves most problems before they reach another team.',
      'The articles follow the way of an application: into an image, into a cluster on your laptop, and through a deployment. Every file in them is complete, so you can start from it and change the names.',
    ],
    terms: [
      ['Image', 'A read-only package with a program and everything it needs. A container is a running copy of it.'],
      ['Layer', 'The result of one step of a Dockerfile. Unchanged layers are taken from the cache.'],
      ['Readiness probe', 'A check that tells the cluster whether a pod may receive traffic.'],
      ['Registry', 'A server that stores images and hands them out.'],
    ],
  },
  {
    id: 'system-design', name: 'System design', heading: 'System design: patterns and trade-offs',
    seoTitle: 'System design: patterns and trade-offs | DevPulse',
    description: 'System design for working developers: events, the outbox, read models, search for language models and how to propose a design to a team.',
    line: 'Events, read models, proposals',
    intro: [
      'A pattern is an answer to a certain problem, and it has a price. Diagrams show the answer and leave out both the problem and the price, which is how small systems end up with the architecture of large ones.',
      'Each article here says when not to use the thing it describes. Begin with event-driven architecture, since the outbox and safe repeats return in almost every larger system, and read the piece on communication before you present a design to others.',
    ],
    terms: [
      ['Coupling', 'How much one part must know about another in order to work.'],
      ['Eventual consistency', 'Two parts of a system agree after a moment, not at once.'],
      ['Outbox', 'A table in which an event is saved together with the change it describes, to be published afterwards.'],
      ['CQRS', 'Writing through one model and reading from another.'],
    ],
  },
  {
    id: 'ai', name: 'AI', heading: 'AI for developers: building with language models',
    seoTitle: 'AI for developers: building with LLMs | DevPulse',
    description: 'Building with language models: a code review tool in Node.js and retrieval that finds the right passage. How to measure it, cost and limits.',
    line: 'Tools with language models, retrieval, measuring',
    intro: [
      'Calling a language model takes ten lines. The work lies in what comes before and after: which text it receives, how you know that the answer is right, and what happens when it is not.',
      'The first article builds a small tool from an empty folder. The second is about search, the part on which answers from your own documents depend. Both put measuring before tuning, because a changed prompt always looks better on the one example you have in mind.',
    ],
    terms: [
      ['Token', 'A piece of text, often a part of a word. Prices and limits are counted in tokens.'],
      ['Embedding', 'A list of numbers that stands for the meaning of a text, so that similar texts can be found.'],
      ['Reranking', 'Ordering a list of found passages again with a slower and more exact model.'],
      ['Prompt injection', 'Text in the input that tries to give the model instructions of its own.'],
    ],
  },
  {
    id: 'web-performance', name: 'Web performance', heading: 'Web performance: pages that load and react fast',
    seoTitle: 'Web performance articles for developers | DevPulse',
    description: 'Faster pages step by step: Core Web Vitals from real visits, less script with Server Components, and which change has the largest effect.',
    line: 'Core Web Vitals, less script, real visits',
    intro: [
      'Speed is easy to argue about and simple to measure. The hard part is choosing what to repair, because a tool lists forty remarks and three of them matter.',
      'The articles go from measurement to cause. Look at visits of real people first, find the worst metric of the most visited page, and change one thing at a time. When the first response of a page is empty, no small repair will help, and the article on Server Components shows the larger step.',
    ],
    terms: [
      ['LCP', 'Largest Contentful Paint: the moment when the main content appears.'],
      ['INP', 'Interaction to Next Paint: how long the page takes to react to a click, a tap or a key.'],
      ['CLS', 'Cumulative Layout Shift: how much the content moves while it loads.'],
      ['Field data', 'Measurements from real visits, in contrast to a test in a laboratory.'],
    ],
  },
  {
    id: 'career', name: 'Career', heading: 'Working in a team: reviews, proposals, feedback',
    seoTitle: 'Developer career: reviews and feedback | DevPulse',
    description: 'The part of the work between people: code review comments, technical proposals and feedback, with texts you can copy and change.',
    line: 'Reviews, proposals, feedback',
    intro: [
      'Most of what slows a team down is not code. It is a comment nobody understood, a proposal that came too late, a decision that three people remember in three ways.',
      'These articles contain no advice about personality. They show texts: a review comment before and after, the first lines of a proposal, a template for a pull request. Take one, use it for two weeks, and keep it if it helped.',
    ],
    terms: [
      ['RFC', 'Request for comments: a written proposal sent around before the work starts.'],
      ['ADR', 'Architecture decision record: a short note on what was decided and why.'],
      ['Nit', 'A remark so small that the author may ignore it.'],
      ['Trade-off', 'What you give up in order to get something else.'],
    ],
  },
];
