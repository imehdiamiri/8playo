// EXPO_REVIEW_DIR=<static export> node scripts/verify-conversation-cards.cjs webkit
// The browser uses only the exported files and an isolated fixture identity.
const assert = require('node:assert/strict');
const mobile = require('playwright-core');
const { openReviewLibrary } = require('./open-review-library.cjs');
const packs = require('../src/content/conversationPacks.json');

const engine = process.argv[2];
assert(['webkit', 'chromium'].includes(engine));
const chrome = engine === 'chromium';
const selector = id => '[data-testid="' + id + '"]';

(async () => {
  const browser = await mobile[engine].launch({ headless: true, ...(chrome && { channel: 'chrome' }) });
  try {
    const phone = {
      ...mobile.devices[chrome ? 'Pixel 5' : 'iPhone 13'],
      viewport: chrome ? { width: 360, height: 640 } : { width: 390, height: 745 },
      deviceScaleFactor: 1,
    };
    const { page, errors, click } = await openReviewLibrary(browser, phone);
    page.setDefaultTimeout(8000);
    await page.goto('https://layout.invalid/cards/talk', { waitUntil: 'domcontentloaded' });
    for (const topic of ['psychology', 'relationships']) {
      await click('cards-filter-' + topic);
      const face = page.locator(selector('front-card') + ' [data-testid^="card-face-"]');
      const prefixes = packs.filter(p => p.subtype === topic).map(p => 'card-face-deck26-' + p.id + '-');
      await page.waitForFunction(list => {
        const card = document.querySelector('[data-testid="front-card"] [data-testid^="card-face-"]');
        return card && list.some(prefix => card.dataset.testid.startsWith(prefix));
      }, prefixes);
      const key = await face.getAttribute('data-testid');
      const [, , , pack, i, j] = key.split('-');
      const data = packs.find(p => p.id === pack);
      assert.equal(data?.subtype, topic, key);
      for (const lang of ['en', 'tr', 'de', 'fr', 'ar', 'fa']) {
        const index = ['en', 'fa', 'tr', 'de', 'fr', 'ar'].indexOf(lang);
        if (index) await click('card-language-' + lang);
        const target = selector(index ? 'card-translation-text' : 'card-english-text');
        const expected = [data.rows[+i - 1][index], data.rows[+j + 9][index]];
        await page.waitForFunction(({ target, expected }) =>
          expected.every(part => document.querySelector(target)?.textContent.includes(part)), { target, expected });
        assert.equal(await face.getAttribute('data-testid'), key);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        if (index) assert.equal(await face.getByText('Translation · preview').count(), 0);
      }
      await page.screenshot({ path: '.expo/' + engine + '-' + topic + '.png' });
      console.log(topic, key, 'EN + 5 locales, identity, compact layout OK');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
