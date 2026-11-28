# 0002: Library content stays in its own public repository and is built into the site

Status: accepted, November 2026

## Context
The library's notes, methods, skills, roles and templates are released under MIT. Nothing may become public before it has passed checks for rights, confidentiality and safety, and no private history may come with it. Tally and Foothold each keep content in one repository and site code in another, and each site shows only what its content repository contains.

## Options
1. Two repositories: a public library that checks itself and builds one data file, and this site, which reads that file.
2. One repository for content and site. Less to set up, but a mixed licence and site code in what people download.
3. A database the site reads at run time. No benefit for content that changes by release.

## Decision
Option 1. `MilUX-Ltd/alexandria-library` holds the items as Markdown with a header, runs its own checks, and builds `dist/library.json`. This repository builds its pages and the connector's data from that file and authors no content beyond the pages that explain the site.

`scripts/prepare-data.mjs` carries over only the fields the site uses (listed in `CONTEXT.md`), so a field added to the library's file cannot reach the site by accident.

## Consequences
No runtime database. The data file's shape is a public contract, and the connector's tools are versioned with it. The site never becomes the place where content is edited. The build needs the library's data file; how it gets it is recorded in `README.md`.

## Revisit when
Maintaining two repositories proves heavier than the licence split is worth, or content needs to change more often than the library releases.
