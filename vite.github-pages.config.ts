// GitHub Pages hosting only; the normal Lovable build (vite.config.ts) is unchanged.
import { fileURLToPath } from 'node:url';
import { defineConfig } from '@lovable.dev/vite-tanstack-config';
// @ts-expect-error plain ESM settings shared with the build script
import { PAGES_BASE, PAGES_ORIGIN, PRERENDER_PATHS } from './scripts/github-pages/config.mjs';

const shim = fileURLToPath(new URL('./scripts/github-pages/static-server-fn.ts', import.meta.url));
process.env['VITE_PUBLIC_SITE_URL'] ??= `${PAGES_ORIGIN}${PAGES_BASE.replace(/\/$/, '')}`;

export default defineConfig({
  nitro: false,
  vite: {
    base: PAGES_BASE,
    plugins: [
      {
        name: 'github-pages-browser-movie-data',
        enforce: 'pre',
        transform(code: string, id: string) {
          if (!id.split('?')[0]!.endsWith('/src/lib/tmdb.functions.ts')) return;
          const next = code
            .replace('from "@tanstack/react-start"', `from ${JSON.stringify(shim)}`)
            .replace('process.env["TMDB_API_KEY"]', 'import.meta.env.VITE_TMDB_API_KEY');
          if (next.includes('@tanstack/react-start') || next.includes('process.env["TMDB_API_KEY"]')) {
            throw new Error('GitHub Pages build could not switch movie data to the browser.');
          }
          return next;
        },
      },
    ],
  },
  tanstackStart: {
    server: { entry: 'server' },
    router: { basepath: PAGES_BASE },
    pages: PRERENDER_PATHS.map((path: string) => ({ path })),
    prerender: { enabled: true, autoStaticPathsDiscovery: false, crawlLinks: false, failOnError: true, concurrency: 4 },
    spa: { enabled: true, maskPath: '/_shell' },
  },
});
