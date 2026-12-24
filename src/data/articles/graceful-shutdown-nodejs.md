Each deployment stops the old version of your service. If the process simply disappears, the requests it was handling disappear with it: a payment without an answer, a file half written, a job taken from the queue and never finished.

A graceful shutdown is an agreement about the last few seconds. Stop taking new work, finish what has started, close connections, leave. In Node.js it takes about thirty lines, and most of the trouble is in the order.

## What the platform does

Docker, Kubernetes and systemd all follow the same routine. They send the signal `SIGTERM`, wait, and then send `SIGKILL`, which cannot be caught. The waiting time is 10 seconds for `docker stop`, 30 seconds for a Kubernetes pod and 90 seconds for a systemd service, unless you set it differently.

By default Node.js ends at once on `SIGTERM`. As soon as you add a handler, that default is gone, and ending the process is your responsibility.

## A server that finishes its work

This example can be run as it stands. It starts a server with a slow answer, asks for it, and sends itself `SIGTERM` in the middle:

```ts title="server.ts" run
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const server = createServer(async (_request, response) => {
  await sleep(200);
  response.end('order saved');
});

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  console.log(`${signal}: no new connections`);

  const deadline = setTimeout(() => process.exit(1), 10_000);
  deadline.unref();

  await new Promise<void>((resolve) => server.close(() => resolve()));
  console.log('all requests answered, closing the database');
  // await database.end();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

server.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const answer = fetch(`http://localhost:${port}`).then((response) => response.text());
  await sleep(50);
  process.kill(process.pid, 'SIGTERM');
  console.log(await answer);
});
```

```text title="Output"
SIGTERM: no new connections
order saved
all requests answered, closing the database
```

The request that had started got its answer. Read the function again, because each line is there for a reason:

- `stopping` protects against a second signal, for example an impatient Ctrl+C.
- The deadline ends the process with an error if something hangs. It should be shorter than the time the platform gives you, or `SIGKILL` arrives first and you never learn why.
- `unref()` lets the process end earlier when nothing else is left to do.
- `server.close()` stops accepting connections and calls back when the last one has ended. Since Node.js 19 it also closes idle keep-alive connections.
- The database is closed last. Requests in progress still need it.

There is no `process.exit(0)` at the end. When the server and the pool are closed, nothing keeps the process alive and it leaves by itself. If it does not, something is still open, and that is worth finding.

## Kubernetes: wait before you close

Kubernetes sends `SIGTERM` and removes the pod from the service at the same time. The two are not coordinated. For a moment new requests still arrive at a server that has stopped listening, and users see refused connections.

The usual answer is a short pause before the signal:

```yaml title="deployment.yaml"
spec:
  terminationGracePeriodSeconds: 30
  containers:
    - name: api
      image: api
      lifecycle:
        preStop:
          sleep:
            seconds: 5
```

The `sleep` action works in clusters from version 1.30 without extra settings. In older ones use `exec` with the command `sleep 5`, which needs a shell in the image. The pause counts towards the 30 seconds, so here the program has 25 left.

## The signal has to reach Node.js

Often the handler is right and never called. The reason is the command that starts the container:

```dockerfile
# A shell or npm stands between Docker and your program
CMD npm start

# Node.js gets the signal itself
CMD ["node", "dist/server.js"]
```

In the first form a shell is the main process of the container. It may not pass the signal on, so the container waits the full 10 seconds and is killed. If your deployments always take exactly that long, look here first.

A process with number 1 also has to clean up after child processes. If your program starts others, run the container with `docker run --init` or add a small init program such as tini.

## Workers and queues

For a worker the idea is the same with other words: do not take another job, finish the present one, leave.

```ts title="worker.ts" run
import { setTimeout as sleep } from 'node:timers/promises';

const jobs = ['a', 'b', 'c', 'd'];
let running = true;
process.on('SIGTERM', () => { running = false; });

setTimeout(() => process.kill(process.pid, 'SIGTERM'), 150);

while (running && jobs.length > 0) {
  const job = jobs.shift();
  await sleep(100);
  console.log(`finished ${job}`);
}
console.log(`left in the queue: ${jobs.join(', ')}`);
```

```text title="Output"
finished a
finished b
left in the queue: c, d
```

When one job can take longer than the time you are given, a loop is not enough. Split the job, save progress along the way, or let the queue hand the unfinished job to another worker. In the last case a job may start twice, so make it safe to repeat.

## What about errors?

`uncaughtException` and `unhandledRejection` are different from a signal. After an unexpected error the state of the program is unknown. Write the error to the log and leave quickly, with a code other than zero, and let the platform start a new process. Do not try to go on serving requests.

## Test it before you need it

1. Start the service and send a request that takes a few seconds.
2. In another terminal run `kill -TERM` with the number of the process, or `docker stop`.
3. The request should end with a normal answer, and the exit code should be 0.
4. Repeat it with a load tool during a deployment and count the errors. The right number is zero.

## Common questions

### Why does my container take 10 seconds to stop?

The program does not react to `SIGTERM`, so Docker waits and then kills it. Usually `CMD npm start` or a shell script stands in the way, or a handler was added that never ends the process.

### Do I need a library?

Not for HTTP and one database. A library helps when many parts have to close in a certain order. The rules above stay the same.

### What about WebSocket connections?

`server.close()` waits for them and they do not end by themselves. Send each client a close message, ideally with code 1001, and let it connect again with a random delay so that all of them do not return at once.

## Sources

- [Node.js: http server.close()](https://nodejs.org/api/http.html#serverclosecallback)
- [Node.js: signal events](https://nodejs.org/api/process.html#signal-events)
- [Kubernetes: pod termination](https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/#pod-termination)
- [Docker: container stop](https://docs.docker.com/reference/cli/docker/container/stop/)
