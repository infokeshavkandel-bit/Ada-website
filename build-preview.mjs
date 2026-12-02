// Builds a self-contained preview (flat .html files, relative links) into dist-preview/.
// It also writes preview-home.html: the home page without its html/head/body wrapper,
// for preview hosts that supply their own document skeleton.
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

execSync('npx astro build --outDir dist-preview', { stdio: 'inherit', env: { ...process.env, PREVIEW: '1' } });

const html = readFileSync('dist-preview/index.html', 'utf8');
const head = html
  .match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<meta charset[^>]*>/, '')
  .replace(/<meta name="viewport"[^>]*>/, '');
const [, attrString, inner] = html.match(/<body([^>]*)>([\s\S]*)<\/body>/);
const attrs = Object.fromEntries([...attrString.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const setAttrs = `<script>Object.entries(${JSON.stringify(attrs)}).forEach(([k,v])=>document.body.setAttribute(k,v))</script>`;
writeFileSync('dist-preview/preview-home.html', head + setAttrs + inner);
console.log('Wrote dist-preview/preview-home.html');
