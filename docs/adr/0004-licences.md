# 0004: Site code under CC BY-NC 4.0; library content under MIT

Status: accepted, November 2026

## Context
The library's purpose is that people use it, copy it and give it to their AI tools. The site's design and code are MilUX's work, shared so others can learn from it, as the Tally and Foothold sites are.

## Options
1. Content under MIT in the library repository; site code and design under CC BY-NC 4.0 in this one.
2. Everything under MIT. Simple, but it lets anyone resell the site as it stands.
3. Everything under CC BY-NC 4.0. It would stop people using the methods and templates in paid work, which is what they are for.

## Decision
Option 1. Some items also contain public sector information under the Open Government Licence v3.0, and say so. The Alexandria mark and the MilUX name are not licensed for reuse. The fonts are under the SIL Open Font Licence 1.1. `LICENSE` states all of this, and the site footer says it in short.

## Consequences
The MIT release cannot be withdrawn: once an item is public, it stays usable. This is why the library's checks run before anything is pushed. This repository never copies library content into its history; it reads the built data file at build time.

## Revisit when
The owner decides a different licence serves the purpose better. A change can only apply from then on.
