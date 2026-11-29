# Lessons

Read at the start of every session. Add a dated entry when something surprised you or cost time. Curated monthly: recurring lessons graduate into `CLAUDE.md` or an ADR.

## 2026-11-28

- Repository created public. Anything written here is published; check the "What never goes in this repo" list in `CLAUDE.md` before every commit, and keep review working out of commit messages too.
- The first version went live by hand (`docs/adr/0005-first-live-by-hand.md`). Until the pipeline deploys production, the live site may not match `main`.
- The agent hook set as copied from Tally did not look past `corepack`, so `corepack pnpm@10.34.5 exec wrangler deploy` was allowed. This repository's copy (0.1.3) follows `corepack`, and its tests check the corepack forms. Carry the change to the master copy of the hook set.
- `astro check` and the pages need `src/data/site.json`, which is built, not committed. Run `node scripts/prepare-data.mjs` (after fetching the library's data file) before `typecheck`, or it fails on a missing module rather than on a type.
- The page and component code reads the site data through `src/lib/site.ts`, which states its shape. Importing `src/data/site.json` directly gives types inferred from whatever was last built, and the type check then passes or fails with the data.
- pnpm reports "Ignored build scripts: esbuild, workerd". Both ship prebuilt binaries for the platforms used here and the build works without their scripts. Do not approve them without a reason recorded on a card.
- `wrangler dev --local` serves the built site with `public/_headers`, the 404 page with status 404, and `/mcp` from the Worker, so the browser tests run against it rather than `astro preview`.
- axe reads the text of an SVG link's `<text>` children as its visible text, run together with no space, and `aria-hidden` on a `<text>` does not take it out. A label in a link's `aria-label` must contain that text, so a decoration such as a step number is drawn outside the link.
- At 375 px a single long link in an item (often in "What this rests on") or a code block widens the page. One item of each kind did not show it; the sweep of every item page did. Keep `overflow-wrap` on text that comes from the library.
- A box that scrolls sideways (`overflow-x: auto` on a table or `pre`) fails axe's `scrollable-region-focusable` at phone width. Wrap the content instead.
- `pnpm fetch` is pnpm's own command and does not run a script called `fetch`. The script is `fetch-library`, and CI uses `pnpm run` for every script.
- The library's `built` time changes on every build, so two builds of the same commit differ in that field only. Compare data files without it.
- On the Linux CI runner the phone-width tests first failed on every page by 5 px, where they passed on macOS: the page was measured before the web fonts loaded, and Linux's fallback font is wider. The check now waits for `document.fonts.ready` and names the elements that stick out when it fails. A visitor on Linux on a slow connection may still see the 5 px until the fonts arrive.
- On the first deploy to alexandria.milux.co.uk wrangler uploaded the Worker, could not bind the domain because old DNS records were in the way, printed an error and the job still passed: the step piped wrangler into `tee` without `pipefail`, and wrangler leaves a working workers.dev address behind on a partial update. The domain check then passed too, because it only waited for a 200 and the previous site was still answering there. Deploy steps now set `pipefail` and read the log with `scripts/deploy-guard.mjs log`; the domain check compares the domain's front page with the deployment's (`deploy-guard.mjs same`). A check that something answers is not a check that the right thing answers.
