// Puts the library's data file at src/data/library.json.
//
// By default it builds the file from the public library repository at the
// commit pinned in library.lock.json: a shallow fetch of that one commit into
// .library/ (git-ignored), the library's own install, check and build, then a
// copy of its dist/library.json. Nothing from this computer is needed, so CI
// and a fresh clone get the same file.
//
// ALEXANDRIA_LIBRARY_FILE=<path> copies a data file you already have instead,
// for working against an unreleased library. The build says which it used.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SHA = /^[0-9a-f]{40}$/;
const REPO = /^[A-Za-z0-9-]+\/[A-Za-z0-9._-]+$/;
const PNPM = ['pnpm@10.34.5'];

/** Reads and checks library.lock.json. */
export function readLock(file = join(root, 'library.lock.json')) {
  const lock = JSON.parse(readFileSync(file, 'utf8'));
  if (!REPO.test(String(lock.repository))) throw new Error('library.lock.json: "repository" must be owner/name');
  if (!SHA.test(String(lock.commit))) throw new Error('library.lock.json: "commit" must be a full 40-character commit id');
  return { repository: lock.repository, commit: lock.commit };
}

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ['ignore', 'inherit', 'inherit'] });
const read = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: 'utf8' }).trim();

/** Fetches the pinned commit into dir, builds the library there, and returns the data file's path. */
export function buildLibrary({ repository, commit }, dir = join(root, '.library')) {
  const head = existsSync(join(dir, '.git')) ? read('git', ['rev-parse', 'HEAD'], dir) : '';
  if (head !== commit) {
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    run('git', ['init', '--quiet'], dir);
    run('git', ['remote', 'add', 'origin', `https://github.com/${repository}.git`], dir);
    run('git', ['fetch', '--quiet', '--depth', '1', 'origin', commit], dir);
    run('git', ['checkout', '--quiet', '--detach', 'FETCH_HEAD'], dir);
    const got = read('git', ['rev-parse', 'HEAD'], dir);
    if (got !== commit) throw new Error(`fetched ${got}, expected ${commit}`);
  }
  run('corepack', [...PNPM, 'install', '--frozen-lockfile'], dir);
  run('corepack', [...PNPM, 'run', 'check'], dir);
  run('corepack', [...PNPM, 'run', 'build'], dir);
  return join(dir, 'dist', 'library.json');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const to = join(root, 'src', 'data', 'library.json');
  let from = process.env.ALEXANDRIA_LIBRARY_FILE;
  if (from) {
    if (!existsSync(from)) {
      console.error(`fetch-library: no file at ${from}`);
      process.exit(1);
    }
    console.log('fetch-library: using ALEXANDRIA_LIBRARY_FILE, not the pinned library commit');
  } else {
    const lock = readLock();
    console.log(`fetch-library: building ${lock.repository} at ${lock.commit}`);
    from = buildLibrary(lock);
  }
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  const lib = JSON.parse(readFileSync(to, 'utf8'));
  console.log(`fetch-library: library ${lib.version}, ${lib.items.length} items, written to src/data/library.json`);
}
