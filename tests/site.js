import { globSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const origin = 'https://champsdj.com';
export const read = (file) => readFileSync(root + file, 'utf8').replaceAll('\r\n', '\n');

// Every folder with an index.html is a page, so new pages are tested without editing this list.
export const allPages = globSync('**/index.html', { cwd: root, exclude: (f) => /node_modules|playwright-report|test-results/.test(String(f.name ?? f)) })
  .map((f) => '/' + f.replaceAll('\\', '/').replace(/index\.html$/, ''))
  .sort();
export const fileFor = (page) => (page.endsWith('/') ? page.slice(1) + 'index.html' : page.slice(1));
export const everyPage = [...allPages, '/404.html'];
