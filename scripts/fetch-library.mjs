// Copies the library's data file into src/data/library.json.
// For now it reads the library repository checked out beside this one
// (../alexandria-library/dist/library.json). The pipeline will later fetch a
// pinned release of the same file from the public library repository.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const from = process.env.ALEXANDRIA_LIBRARY_FILE || join(here, '..', '..', 'alexandria-library', 'dist', 'library.json');
const to = join(here, '..', 'src', 'data', 'library.json');
if (!existsSync(from)) {
  console.error(`No library data file at ${from}. Build the library first, or set ALEXANDRIA_LIBRARY_FILE.`);
  process.exit(1);
}
mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log(`Copied ${from}`);
