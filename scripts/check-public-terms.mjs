// Run after the build. Fails if anything that must stay out of the public
// site is found in dist/: review working, internal paths, decision-log ids,
// or other text the maintainers list privately.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const TERMS = [
  [/Needs your decision/i, 'review wording'],
  [/Held back|held-back|left out of the public/i, 'review wording'],
  [/Reword or read|review queue|playbook review|private review build/i, 'review wording'],
  [/\bverdict-(pass|fix|owner|settled)\b/, 'review marking'],
  [/\bD-[a-z0-9]{5}\b/, 'a decision-log id'],
  [/\bQ-[a-z0-9]{5}\b/, 'a decision-log question id'],
  [/\/Users\/[a-z]/i, 'a local path'],
  [/\bstaging\//, 'a working-folder path'],
  [/\bML[0-6]\b/, 'a maturity level code'],
];
// The maintainers keep a further private list of terms, used when the file is present.
const LOCAL = join(dirname(fileURLToPath(import.meta.url)), '..', 'local', 'terms-local.json');
try { for (const [src, flags, what] of JSON.parse(readFileSync(LOCAL, 'utf8'))) TERMS.push([new RegExp(src, flags), what]); } catch { /* no private list here */ }
const TEXT = /\.(html|js|json|css|txt|svg|xml)$/;
const hits = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!TEXT.test(name)) continue;
    const text = readFileSync(p, 'utf8');
    for (const [rx, what] of TERMS) {
      const m = text.match(rx);
      if (m) hits.push(`${p.slice(dist.length + 1)}: ${what} ("${m[0]}")`);
    }
  }
})(dist);
if (hits.length) {
  console.error(`check-public-terms: ${hits.length} problem(s)\n` + hits.join('\n'));
  process.exit(1);
}
console.log('check-public-terms: nothing found');
