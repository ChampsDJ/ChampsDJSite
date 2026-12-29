import { test, expect } from '@playwright/test';
import { allPages, everyPage, fileFor, origin, read } from './site.js';

const part = (html, tag) => html.match(new RegExp(`<${tag}[ >][\\s\\S]*?</${tag}>`))[0].replace(/ aria-current="page"/g, '');

test('header and footer match on every page', () => {
  for (const page of everyPage) {
    for (const tag of ['header', 'footer']) expect(part(read(fileFor(page)), tag), `${page} ${tag}`).toBe(part(read('index.html'), tag));
  }
});

test('sitemap lists exactly the public pages', () => {
  expect([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort()).toEqual(allPages.map((p) => origin + p).sort());
});

for (const path of allPages) {
  test(`${path} has the right title, description and structured data`, async ({ page }) => {
    await page.route((url) => url.hostname !== '127.0.0.1', (route) => route.abort());
    await page.goto(path);
    const attr = (selector, name) => page.locator(selector).getAttribute(name);
    expect(await attr('link[rel=canonical]', 'href')).toBe(origin + path);
    expect(await attr('meta[property="og:url"]', 'content')).toBe(origin + path);
    expect(await attr('meta[property="og:title"]', 'content')).toBe(await page.title());
    expect((await attr('meta[name=description]', 'content')).length).toBeGreaterThan(50);
    const image = await attr('meta[property="og:image"]', 'content');
    expect((await page.request.get(image.replace(origin, ''))).status()).toBe(200);
    for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(json);
  });
}
