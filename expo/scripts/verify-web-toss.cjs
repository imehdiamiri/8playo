// Run against an offline Expo export with a local fixture account.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const output = '.expo/web-toss';
const id = name => '[data-testid="' + name + '"]';
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));

(async () => {
  fs.mkdirSync(output, { recursive:true });
  const browser = await puppeteer.launch({ headless:true });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    page.setDefaultTimeout(8000);
    const capture = name => page.screenshot({ path: output + '/' + page.viewport().width + '-' + name + '.png' });
    const read = name => page.$eval(id(name), el => el.textContent);
    const visit = async kind => {
      await page.goto('https://layout.invalid/' + kind, { waitUntil:'domcontentloaded' });
      await page.waitForSelector(id(kind + '-motion-0'), {visible:true});
      await page.evaluate(() => document.fonts.ready);
      await sleep(300);
    };
    const fit = async (name, action) => {
      for (const [width,height] of [[320,568],[568,320],[844,390],[1440,900],[390,844]]) {
        await page.setViewport({width,height});
        await sleep(220);
        const bounds = await page.$eval(id(action),el => {
          const rect = el.getBoundingClientRect();
          const root = el.closest('.web-toss');
          return {bottom: rect.bottom, x: root.scrollWidth-root.clientWidth, y:root.scrollHeight-root.clientHeight};
        });
        assert(bounds.bottom <= height && bounds.x <= 1 && bounds.y <= 1, name + ' ' + width + ' ' + JSON.stringify(bounds));
        await capture(name);
      }
    };
    const run = async (kind, action, name) => {
      await click(action);
      await page.waitForSelector(id(action) + ':disabled');
      await click(kind + '-stage');
      await page.waitForFunction(() => document.querySelector('.rotor').getAnimations().length === 1);
      await sleep(415);
      await capture(name + '-in-flight');
      await page.waitForSelector(id(action) + ':enabled');
      await sleep(80);
      await capture(name + '-landed');
      return page.$$eval('.rotor',els => els.map(el => Number(el.dataset.face)));
    };
    const reduced = enabled => page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:enabled?'reduce':'no-preference'}]);

    await visit('dice');
    assert.equal(await page.$('[data-testid^="dice-style-"]'), null);
    assert.equal(await page.$eval(id('dice-stage'), el => getComputedStyle(el).borderRadius), '50%');
    assert.equal(await page.$eval('.die-face span', el => getComputedStyle(el).backgroundColor), 'rgb(64, 36, 121)');
    await fit('die','dice-roll-btn');
    await click('dice-count-btn-2');
    await capture('dice-pair');
    await click('dice-count-btn-4');
    await fit('dice','dice-roll-btn');
    const faces = await run('dice','dice-roll-btn','bounce');
    assert.equal(faces.length,4);
    assert(faces.every(n => n >= 1 && n <= 6));
    assert.equal(Number(await read('dice-total-value')),faces.reduce((a,b) => a + b));
    await reduced(true);
    await click('dice-roll-btn');
    assert(await page.$(id('dice-roll-btn') + ':enabled'));
    assert.equal(await page.$eval('.rotor',el => el.getAnimations().length),0);
    // Inspect the actual face normals after settling, including the back face.
    await click('dice-count-btn-1');
    await page.evaluate(() => {
      const original = crypto.getRandomValues.bind(crypto);
      let face = 0;
      crypto.getRandomValues = array => {
        if (array instanceof Uint32Array && array.length === 1) {
          array[0] = face++;
          return array;
        }
        return original(array);
      };
    });
    for (let value = 1; value <= 6; value++) {
      await click('dice-roll-btn');
      await page.waitForFunction(n => document.querySelector('.result b').textContent === String(n),{},value);
      const pips = await page.$eval('.rotor', rotor => {
        const matrix = el => new DOMMatrix(getComputedStyle(el).transform);
        const front = [...rotor.querySelectorAll('.die-face')].filter(el => matrix(rotor).multiply(matrix(el)).m33 > 0.999);
        return front.map(el => el.childElementCount);
      });
      assert.deepEqual(pips,[value]);
    }
    console.log('Dice: purple stage, bounce, count, reduced motion, totals and sizing PASS');

    await reduced(false);
    await visit('coin');
    assert.equal(await page.$eval(id('coin-flip-btn'), el => getComputedStyle(el).borderRadius), '16px');
    await fit('coin','coin-flip-btn');
    await click('coin-count-btn-2');
    await fit('coins','coin-flip-btn');
    // Control just the next single-word draws in this intercepted page to
    // exercise both sides and verify that hitting the stage cannot re-roll.
    await page.evaluate(() => {
      const original = crypto.getRandomValues.bind(crypto);
      window.draws = 0;
      crypto.getRandomValues = array => {
        if (array instanceof Uint32Array && array.length === 1) {
          array[0] = window.draws++ % 2;
          return array;
        }
        return original(array);
      };
    });
    assert.deepEqual(await run('coin','coin-flip-btn','coin'),[1,2]);
    assert.equal(await read('coin-result-text'),'Heads · Tails');
    assert.equal(await page.evaluate(() => window.draws),2);
    for (const side of ['heads','tails']) assert.equal(await read('coin-' + side + '-count'),'1');
    await click('coin-reset-stats-btn');
    await reduced(true);
    await click('coin-stage');
    assert(await page.$(id('coin-flip-btn') + ':enabled'));
    for (const side of ['heads','tails']) assert.equal(await read('coin-' + side + '-count'),'1');
    assert.deepEqual(errors,[]);
    console.log('Coin: both faces, repeated press, counters, reset, reduced motion and sizing PASS');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
