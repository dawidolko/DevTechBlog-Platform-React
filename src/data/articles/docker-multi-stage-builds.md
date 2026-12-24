The default Node.js image is large because it carries a whole Debian with compilers and headers. You need those to build. You do not need them to run. A multi-stage build keeps the two apart: one stage builds, the next one copies only the result.

How much you save depends mostly on the base image you finish with. These are the compressed sizes that a server downloads, read from the registries in December 2026 for 64-bit Intel and AMD machines:

| Final image | Download size | Compared with `node:24` |
| --- | --- | --- |
| `node:24` | 410 MB | |
| `node:24-slim` | 81 MB | 80% smaller |
| `node:24-alpine` | 63 MB | 85% smaller |
| `distroless/nodejs24-debian13` | 56 MB | 86% smaller |
| `nginx:alpine`, for a static front end | 29 MB | 93% smaller |

Your application and its dependencies come on top of that. So a 90% cut is real for a React site served by nginx, and a little less for a Node.js service.

## The base pattern: build, then run

This is a complete file for a TypeScript service that compiles to `dist`:

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim AS run
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

Only the last stage becomes the image. The compiler, the tests and the development packages stay behind in the build cache.

Three details do most of the work:

- `package.json` is copied before the source. Docker reuses a layer until something copied into it changes, so editing a component does not install the packages again.
- `npm prune --omit=dev` removes development packages after the build that needed them.
- `USER node` drops root rights. The official images already contain that user.

## A React app does not need Node.js to run

A front end that builds to static files ends its life as files. Hand them to a web server:

```dockerfile title="Dockerfile"
# syntax=docker/dockerfile:1
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
```

A single-page application also needs the fallback that sends unknown addresses to `index.html`:

```nginx title="nginx.conf"
server {
  listen 80;
  root /usr/share/nginx/html;

  location /assets/ {
    add_header Cache-Control "public, max-age=31536000, immutable";
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

Remember that values such as `VITE_API_URL` are written into the files during the build. Changing them later in the container does nothing.

## Slim, Alpine or distroless

**Slim** is Debian without the extras. Native packages work, a shell is there when you debug. Start here.

**Alpine** is smaller and uses musl instead of glibc. Packages with native code need a build for musl. Most popular ones have it; when one does not, the installation compiles it and you are back to installing compilers. Test the image, not only the build.

**Distroless** has the runtime and nothing else: no shell, no package manager. Less for a scanner to report and less for an attacker to use. The price is that `docker exec` cannot open a shell, so logs and metrics have to be good enough. The start command also changes, because Node.js is already the entry point:

```dockerfile title="Last stage with distroless"
FROM gcr.io/distroless/nodejs24-debian13:nonroot
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/package.json ./
CMD ["dist/server.js"]
```

## Do not forget .dockerignore

Without it, `COPY . .` sends your local `node_modules`, the git history and possibly an `.env` file into the build:

```text title=".dockerignore"
node_modules
dist
.git
.env*
coverage
```

A secret that got into a layer stays in it even when a later line deletes the file. For a private registry token use a build secret. It is available during one command and never stored:

```dockerfile
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
```

```bash
docker build --secret id=npmrc,src=$HOME/.npmrc -t api .
```

## Check the result

Measure instead of guessing. `docker history` shows which layer weighs the most, and a scanner shows what is inside:

```bash
docker image ls api
docker history api
docker scout cves api
```

If the image is still large, the reason is usually `node_modules`. Look for a development package listed under `dependencies`.

## Common questions

### Does a smaller image run faster?

The program runs the same. The gain is in pulling the image: faster deployments, faster start on a new machine and less to store.

### Is Alpine always the best choice for Node.js?

No. The difference to slim is under 20 MB of download, and musl can cause trouble with native packages. Choose it when you have tested your dependencies on it.

### Should I pin the version of the base image?

Pin at least the major version, as in `node:24-slim`. For repeatable builds pin the digest and let a bot such as Dependabot or Renovate propose updates, so security fixes still arrive.

## Sources

- [Docker: multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
- [Docker: build secrets](https://docs.docker.com/build/building/secrets/)
- [Official Node.js image](https://hub.docker.com/_/node)
- [Distroless images](https://github.com/GoogleContainerTools/distroless)
