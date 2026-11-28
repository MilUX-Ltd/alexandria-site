// scripts/check-public-terms.mjs: catches review working in the built site and
// reports where and what kind, never the text that matched.
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { loadTerms, PUBLIC_TERMS, scan, scanSource, SOURCE_TERMS } from '../../scripts/check-public-terms.mjs';

// The caught terms are built from parts so this file does not itself carry
// the patterns the repository keeps out.
const ID = ['D', 'abc12'].join('-');
const LOCAL = ['', 'Users', 'someone', 'vault'].join('/');
const REVIEW = ['Needs', 'your', 'decision'].join(' ');

function site(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'alexandria-terms-'));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(dir, name, '..'), { recursive: true });
    writeFileSync(join(dir, name), text);
  }
  return dir;
}

describe('check-public-terms', () => {
  it('passes a clean site', () => {
    expect(scan(site({ 'index.html': '<p>A note about queues.</p>', 'data/c.json': '{"a":1}' }), PUBLIC_TERMS)).toEqual([]);
  });

  it('finds a decision-log id, a local path, review wording and a maturity code, by file and line', () => {
    const hits = scan(site({
      'item/x/index.html': `<p>ok</p>\n<p>Decided in ${ID}.</p>`,
      'data/c.json': JSON.stringify({ p: LOCAL }),
      'a.txt': REVIEW,
      'b.js': 'const level = "ML3";',
    }), PUBLIC_TERMS);
    expect(hits).toEqual(expect.arrayContaining([
      { file: 'item/x/index.html', line: 2, what: 'a decision-log id' },
      { file: 'data/c.json', line: 1, what: 'a local path' },
      { file: 'a.txt', line: 1, what: 'review wording' },
      { file: 'b.js', line: 1, what: 'a maturity level code' },
    ]));
    expect(JSON.stringify(hits)).not.toContain('abc12');
  });

  it('ignores files that are not text', () => {
    expect(scan(site({ 'font.woff2': ID }), PUBLIC_TERMS)).toEqual([]);
  });

  it('adds the private list when present, and works without it', () => {
    const dir = site({ 'terms.json': JSON.stringify([['secret[- ]project', 'gi', 'a private name']]) });
    const terms = loadTerms(join(dir, 'terms.json'));
    expect(terms.length).toBe(PUBLIC_TERMS.length + 1);
    // The g flag is dropped so one pattern finds its match in every file.
    const target = site({ 'a.html': 'Secret Project', 'b.html': 'secret-project' });
    expect(scan(target, terms).map((h) => h.file).sort()).toEqual(['a.html', 'b.html']);
    expect(loadTerms(join(dir, 'missing.json')).length).toBe(PUBLIC_TERMS.length);
  });

  it('with --source, checks only the files git tracks, for ids and local paths', () => {
    const repo = site({ 'docs/a.md': `Decided in ${ID}.`, 'src/b.ts': `const p = '${LOCAL}';`, 'notes.md': 'clean', 'untracked.md': ID });
    execFileSync('git', ['init', '--quiet'], { cwd: repo });
    execFileSync('git', ['add', 'docs/a.md', 'src/b.ts', 'notes.md'], { cwd: repo });
    expect(scanSource(repo, SOURCE_TERMS)).toEqual([
      { file: 'docs/a.md', line: 1, what: 'a decision-log id' },
      { file: 'src/b.ts', line: 1, what: 'a local path' },
    ]);
  });
});
