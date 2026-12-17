// Exercise the local web export in Chromium using only intercepted requests.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const output = '.expo/timing-games';
const byId = id => `[data-testid="${id}"]`;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    fs.mkdirSync(output, { recursive: true });
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    page.setDefaultTimeout(25000);
    const visible = id => page.waitForSelector(byId(id), { visible: true });
    const text = id => page.$eval(byId(id), el => el.textContent.trim());
    const visit = async (game, setup = false) => {
      if (await page.$(byId('session-exit-button'))) {
        await click('session-exit-button');
        await click('action-confirm');
      }
      const tile = 'game-card-touch-' + game;
      await visible(tile);
      await page.$eval(byId(tile), el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await click(tile);
      await page.waitForFunction(game => location.pathname === '/game/' + game, {}, game);
      await click(setup ? 'game-detail-mode-singleDevice' : 'game-detail-play-solo');
      if (setup) await click('setup-start-button');
    };
    const capture = async (name, controls) => {
      await page.evaluate(() => document.fonts.ready);
      await wait(360);
      const targets = await page.evaluate(ids => ids.map(id => {
        const el = document.querySelector('[data-testid="' + id + '"]');
        const { width, height, left, top, right, bottom } = el.getBoundingClientRect();
        return { id, width, height, inside: left >= -1 && top >= -1 && right <= innerWidth + 1 && bottom <= innerHeight + 1 };
      }), controls);
      await page.screenshot({ path: `${output}/${name}.png` });
      for (const target of targets) {
        assert(target.width >= 48 && target.height >= 48 && target.inside, JSON.stringify(target));
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name);
      console.log('Verified', name);
    };

    await visit('guess_the_seconds', true);
    await visible('guess-preset-10');
    await click('guess-preset-10');
    assert.equal(await text('guess-seconds-target'), '10.00');
    await click('guess-seconds-plus');
    assert.equal(await text('guess-seconds-target'), '11.00');
    await capture('guess-target', ['guess-seconds-start-button', 'guess-preset-10']);
    await click('guess-seconds-start-button');
    await visible('guess-seconds-stop-button');
    assert.equal(await page.$(byId('guess-preset-10')), null);
    await click('guess-seconds-stop-button');
    await visible('guess-seconds-delta');
    assert.match(await text('guess-seconds-delta'), /^\d+(\.\d+)?s early$/);
    await capture('guess-seconds', ['guess-seconds-next-button']);

    await visit('reaction_time');
    await visible('reaction-time-press');
    await capture('reaction-signal', ['reaction-time-press']);
    await click('reaction-time-press');
    await visible('reaction-attempts');
    assert.equal(await text('reaction-attempt-1'), 'Too early');
    await click('reaction-time-continue-button');
    await page.waitForFunction(() => document.querySelector('[data-testid="reaction-time-press"]')?.textContent.includes('TAP!'));
    await click('reaction-time-press');
    await visible('reaction-attempt-2');
    assert.match(await text('reaction-attempt-2'), /^\d+ ms$/);
    assert.equal(await text('reaction-attempt-3'), '—');
    await capture('reaction-time', ['reaction-time-continue-button']);

    await page.setViewport({ width: 320, height: 568 });
    await visit('eye_sight');
    await visible('eyesight-key-1');
    for (const digit of '123') await click('eyesight-key-' + digit);
    await click('eyesight-slot-1');
    await capture('eye-sight-selection', ['eyesight-slot-1', 'eyesight-key-submit', 'eyesight-key-0']);
    await click('eyesight-key-4');
    assert.deepEqual(await Promise.all([0, 1, 2].map(i => text('eyesight-slot-' + i))), ['1', '4', '3']);
    await page.setViewport({ width: 844, height: 390 });
    await capture('eye-sight-landscape', ['eyesight-slot-1', 'eyesight-key-del', 'eyesight-key-submit']);
    await click('eyesight-key-submit');
    await visible('eyesight-answer-digit-1');
    assert.equal(await text('eyesight-answer-digit-1'), '4');

    await page.setViewport({ width: 390, height: 844 });
    await visit('drum_challenge');
    await visible('drum-start-listening');
    await capture('drum-pad', ['drum-start-listening']);
    await click('drum-start-listening');
    await visible('drum-challenge-tap-btn');
    await page.waitForFunction(selector => {
      const drum = document.querySelector(selector);
      return drum?.textContent.includes('Tap on beat') && drum.getAttribute('aria-disabled') !== 'true';
    }, {}, byId('drum-challenge-tap-btn'));
    assert.equal(await page.$(byId('drum-timing-line')), null);
    await click('drum-challenge-tap-btn');
    await visible('drum-tap-marker');
    assert.match(await text('drum-timing-delta'), /ms early$/);
    assert(await page.evaluate(() => {
      const box = id => document.querySelector('[data-testid="' + id + '"]').getBoundingClientRect();
      const line = box('drum-timing-line'), mark = box('drum-tap-marker');
      const tap = mark.x + mark.width / 2;
      return tap >= line.x - 1 && tap < line.x + line.width / 2;
    }));
    await capture('drum-challenge', ['drum-challenge-next-attempt']);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
