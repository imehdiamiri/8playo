// Use the local static export and an offline player. Never log a role.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
const byId = key => '[data-testid="' + key + '"]';
const output = '.expo/private-boards';

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    page.setDefaultTimeout(15000);
    for (const game of ['memory_grid', 'memory_path', 'imposter']) {
      await page.setViewport({width: 390, height: 844});
      await page.goto('https://layout.invalid/game/' + game + '/setup?mode=singleDevice', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector(byId('setup-start-button'));
      await click('setup-start-button');
      await click('game-ready-button');
      const secret = game === 'imposter';
      const key = secret ? byId('imposter-hold-to-reveal') : '.mb-board button';
      await page.waitForSelector(key, {visible: true});
      for (const [width, height] of [[320,568], [844,390], [390,844]]) {
        await page.setViewport({width, height});
        await page.evaluate(() => document.fonts.ready);
        await new Promise(resolve => setTimeout(resolve, 400));
        await page.screenshot({path: output + '/' + game + '-' + width + '.png'});
        if (secret) {
          assert(await page.$eval(byId('imposter-language-row'), row => {
            const r = row.getBoundingClientRect();
            return row.children.length === 5 && [...row.children].every(el => {
              const b = el.getBoundingClientRect();
              return b.top === r.top && el.contains(document.elementFromPoint(b.x + b.width / 2, b.bottom - 4));
            });
          }), 'All five languages visible at ' + width);
        }
        assert(await page.$$eval(key, els => els.length && els.every(el => {
          const r = el.getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1 && r.height > 20;
        })), game + ' fits at ' + width);
      }
      if (secret) {
        const role = byId('imposter-role');
        assert.equal(await page.$(role), null);
        await page.hover(key);
        await page.mouse.down();
        await page.waitForSelector(role, {visible: true});
        await page.mouse.up();
        await page.waitForSelector(role, {hidden: true});
        await click('imposter-got-it-button');
        await page.waitForSelector(byId('game-ready-button'));
        assert.equal(await page.$(role), null);
      } else if (game === 'memory_grid') {
        assert.equal(await page.$('.mb-found svg'), null);
        await page.click(key);
        await page.waitForSelector('.mb-special svg');
        assert.equal(await page.$('.mb-found svg'), null);
      } else {
        assert.equal(await page.$$eval('.mb-head', els => els.length), 1);
        assert.equal(await page.$('.mb-neighbor span'), null);
      }
      console.log(game + ' PASS');
      await click('session-exit-button');
      await click('action-confirm');
      await page.waitForSelector(byId('session-exit-button'), {hidden:true});
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
