// The four MilUX resources link to each other: the footer on every page, the
// About page's section on how they fit together, and the connect page.
import { expect, test } from '@playwright/test';

const OTHERS = [
  ['Tally', 'https://tally.milux.co.uk/'],
  ['Foothold', 'https://foothold.milux.co.uk/'],
  ['synoia', 'https://www.synoia.app/'],
] as const;

for (const path of ['/', '/browse/', '/connect/', '/about/']) {
  test(`the footer on ${path} says who built it and links to the other three resources`, async ({ page }) => {
    await page.goto(path);
    const built = page.locator('footer .footer-built');
    await expect(built).toHaveText('Built by MilUX, founded by Matt Odell, using AI-assisted engineering. How Alexandria is built.');
    await expect(built.getByRole('link', { name: 'MilUX' })).toHaveAttribute('href', 'https://milux.co.uk/');
    await expect(built.getByRole('link', { name: 'How Alexandria is built.' })).toHaveAttribute('href', '/about/#built');
    // visits are counted, and the footer says so (record 0007)
    await expect(page.locator('footer .footer-credits')).toContainText('This site sets no cookies. Visits are counted with Cloudflare Web Analytics, which uses no cookies.');
    await expect(page.locator('script[src="/js/cf-beacon.js"]')).toHaveCount(1);
    await expect(page.locator('script[src*="cloudflareinsights"]')).toHaveCount(0);
    const row = page.locator('footer .footer-family');
    await expect(row).toContainText('Also from MilUX:');
    for (const [name, href] of OTHERS) await expect(row.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
    await expect(row.getByRole('link')).toHaveCount(3);
  });
}

test('About is in the top bar and says how Alexandria fits with the other resources', async ({ page }) => {
  await page.goto('/');
  await page.locator('.site-nav').getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page).toHaveTitle('About: Alexandria');
  await expect(page.getByRole('heading', { level: 2, name: 'How Alexandria fits with our other resources' })).toBeVisible();
  const main = page.locator('main');
  for (const [name, href] of OTHERS) await expect(main.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  await expect(main.getByRole('link', { name: 'See how they fit together.' })).toHaveAttribute('href', 'https://milux.co.uk/resources/');
  await expect(page.locator('#built')).toHaveText('How it was built');
});

test('the front page and the connect page use the shared terms', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1 + p')).toHaveText('It is free to use and needs no account.');
  await expect(page.locator('main')).not.toContainText('AI tool');
  await page.goto('/connect/');
  await expect(page).toHaveTitle('Use Alexandria in your AI assistant: Alexandria');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Use Alexandria in your AI assistant.');
  await expect(page.locator('main')).not.toContainText('AI tool');
  await expect(page.locator('main').getByRole('link', { name: 'synoia' })).toHaveAttribute('href', 'https://www.synoia.app/');
});
