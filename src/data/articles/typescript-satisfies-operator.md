The `satisfies` operator checks that a value matches a type without changing the type of the value. That sounds like a detail. In practice it removes an old choice between two bad options: either the compiler checks an object, or it remembers exactly what is in it.

It arrived in TypeScript 4.9 and needs no configuration. This article shows where it helps, where a plain annotation is better, and how it works together with `as const`.

## The problem with an annotation

Take a list of routes. We want each entry to have the right shape, so we write a type:

```ts title="Annotation"
type Route = { path: string; auth?: boolean };

const routes: Record<string, Route> = {
  home: { path: '/' },
  account: { path: '/account', auth: true },
};

routes.acount.path; // no error, although the name is misspelled
```

The annotation checked the entries and then replaced what the compiler knew. From now on `routes` is a record with any string as a key. The misspelled name passes and fails in production.

Without the annotation the names are remembered, but a mistake such as `pth: '/'` is not reported where it was made. It appears later, somewhere else.

## satisfies does both

```ts title="routes.ts" run
type Route = { path: string; auth?: boolean };

const routes = {
  home: { path: '/' },
  account: { path: '/account', auth: true },
} satisfies Record<string, Route>;

type RouteName = keyof typeof routes; // 'home' | 'account'

function open(name: RouteName) {
  return `opening ${routes[name].path}`;
}

console.log(open('account'));
```

```text title="Output"
opening /account
```

Now `routes.acount` is an error, `pth` inside an entry is an error, and `RouteName` is a type made of the real names. Add a route and the type follows.

## Annotation, assertion or satisfies

| You write | Is the value checked? | What type does it have? |
| --- | --- | --- |
| `const x: T = value` | yes | `T` |
| `const x = value as T` | only loosely | `T` |
| `const x = value satisfies T` | yes | the type of the value itself |

`as` is the dangerous one. It tells the compiler to believe you, so a missing field goes through. Use it when you truly know more than the compiler, for instance after checking data by hand.

## Together with as const

`satisfies` keeps the names of the keys, but a text value may still be widened to `string`. Add `as const` when you want the exact values:

```ts title="colours.ts" run
const colours = {
  success: '#1a7f37',
  warning: '#9a6700',
  danger: '#cf222e',
} as const satisfies Record<string, `#${string}`>;

type Colour = (typeof colours)[keyof typeof colours];

const chosen: Colour = colours.danger;
console.log(chosen, Object.keys(colours).length);
```

```text title="Output"
#cf222e 3
```

Read it from left to right: freeze the value, then check it. The template type `#${string}` rejects `'red'`, and `Colour` is a union of three exact strings. The order cannot be reversed, because `as const` may only stand next to a literal.

## Make sure nothing is missing

With a union of keys, the operator also finds gaps. Each status needs a label, and adding a status without one stops the build:

```ts title="labels.ts" run
type Status = 'new' | 'paid' | 'sent';

const labels = {
  new: 'Waiting for payment',
  paid: 'Paid',
  sent: 'On its way',
} satisfies Record<Status, string>;

const order: { status: Status } = { status: 'paid' };
console.log(labels[order.status]);
```

```text title="Output"
Paid
```

A mistake in a key is reported too, since an unknown name does not belong to `Status`.

## Values with different shapes

The difference is easiest to see when entries are not alike. After an annotation you have to narrow the type at each use. After `satisfies` the compiler remembers which entry is which:

```ts title="settings.ts" run
type Setting = string | number | string[];

const settings = {
  host: 'localhost',
  port: 3000,
  origins: ['https://example.com'],
} satisfies Record<string, Setting>;

console.log(settings.host.toUpperCase(), settings.port.toFixed(0), settings.origins.length);
```

```text title="Output"
LOCALHOST 3000 1
```

With `const settings: Record<string, Setting>` each of these three calls would be an error.

Configuration files are the most common use for the same reason: `export default { ... } satisfies Config` gives suggestions in the editor and keeps the exact type for code that imports it.

## When a plain annotation is better

- **Public functions and exported constants of a library.** Others should depend on the type you promise, not on the details of today's value.
- **A variable that will change.** `let filter: Filter = { status: 'new' }` should accept other statuses later. With `satisfies` its type comes from the first value.
- **Empty starting values.** `[] satisfies string[]` checks an empty list and tells the reader nothing. Write `const names: string[] = []`.

And remember the limit of every type: it disappears when the program runs. `satisfies` says nothing about data from an API. For that you need a check at run time, with a library such as Zod or a function of your own.

## Common questions

### Does satisfies change the generated JavaScript?

No. It is removed together with the other types.

### Which version of TypeScript do I need?

Version 4.9 or newer. Node.js can also run files that contain it directly, because it can be removed without translating anything.

### Can I use it in JavaScript files?

Yes, in a comment: `/** @satisfies {Record<string, Route>} */` before the value, from TypeScript 5.0.

## Sources

- [TypeScript 4.9 release notes: the satisfies operator](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-4-9.html)
- [TypeScript 5.0 release notes: @satisfies in JSDoc](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html)
