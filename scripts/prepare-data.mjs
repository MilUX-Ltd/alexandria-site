// Reads the library's data file (src/data/library.json) and writes the two
// files the site is built from:
//   src/data/site.json          what the pages render
//   public/data/connector.json  what the connector at /mcp reads
// Only the fields named here are carried over. Anything else in the library's
// file is dropped, so nothing beyond the public contract can reach the site.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlToText } from './html-to-text.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src', 'data', 'library.json');
if (!existsSync(src)) {
  console.error('No src/data/library.json. Run "node scripts/fetch-library.mjs" first.');
  process.exit(1);
}
const lib = JSON.parse(readFileSync(src, 'utf8'));
const KINDS = ['note', 'method', 'skill', 'role', 'template'];
const ids = new Set(lib.items.map((i) => i.id));
const keep = (list) => (list || []).map((x) => (typeof x === 'string' ? x : x.id)).filter((id) => ids.has(id));

const fail = (msg) => { console.error(`prepare-data: ${msg}`); process.exit(1); };

const items = lib.items.map((i) => {
  if (!KINDS.includes(i.kind)) fail(`item ${i.id} has an unknown kind "${i.kind}"`);
  let html = String(i.html || '');
  // A citation of a note that lives in Foothold shows as plain text.
  html = html.replace(/<span class="x x-ext"[^>]*>/g, '<span class="x x-ext">').replace(/<small>Foothold<\/small>/g, '<small>in Foothold</small>');
  if (/x-held|held back/i.test(html)) fail(`item ${i.id} cites something that is not in the library`);
  return {
    id: i.id,
    kind: i.kind,
    group: i.group || '',
    title: i.title || i.id,
    summary: i.summary || '',
    does: i.does || i.summary || '',
    source: i.source || '',
    version: String(i.version ?? ''),
    reviewed: i.reviewed || '',
    reviewBy: i.reviewBy || '',
    timeSensitive: Boolean(i.timeSensitive),
    licence: i.licence || 'MIT',
    words: Number(i.words) || 0,
    html,
    out: keep(i.out),
    in: keep(i.in),
    related: keep(i.related),
    external: (i.external || []).map((e) => ({ title: e.title })),
    text: typeof i.text === 'string' && i.text ? i.text : htmlToText(html),
  };
});

const routes = (lib.routes || [])
  .map((r) => ({ id: r.id, name: r.name, steps: (r.steps || []).filter((s) => ids.has(s)) }))
  .filter((r) => r.steps.length > 1);
const edges = (lib.edges || []).filter(([a, b]) => ids.has(a) && ids.has(b));
const counts = Object.fromEntries(KINDS.map((k) => [k, items.filter((i) => i.kind === k).length]));
const meta = { version: String(lib.version || ''), built: lib.built || new Date().toISOString() };

mkdirSync(join(root, 'public', 'data'), { recursive: true });
writeFileSync(
  join(root, 'src', 'data', 'site.json'),
  JSON.stringify({ ...meta, counts, routes, skillOrder: (lib.skillOrder || []).filter((s) => ids.has(s)), edges, items: items.map(({ text, ...page }) => page) }),
);
writeFileSync(
  join(root, 'public', 'data', 'connector.json'),
  JSON.stringify({
    ...meta,
    items: items.map((i) => ({ id: i.id, kind: i.kind, group: i.group, title: i.title, summary: i.does || i.summary, source: i.source, version: i.version, reviewed: i.reviewed, reviewBy: i.reviewBy, licence: i.licence, text: i.text })),
  }),
);
console.log(`prepare-data: ${items.length} items (${KINDS.map((k) => `${counts[k]} ${k}`).join(', ')}), ${routes.length} jobs`);
