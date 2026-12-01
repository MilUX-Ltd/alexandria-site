// What a visitor does: find an item by search and by kind, follow a job on the
// map, open an item, read how to connect, and do it by keyboard.
import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, sample, site } from '../support/pages';

const total = site.items.length;
const KIND_NAME: Record<string, string> = { note: 'Note', method: 'Method', skill: 'Skill', role: 'Role', template: 'Template' };

test('the library search narrows the list as you type and says how many are shown', async ({ page }) => {
  await page.goto('/browse/');
  await expect(page.locator('#count')).toHaveText(`${total} of ${total} shown`);
  const item = sample.method;
  const word = item.title.split(/\s+/).find((w) => w.length > 5)!.toLowerCase();
  await page.getByLabel('Search titles and descriptions').fill(word);
  const expected = site.items.filter((i) => `${i.title} ${(i as unknown as { summary: string }).summary} ${i.id}`.toLowerCase().includes(word)).length;
  await expect(page.locator('#count')).toHaveText(`${expected} of ${total} shown`);
  await expect(page.locator('.rows li:not([hidden])')).toHaveCount(expected);
  await expect(page.getByRole('link', { name: new RegExp(item.title) })).toBeVisible();
  await expectNoAxeViolations(page);
  await page.getByLabel('Search titles and descriptions').fill('zzzzqqqq');
  await expect(page.locator('#count')).toHaveText(`0 of ${total} shown`);
  await expect(page.locator('.lib-kind:not([hidden])')).toHaveCount(0);
});

test('the kind filters are toggle buttons that narrow the list', async ({ page }) => {
  await page.goto('/browse/');
  const skills = page.getByRole('button', { name: 'Skills' });
  await expect(skills).toHaveAttribute('aria-pressed', 'false');
  await skills.click();
  await expect(skills).toHaveAttribute('aria-pressed', 'true');
  const n = site.items.filter((i) => i.kind === 'skill').length;
  await expect(page.locator('#count')).toHaveText(`${n} of ${total} shown`);
  await expect(page.locator('.lib-kind:not([hidden])')).toHaveCount(1);
  await page.getByRole('button', { name: 'Notes' }).click();
  const both = n + site.items.filter((i) => i.kind === 'note').length;
  await expect(page.locator('#count')).toHaveText(`${both} of ${total} shown`);
  await skills.click();
  await expect(skills).toHaveAttribute('aria-pressed', 'false');
  await expectNoAxeViolations(page);
});

test('a search and a kind in the address are applied on arrival', async ({ page }) => {
  await page.goto('/browse/?kind=role&q=security');
  await expect(page.getByLabel('Search titles and descriptions')).toHaveValue('security');
  await expect(page.getByRole('button', { name: 'Specialist roles' })).toHaveAttribute('aria-pressed', 'true');
  for (const kind of await page.locator('.rows li:not([hidden])').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.kind))) expect(kind).toBe('role');
});

test('a job on the map shows its steps in order, from a button or the address', async ({ page }) => {
  const job = site.routes[0];
  await page.goto('/map/');
  const button = page.getByRole('group', { name: 'Show a job on the map' }).getByRole('button', { name: job.name, exact: true });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const panel = page.locator('#map-info');
  await expect(panel.getByRole('heading', { level: 2 })).toHaveText(job.name);
  await expect(panel.locator('.route-step')).toHaveCount(job.steps.length);
  await expect(page.locator('#amap-route .step-dot')).toHaveCount(job.steps.length);
  await expectNoAxeViolations(page);
  await page.goto(`/map/?job=${job.id}`);
  await expect(page.locator('#map-info').getByRole('heading', { level: 2 })).toHaveText(job.name);
});

test('every mark on the map is a link to its item, so the map works without script', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/map/');
  const marks = page.locator('#amap a.node');
  await expect(marks).toHaveCount(site.items.length);
  await expect(page.locator(`#amap a.node[data-id="${sample.note.id}"]`)).toHaveAttribute('href', `/item/${sample.note.id}/`);
  await context.close();
});

test('an item page says what kind it is, gives its details and links on', async ({ page }) => {
  for (const item of Object.values(sample)) {
    await page.goto(`/item/${item.id}/`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(item.title);
    await expect(page.locator('.item-hero .item-kind')).toHaveText(`${KIND_NAME[item.kind]}, ${item.group}`);
    const about = page.getByRole('complementary', { name: 'About this item and its links' });
    await expect(about.getByRole('heading', { name: 'About this item' })).toBeVisible();
    for (const label of ['Version', 'Licence', 'Reviewed', 'Review by']) await expect(about.locator('dt', { hasText: label })).toHaveCount(1);
  }
});

test('the connect page gives the address and the three tools', async ({ page }) => {
  await page.goto('/connect/');
  await expect(page.locator('code.address')).toHaveText('https://alexandria.milux.co.uk/mcp');
  for (const tool of ['list_library', 'search_library', 'get_item']) await expect(page.locator('dt code', { hasText: tool })).toHaveCount(1);
});

test('the connector answers on the same site', async ({ request }) => {
  const get = await request.get('/mcp');
  expect(get.status()).toBe(200);
  expect(await get.text()).toContain('read-only MCP server');
  const post = await request.post('/mcp', { data: { jsonrpc: '2.0', id: 1, method: 'tools/list' } });
  expect(post.status()).toBe(200);
  expect(((await post.json()) as { result: { tools: Array<{ name: string }> } }).result.tools.map((t) => t.name)).toEqual(['list_library', 'search_library', 'get_item']);
});

test.describe('by keyboard', () => {
  test('the skip link is the first stop and moves to the content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('find an item and open it, then reach the connector page', async ({ page }, info) => {
    test.skip(info.project.name === 'phone', 'Keyboard journeys are run at desktop width.');
    await page.goto('/');
    // Tab to the Library link in the top bar.
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      if ((await page.evaluate(() => document.activeElement?.textContent)) === 'Library') break;
    }
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/browse\/$/);
    await page.keyboard.press('Tab');
    for (let i = 0; i < 10 && (await page.evaluate(() => document.activeElement?.id)) !== 'q'; i++) await page.keyboard.press('Tab');
    await expect(page.getByLabel('Search titles and descriptions')).toBeFocused();
    await page.keyboard.type(sample.template.title);
    await page.keyboard.press('Tab');
    for (let i = 0; i < 10 && !(await page.evaluate(() => document.activeElement?.closest('.rows'))); i++) await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(sample.template.title);
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      if ((await page.evaluate(() => document.activeElement?.textContent)) === 'Connect') break;
    }
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/connect\/$/);
  });

  test('every focusable element shows where focus is', async ({ page }) => {
    await page.goto('/browse/');
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return 'none-needed';
        const s = getComputedStyle(el);
        return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 ? 'visible' : `${el.tagName} ${el.className}`;
      });
      expect(outline === 'visible' || outline === 'none-needed', `focus not shown on ${outline}`).toBe(true);
    }
  });
});

test('nothing moves when the visitor asks for reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/browse/');
  const moving = await page.evaluate(() =>
    Array.from(document.querySelectorAll('*')).filter((el) => {
      const s = getComputedStyle(el);
      const long = (v: string) => v.split(',').some((t) => parseFloat(t) > 0.01);
      return long(s.transitionDuration) || (s.animationName !== 'none' && long(s.animationDuration));
    }).length,
  );
  expect(moving).toBe(0);
});
