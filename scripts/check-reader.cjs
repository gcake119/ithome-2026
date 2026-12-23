// Optional browser check. Serve the build from disk without contacting live services.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { resolve, sep } = require('node:path');
const assert = require('node:assert/strict');
const root = resolve('dist');
const base = 'https://reader.test' + require('../ithome.config.json').githubPages.base + '/';

async function check(browser, width) {
  const mobile = width <= 820;
  const page = await browser.newPage({ viewport: { width, height: 900 }, isMobile: mobile, hasTouch: mobile });
  await page.route('**/*', route => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    const path = resolve(root, url.slice(base.length).replace(/\/$/, '/index.html') || 'index.html');
    if (!path.startsWith(root + sep)) return route.abort();
    return route.fulfill({ path });
  });
  const failures = [];
  const { posts } = JSON.parse(readFileSync('dist/blog-sync.json', 'utf8'));
  assert.ok(posts.length > 0, 'No published articles to check');
  for (const { day } of posts) {
    const response = await page.goto(base + 'day/' + String(day).padStart(2, '0') + '/');
    assert.equal(response.status(), 200);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('article h1').waitFor();
    const measure = () => page.evaluate(() => document.documentElement.scrollWidth);
    const actual = await measure();
    if (actual > width) failures.push({ day, actual });
    if (mobile && [12, 21, 30].includes(day)) {
      const toggle = page.locator('.mobile-series-directory summary');
      await toggle.click();
      await page.locator('.mobile-series-directory nav').waitFor();
      if (await measure() > width) failures.push({ day, open: true });
      await toggle.click();
      await page.locator('.mobile-series-directory nav').waitFor({ state: 'hidden' });
    }
  }
  await page.close();
  console.log(width, failures.length ? failures : 'OK');
  assert.equal(failures.length, 0);
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [390, 320, 820, 821, 1280]) await check(browser, width);
  } finally {
    await browser.close();
  }
})();
