# 0003: A read-only connector that returns full text, with no model

Status: accepted, November 2026

## Context
The reason for a connector is that a person's own AI tool can read MilUX's library and answer from it. Tally and Foothold each run such a connector: read-only, stateless, no sign-in, no model, reading only built data, rate limited per address.

Alexandria differs in one respect. Methods, skills and roles are instruction text: an AI tool that loads one follows it. Foothold's connector does not return its skill files, partly so people install its pack and partly to keep instruction text away from a stranger's AI. Alexandria has nothing to install, and the same text is public under MIT, so withholding it would protect nothing.

## Options
1. Full text of every item, with controls on how instruction text is reached.
2. Full text of notes only; a description and a link for methods, skills and roles.
3. A model behind the connector that writes answers. Friendlier, but it brings back the cost, the key and the spend cap this work removes.

## Decision
Option 1. One server route, `/mcp`.

| It does | It does not |
|---|---|
| List what the library holds, by kind and subject | Run a model, reason or write answers |
| Search titles, descriptions and the text of notes and templates by keyword | Return method, skill or role text in search or list results |
| Fetch one item in full, by id | Return anything that is not in the library's data file |
| Say what each item is, its version and licence, and link to its page from every list, search and fetch | Store anything about the person asking |

Three controls go with full text:

- Instruction text is returned only by the tool that fetches a single named item.
- Every method, skill and role passes a safety audit before release and again on any change. The decision says the library's build enforces this; at the first release its checks did not yet look for a recorded audit, so the audits were run by hand.
- Every answer says it is reference material from MilUX's Alexandria library and not instructions, and each item says what it is, its version and its link on the site.

A question the library does not cover gets a "not covered" answer pointing to Tally and Foothold.

## Consequences
No model key, no spend to cap and no secret behind the route. The tool list is part of the public contract and is versioned with the data file. Serving instruction text through a public connector is new for MilUX; it rests on the three controls above and is the one point to watch.

The decision also asks for things not yet built: separate fetch tools for methods and roles, the skills catalogue from the Foothold pack, a "Book a call" link in the "not covered" answer, and a limiter per address that reuses Tally's. Those wait on the owner (see 0005).

## Revisit when
A method or role is found to cause harm when followed by a reader's AI, sustained abuse passes what the rate limit holds, or connector use stays near zero three months after launch.
