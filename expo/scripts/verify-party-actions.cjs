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
      if (name.startsWith('pass-guess-')) await new Promise(resolve => setTimeout(resolve, 480));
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
      const names = ['Mila', 'Noah', 'Aria', 'Leo', 'Nina', 'Kai'];
      for (const [index, input] of (await page.$$(inputs)).entries()) {
        await input.evaluate(el => { el.focus(); el.select(); });
        await page.keyboard.type(names[index]);
      }
      if (game === 'draw_rush') await page.click('::-p-text(Free Draw)');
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
    // Four freehand paths give the restore assertion corners and curves.
    const sketch = [
      [[62, 267], [292, 267], [246, 320], [107, 320], [62, 267]],
      [[172, 247], [172, 94], [72, 247], [172, 247]],
      [[191, 118], [191, 247], [275, 247], [191, 118]],
      [[73, 349], [116, 338], [157, 349], [200, 337], [246, 349], [281, 340]],
    ];
    for (const path of sketch) {
      for (const [i, [x, y]] of path.entries()) {
        await page.mouse.move(bounds.x + x, bounds.y + y, { steps: i ? 5 : 1 });
        if (!i) await page.mouse.down();
      }
      await page.mouse.up();
    }
    await capture('draw-workspace');
    const before = await strokes();
    assert.equal(before.length, sketch.length);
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
    const fears = ['Empty pools', 'Clowns', 'Talking dolls', 'Tiny spiders', 'Elevators', 'My own shadow'];
    for (const players of [3, 6]) {
      await start('pass_guess', players);
      await click('pass-guess-start-round');
      for (let p = 0; p < players; p++) {
        await click('game-ready-button');
        await wait('pass-guess-answer-input');
        await page.type(byId('pass-guess-answer-input'), fears[p]);
        await click('pass-guess-submit-answer');
      }
      await click('game-ready-button');
      const active = byId('pass-guess-active-answer');
      const chip = group('pass-guess-chip-');
      const answer = () => page.$eval(active, el => el.textContent);
      const choose = async index => { await (await page.$$(chip))[index].click(); };
      await wait('pass-guess-active-answer');
      assert.equal(await count(active), 1);
      assert.equal(await count(chip), players - 1);
      const first = await answer();
      await click('pass-guess-next');
      assert.notEqual(await answer(), first);
      await click('pass-guess-previous');
      assert.equal(await answer(), first);
      const answers = new Set();
      for (let i = 0; i < players - 1; i++) {
        assert.equal(await count(byId('pass-guess-submit-guesses')), 0);
        answers.add(await answer());
        if (i === 1) await capture('pass-guess-names-' + players);
        await choose(i);
      }
      assert.equal(answers.size, players - 1);
      assert(!answers.has(fears[0]), 'Do not reveal the active player’s own answer');
      await wait('pass-guess-submit-guesses');
      await capture('pass-guess-matches-' + players);
      await click('pass-guess-next');
      assert.equal(await answer(), first);
      // Swapping two assigned names preserves a complete one-to-one match.
      await (await page.$$(chip))[1].focus();
      await page.keyboard.press('Enter');
      const selected = index => page.$$eval(chip, (els, i) => els[i].textContent.includes('✓'), index);
      assert(await selected(1));
      await click('pass-guess-next');
      assert(await selected(0));
      await click('pass-guess-submit-guesses');
      await wait('game-ready-button');
      assert.equal(await count(chip), 0);
      assert.equal(await count(active), 0);
    }
    console.log('Pass & Guess: one answer at a time, navigation, author swaps and privacy PASS');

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
    const order = () => page.$$eval(group('ten-tangle-row-'), rows => rows.map(el => el.dataset.testid.slice('ten-tangle-row-'.length)));
    const changed = group('ten-tangle-changed-');
    assert.equal(await count(changed), 0);
    await click('ten-tangle-num-' + ids[0] + '-2');
    await wait('ten-tangle-changed-' + ids[1]);
    assert.deepEqual(await order(), [ids[1], ids[0], ids[2]]);
    assert.deepEqual(await page.$$eval(changed, els => els.map(e => e.textContent)), ['Now 1', 'Now 2']);
    await capture('ten-tangle-swap');
    await absent('ten-tangle-changed-' + ids[0]);
    assert.equal(await count(changed), 0);
    const grip = id => page.$eval(byId('ten-tangle-grip-' + id), el => {
      const r = el.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    await page.mouse.move(...await grip(ids[1]));
    await page.mouse.down();
    await page.mouse.move(...await grip(ids[2]), {steps: 8});
    await page.mouse.up();
    await wait('ten-tangle-changed-' + ids[2]);
    assert.deepEqual(await order(), [ids[2], ids[0], ids[1]]);
    await click('ten-tangle-submit-guesses');
    await wait('ten-tangle-show-scoreboard');
    console.log('Ten Tangle: two swapped rows, temporary status, submit with reduced motion PASS');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
