# 0007: Visits are counted with Cloudflare Web Analytics

Status: accepted, 29 November 2026.

## Context

The site was built to load nothing from any other host and to count no visits, and its footer said so. The owner wants to see how many people visit. Tally already counts visits with Cloudflare Web Analytics, which sets no cookie.

## Decision

- Pages carry Cloudflare Web Analytics, as Tally does. A small loader served by this site (`public/js/cf-beacon.js`) adds Cloudflare's script on alexandria.milux.co.uk only, so test runs, local builds and pull request previews are never counted.
- The site token is public and lives in `src/lib/analytics.ts`. While it is empty no counter is rendered.
- The content security policy allows the counter's script host and the host it reports to, and no other.
- The footer says what is true of the build: with a token, that visits are counted with Cloudflare Web Analytics, which uses no cookies; without one, that the site counts no visits.

## Alternatives

- Cloudflare's own traffic figures for the domain, with no script. They need no change, but they count requests by address and include crawlers, so they overstate people.
- Google Analytics behind a consent banner. It sets cookies and would count only people who accept.

## Consequences

- The site now makes a request to another host on the live address. This is the only one.
- The connector is unchanged: it stores nothing about the caller.
- Revisit if the counter starts to set a cookie, or if more than a count of visits is wanted.
