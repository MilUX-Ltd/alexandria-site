# Changelog

## Unreleased (intended 0.1.1)

- Build context and records: `CLAUDE.md`, `CONTEXT.md`, `LESSONS.md`, `LESSONS-INDEX.md`, `docs/adr/`, `.nvmrc` and `CODEOWNERS`.
- ESLint and a type check (`lint`, `typecheck`), with what they found fixed. The site's pages read their data through a typed module; the built pages are unchanged.
- The agent guard in `.claude/`, with its tests.

## 0.1.0 (28 November 2026)

- First version: front page, map, library list, item pages and a page on using the connector.
- Read-only connector at `/mcp` with `list_library`, `search_library` and `get_item`.
- Security headers, a public-terms check on the build, and unit tests for the connector.
