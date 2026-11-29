# Alexandria site

The public site and read-only connector for Alexandria, MilUX's library on working in the defence sector with AI agents.

- **The site** is a static Astro build: a front page, a map of the library, the library list with search in the browser, and a page for each item.
- **The connector** is one Worker route, `/mcp`: a read-only MCP server with three tools, `list_library`, `search_library` and `get_item`. It runs no model, needs no sign-in and stores nothing.

The library's content is not in this repository. The build reads one data file made by the Alexandria library repository.

## Build

```bash
corepack pnpm@10.34.5 install
corepack pnpm@10.34.5 run fetch-library  # builds the library's data file at the pinned commit (below)
corepack pnpm@10.34.5 build         # prepares the data, builds the pages, runs the public-terms check
corepack pnpm@10.34.5 check:public  # the same check over this repository's own files
corepack pnpm@10.34.5 lint          # ESLint over the code, tests and scripts
corepack pnpm@10.34.5 typecheck     # astro check (needs the prepared data, so run build or prepare-data first)
corepack pnpm@10.34.5 test          # unit tests: the connector, the Worker, the data and terms scripts, the headers
corepack pnpm@10.34.5 test:e2e      # builds, serves with the Worker, and runs the page, accessibility and phone-width tests
corepack pnpm@10.34.5 preview       # serves the build with the Worker at http://localhost:8790
```

The browser tests need Chromium for Playwright (`corepack pnpm@10.34.5 exec playwright install chromium`). They run every page at 1280 px and at 375 px with axe at WCAG 2.2 AA, and every item page at 375 px. Unit tests use the synthetic library in `tests/fixtures/library.json`; browser tests use the real library data, so they need the data file in place first.

## Where the library data comes from

`library.lock.json` names the library repository and the one commit of it this site is built from. `scripts/fetch-library.mjs` fetches that commit into `.library/` (git-ignored), runs the library's own `install`, `check` and `build`, and copies its `dist/library.json` to `src/data/library.json`. CI does the same, so a build never depends on a file from one computer.

To work against a library you have built yourself, without changing the pin:

```bash
ALEXANDRIA_LIBRARY_FILE=../alexandria-library/dist/library.json corepack pnpm@10.34.5 run fetch-library
```

### Moving to a new library version

1. Find the commit on the library's `main` you want, normally the merge of a release, and copy its full 40-character id.
2. On a branch, put it in `library.lock.json` as `commit`. Change nothing else in the same pull request.
3. Run `corepack pnpm@10.34.5 run fetch-library`, then `build`, `test` and `test:e2e`. The browser tests sweep every item page, so new content that breaks the accessibility floor or the phone layout shows here.
4. Open a pull request saying which library version it moves to. CI builds from the new commit, and merging deploys it.

## Pipeline

`.github/workflows/ci.yml` runs on every pull request and every push to `main`: the public-terms guard over the repository, the library data at the pinned commit, lint, type check, unit tests, the build (which ends with the public-terms guard over the built site), and the browser tests. When the `CLOUDFLARE_API_TOKEN` secret is set, a pull request also gets a preview deploy and `main` a production deploy, each followed by `scripts/check-deploy.mjs` against the deployed address (headers, 404, connector). Without the secret those jobs say deploy is not configured and pass. Dependabot proposes updates to packages and actions weekly.

## Working in this repository

Read `CLAUDE.md` first, then `LESSONS-INDEX.md`, `CONTEXT.md` (the glossary and the public interface) and `docs/adr/` (why it is built this way). An agent session here runs under the guard in `.claude/`, which refuses pushes to `main`, merges, tags and deploys by hand; `python3 .claude/hooks/test_guard.py` runs its tests.

`scripts/prepare-data.mjs` carries over only the fields the site uses and writes `src/data/site.json` (pages) and `public/data/connector.json` (connector). `scripts/check-public-terms.mjs` fails the build if working notes, local paths or unpublished item names are found in `dist/`.

## What the site does not do

No cookies and no forms. The only request to another host is Cloudflare Web Analytics, a count of visits that sets no cookie. The content security policy in `public/_headers` allows the site its own files and that counter.

## Licence

Site code and design: CC BY-NC 4.0. Library content: MIT, in the library repository. See `LICENSE`.
