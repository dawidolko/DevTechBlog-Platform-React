You do not need Kubernetes on your laptop to write code for Kubernetes. Most days a normal dev server is faster. A local cluster is useful when the thing you are changing is the cluster part: probes, configuration, a job, two services that talk to each other, or a bug that only appears there.

For those days, here is a setup that starts with two commands, disappears with one, and shows a saved change without a manual build.

## What you install

| Tool | What it is for |
| --- | --- |
| Docker or Podman | runs the containers |
| k3d | runs k3s, a small certified Kubernetes, inside containers |
| kubectl | talks to the cluster |
| Tilt | watches files, builds, deploys and shows logs in one place |
| k9s or Headlamp | a view of the cluster, in the terminal or in a window |

kind and minikube do the job of k3d just as well. If your team has one of them already, stay with it.

## Create the cluster together with a registry

A registry next to the cluster saves the slow step of copying images into it:

```bash
k3d cluster create dev \
  --registry-create dev-registry:0.0.0.0:5005 \
  --port "8080:80@loadbalancer" \
  --agents 1

kubectl config current-context
kubectl get nodes
```

The second command should print `k3d-dev`. Get used to checking it. Running a command meant for the laptop against production is the most expensive mistake in this article.

Port 8080 of your machine now leads to the ingress inside. When something is broken beyond repair, `k3d cluster delete dev` and the lines above give you a clean one.

## Describe the application once

Keep the local manifest close to the production one. This is enough for one service:

```yaml title="k8s/api.yaml"
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 1
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: api
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: development
          readinessProbe:
            httpGet: { path: /health/ready, port: 3000 }
            periodSeconds: 5
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 80
      targetPort: 3000
```

The readiness probe is not a formality. Without it the cluster sends traffic to a process that is still starting. The memory limit shows you early that the service needs more than you thought, rather than on the first busy day.

## Save a file, see it running

Tilt reads a `Tiltfile`. The important part is `live_update`: it copies changed files into the running container instead of building a new image.

```python title="Tiltfile"
allow_k8s_contexts('k3d-dev')

docker_build(
    'api',
    '.',
    target='dev',
    live_update=[
        sync('./src', '/app/src'),
        run('npm ci', trigger=['./package-lock.json']),
    ],
)

k8s_yaml('k8s/api.yaml')
k8s_resource('api', port_forwards=['3000:3000', '9229:9229'])
```

The `dev` stage of the Dockerfile starts Node.js in watch mode, so the process restarts when a file arrives:

```dockerfile title="Dockerfile"
FROM node:24-slim AS dev
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
CMD ["node", "--watch", "--inspect=0.0.0.0:9229", "src/server.ts"]
```

Run `tilt up` and press space to open its page with the state and logs of each service. `tilt down` removes everything it created.

The line `allow_k8s_contexts` makes Tilt refuse to work with any other cluster. Tilt already protects you from most remote ones; naming your own makes it explicit.

## Attach a debugger

Port 9229 is forwarded, so the editor can connect as if the process ran locally. In VS Code:

```json title=".vscode/launch.json"
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "attach",
      "name": "Attach to the api pod",
      "port": 9229,
      "restart": true,
      "localRoot": "${workspaceFolder}/src",
      "remoteRoot": "/app/src"
    }
  ]
}
```

A liveness probe can kill the process while you stand on a breakpoint. Leave it out of the local manifest or give it a long timeout.

## When a pod does not start

Four commands answer most questions, in this order:

```bash
kubectl get pods
kubectl describe pod api-7c9d8
kubectl logs api-7c9d8 --previous
kubectl get events --sort-by=.lastTimestamp
```

- **ImagePullBackOff:** the name of the image or the registry is wrong, or the registry needs a password.
- **CrashLoopBackOff:** the program starts and exits. The reason is in `logs --previous`.
- **Pending:** no node has enough free memory or processor for the request.
- **OOMKilled** in `describe`: the container went over its memory limit.

For a look inside a container without a shell, `kubectl debug -it api-7c9d8 --image=busybox --target=api` adds a temporary one next to it.

## Common questions

### Is Docker Compose enough?

Often it is. If you only need a database and a queue next to your code, Compose is simpler and uses less memory. Use a cluster when the behaviour of Kubernetes itself matters.

### How much memory does it take?

The cluster itself is light, the services are not. Watch it with `docker stats`, and run only the ones you are working on.

### Should developers test against a shared cluster instead?

For many services that is the practical way: your version of one service runs locally or in its own namespace, the rest is shared. It needs somebody to look after that cluster.

## Sources

- [k3d: cluster create](https://k3d.io/stable/usage/commands/k3d_cluster_create/)
- [Tilt: live update](https://docs.tilt.dev/live_update_reference.html)
- [Kubernetes: debug running pods](https://kubernetes.io/docs/tasks/debug/debug-application/debug-running-pod/)
- [Kubernetes: configure probes](https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/)
