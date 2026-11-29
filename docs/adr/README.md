# Architecture decisions

How the Alexandria site is built, and why. Written for anyone learning the approach. Each record states the choice, the alternatives, and what would make us revisit it. The decisions were made by the owner of MilUX on 28 November 2026; these are the parts that concern this repository.

| ADR | Decision |
|---|---|
| [0001](0001-static-site-on-cloudflare.md) | A static site on Cloudflare, with one server route for the connector |
| [0002](0002-data-built-from-the-library.md) | Library content stays in its own public repository and is built into the site |
| [0003](0003-read-only-connector-full-text-no-model.md) | A read-only connector that returns full text, with no model |
| [0004](0004-licences.md) | Site code under CC BY-NC 4.0; library content under MIT |
| [0005](0005-first-live-by-hand.md) | The first version went live by hand, at a temporary address |
| [0006](0006-own-domain.md) | The site moves to its own domain |
| [0007](0007-visit-counts.md) | Visits are counted with Cloudflare Web Analytics |
