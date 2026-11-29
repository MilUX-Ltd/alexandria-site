// Every page and state the site has, at desktop and at phone width (the
// "phone" project, 375 px): no axe violations at WCAG 2.2 AA, no sideways
// scroll, no policy or script error, one level-one heading, and the language set.
import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, expectNoSideScroll, sample, site, watchConsole } from '../support/pages';

const PAGES: Array<[string, string]> = [
  ['front page', '/'],
  ['map', '/map/'],
  ['map with a job', `/map/?job=${site.routes[0].id}`],
  ['library', '/browse/'],
  ['library searched', '/browse/?q=contract'],
  ['library filtered to skills', '/browse/?kind=skill'],
  ...Object.entries(sample).map(([kind, item]) => [`${kind} page`, `/item/${item.id}/`] as [string, string]),
  ['connect page', '/connect/'],
  ['about page', '/about/'],
];

for (const [name, path] of PAGES) {
  test(`${name} meets the accessibility floor and fits the window`, async ({ page }) => {
    const problems = watchConsole(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-GB');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https:\/\/alexandria\.milux\.co\.uk\//);
    await expectNoSideScroll(page);
    await expectNoAxeViolations(page);
    expect(problems).toEqual([]);
  });
}

test('the 404 page answers 404, meets the floor and leads back to the library', async ({ page }) => {
  const problems = watchConsole(page);
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found.');
  await expect(page.getByRole('link', { name: 'Browse the library' })).toHaveAttribute('href', '/browse/');
  await expectNoSideScroll(page);
  await expectNoAxeViolations(page);
  // The browser reports the page's own 404 status; nothing else may fail.
  expect(problems.filter((p) => !p.includes('the server responded with a status of 404'))).toEqual([]);
});
