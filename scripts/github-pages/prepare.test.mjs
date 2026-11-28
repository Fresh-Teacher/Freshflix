import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { preparePages } from './prepare.mjs';

test('Pages fallback and install manifest stay under /Freshflix/', () => {
  const dir = mkdtempSync(join(tmpdir(), 'freshflix-pages-'));
  try {
    mkdirSync(join(dir, '_shell'));
    writeFileSync(join(dir, '_shell/index.html'), '<html>Freshflix shell</html>');
    writeFileSync(join(dir, 'manifest.webmanifest'), JSON.stringify({ icons: [{ src: '/icons/freshflix-192.png' }] }));
    preparePages(dir);
    assert.equal(readFileSync(join(dir, '404.html'), 'utf8'), readFileSync(join(dir, 'index.html'), 'utf8'));
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.start_url, '/Freshflix/');
    assert.equal(manifest.scope, '/Freshflix/');
    assert.equal(manifest.icons[0].src, '/Freshflix/icons/freshflix-192.png');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});