# Alexandria site

The public site and read-only connector for Alexandria, MilUX's library on working in the defence sector with AI agents.

- **The site** is a static Astro build: a front page, a map of the library, the library list with search in the browser, and a page for each item.
- **The connector** is one Worker route, `/mcp`: a read-only MCP server with three tools, `list_library`, `search_library` and `get_item`. It runs no model, needs no sign-in and stores nothing.

The library's content is not in this repository. The build reads one data file made by the Alexandria library repository.

## Build

```bash
corepack pnpm@10.34.5 install
node scripts/fetch-library.mjs      # copies ../alexandria-library/dist/library.json
corepack pnpm@10.34.5 build         # prepares the data, builds the pages, runs the public-terms check
corepack pnpm@10.34.5 lint          # ESLint over the code, tests and scripts
corepack pnpm@10.34.5 typecheck     # astro check (needs the prepared data, so run build or prepare-data first)
corepack pnpm@10.34.5 test          # unit tests for the connector, the headers and the text conversion
corepack pnpm@10.34.5 preview       # serves the build with the Worker at http://localhost:8790
```

## Working in this repository

Read `CLAUDE.md` first, then `LESSONS-INDEX.md`, `CONTEXT.md` (the glossary and the public interface) and `docs/adr/` (why it is built this way). An agent session here runs under the guard in `.claude/`, which refuses pushes to `main`, merges, tags and deploys by hand; `python3 .claude/hooks/test_guard.py` runs its tests.

`scripts/prepare-data.mjs` carries over only the fields the site uses and writes `src/data/site.json` (pages) and `public/data/connector.json` (connector). `scripts/check-public-terms.mjs` fails the build if working notes, local paths or unpublished item names are found in `dist/`.

## What the site does not do

No cookies, no analytics, no forms and no requests to any other host. The content security policy in `public/_headers` allows the site only its own files.

## Licence

Site code and design: CC BY-NC 4.0. Library content: MIT, in the library repository. See `LICENSE`.
