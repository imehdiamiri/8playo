// Offline Chrome. Requests are intercepted by openReviewLibrary. A synthetic
// microphone exercises real browser capture, local reversal and playback.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const id = key => '[data-testid="' + key + '"]';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const output = '.expo/web-studios';

(async () => {
  fs.mkdirSync(output, {recursive:true});
  const browser = await puppeteer.launch({headless:true, args: ['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--mute-audio']});
  try {
    await browser.defaultBrowserContext().overridePermissions('https://layout.invalid', ['microphone']);
    const {page, errors, click} = await openReviewLibrary(browser);
    page.setDefaultTimeout(10000);
    const sizes = [[320,568], [390,844], [1440,900]];
    const resize = async (width, height) => {
      await page.setViewport({width,height});
      await page.evaluate(() => document.fonts.ready);
      await wait(600);
    };
    const visible = key => page.waitForSelector(id(key), {visible: true});
    const rect = key => page.$eval(id(key), e => e.getBoundingClientRect().toJSON());
    const text = key => page.$eval(id(key), e => e.textContent);
    const ready = key => page.waitForSelector(id(key) + ':not([aria-disabled="true"])', {visible:true});
    const capture = async name => page.screenshot({path:output+'/'+name+'.png'});
    const open = async (game, solo) => {
      const key = 'game-card-touch-'+game;
      await visible(key);
      await page.$eval(id(key), e => e.scrollIntoView({block:'center',behavior:'instant'}));
      await click(key);
      const start = solo ? 'game-detail-play-solo' : 'game-detail-mode-singleDevice';
      await page.waitForFunction((path,selector) => location.pathname === '/game/'+path && [...document.querySelectorAll(selector)].some(el => el.getBoundingClientRect().width>0), {}, game, id(start));
      const button = await page.waitForSelector(id(start)+':not([aria-hidden="true"])', {visible:true});
      await button.click();
      if (!solo) await click('setup-start-button');
    };
    const leave = async () => {
      await click('session-exit-button');
      await click('action-confirm');
      await page.waitForSelector(id('session-exit-button'),{hidden:true});
      await visible('games-grid');
    };
    const fits = async (key, width, height) => {
      const b = await rect(key);
      assert(b.top >= 0 && b.bottom <= height+1 && b.left >= 0 && b.right <= width+1 && b.height>=48,
        key+' outside viewport or too small at '+width+': '+JSON.stringify(b));
      return b;
    };

    await open('color_match', true);
    await visible('color-match-submit-button');
    await capture('color');
    await click('color-match-submit-button');
    await visible('color-match-tip');
    for(const [w,h] of sizes) {
      await resize(w,h);
      await capture('score-'+w);
      const a = await rect('color-match-result-target'), b = await rect('color-match-result-guess');
      assert(a.right < b.left && a.top === b.top && a.width >= Math.min(200, w*.3));
      assert.match(await text('color-match-tip'), /Biggest difference · (Hue|Saturation|Brightness) [+-]\d+[°%]/);
      await fits('color-match-continue-button',w,h);
    }
    console.log('S7/S8 color swatches, tip and replay placement PASS');
    await leave();
    await resize(390,844);

    await open('sound_match', true);
    await click('sound-match-play-target-button');
    await ready('sound-match-ready-button');
    await click('sound-match-ready-button');
    const track = 'sound-match-slider-track';
    await visible(track);
    for(const [w,h] of sizes) {
      await resize(w,h);
      await capture('sound-'+w);
      const play = await fits('sound-match-play-guess-button',w,h);
      const submit = await fits('sound-match-submit-button',w,h);
      assert(play.width >= 100 && play.width === play.height && play.bottom < (await rect(track)).top);
      assert(Math.abs(play.left + play.width / 2 - w / 2) < 2, 'Centered pitch control');
      assert(submit.top >= (await rect('sound-match-freq-up-button')).bottom + 20);
      assert.doesNotMatch(await text('sound-match-studio'), /\d+\s?Hz|frequency/i);
    }
    await resize(390,844);
    await click('sound-match-play-guess-button');
    const stopLabel = key => page.waitForFunction(s => document.querySelector(s)?.textContent.includes('Stop'), {}, id(key));
    await stopLabel('sound-match-play-guess-button');
    await click('sound-match-play-guess-button');
    const pitch = () => page.$eval(id(track), e=>Number(e.getAttribute('aria-valuenow')));
    const before = await pitch();
    await page.focus(id(track)); await page.keyboard.press('ArrowRight');
    await page.waitForFunction((s,b) => Number(document.querySelector(s)?.getAttribute('aria-valuenow')) === b+1, {}, id(track), before);
    await click('sound-match-submit-button');
    const target = 'sound-match-replay-target', guess = 'sound-match-replay-guess';
    await visible(target);
    for(const [w,h] of sizes) {
      await resize(w,h);
      await capture('soundscore-'+w);
      const a = await fits(target,w,h), b = await fits(guess,w,h);
      assert(a.bottom < b.top && a.width===b.width);
      await fits('sound-match-continue-button',w,h);
      assert.doesNotMatch(await text('sound-match-studio'), /\d+\s?Hz|frequency/i);
    }
    const plays = (key,label) => page.waitForFunction((s,l) => document.querySelector(s)?.getAttribute('aria-label')?.startsWith(l), {}, id(key),label);
    await click(target); await plays(target,'Stop');
    await click(guess); await plays(guess,'Stop'); await plays(target,'Play');
    await click(guess); await plays(guess,'Play');
    console.log('S9/S10 large pitch preview, keyboard, independent playback, stop and no answer leakage PASS');
    await leave();
    await resize(390,844);

    await open('reverse_singing', false);
    const reverse = async suffix => { const key='reverse-singing-'+suffix; await ready(key); await click(key); };
    const record = async player => {
      const key=player+'-record';
      await reverse(key); await wait(1800);
      await stopLabel('reverse-singing-'+key); await reverse(key);
    };
    await record('p1');
    await ready('reverse-singing-p1-play-reverse');
    for(const [w,h] of sizes) {
      await resize(w,h);
      await capture('mic-'+w);
      const a = await fits('reverse-singing-p1-play-reverse',w,h);
      const b = await fits('reverse-singing-p2-record',w,h);
      assert(a.bottom < b.top && a.left === b.left && a.width === b.width && a.width >= Math.min(w-64,430));
      assert(a.height >= 74 && b.height >= 74);
      await fits('reverse-singing-p1-play-slow',w,h);
    }
    await resize(390,844);
    for(const key of ['p1-play','p1-play-reverse','p1-play-slow']) {
      await reverse(key);
      await visible('reverse-singing-stop-playback');
      await wait(key === 'p1-play-slow' ? 2050 : 150);
      assert(await page.$(id('reverse-singing-stop-playback')));
      await reverse('stop-playback');
    }
    await record('p2');
    await ready('reverse-singing-p2-result');
    await reverse('p2-result'); await reverse('stop-playback');
    await reverse('p2-share');
    await visible('reverse-singing-share-Result');
    await reverse('retry');
    await visible('reverse-singing-p1-record');
    assert.equal(await page.$(id('reverse-singing-p1-play-reverse')), null);
    assert.deepEqual(errors, []);
    console.log('S6 synthetic recording, stacked mimic controls, reversed, half speed, result, share options and retry PASS');
  } finally {await browser.close();}
})().catch(error=>{console.error(error); process.exitCode = 1;});
