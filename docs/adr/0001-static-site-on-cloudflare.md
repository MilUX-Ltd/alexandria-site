# 0001: A static site on Cloudflare, with one server route for the connector

Status: accepted, November 2026

## Context
Alexandria is public and read-only. There is no sign-in, no account and no personal data. It must cost almost nothing to run: the whole product has a ceiling of £5 a month. MilUX's main site and the Tally site already run on Cloudflare as Workers with static assets. Like Foothold and unlike Tally, Alexandria calls no language model, so it holds no model key.

Alexandria replaces a paid service with sign-in, billing, a managed database and server-side answers. None of that is needed once there are no accounts and no answers written on the server.

## Options
1. Cloudflare Workers static assets: Astro for the pages, TypeScript, Vitest, and Playwright with axe. The Tally baseline, with its security headers, public-terms guard, deploy check and preview deploys.
2. Strip down the paid service's existing app and keep it on its current host. Reuses code, but keeps a server, a database and a codebase built around accounts and billing.
3. GitHub Pages from the library repository. Free, but no server side for the connector.

## Decision
Option 1. A static Astro build served by a Cloudflare Worker with static assets. One server route, `/mcp`, for the connector (0003). Nothing else runs server-side. Search on the site is keyword search in the browser, with no model.

## Consequences
Hosting costs nothing at expected traffic. The build output is plain files, so it could move to any static host. The one door to keep shut is putting logic in the Worker beyond the connector. Tally's recorded lessons apply: interactive code is loaded from files so the content security policy holds, the lockfile is regenerated cleanly, deploys run only from the pipeline, and versions are tagged as they ship.

## Revisit when
Daily Worker invocations pass 50,000, Cloudflare changes its free terms for static assets, or a feature is proposed that needs a second server route.
