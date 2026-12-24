/* Reading paths: articles that make sense one after another. */
import type { ReadingPath } from './types.ts';

export const paths: ReadingPath[] = [
  {
    id: 'node-to-production', title: 'Put a Node.js service into production',
    reason: 'You have a service that works on your laptop. Pack it into a small image, make it stop politely, try it in a cluster, and only then split work into events.',
    posts: ['docker-multi-stage-builds', 'graceful-shutdown-nodejs', 'kubernetes-dev-workflow', 'event-driven-architecture-node'],
  },
  {
    id: 'faster-react', title: 'Make a React application fast',
    reason: 'Measure first, so you know which number is bad. Then move work off the browser where it pays.',
    posts: ['core-web-vitals-react', 'react-server-components-2025'],
  },
  {
    id: 'types-that-help', title: 'Get more out of TypeScript',
    reason: 'One operator you will use this week, then a larger feature that needs some thought before you adopt it.',
    posts: ['typescript-satisfies-operator', 'typescript-5-decorators'],
  },
  {
    id: 'language-models', title: 'Build with a language model',
    reason: 'Start with one request and good instructions. Add your own documents when that is not enough.',
    posts: ['building-ai-powered-cli', 'rag-patterns-production'],
  },
  {
    id: 'work-together', title: 'Work well with other developers',
    reason: 'Review comments are the daily practice. Proposals and feedback are the same skill on a larger scale.',
    posts: ['code-review-comments', 'senior-engineer-communication'],
  },
];
