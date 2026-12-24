A shop takes an order. Then it charges a card, sends a receipt, updates the stock and tells the warehouse. If one request does all of that in a row, the customer waits for the slowest part, and a broken mail server stops the sale.

Event-driven architecture turns it around. The order service writes down one fact, "order placed", and answers. Other parts react when they are ready. This guide shows three patterns in Node.js, from the one most systems need to the ones few do, and the price of each.

## The words you need

- An **event** is a fact in the past tense: `order.placed`. It is not a command such as `sendReceipt`.
- A **producer** writes events. It does not know who reads them.
- A **consumer** reads events and reacts.
- A **broker** stands between them and keeps events until they are handled: Redis Streams, RabbitMQ, Kafka, or a table in your database.

The gain is loose coupling. The cost is that the system is no longer finished when the request ends. For a moment the order exists and the receipt does not, and the interface has to be honest about it.

## Pattern 1: a stream with consumer groups

Redis Streams are a good start when Redis is already running. Do not confuse them with Redis Pub/Sub: Pub/Sub forgets a message when nobody is listening, while a stream stores it.

```ts title="producer.ts"
import { createClient } from 'redis';

const redis = await createClient().connect();

export function publish(type: string, data: object) {
  return redis.xAdd('orders', '*', { type, data: JSON.stringify(data) });
}
```

A consumer group shares the work. Each message goes to one worker of the group and stays on the list of pending messages until that worker confirms it:

```ts title="worker.ts"
import { createClient } from 'redis';
import { handle } from './handle.ts';

const redis = await createClient().connect();
const group = 'receipts';
const worker = `${process.env.HOSTNAME ?? 'local'}-${process.pid}`;

await redis.xGroupCreate('orders', group, '0', { MKSTREAM: true }).catch((error: Error) => {
  if (!error.message.includes('BUSYGROUP')) throw error;
});

while (true) {
  const batch = await redis.xReadGroup(group, worker, { key: 'orders', id: '>' }, { COUNT: 10, BLOCK: 5000 });
  for (const stream of batch ?? []) {
    for (const { id, message } of stream.messages) {
      await handle(id, message.type, JSON.parse(message.data));
      await redis.xAck('orders', group, id);
    }
  }
}
```

If a worker dies between `handle` and `xAck`, the message stays pending. Another worker can take over messages that have waited too long with `XAUTOCLAIM`. Run it every minute or so, and move a message aside after several failed attempts, or one bad event will be tried for ever.

## Every consumer has to survive a repeat

Look at that gap again. The receipt may be sent and the confirmation lost. The event will come a second time. This is called at-least-once delivery, and practically every broker works this way.

So the handler has to be idempotent: doing it twice gives the same result as doing it once. The usual way is to remember what was handled:

```ts title="idempotent.ts" run
const handled = new Set<string>();
const sent: string[] = [];

function onOrderPaid(event: { id: string; order: number }) {
  if (handled.has(event.id)) return 'skipped';
  sent.push(`receipt for order ${event.order}`);
  handled.add(event.id);
  return 'sent';
}

const event = { id: '1766570400000-0', order: 17 };
console.log(onOrderPaid(event));
console.log(onOrderPaid(event));
console.log(sent.length);
```

```text title="Output"
sent
skipped
1
```

In a real service the set is a table with a unique key on the event id, and the insert happens in the same transaction as the change itself. For an outside service such as a payment provider, send the event id as the idempotency key.

## The outbox: do not lose the first event

There is one more gap, at the beginning. The order is saved in PostgreSQL, then the process stops before `publish`. The order exists and nobody hears about it.

Write the event into the same database, in the same transaction:

```sql title="One transaction, two inserts"
BEGIN;
INSERT INTO orders (id, customer_id, total) VALUES ($1, $2, $3);
INSERT INTO outbox (id, type, data) VALUES ($4, 'order.placed', $5);
COMMIT;
```

A small process reads the `outbox` table, publishes each row and marks it as sent. Either both rows exist or neither does. If you take one thing from this article, take this one: it removes the most common way of losing data in such systems.

## Pattern 2: event sourcing

Usually a database stores the present state. Event sourcing stores what happened, and the state is computed from it:

```ts title="account.ts" run
type AccountEvent =
  | { type: 'opened'; owner: string }
  | { type: 'deposited'; amount: number }
  | { type: 'withdrawn'; amount: number };

type Account = { owner: string; balance: number };

function apply(state: Account, event: AccountEvent): Account {
  switch (event.type) {
    case 'opened': return { owner: event.owner, balance: 0 };
    case 'deposited': return { ...state, balance: state.balance + event.amount };
    case 'withdrawn': return { ...state, balance: state.balance - event.amount };
  }
}

const history: AccountEvent[] = [
  { type: 'opened', owner: 'Ada' },
  { type: 'deposited', amount: 100 },
  { type: 'withdrawn', amount: 30 },
];

console.log(history.reduce(apply, { owner: '', balance: 0 }));
```

```text title="Output"
{ owner: 'Ada', balance: 70 }
```

You get a complete history for free, and you can answer questions nobody asked when the system was built. You also get old events that must stay readable for years, snapshots when the history grows, and a problem with requests to erase personal data. It fits accounting, bookings and anything audited. It does not fit a table of user settings.

## Pattern 3: CQRS

Command Query Responsibility Segregation has a heavy name and a light idea: write through one model and read from another. Consumers of the events keep a table in exactly the shape a screen needs, so the screen reads one row instead of joining seven tables.

It works without event sourcing, and often a materialized view in the database is enough. Add it when reads and writes really pull in different directions, not because the diagram looks good.

## Which one do you need?

| Situation | Start with |
| --- | --- |
| One application, slow work after a request | a job queue in the database or Redis |
| Several services react to the same fact | a stream with consumer groups, plus an outbox |
| You must prove what happened and when | event sourcing for that part only |
| One screen is slow because of joins | a read table or a materialized view |

Moving to Kafka is a decision about many teams, long retention and very high volume. It is rarely the first step.

## Common questions

### Is an EventEmitter enough?

Inside one process, for work you can afford to lose, yes. Events of an `EventEmitter` live in memory and disappear with the process.

### How do I keep events in order?

Order holds only within one stream or partition, and only with one consumer at a time for it. Send events of the same order to the same partition, or put a version number in the event and ignore older ones.

### How do I debug a flow across services?

Give the first request an id, copy it into every event and log it everywhere. OpenTelemetry does this in a standard way.

## Sources

- [Redis Streams](https://redis.io/docs/latest/develop/data-types/streams/)
- [Redis: XAUTOCLAIM](https://redis.io/docs/latest/commands/xautoclaim/)
- [Martin Fowler: What do you mean by event-driven?](https://martinfowler.com/articles/201701-event-driven.html)
- [Microservices.io: transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
