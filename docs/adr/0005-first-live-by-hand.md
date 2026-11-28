# 0005: The first version went live by hand, at a temporary address

Status: accepted, 28 November 2026. A record of what was done, kept so the gap between it and the other records is plain.

## Context
The records above describe a site built the same way as Tally: a pipeline that tests every change, a preview for every pull request, and production deploys only from `main`. On the evening of 28 November 2026 the owner asked for the site to be live that night, before that pipeline existed.

## What was done
- The site and connector were built and tested on one computer and deployed with `wrangler deploy` by hand, on the owner's instruction, as version 0.1.0.
- It is served at the Worker's temporary address, https://alexandria-site.milux.workers.dev. No custom domain and no route is bound.
- Every page carries `noindex` and `robots.txt` disallows everything, so search engines leave it alone until it has its own domain.
- The library's data file was copied from a checkout of the library repository on the same computer, not fetched by a pipeline.
- The connector is a hand-written JSON-RPC handler (`worker/mcp.ts`), not the MCP SDK that Tally's connector uses. It validates every argument by hand and answers with fixed sentences.
- The rate limit is Cloudflare's rate-limit binding: a coarse count per network address, approximate and per location (`wrangler.jsonc`). It is not the per-address limiter Tally runs on a Durable Object.
- Twelve unit tests covered the connector, the headers and the text conversion. There was no lint, no type check, no browser or accessibility test and no deploy check.

## What that leaves to do
- Lint, type check and the agent guard in the repository.
- Unit tests to the level of Tally's connector tests, and Playwright tests with axe at desktop and phone width.
- A pipeline that gets the library's data file without any local file, tests every pull request, deploys a preview per pull request and production from `main`, and checks headers and the connector after each deploy.
- Branch protection that requires the pipeline's checks before merge.
- The connector's gaps against 0003: the item text taken from the library's Markdown rather than turned back from HTML (done after launch, with a page link on every list and search entry), separate fetch tools for methods and roles, the skills catalogue from the Foothold pack, and the "Book a call" link.
- Things that need the owner: the custom domain at cutover and removal of `noindex`, the deploy token as a repository secret, a stricter limiter if abuse appears (a Durable Object is a paid Cloudflare product), analytics, the "Book a call" link and its source label, and the accessibility statement.

## Consequences
Version 0.1.0 has no deploy record in CI. The next deploy from the pipeline replaces it. Until then, a change reaches the live site only by another hand deploy, which this repository's agent guard refuses to an agent.

## Revisit when
The pipeline deploys production from `main` and the site moves to its own domain. This record then stays as history.
