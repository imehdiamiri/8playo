// From expo/, point EXPO_REVIEW_DIR at the static web export. Every request
// uses openReviewLibrary's offline fixtures. Chrome still decodes and plays
// the real tool files through Web Audio, with system output muted.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const tools = [
  ['bottle', 'bottle-spin-btn', 8, 0.32],
  ['dice', 'dice-roll-btn', 1.4, 0.19],
  ['coin', 'coin-flip-btn', 1.8, 0.24],
  ['wheel', 'wheel-spin-btn', 0.12, 0.26],
  ['hourglass', 'hourglass-btn-start', 0.16, 1.6],
  ['teams', 'teams-split-btn', 0.5, 0.28],
];
const id = key => '[data-testid="' + key + '"]';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const matches = (clip, duration) => Math.abs(clip.duration - duration) < 0.001;

// Chrome may resample to its output rate when decoding. Verify the input
// format on the actual WAV file and the duration on the decoded buffer.
function checkFormat(name) {
  const bytes = fs.readFileSync(path.join(__dirname, '../assets/sounds/tools/web', name + '.wav'));
  const fmt = bytes.indexOf('fmt ');
  assert(bytes.toString('ascii', 8, 12) === 'WAVE' && fmt >= 12, name);
  assert.equal(bytes.readUInt16LE(fmt + 8), 1, name + ' PCM');
  assert.equal(bytes.readUInt32LE(fmt + 12), 24000, name + ' sample rate');
  assert.equal(bytes.readUInt16LE(fmt + 22), 16, name + ' bit depth');
}

function observeAudio() {
  window.clips = [];
  const sources = new WeakMap();
  const proto = AudioBufferSourceNode.prototype;
  const start = proto.start;
  const stop = proto.stop;
  proto.start = function (...args) {
    const clip = { duration:this.buffer?.duration, loop:this.loop, start:performance.now() };
    sources.set(this, clip);
    this.addEventListener('ended', () => { clip.ended = performance.now(); }, {once:true});
    const result = start.apply(this, args);
    window.clips.push(clip);
    return result;
  };
  proto.stop = function (...args) {
    const clip = sources.get(this);
    if (clip) clip.stop = performance.now();
    return stop.apply(this, args);
  };
}

(async () => {
  const browser = await puppeteer.launch({headless:true, args:['--mute-audio']});
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(45000);
    await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'no-preference'}]);
    await page.evaluateOnNewDocument(observeAudio);
    const wavs = new Set();
    page.on('request', request => {
      const match = new URL(request.url()).pathname.match(/\/sounds\/tools\/web\/([a-z]+-(?:tick|end))(?:\.[a-f0-9]+)?\.wav$/i);
      if (match) wavs.add(match[1]);
    });
    const clips = () => page.evaluate(() => window.clips);
    async function visit(tool, ready) {
      await page.goto('https://layout.invalid/' + tool, { waitUntil:'domcontentloaded' });
      await page.waitForSelector(id(ready), { visible:true });
      await page.evaluate(() => document.fonts.ready);
      await delay(300);
    }
    async function waitForClip(seconds, label) {
      try {
        await page.waitForFunction(duration => window.clips.some(clip =>
          Math.abs(clip.duration - duration) < 0.001), {}, seconds);
      } catch {
        assert.fail(label + ': expected ' + seconds + 's clip, got ' + JSON.stringify(await clips()));
      }
    }

    for (const [kind, button, motion, end] of tools) {
      checkFormat(kind + '-tick');
      checkFormat(kind + '-end');
      await visit(kind, button);
      if (kind === 'bottle') await click('bottle-no-names');
      if (kind === 'hourglass') {
        await click('hourglass-preset-30s');
        await delay(250);
        await page.click('[aria-label="3 Seconds"]');
        await page.waitForFunction(selector => document.querySelector(selector).innerText === '00:03',
          {}, id('hourglass-timer-text'));
      }
      if (kind === 'teams') {
        for (const name of ['Ada', 'Bo', 'Cam', 'Dee']) {
          await page.type(id('teams-name-input'), name);
          await click('teams-add-name-btn');
        }
        await page.waitForSelector(id('teams-name-chip-3'));
      }
      // Editing controls have separate tap sounds. Check the motion clip
      // starts only on the main action, then exclude edit cues from counts.
      await delay(200);
      assert(!(await clips()).some(c => matches(c, motion)), kind + ' motion fired before the action');
      await page.evaluate(() => { window.clips.length = 0; });
      // A second press at the same point on the timer would press Pause.
      await click(button);
      if (kind !== 'hourglass') await page.click(id(button));
      await waitForClip(motion, kind + ' motion');
      await waitForClip(end, kind + ' end');
      const played = await clips();
      const ticks = played.filter(c => matches(c, motion));
      const finishes = played.filter(c => matches(c, end));
      if (kind === 'hourglass' || kind === 'wheel') {
        assert(ticks.length >= 2, kind + ' missing repeated ticks');
      } else {
        assert.equal(ticks.length, 1, kind + ' repeated a one-shot motion');
      }
      assert.equal(finishes.length, 1, kind + ' must finish exactly once');
      assert(ticks.every(c => c.start < finishes[0].start && !c.loop), kind + ' ' + JSON.stringify(played));
      assert(!finishes[0].loop);
      if (kind === 'teams') {
        assert.equal(await page.$$eval(id('teams-member-name'), items => items.length), 4);
        await page.screenshot({ path: '.expo/390-teams-dealt.png' });
      }
      for (const cue of ['tick','end']) assert(wavs.has(kind + '-' + cue), kind + ' missing web WAV ' + cue);
      console.log(kind, ticks.length + ' motion sound(s), one finish PASS');
    }

    // Leaving a spinning bottle should stop its active source immediately,
    // without relying on a full-page reload to silence it.
    await visit('bottle', 'bottle-no-names');
    await click('bottle-no-names');
    await click('bottle-spin-btn');
    await waitForClip(8, 'navigation');
    await click('tool-header-back-btn');
    await page.waitForSelector(id('tool-card-dice'));
    const spin = (await clips()).find(c => matches(c, 8));
    assert(spin && spin.stop >= spin.start && spin.stop - spin.start < 8000, 'bottle continued after Back');
    console.log('Bottle Back stops the active source PASS');

    // Change Sound via the profile switch in the disposable browser account.
    await visit('profile', 'profile-sound-switch');
    await click('profile-sound-switch');
    await page.waitForFunction(selector => {
      const el = document.querySelector(selector);
      return (el.querySelector('input') || el).checked === false;
    }, {}, id('profile-sound-switch'));
    await delay(250);
    await visit('dice', 'dice-roll-btn');
    await click('dice-roll-btn');
    await page.waitForSelector(id('dice-roll-btn') + ':disabled');
    await page.waitForSelector(id('dice-roll-btn') + ':enabled');
    assert(!(await clips()).some(c => matches(c, 1.4) || matches(c, 0.19)), 'muted roll was audible');
    assert.deepEqual(errors, []);
    console.log('Profile mute suppresses Dice motion and finish PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
