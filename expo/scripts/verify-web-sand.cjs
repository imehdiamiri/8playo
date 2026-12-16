// One-off web export, no server. All account and asset requests are intercepted.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const output = '.expo/web-sand';
const id = key => '[data-testid="hourglass-' + key + '"]';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await puppeteer.launch({ headless: true, args: ['--mute-audio'] });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    page.setDefaultTimeout(10000);
    const press = key => click('hourglass-btn-' + key);
    const visible = key => page.waitForSelector(id(key), { visible: true });
    const time = expected => page.waitForFunction((selector, value) =>
      document.querySelector(selector)?.innerText === value, {}, id('timer-text'), expected);
    const verifySetup = async width => {
      const ui = await page.evaluate(() => {
        const get = suffix => document.querySelector('[data-testid="hourglass-' + suffix + '"]');
        const dial = get('dial');
        const preset = get('preset-30s');
        const boxes = ['dial', 'picker-MIN', 'picker-SEC', 'preset-30s', 'preset-10min', 'btn-start']
          .map(key => get(key).getBoundingClientRect());
        return {
          visible: boxes.every(b => b.left >= 0 && b.right <= innerWidth + 1 && b.top >= 0 && b.bottom <= innerHeight + 1),
          apart: boxes.every((b, i) => boxes.slice(i + 1).every(other =>
            b.bottom <= other.top || other.bottom <= b.top || b.right <= other.left || other.right <= b.left)),
          face: getComputedStyle(dial).backgroundImage,
          stream: getComputedStyle(get('sand')).filter,
          ring: getComputedStyle(dial.querySelectorAll('circle')[1]).stroke,
          action: getComputedStyle(get('btn-start')).backgroundImage,
          preset: getComputedStyle(preset).borderRadius,
          selectedText: getComputedStyle(preset.firstElementChild).color,
        };
      });
      assert(ui.visible && ui.apart, 'Timer setup fits without scrolling or overlap at ' + width);
      assert.match(ui.face, /radial-gradient/);
      assert.match(ui.stream, /hue-rotate\(202deg\)/);
      assert.equal(ui.ring, 'rgb(182, 161, 255)');
      assert.match(ui.action, /linear-gradient\(102deg/);
      assert.equal(ui.preset, '28px');
      assert.equal(ui.selectedText, 'rgb(102, 212, 207)');
      await page.screenshot({ path: output + '/' + width + '-setup.png' });
    };
    // Check actual rendered geometry, independent of how the SVG paths are constructed.
    const state = () => page.$eval(id('dial'), dial => {
      const find = key => dial.querySelector('[data-testid="hourglass-' + key + '"]');
      const sand = find('sand').getBoundingClientRect();
      const text = find('timer-text').getBoundingClientRect();
      const pause = document.querySelector('[data-testid="hourglass-btn-pause"]')?.getBoundingClientRect();
      return {
        top: find('sand-top').getBBox().height,
        bottom: find('sand-bottom').getBBox().height,
        stream: find('sand-stream')?.getAttribute('stroke-dashoffset') ?? null,
        offset: Number(dial.querySelectorAll('circle')[1].getAttribute('stroke-dashoffset')),
        seconds: Number(dial.getAttribute('aria-valuenow')),
        fits: sand.top >= 0 && sand.bottom <= text.top + 1 && text.bottom <= innerHeight &&
          (!pause || (text.bottom < pause.top && pause.bottom <= innerHeight + 1)),
      };
    });
    for (const [width, height, reduced] of [[320, 568, false], [390, 844, false], [568, 320, false], [844, 390, false], [390, 844, true]]) {
      await page.setViewport({ width, height });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }]);
      await page.goto('https://layout.invalid/hourglass', { waitUntil: 'domcontentloaded' });
      await visible('sand');
      await page.evaluate(() => document.fonts.ready);
      await click('hourglass-preset-30s');
      await time('00:30');
      if (!reduced) await verifySetup(width);
      const ready = await state();
      assert(ready.top > 0 && ready.fits);
      assert.equal(ready.bottom, 0);
      assert.equal(ready.stream, null);
      assert.equal(ready.offset, 0);
      await press('start');
      await visible('btn-pause');
      await time('00:29');
      const running = await state();
      assert(running.fits && running.top < ready.top && running.bottom > 0);
      assert.equal(running.seconds, 29);
      assert(running.offset > 0);
      if (width > height) {
        await page.screenshot({ path: output + '/' + width + '-running.png' });
        await press('cancel');
        await visible('btn-start');
        assert.deepEqual(await state(), ready);
        console.log(width + 'x' + height + ': landscape timer setup, running and reset PASS');
        continue;
      }
      if (reduced) {
        assert.equal(running.stream, null);
      } else {
        assert.notEqual(running.stream, null);
        await page.waitForFunction((selector, before) =>
          document.querySelector(selector)?.getAttribute('stroke-dashoffset') !== before,
        {}, id('sand-stream'), running.stream);
      }
      await press('pause');
      await visible('btn-resume');
      const paused = await state();
      assert.equal(paused.stream, null);
      await delay(1100);
      assert.deepEqual(await state(), paused, 'Paused sand and numbers must both stay still');
      await press('resume');
      await page.waitForFunction((selector, seconds) =>
        Number(document.querySelector(selector).getAttribute('aria-valuenow')) < seconds,
      {}, id('dial'), paused.seconds);
      const resumed = await state();
      assert(resumed.top < paused.top && resumed.bottom > paused.bottom && resumed.offset > paused.offset);
      assert.equal(resumed.stream === null, reduced);
      await press('cancel');
      await visible('btn-start');
      assert.deepEqual(await state(), ready, 'Cancel should refill the selected duration');

      await page.click('[aria-label="3 Seconds"]');
      await time('00:03');
      const short = await state();
      await press('start');
      await time('00:02');
      await delay(350);
      const midway = await state();
      assert(midway.fits && midway.bottom > resumed.bottom && midway.top < resumed.top);
      await page.screenshot({ path: output + '/' + width + (reduced ? '-reduced' : '') + '-running.png' });
      await visible('btn-stop');
      const done = await state();
      assert.equal(done.seconds, 0);
      assert.equal(done.stream, null);
      assert.equal(done.top, 0);
      assert(done.bottom > midway.bottom && done.offset > midway.offset);
      await press('stop');
      await visible('btn-start');
      assert.deepEqual(await state(), short, 'Stop should reset the sand after completion');
      console.log(width + 'x' + height + (reduced ? ' reduced motion' : '') + ': sand, timer, pause, resume, cancel, finish, reset PASS');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
