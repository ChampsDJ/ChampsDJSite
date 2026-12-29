import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { everyPage } from './site.js';

// SoundCloud is replaced with a blank page, so these tests don't depend on it being up.
test.beforeEach(({ context }) => context.route('https://w.soundcloud.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>player</title>' })));

for (const path of everyPage) {
  test(`${path} loads cleanly and fits the screen`, async ({ page, baseURL }) => {
    const problems = [];
    page.on('pageerror', (e) => problems.push(e.message));
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    page.on('request', (r) => !r.url().startsWith(baseURL) && !r.url().startsWith('https://w.soundcloud.com/player/') && problems.push(`unexpected request to ${r.url()}`));

    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const broken = await page.evaluate(async () => {
      const images = [...document.images];
      images.forEach((i) => (i.loading = 'eager'));
      await Promise.all(images.map((i) => i.decode().catch(() => {})));
      return images.filter((i) => !i.naturalWidth).map((i) => i.src);
    });
    expect(broken, 'broken images').toEqual([]);

    const start = page.viewportSize();
    for (const width of start.width < 600 ? [320, 360, start.width] : [768, 1024, start.width, 1920]) {
      await page.setViewportSize({ width, height: start.height });
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(extra, `sideways scroll at ${width}px`).toBeLessThanOrEqual(0);
    }
    expect(problems).toEqual([]);
  });

  test(`${path} is accessible`, async ({ page }) => {
    await page.goto(path);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
  });
}
