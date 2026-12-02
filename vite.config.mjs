import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import { execFileSync } from 'node:child_process';

const getLastUpdated = () => {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cd', '--date=format:%B %Y'], { encoding: 'utf8' }).trim().toLowerCase();
  } catch {
    return 'may 2026';
  }
};

const serveStandaloneArticle = (server) => {
  server.middlewares.use((request, _response, next) => {
    if (request.url) {
      // Serve the directory index before Vite's SPA fallback handles the URL.
      request.url = request.url.replace(
        /^\/startup-reflection\/?(?=\?|$)/,
        '/startup-reflection/index.html',
      );
    }
    next();
  });
};

export default defineConfig({
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
  },
  define: {
    __LAST_UPDATED__: JSON.stringify(getLastUpdated()),
  },
  plugins: [
    {
      name: 'serve-standalone-article',
      configureServer: serveStandaloneArticle,
      configurePreviewServer: serveStandaloneArticle,
    },
    {
      name: 'treat-src-js-as-jsx',
      enforce: 'pre',
      async transform(code, id) {
        if (!/src\/.*\.js$/.test(id.replaceAll('\\', '/'))) {
          return null;
        }

        return transformWithEsbuild(code, id, {
          loader: 'jsx',
          jsx: 'automatic',
        });
      },
    },
    react(),
  ],
});
