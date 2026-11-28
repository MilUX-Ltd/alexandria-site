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

/** Fails, naming the elements that stick out, if the page scrolls sideways. */
export async function expectNoSideScroll(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  const found = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    const over = document.documentElement.scrollWidth - w;
    if (over <= 0) return { over, window: w, offenders: [] as string[] };
    const offenders: string[] = [];
    for (const el of Array.from(document.querySelectorAll('body *'))) {
      const r = el.getBoundingClientRect();
      const parent = el.parentElement?.getBoundingClientRect();
      if (r.width > 0 && r.right > w + 0.5 && !(parent && parent.right > w + 0.5)) offenders.push(`${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''} right ${Math.round(r.right)}, width ${Math.round(r.width)}`);
    }
    return { over, window: w, offenders: offenders.slice(0, 5) };
  });
  expect(found.over, `scrolls sideways by ${found.over} px in a ${found.window} px window: ${found.offenders.join('; ') || 'no single element found'}`).toBeLessThanOrEqual(0);
}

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
