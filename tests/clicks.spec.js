import { test, expect } from '@playwright/test';
import { everyPage } from './site.js';

// Other sites are replaced with a blank page, so these tests only check where a click goes.
test.beforeEach(({ context, baseURL }) => context.route((url) => !url.href.startsWith(baseURL), (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>other site</title>' })));

for (const path of everyPage) {
  test(`${path} every link works when clicked`, async ({ page, request, baseURL }) => {
    test.setTimeout(90_000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    const all = page.locator('a:not(.skip)');
    // The header and footer match on every page (seo.spec.js checks that), so the footer is only clicked on the home page.
    const links = await all.evaluateAll((list, home) => list.map((a, i) => ({ i, href: a.href, place: a.closest('header, main, footer')?.tagName }))
      .filter((a) => home || a.place !== 'FOOTER'), path === '/');
    expect(links.length).toBeGreaterThan(0);

    const seen = new Set();
    for (const { i, href, place } of links) {
      if (seen.has(place + href)) continue;
      seen.add(place + href);
      const link = all.nth(i);
      await expect(link, href).toBeVisible();
      if (href.startsWith('mailto:')) {
        expect(href).toMatch(/^mailto:champs@champsentertainment\.com(\?subject=Booking%20Champs)?$/);
        continue;
      }
      if (href.endsWith('.pdf')) {
        const pdf = await request.get(href);
        expect(pdf.status()).toBe(200);
        expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
        continue;
      }
      await link.click();
      await expect(page).toHaveURL(href);
      if (href.startsWith(baseURL)) {
        await expect(page.locator('h1')).not.toHaveText("This One Didn't Make the Set");
        const { hash } = new URL(href);
        if (hash) await expect(page.locator(hash)).toBeInViewport();
      }
      await page.goto(path);
    }
    expect(errors).toEqual([]);
  });
}

test('every tracklist opens, shows the number of tracks it says, and closes', async ({ page }) => {
  await page.goto('/sets/');
  const sets = await page.locator('details').all();
  expect(sets.length).toBeGreaterThan(0);
  for (const set of sets) {
    const summary = set.locator('summary');
    const list = set.locator('ol');
    await expect(list).toBeHidden();
    await summary.click();
    await expect(list).toBeVisible();
    const said = Number((await summary.textContent()).match(/\d+/)[0]);
    await expect(list.locator('li')).toHaveCount(said);
    await summary.click();
    await expect(list).toBeHidden();
  }
});

test('hero video plays, pauses and plays again', async ({ page }) => {
  await page.goto('/');
  const button = page.locator('#video-toggle');
  const paused = () => page.locator('#hero-video').evaluate((v) => v.paused);
  await expect(button).toHaveText('Pause Video');
  expect(await paused()).toBe(false);
  await button.click();
  await expect(button).toHaveText('Play Video');
  expect(await paused()).toBe(true);
  await button.click();
  await expect(button).toHaveText('Pause Video');
  expect(await paused()).toBe(false);
});

test('hero video waits for a click when the visitor prefers less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const button = page.locator('#video-toggle');
  await expect(button).toHaveText('Play Video');
  await button.click();
  await expect(button).toHaveText('Pause Video');
});

test('keyboard users can skip to the content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip')).toBeFocused();
  await expect(page.locator('a.skip')).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/#main');
});

test('unknown addresses show the styled 404 page, and its button goes home', async ({ page }) => {
  for (const path of ['/nope', '/some/deep/page', '/%3Cscript%3Ealert(1)%3C/script%3E']) {
    const response = await page.goto(path);
    expect(response.status()).toBe(404);
    await expect(page.locator('h1')).toHaveText("This One Didn't Make the Set");
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(11, 11, 13)');
    await page.getByRole('link', { name: 'Back to the Homepage' }).click();
    await expect(page).toHaveURL('/');
  }
});
