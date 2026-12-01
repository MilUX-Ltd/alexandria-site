// Acceptance tests for the new home page opening, the connect page steps, who
// made the site, and the plainer labels (no capitals, no kickers, no dot
// separators). Written before the change, so they fail until it is built.
import { expect, test, type Page } from '@playwright/test';
import { sample, site } from '../support/pages';

const KIND_NAME: Record<string, string> = { note: 'Note', method: 'Method', skill: 'Skill', role: 'Role', template: 'Template' };
const byId = Object.fromEntries(site.items.map((i) => [i.id, i]));
const contractJob = site.routes.find((r) => r.name === 'A contract lands');
const contractReview = site.items.find((i) => i.title === 'The contract review method');

/** The page's visible text, leaving out script and its data. */
const pageText = (page: Page) =>
  page.evaluate(() => {
    const copy = document.body.cloneNode(true) as HTMLElement;
    for (const s of Array.from(copy.querySelectorAll('script'))) s.remove();
    return copy.textContent ?? '';
  });

test.describe('the home page opening', () => {
  test('says it is free and needs no account in a plain sentence under the headline, with no kicker', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.kicker')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("Use MilUX's methods for defence work.");
    await expect(page.locator('h1 + p')).toHaveText('It is free to use and needs no account.');
    await expect(page.locator('main')).not.toContainText('Open library');
  });

  test('explains the library in two paragraphs and offers three ways in', async ({ page }) => {
    await page.goto('/');
    const main = page.locator('main');
    await expect(main.getByText('Alexandria is where we publish how we do our own work: what we have learned, the procedures we follow and the templates we use. It is free, and you can read it like any library.', { exact: true })).toBeVisible();
    await expect(main.getByText('It is also written for AI assistants. An assistant is like an intern. It does a better job with a written procedure than without one. Connect yours to Alexandria and it can follow ours.', { exact: true })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Explore the map', exact: true })).toHaveAttribute('href', '/map/');
    await expect(main.getByRole('link', { name: 'Browse the library', exact: true })).toHaveAttribute('href', '/browse/');
    await expect(main.getByRole('link', { name: 'Connect your AI assistant', exact: true })).toHaveAttribute('href', '/connect/');
  });

  test('gives an example before the jobs, linked to the job and the procedure', async ({ page }) => {
    expect(contractJob, 'the job "A contract lands" is in the data').toBeTruthy();
    expect(contractReview, 'the contract review method is in the data').toBeTruthy();
    await page.goto('/');
    const h2s = await page.locator('main h2').allTextContents();
    expect(h2s.indexOf('An example')).toBeGreaterThanOrEqual(0);
    expect(h2s.indexOf('An example')).toBeLessThan(h2s.indexOf('Jobs, step by step'));
    const example = page.locator('section', { has: page.getByRole('heading', { level: 2, name: 'An example' }) });
    await expect(example.locator('p')).toHaveText('A contract arrives and you have to decide whether to sign it. Open the job called "A contract lands". One of its steps is our contract review procedure. Give your AI assistant the procedure and the contract. It goes through the contract clause by clause and lists the points to raise before you sign. You read the result and you decide.');
    await expect(example.getByRole('link', { name: 'A contract lands', exact: true })).toHaveAttribute('href', `/map/?job=${contractJob!.id}`);
    await expect(example.getByRole('link', { name: 'contract review procedure', exact: true })).toHaveAttribute('href', `/item/${contractReview!.id}/`);
  });

  test('says what is in the library in the same words as the library page', async ({ page }) => {
    await page.goto('/browse/');
    const says = await page.locator('.lib-group > p').allTextContents();
    expect(says).toHaveLength(5);
    await page.goto('/');
    const h2s = await page.locator('main h2').allTextContents();
    expect(h2s.indexOf('What is in the library')).toBeGreaterThan(h2s.indexOf('An example'));
    const section = page.locator('section', { has: page.getByRole('heading', { level: 2, name: 'What is in the library' }) });
    for (const s of says) await expect(section.getByText(s, { exact: true })).toHaveCount(1);
  });

  test('names every job step by its full title', async ({ page }) => {
    await page.goto('/');
    const routes = page.locator('.routes .route');
    await expect(routes).toHaveCount(site.routes.length);
    for (const [n, r] of site.routes.entries()) {
      const links = routes.nth(n).locator('.route-step a');
      await expect(links).toHaveText(r.steps.map((id) => byId[id].title));
      for (const [k, id] of r.steps.entries()) await expect(links.nth(k)).toHaveAttribute('href', `/item/${id}/`);
    }
  });
});

test.describe('the connect page', () => {
  test('says it is read-only in a plain sentence and gives the steps for Claude', async ({ page }) => {
    await page.goto('/connect/');
    await expect(page.locator('.kicker')).toHaveCount(0);
    await expect(page.locator('h1 + p')).toHaveText('It is read-only and needs no account.');
    const main = page.locator('main');
    await expect(main.getByRole('heading', { level: 2, name: 'Add it in Claude' })).toBeVisible();
    const steps = main.locator('section', { has: page.getByRole('heading', { level: 2, name: 'Add it in Claude' }) }).locator('ol > li');
    await expect(steps).toHaveText([
      'In Claude on the web or the desktop app, open Customize, then Connectors.',
      'Choose + Add, then Add custom connector.',
      'Paste https://alexandria.milux.co.uk/mcp and choose Continue.',
      'For Authentication, choose No sign in, then choose Add.',
      'In a chat, choose +, then Connectors, and turn Alexandria on. Then ask your question.',
    ]);
    await expect(main).toContainText('Find the contract review procedure in Alexandria and use it on the contract I have attached.');
    await expect(main.getByRole('heading', { level: 2, name: 'What it does', exact: true })).toBeVisible();
    await expect(main.getByRole('heading', { level: 2, name: 'What it does not do' })).toBeVisible();
  });
});

test.describe('who made it', () => {
  test('the footer names MilUX and its founder, each linked', async ({ page }) => {
    await page.goto('/');
    const built = page.locator('footer .footer-built');
    await expect(built).toHaveText('Built by MilUX, founded by Matt Odell, using AI-assisted engineering. How Alexandria is built.');
    await expect(built.getByRole('link', { name: 'MilUX', exact: true })).toHaveAttribute('href', 'https://milux.co.uk/');
    await expect(built.getByRole('link', { name: 'Matt Odell', exact: true })).toHaveAttribute('href', 'https://milux.co.uk/about/');
  });

  test('the about page says who makes it and what each resource is for', async ({ page }) => {
    await page.goto('/about/');
    const main = page.locator('main');
    await expect(main).toContainText('Alexandria is made by MilUX, a small design and delivery consultancy for defence and security.');
    await expect(main).toContainText('Tally helps you find companies. Foothold helps you understand the sector and run your company in it. Alexandria helps you do the work.');
  });
});

test.describe('plainer labels', () => {
  const PAGES = ['/', '/map/', '/browse/', '/connect/', '/about/', ...Object.values(sample).map((i) => `/item/${i.id}/`)];

  for (const path of [...PAGES, '/no-such-page/']) {
    test(`${path} has no kicker, no dot separators and no capitalised labels`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator('.kicker')).toHaveCount(0);
      expect(await pageText(page)).not.toContain(' · ');
      const labels = await page.locator('.mono').evaluateAll((els) => els.map((e) => {
        const s = getComputedStyle(e);
        return { transform: s.textTransform, size: parseFloat(s.fontSize) };
      }));
      for (const l of labels) {
        expect(l.transform).toBe('none');
        expect(l.size).toBeGreaterThanOrEqual(12);
      }
    });
  }

  test('the map headings are in sentence case', async ({ page }) => {
    await page.goto('/map/');
    for (const t of await page.locator('#amap .col-h, #amap .grp-h').evaluateAll((els) => els.map((e) => getComputedStyle(e).textTransform))) expect(t).toBe('none');
    await expect(page.locator('#amap .col-h').first()).toHaveText('Notes');
  });

  test('the map panel names an item without a dot separator', async ({ page }) => {
    await page.goto('/map/');
    const id = sample.note.id;
    await page.locator(`#amap a.node[data-id="${id}"]`).focus();
    await expect(page.locator('#map-info .kind')).toHaveText(`Note, ${sample.note.group}`);
  });

  test('an item page still says its kind and subject, as a plain label', async ({ page }) => {
    for (const item of Object.values(sample)) {
      await page.goto(`/item/${item.id}/`);
      await expect(page.locator('.item-hero .item-kind')).toHaveText(`${KIND_NAME[item.kind]}, ${item.group}`);
    }
  });
});
