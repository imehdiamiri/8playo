// Static web export, fully intercepted test account. All captures are ignored.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const byId = id => '[data-testid="' + id + '"]';
const group = prefix => '[data-testid^="' + prefix + '"]';
const output = '.expo/web-tools';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    const visit = async (route, id) => {
      await page.goto('https://layout.invalid/' + route, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector(byId(id), { visible: true });
      await page.evaluate(() => document.fonts.ready);
      await delay(300);
    };
    const capture = async name => {
      await page.screenshot({ path: output + '/' + page.viewport().width + '-' + name + '.png' });
    };
    const boxes = selector => page.$$eval(selector, els => els.map(el => el.getBoundingClientRect().toJSON()));
    const rect = async id => (await boxes(byId(id)))[0];
    const read = id => page.$eval(byId(id), el => el.innerText);

    for (const [width, height] of [[390, 844], [320, 568], [1440, 900]]) {
      await page.setViewport({ width, height });
      await visit('tools', 'cards-category-act');
      const grid = await boxes(group('tool-card-'));
      assert.equal(grid.length, 6);
      assert.equal(new Set(grid.map(b => b.y)).size, 2);
      assert.equal(new Set(grid.map(b => b.x)).size, 3);
      for (const b of grid) assert(Math.abs(b.width - b.height) < 1);
      const categories = await boxes(group('cards-category-'));
      assert.equal(categories.length, 7);
      for (const b of categories) assert(b.height >= 48 && b.height < 78, 'compact and tappable categories');
      await capture('tools');

      await click('cards-category-act');
      await page.waitForSelector(byId('front-card'), { visible: true });
      await delay(350);
      assert(await page.$(byId('screen-header') + ' ' + byId('deck-add-button')));
      assert(await page.$(byId('front-card') + ' ' + byId('deck-save-button')));
      const languages = await boxes(group('card-language-'));
      assert.equal(languages.length, 5);
      for (const b of languages) {
        assert(b.width >= 47.9 && b.height >= 48 && Math.abs(b.top - languages[0].top) < 1);
      }
      assert((await rect('deck-next-button')).bottom <= height);
      assert((await rect('cards-topic-strip')).bottom < (await rect('front-card')).top);
      await capture('deck');
      const initial = await read('card-english-text');
      await click('deck-save-button');
      await page.waitForFunction(() => document.querySelector('[data-testid="deck-save-button"]').getAttribute('aria-label') === 'Remove from favorites');
      assert.equal(await read('card-english-text'), initial);
      await click('deck-save-button');
      await click('card-language-fa');
      await page.waitForSelector(byId('card-translation-text'));
      assert(/[\u0600-\u06ff]/.test(await read('card-translation-text')));
      await capture('translated');
      await click('deck-add-button');
      await page.waitForSelector(byId('custom-card-prompt'), { visible: true });
      await page.type(byId('custom-card-prompt'), 'Dance like a penguin');
      await click('confirm-card-add');
      await page.waitForSelector(byId('deck-delete-button'));
      assert.equal(await read('card-english-text'), 'Dance like a penguin');
      await click('deck-delete-button');
      await click('confirm-card-delete');
      await page.waitForSelector(byId('deck-delete-button'), { hidden: true });
      assert.equal(await read('card-english-text'), initial);
      console.log(width + ': compact tools, one-row translations, saving and editing PASS');

      await visit('hourglass', 'hourglass-dial');
      assert.equal(await read('hourglass-timer-text'), '01:00');
      assert((await rect('hourglass-btn-start')).bottom <= height + 1, 'Start visible at ' + width);
      assert((await rect('hourglass-dial')).bottom < (await rect('hourglass-picker-MIN')).top);
      const presets = await boxes(group('hourglass-preset-'));
      assert.equal(new Set(presets.map(b => b.y)).size, 1);
      await capture('time');
      await click('hourglass-preset-30s');
      await page.waitForFunction(() => document.querySelector('[data-testid="hourglass-timer-text"]').innerText === '00:30');
      await click('hourglass-btn-start');
      await page.waitForFunction(() => document.querySelector('[data-testid="hourglass-timer-text"]').innerText !== '00:30');
      await click('hourglass-btn-pause');
      const paused = await read('hourglass-timer-text');
      assert.notEqual(paused, '00:30');
      assert.equal(await page.$eval(byId('hourglass-dial'), el => el.getAttribute('aria-valuetext')), paused);
      const offset = await page.$eval(byId('hourglass-dial') + ' svg', svg => Number(svg.querySelectorAll('circle')[1].getAttribute('stroke-dashoffset')));
      assert(offset > 0 && offset < 844);
      await delay(1050);
      assert.equal(await read('hourglass-timer-text'), paused);
      await click('hourglass-btn-resume');
      await click('hourglass-btn-cancel');
      assert.equal(await read('hourglass-timer-text'), '00:30');
      console.log(width + ': timer selection, progress, pause, resume, cancel PASS');
    }

    await page.setViewport({ width: 390, height: 844 });
    await visit('bottle', 'bottle-name-input');
    const fillTo = async count => {
      const n = (await boxes(group('bottle-name-chip-'))).length;
      for (let i = n; i < count; i++) {
        await page.type(byId('bottle-name-input'), 'Friend ' + (10 + i));
        await click('bottle-add-name-btn');
        await page.waitForSelector(byId('bottle-label-' + i));
      }
    };
    for (const n of [8, 16, 30]) {
      await fillTo(n);
      for (const [width, height] of [[320, 568], [390, 844], [1440, 900]]) {
        await page.setViewport({ width, height });
        await delay(300);
        const labels = await boxes(group('bottle-label-'));
        assert.equal(labels.length, n);
        assert((await rect('bottle-spin-btn')).bottom <= height + 1, 'Spin visible at ' + width);
        const stage = await rect('bottle-stage');
        const image = await rect('beer-bottle-img');
        const reach = Math.hypot(image.width, image.height) / 2;
        const cx = stage.left + stage.width / 2, cy = stage.top + stage.height / 2;
        labels.forEach((a, i) => {
          const distance = Math.hypot(Math.max(0, a.left - cx, cx - a.right), Math.max(0, a.top - cy, cy - a.bottom));
          assert(distance >= reach + 5, 'bottle rotation clearance ' + distance + ' / ' + reach);
          assert(a.left >= 0 && a.right <= width);
          for (const b of labels.slice(i + 1)) assert(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
        });
        await capture(n === 8 ? 'bottle' : 'bottle-' + n);
      }
      console.log(n + ' players: bottle clearance and label spacing PASS');
    }
    await click('bottle-spin-btn');
    await page.waitForSelector(byId('bottle-selected-pill'));
    assert.match(await read('bottle-selected-pill'), /Friend \d+/);
    await click('bottle-remove-0');
    assert.equal(await read('bottle-player-count'), '29 players');
    assert.deepEqual(errors, []);
    console.log('Spin and player removal PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
