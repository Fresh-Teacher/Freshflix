import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PAGES_BASE } from './config.mjs';

export function preparePages(directory) {
  const root = resolve(directory);
  const shell = ['_shell.html', '_shell/index.html', '_shell'].map((name) => resolve(root, name)).find((path) => existsSync(path) && !path.endsWith('/_shell'));
  if (!shell) throw new Error('The generated TanStack SPA shell is missing.');
  copyFileSync(shell, resolve(root, 'index.html'));
  copyFileSync(shell, resolve(root, '404.html'));
  writeFileSync(resolve(root, '.nojekyll'), '');
  const manifestFile = resolve(root, 'manifest.webmanifest');
  const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
  manifest.id = PAGES_BASE;
  manifest.scope = PAGES_BASE;
  manifest.start_url = PAGES_BASE;
  manifest.icons = manifest.icons.map((icon) => ({ ...icon, src: `${PAGES_BASE}${icon.src.replace(/^\//, '')}` }));
  writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + '\n');
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  preparePages('dist/client');
}