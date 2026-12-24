/* Development server and build. In development each address is drawn by the same code that writes the files of the release. */
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const DEV_POLICY = "default-src 'self' 'unsafe-inline' 'unsafe-eval' ws: data:";

function pages(): Plugin {
  return {
    name: 'devpulse-pages',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const path = new URL(request.url ?? '/', 'http://localhost').pathname;
        if (path.includes('.') || path.startsWith('/@')) {
          if (path !== '/search-index.json') return next();
          const { content } = await server.ssrLoadModule('/src/server/index.ts');
          response.setHeader('content-type', 'application/json');
          return response.end(JSON.stringify(content.index));
        }
        try {
          const site = await server.ssrLoadModule('/src/server/index.ts') as typeof import('./src/server/index.ts');
          const page = site.pages.find((item) => item.path === path) ?? site.missing;
          const assets = '<script type="module" src="/@vite/client"></script><link rel="stylesheet" href="/src/styles/index.css"><script type="module" src="/src/client.tsx"></script>';
          const html = await server.transformIndexHtml(path, site.renderDocument(page, assets, DEV_POLICY, site.THEME_SCRIPT));
          response.statusCode = page === site.missing ? 404 : 200;
          response.setHeader('content-type', 'text/html; charset=utf-8');
          response.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig(({ isSsrBuild }) => ({
  appType: 'custom',
  plugins: [react(), pages()],
  server: { port: 5173 },
  publicDir: isSsrBuild ? false : 'public',
  build: isSsrBuild
    ? { target: 'node22', emptyOutDir: true }
    : { outDir: 'build', manifest: true, assetsInlineLimit: 0, rolldownOptions: { input: 'src/client.tsx' } },
}));
