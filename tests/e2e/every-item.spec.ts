// Every item page in the library, not only one of each kind: at phone width
// it fits the window and has no axe violations at WCAG 2.2 AA. Item text comes
// from the library, so this is where a long word, a wide table or a heading
// out of order in one item shows up.
import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, sideScroll, site } from '../support/pages';

test.describe('every item page at phone width', () => {
  test.skip(({ isMobile }) => !isMobile, 'Run once, in the phone project.');
  for (const item of site.items) {
    test(`${item.kind} ${item.id}`, async ({ page }) => {
      const res = await page.goto(`/item/${item.id}/`);
      expect(res?.status()).toBe(200);
      expect(await sideScroll(page)).toBeLessThanOrEqual(0);
      await expectNoAxeViolations(page);
    });
  }
});
