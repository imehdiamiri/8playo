// Exercise real web gameplay on a static export with the offline test profile.
// Run from expo/ with EXPO_REVIEW_DIR set to the export. Never sends answers.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
const byId = id => `[data-testid="${id}"]`;
const group = prefix => `[data-testid^="${prefix}"]`;

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    page.setDefaultNavigationTimeout(45000);
    const output = '.expo/party-actions';
    fs.mkdirSync(output, { recursive: true });
    const wait = id => page.waitForSelector(byId(id), { visible: true });
    const absent = id => page.waitForSelector(byId(id), { hidden: true });
    const count = selector => page.$$eval(selector, els => els.length);
    const capture = async name => {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' bounds');
      await page.screenshot({ path: output + '/' + name + '.png' });
    };
    const start = async (game, players) => {
      console.log('Opening ' + game + ' with ' + players + ' players');
      if (await page.$(byId('session-exit-button'))) {
        await click('session-exit-button');
        await click('action-confirm');
        await absent('session-exit-button');
      }
      await page.goto('https://layout.invalid/game/' + game + '/setup?mode=singleDevice', { waitUntil: 'domcontentloaded' });
      await wait('setup-start-button');
      const inputs = byId('setup-players-card') + ' input';
      const current = await count(inputs);
      for (let i = 0; i < Math.abs(current - players); i++) {
        await click('setup-player-' + (players > current ? 'plus' : 'minus'));
      }
      assert.equal(await count(inputs), players);
      await click('setup-start-button');
      await wait('session-exit-button');
    };

    await start('draw_rush', 2);
    await click('game-ready-button');
    await click('draw-rush-start-drawing');
    const canvas = await wait('draw-rush-canvas');
    const bounds = await canvas.boundingBox();
    const draw = async x => {
      await page.mouse.move(bounds.x + x, bounds.y + 108);
      await page.mouse.down();
      await page.mouse.move(bounds.x + x + 90, bounds.y + 178, { steps: 8 });
      await page.mouse.up();
    };
    const strokes = () => canvas.$$eval('svg path', paths => paths.map(el => el.getAttribute('d')));
    await draw(48);
    await draw(122);
    const before = await strokes();
    assert.equal(before.length, 2);
    await click('draw-rush-clear');
    await wait('draw-rush-restore');
    assert.deepEqual(await strokes(), []);
    await capture('draw-restore');
    await click('draw-rush-restore');
    assert.deepEqual(await strokes(), before);
    await click('draw-rush-clear');
    await wait('draw-rush-restore');
    await draw(64);
    await absent('draw-rush-restore');
    assert.equal((await strokes()).length, 1);
    await click('draw-rush-clear');
    await wait('draw-rush-restore');
    await absent('draw-rush-restore');
    assert.deepEqual(await strokes(), []);
    console.log('Draw & Rush: restore exact strokes, invalidate and expire PASS');

    await page.setViewport({ width: 320, height: 568 });
    await start('spin_bottle', 3);
    for (const action of ['truth', 'dare']) {
      await click('spin-bottle-spin-btn');
      await wait('spin-bottle-selected');
      assert.equal(await count(byId('spin-bottle-continue-btn')), 0);
      const [name, truth, dare] = await page.evaluate(() =>
        ['selected', 'truth-btn', 'dare-btn'].map(suffix => {
          const el = document.querySelector('[data-testid="spin-bottle-' + suffix + '"]');
          const { top, bottom, height } = el.getBoundingClientRect();
          return { top, bottom, height, text: el.textContent };
        }));
      assert(name.text.length > 1 && name.bottom <= truth.top && truth.top === dare.top);
      assert(truth.height >= 48 && dare.height >= 48 && dare.bottom <= page.viewport().height);
      await capture('truth-or-dare');
      await click('spin-bottle-' + action + '-btn');
      await click('spin-bottle-pass');
    }
    console.log('Truth or Dare: both choices directly below player, pass and repeat PASS');

    await page.setViewport({ width: 390, height: 844 });
    for (const players of [3, 6]) {
      await start('pass_guess', players);
      await click('pass-guess-start-round');
      for (let p = 0; p < players; p++) {
        await click('game-ready-button');
        await wait('pass-guess-answer-input');
        await page.type(byId('pass-guess-answer-input'), 'Answer ' + (p + 1));
        await click('pass-guess-submit-answer');
      }
      await click('game-ready-button');
      await wait('pass-guess-submit-guesses');
      const chip = group('pass-guess-chip-');
      if (players === 3) {
        assert.equal(await count(chip), 4);
        continue;
      }
      assert.equal(await count(chip), 0);
      assert.equal(await count(group('pass-guess-pick-')), players - 1);
      await click('pass-guess-pick-0');
      await wait('pass-guess-picker');
      assert.equal(await count(chip), players - 1);
      await capture('pass-guess-names');
      await page.keyboard.press('Escape');
      await absent('pass-guess-picker');
      for (let i = 0; i < players - 1; i++) {
        await click('pass-guess-pick-' + i);
        await wait('pass-guess-picker');
        const choices = await page.$$(chip);
        await choices[i].click();
        await absent('pass-guess-picker');
      }
      await capture('pass-guess-matches');
      const first = byId('pass-guess-pick-0');
      const initial = await page.$eval(first, e => e.textContent);
      await page.focus(first);
      await page.keyboard.press('Enter');
      await wait('pass-guess-picker');
      await (await page.$$(chip))[1].click();
      await absent('pass-guess-picker');
      assert.notEqual(await page.$eval(first, e => e.textContent), initial);
      await click('pass-guess-submit-guesses');
      await wait('game-ready-button');
      assert.equal(await count(chip), 0);
    }
    console.log('Pass & Guess: small-group chips, large-group picker, escape, reassignment and privacy PASS');

    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await start('ten_tangle', 4);
    await click('ten-tangle-announce-continue');
    for (let i = 0; i < 3; i++) {
      await click('game-ready-button');
      await click('ten-tangle-got-it');
    }
    await click('ten-tangle-start-acting');
    await click('ten-tangle-start-guessing');
    await wait('ten-tangle-submit-guesses');
    const ids = await page.$$eval(group('ten-tangle-row-'), rows => rows.map(el => el.dataset.testid.slice('ten-tangle-row-'.length)));
    assert.equal(ids.length, 3);
    for (const [i, id] of ids.entries()) await click('ten-tangle-num-' + id + '-' + (i + 1));
    const changed = group('ten-tangle-changed-');
    assert.equal(await count(changed), 0);
    await click('ten-tangle-num-' + ids[0] + '-2');
    await wait('ten-tangle-changed-' + ids[1]);
    assert.deepEqual(await page.$$eval(changed, els => els.map(e => e.textContent)), ['Now 2', 'Now 1']);
    await capture('ten-tangle-swap');
    await absent('ten-tangle-changed-' + ids[0]);
    assert.equal(await count(changed), 0);
    await click('ten-tangle-submit-guesses');
    await wait('ten-tangle-show-scoreboard');
    console.log('Ten Tangle: two swapped rows, temporary status, submit with reduced motion PASS');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
