# Lessons

Read at the start of every session. Add a dated entry when something surprised you or cost time. Curated monthly: recurring lessons graduate into `CLAUDE.md` or an ADR.

## 2026-11-28

- Repository created public. Anything written here is published; check the "What never goes in this repo" list in `CLAUDE.md` before every commit, and keep review working out of commit messages too.
- The first version went live by hand (`docs/adr/0005-first-live-by-hand.md`). Until the pipeline deploys production, the live site may not match `main`.
- The agent hook set as copied from Tally did not look past `corepack`, so `corepack pnpm@10.34.5 exec wrangler deploy` was allowed. This repository's copy (0.1.3) follows `corepack`, and its tests check the corepack forms. Carry the change to the master copy of the hook set.
- `astro check` and the pages need `src/data/site.json`, which is built, not committed. Run `node scripts/prepare-data.mjs` (after fetching the library's data file) before `typecheck`, or it fails on a missing module rather than on a type.
- The page and component code reads the site data through `src/lib/site.ts`, which states its shape. Importing `src/data/site.json` directly gives types inferred from whatever was last built, and the type check then passes or fails with the data.
- pnpm reports "Ignored build scripts: esbuild, workerd". Both ship prebuilt binaries for the platforms used here and the build works without their scripts. Do not approve them without a reason recorded on a card.
