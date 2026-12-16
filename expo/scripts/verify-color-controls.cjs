// Intercepted static export. Exercise the same round through multiple web layouts.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const id = key => '[data-testid="' + key + '"]';
(async () => {
  fs.mkdirSync('.expo/library-art', { recursive: true });
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
    await page.$eval(id('game-card-touch-color_match'), el => el.scrollIntoView({block: 'center', behavior: 'instant'}));
    await click('game-card-touch-color_match');
    await click('game-detail-play-solo');
    const submit = 'color-match-submit-button';
    await page.waitForSelector(id(submit), { visible: true });
    for (const [width, height] of [[320,568],[360,640],[390,844],[768,1024],[1440,900]]) {
      await page.setViewport({width, height, deviceScaleFactor: 2});
      await page.evaluate(() => document.fonts.ready);
      // The RN layout callback can trail a viewport resize on busy machines.
      await page.waitForFunction((selector, h) => {
        const button = document.querySelector(selector).getBoundingClientRect();
        return innerHeight === h && button.height >= 48 && button.bottom <= h + 1;
      }, {timeout: 5000}, id(submit), height);
      await new Promise(resolve => setTimeout(resolve, 350));
      const { tracks, button, preview } = await page.evaluate(() => {
        const rect = key => document.querySelector('[data-testid="' + key + '"]').getBoundingClientRect().toJSON();
        return {
          tracks: ['hue','saturation','brightness'].map(name => rect('color-slider-' + name)),
          button: rect('color-match-submit-button'), preview: rect('color-match-guess-swatch'),
        };
      });
      const gap = button.top - tracks[2].bottom;
      console.log(width, 'preview', preview.height, 'submit gap', gap, 'remaining', height - button.bottom);
      assert(button.bottom <= height + 1 && button.height >= 48 && preview.top >= 0, 'match fits without scrolling');
      assert(gap >= 20 && preview.height >= 140);
      for (const [index, track] of tracks.entries()) {
        assert(track.left >= 0 && track.right <= width && track.width >= 90 && track.height >= 48);
        if (index) assert(track.top - tracks[index-1].bottom >= 8);
        await page.mouse.move(track.left + 10, track.top + 22);
        await page.mouse.down();
        await page.mouse.move(track.left + track.width * (0.74 - index * 0.13), track.top + 26, {steps: 4});
        await page.mouse.up();
      }
      const slider = id('color-slider-hue');
      await page.focus(slider);
      const value = () => page.$eval(slider, el => Number(el.getAttribute('aria-valuenow')));
      assert(await value() > 200, 'drag changes hue');
      const prior = await value();
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction((selector, target) => Number(document.querySelector(selector).getAttribute('aria-valuenow')) === target,
        {timeout: 2500}, slider, prior-1);
      await page.keyboard.press('Tab');
      await page.mouse.click(preview.left + 10, preview.top + 10);
      await page.screenshot({path: '.expo/library-art/' + width + '-color.png'});
    }
    await click(submit);
    await page.waitForSelector(id('color-match-continue-button'), {visible:true});
    assert.deepEqual(errors, []);
    console.log('Color sliders, keyboard adjustment, spacing and result PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
