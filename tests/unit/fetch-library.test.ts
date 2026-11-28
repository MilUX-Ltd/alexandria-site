// scripts/fetch-library.mjs: the pinned library commit is read from one place
// and must be a full commit id in a named repository.
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { readLock } from '../../scripts/fetch-library.mjs';

const lockFile = (body: unknown) => {
  const file = join(mkdtempSync(join(tmpdir(), 'alexandria-lock-')), 'library.lock.json');
  writeFileSync(file, JSON.stringify(body));
  return file;
};

describe('library.lock.json', () => {
  it('the committed lock names the public library and a full commit id', () => {
    const lock = readLock();
    expect(lock.repository).toBe('MilUX-Ltd/alexandria-library');
    expect(lock.commit).toMatch(/^[0-9a-f]{40}$/);
  });

  it('refuses a short id, a branch name or a repository that is not owner/name', () => {
    expect(() => readLock(lockFile({ repository: 'MilUX-Ltd/alexandria-library', commit: 'bc3a6a2' }))).toThrow('full 40-character');
    expect(() => readLock(lockFile({ repository: 'MilUX-Ltd/alexandria-library', commit: 'main' }))).toThrow('full 40-character');
    expect(() => readLock(lockFile({ repository: 'https://example.org/x.git', commit: 'a'.repeat(40) }))).toThrow('owner/name');
  });
});
