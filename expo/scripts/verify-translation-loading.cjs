// Verify a real split chunk, including failure and retry, without a live account.
const assert = require('node:assert/strict');
const mobile = require('playwright-core');
const { openReviewLibrary } = require('./open-review-library.cjs');

(async () => {
  const engine = process.argv[2];
  assert(['chromium', 'webkit'].includes(engine));
  const chrome = engine === 'chromium';
  const browser = await mobile[engine].launch({ headless: true, ...(chrome && { channel: 'chrome' }) });
  try {
    const { page, errors, click } = await openReviewLibrary(browser, {
      ...mobile.devices[chrome ? 'Pixel 5' : 'iPhone 13'], deviceScaleFactor: 1,
    });
    page.setDefaultTimeout(8500);
    assert.equal(await page.evaluate(() => performance.getEntriesByType('resource')
      .some(entry => entry.name.includes('/translationBank-'))), false, 'no translations on app startup');
    let requests = 0;
    await page.route('**/translationBank-*.js', route => ++requests === 1 ? route.abort() : route.fallback());
    await page.goto('https://layout.invalid/cards/talk', { waitUntil: 'domcontentloaded' });
    await click('card-language-fa');
    const byId = id => page.locator('[data-testid="' + id + '"]');
    await byId('retry-card-translation').waitFor();
    assert.equal(requests, 1, 'one request for all visible and background cards');
    const english = await byId('card-english-text').innerText();
    assert(english.length > 0);
    await click('retry-card-translation');
    await page.waitForFunction(() => /[\u0600-\u06ff]/.test(document.querySelector('[data-testid="card-translation-text"]')?.innerText));
    assert.equal(await byId('card-english-text').innerText(), english);
    await click('deck-next-button');
    await page.waitForFunction(first => document.querySelector('[data-testid="card-english-text"]')?.innerText !== first, english);
    await byId('card-translation-text').waitFor();
    assert.equal(requests, 2, 'no duplicate fetch after retry or on swipe');
    assert.deepEqual(errors, []);
    console.log(engine + ': lazy translations, offline fallback, retry, retained prompt and next card PASS');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
