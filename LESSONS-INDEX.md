# Lessons index

| Date | Topic | Entry |
|---|---|---|
| 2026-11-28 | Public repository | Check what may be published before every commit and in every commit message |
| 2026-11-28 | First deploy | The live site went up by hand; it may not match `main` until the pipeline deploys |
| 2026-11-28 | Agent guard | The guard must follow `corepack`; this copy does, and the master should |
| 2026-11-28 | Type check | Build the site data before `typecheck` |
| 2026-11-28 | Site data types | Read site data through `src/lib/site.ts`, not the JSON directly |
| 2026-11-28 | pnpm build scripts | esbuild and workerd scripts are ignored on purpose |
| 2026-11-28 | Browser tests | Serve with `wrangler dev --local`; it applies the headers and the 404 page |
| 2026-11-28 | Map accessibility | Keep decoration out of SVG links; axe runs `<text>` together |
| 2026-11-28 | Phone width | Library text can widen a page; sweep every item page |
| 2026-11-28 | Scrolling boxes | Wrap tables and code rather than scrolling inside them |
| 2026-11-28 | pnpm scripts | `pnpm fetch` is a pnpm command; the script is `fetch-library` |
| 2026-11-28 | Library data | Two builds of one commit differ only in `built` |
| 2026-11-28 | Phone width in CI | Measure after the web fonts load; Linux's fallback font is wider |
| 2026-11-29 | Deploy checks | A partly failed deploy passed, and the domain check accepted the old site; compare with the deployment, never just a 200 |
