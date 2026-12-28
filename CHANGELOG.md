# Changelog

## Unreleased (intended 0.2.0: the connector's answers gain fields)

Current version 0.1.0. The change below is a preview for the owner's review; if accepted it is part of the intended 0.2.0 (a minor bump: page wording and look change, addresses and the connector do not).

- Security: updates close every open advisory in the lockfile. `wrangler` is 4.177.0, which brings a fixed `ws`; `cross-spawn` is 7.1.2 and `minimatch` 11.0.28. `css-select` 7.0.0, `css-what` 8.1.0 and `domutils` 4.1.0 are held by a pnpm override, because svgo 4.1.0 still asks for the older, affected versions and Dependabot cannot raise them on its own. Remove the overrides once svgo asks for these versions itself.
- About has a new section, "About MilUX and Matt Odell", just before how Alexandria fits with our other resources: who makes Alexandria and who Matt is, in his own words, with his photo, a "Book an intro call" button to his Calendly and a small LinkedIn button. "How it was built" no longer repeats who makes Alexandria. Wording approved by Matt, 2 December 2026. Tests: `tests/acceptance/about-milux-and-matt.spec.ts`, and the existing About tests that quoted the old sentence or listed the headings are updated to match.

- Front page opening: the line above the headline is gone; under the headline a plain sentence says "It is free to use and needs no account.", the opening is two paragraphs on what Alexandria is and how an AI assistant uses it, and a third button, "Connect your AI assistant", goes to `/connect/`. New sections before the jobs: "An example" (a contract arriving, linked to the job "A contract lands" and the contract review method) and "What is in the library", which defines the five kinds in the same words as the library page (now shared in `src/lib/site.ts`).
- Front page job steps show each item's full title: notes and methods no longer lose a leading "The", and skills and roles show their title instead of their id.
- Connect page: the line above the heading becomes the sentence "It is read-only and needs no account."; new section "Add it in Claude" with the five steps for adding a custom connector, and a sample request.
- Who made it: the footer reads "Built by MilUX, founded by Matt Odell, using AI-assisted engineering.", with Matt Odell linked to the MilUX about page. The About page says MilUX is a small design and delivery consultancy for defence and security, and what each of Tally, Foothold and Alexandria helps you do.
- Plainer labels: the mono label style is no longer set in capitals (12 px, less letter spacing), the map's headings are in sentence case, the line above each page heading is gone from every page (an item page keeps its kind and subject as a plain label), and no " · " separator is rendered: commas, brackets or "and" instead (footer, library list, item pages, the map and its panel).
- Item pages show "By" and the author's name under the title when the library item names an author, and the connector's `get_item` answer gains an `author` field for those items. It shows once the site moves to the library release that carries the field.
- Tests: acceptance tests for all of the above in `tests/acceptance/`; two browser tests updated for the new footer sentence, the front page's opening sentence and the item page's label.

- A preview image for links shared on LinkedIn, Slack and elsewhere: `public/og-image.png` (1200 x 627), with Open Graph and Twitter card tags on every page giving the page's own title, description and address.
- The visit counter is on: the site token is set, so alexandria.milux.co.uk counts visits with Cloudflare Web Analytics and the footer says so.
- Visits can be counted with Cloudflare Web Analytics, which sets no cookie (`docs/adr/0007-visit-counts.md`). The counter loads on alexandria.milux.co.uk only and is off until the site token is set in `src/lib/analytics.ts`. The content security policy allows its two hosts. With a token the footer reads "This site sets no cookies. Visits are counted with Cloudflare Web Analytics, which uses no cookies."; until then it still says the site counts no visits.
- Wording brought into line with Tally, the reference for the MilUX resources: "AI assistant" where the pages said "AI tool", "no account" where the front page said "no sign-up", and browser titles as the page name, a colon and "Alexandria". The front page's line above the title is "Open library · free to use · no account" and its headline is "Use MilUX's methods for defence work." The connect page is headed "Use Alexandria in your AI assistant."
- A new About page (`/about/`), in the top bar: how Alexandria fits with Tally, Foothold and synoia, with a link to the page on milux.co.uk that explains the four, and how Alexandria was built.
- Footer: "Built by MilUX using AI-assisted engineering. How Alexandria is built." replaces "This was built with AI.", and the links row is "Also from MilUX: Tally · Foothold · synoia". The connect page's closing line also points to synoia.
- The connect page now shows the connector's full address, https://alexandria.milux.co.uk/mcp, where it used to say to add `/mcp` to the site's address.
- The site moves to alexandria.milux.co.uk: the custom domain is bound, `noindex` is removed, `robots.txt` allows everything, and each page carries a canonical link. The pipeline checks the custom domain after each production deploy.
- Pipeline, two faults found when the domain moved: a deploy that wrangler reports as only partly done now fails the job (`scripts/deploy-guard.mjs log`, and the deploy steps no longer hide wrangler's exit status behind `tee`); and the custom-domain check now waits until the domain serves the same front page as the deployment just made, and fails if it never does (`scripts/deploy-guard.mjs same`).
- Front page: a new headline, "Work in the defence sector.", and a shorter opening.
- The library pin moves to pick up one renamed job.
- Build context and records: `CLAUDE.md`, `CONTEXT.md`, `LESSONS.md`, `LESSONS-INDEX.md`, `docs/adr/`, `.nvmrc` and `CODEOWNERS`.
- ESLint and a type check (`lint`, `typecheck`), with what they found fixed. The site's pages read their data through a typed module; the built pages are unchanged.
- The agent guard in `.claude/`, with its tests.
- Unit tests for the connector, the Worker, the data and public-terms scripts, the text conversion and the headers (83 tests), on a synthetic library.
- Playwright tests with axe at desktop and phone width: every page, the library search and kind filters, a job on the map, an item of each kind, the connect page, the 404 page, keyboard journeys, reduced motion, and every item page at phone width.
- The pipeline (`.github/workflows/ci.yml`): public-terms guard, library data at a pinned commit, lint, type check, unit tests, build and browser tests on every pull request and push to `main`; preview and production deploys with a deploy check, when the deploy token is set. Dependabot for packages and actions.
- The library data is built from the public library repository at the commit in `library.lock.json`, not copied from a local checkout.
- `check:public` runs the public-terms guard over the repository's own files.
- Connector: `get_item` returns the item's text from the library's Markdown, with citations written out, instead of text turned back from HTML. `list_library` and `search_library` give each item's page `link`. The server's version comes from `package.json`.
- Fixed, found by those tests:
  - The connector echoed any string id and treated an object, list, true or null id as a notification; it now refuses any id that is not a plain number or short token.
  - The connector's body limit counted characters, not bytes; it now counts bytes.
  - The public-terms check printed the text it caught; it now prints the file, line and kind of term only.
  - Map: the numbered skills' link names did not contain their visible text (WCAG 2.5.3). The step number is now drawn beside the link, and the name is "number, title, kind".
  - At 375 px the top bar was 2 px too wide on every page; the name and links are tighter at phone width.
  - At 375 px item pages could be wider than the screen (a long word or link in the text or in "What this rests on"); the column and the source line now wrap.
  - Tables and code blocks scrolled inside boxes a keyboard could not reach; they now wrap.
  - A template's task-list boxes were unlabelled form fields; they are now drawn boxes with a text equivalent.

## 0.1.0 (28 November 2026)

- First version: front page, map, library list, item pages and a page on using the connector.
- Read-only connector at `/mcp` with `list_library`, `search_library` and `get_item`.
- Security headers, a public-terms check on the build, and unit tests for the connector.
