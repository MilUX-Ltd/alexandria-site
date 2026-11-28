// Run after the build. Fails if anything that must stay out of the public
// site is found in dist/: review working, internal paths, decision-log ids,
// or other text the maintainers list privately.
//
// A hit is reported by file, line and what kind of term it is, never by the
// text that matched, so a failing run in a public CI log does not publish the
// very thing it caught.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const PUBLIC_TERMS = [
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

/** The public terms, plus the maintainers' private list when the file is present. */
export function loadTerms(localFile) {
  const terms = [...PUBLIC_TERMS];
  try {
    for (const [src, flags, what] of JSON.parse(readFileSync(localFile, 'utf8'))) terms.push([new RegExp(src, String(flags || '').replace(/[gy]/g, '')), what]);
  } catch {
    /* no private list here */
  }
  return terms;
}

const TEXT = /\.(html|js|json|css|txt|svg|xml)$/;

/** Every hit in the text files under dir, as { file, line, what }. */
export function scan(dir, terms) {
  const hits = [];
  (function walk(d) {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) { walk(p); continue; }
      if (!TEXT.test(name)) continue;
      const text = readFileSync(p, 'utf8');
      for (const [rx, what] of terms) {
        const m = rx.exec(text);
        if (m) hits.push({ file: p.slice(dir.length + 1), line: text.slice(0, m.index).split('\n').length, what });
      }
    }
  })(dir);
  return hits;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), '..');
  const hits = scan(join(root, 'dist'), loadTerms(join(root, 'local', 'terms-local.json')));
  if (hits.length) {
    console.error(`check-public-terms: ${hits.length} problem(s)\n` + hits.map((h) => `${h.file}:${h.line}: ${h.what}`).join('\n'));
    process.exit(1);
  }
  console.log('check-public-terms: nothing found');
}
