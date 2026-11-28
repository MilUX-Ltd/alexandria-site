// Test support for the page tests: the accessibility floor, side-scroll and
// policy checks, and one real item of each kind from the built site data.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

/** The accessibility floor, as the Tally site sets it: WCAG 2.2 AA. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

export async function expectNoAxeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const found = results.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s), first ${v.nodes[0]?.target.join(' ')}`);
  expect(found).toEqual([]);
}

/** How far the page scrolls sideways; 0 when it fits the window. */
export const sideScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/** Collects content security policy reports and script errors from the console. */
export function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('Content Security Policy')) problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  return problems;
}

interface Item { id: string; kind: string; title: string; group: string }
interface SiteData { items: Item[]; routes: Array<{ id: string; name: string; steps: string[] }> }

/** The built site data, so tests use real ids from the pinned library. */
export const site: SiteData = JSON.parse(readFileSync(new URL('../../src/data/site.json', import.meta.url), 'utf8'));
export const KINDS = ['note', 'method', 'skill', 'role', 'template'];
/** The first item of each kind. */
export const sample = Object.fromEntries(KINDS.map((k) => [k, site.items.find((i) => i.kind === k)!])) as Record<string, Item>;
