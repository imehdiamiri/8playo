// From expo/ with EXPO_REVIEW_DIR pointing at a static export. No server,
// live account or microphone. Inspect real Web Audio starts before system mute.
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
const id = key => '[data-testid="' + key + '"]';
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

function observeAudio() {
  window.sounds = { clips: [], tones: 0 };
  const play = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const result = play.apply(this, args);
    const pcm = this.buffer.getChannelData(0);
    let peak = 0, hash = 2166136261;
    for (const sample of pcm) {
      peak = Math.max(peak, Math.abs(sample));
      hash = Math.imul(hash ^ Math.round(sample * 32767), 16777619);
    }
    window.sounds.clips.push({ rate: this.buffer.sampleRate, channels: this.buffer.numberOfChannels,
      loop: this.loop, samples: pcm.length, peak, hash });
    return result;
  };
  const tone = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...args) {
    const result = tone.apply(this, args);
    window.sounds.tones++;
    return result;
  };
}

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--mute-audio'] });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(45000);
    await page.evaluateOnNewDocument(observeAudio);
    const visible = key => page.waitForSelector(id(key), { visible: true });
    const clear = () => page.evaluate(() => { window.sounds = { clips: [], tones: 0 }; });
    const heard = () => page.evaluate(() => window.sounds);
    const visit = async (path, ready) => {
      // Honor the session's navigation guard just like a player would.
      if (await page.$(id('session-exit-button'))) {
        await click('session-exit-button');
        await click('action-confirm');
        await page.waitForSelector(id('session-exit-button'), { hidden: true });
        await visible('games-grid');
      }
      await page.goto('https://layout.invalid/' + path, { waitUntil: 'domcontentloaded' });
      await visible(ready);
      await page.evaluate(() => document.fonts.ready);
    };
    async function effect(button, result, durationMs) {
      await clear();
      await click(button);
      await visible(result);
      const { clips } = await heard();
      assert.equal(clips.length, 1, button + ' should play one effect');
      const clip = clips[0];
      assert.equal(clip.rate, 22050);
      assert.equal(clip.channels, 1);
      assert.equal(Math.round(clip.samples * 1000 / clip.rate), durationMs, button + ' cue duration');
      assert(!clip.loop && clip.peak > 0 && clip.peak < 1, JSON.stringify(clip));
      return clip.hash;
    }

    await visit('game/reaction_time', 'game-detail-play-solo');
    await click('game-detail-play-solo');
    const early = await effect('reaction-time-press', 'reaction-time-continue-button', 195);
    await click('reaction-time-continue-button');
    await visible('reaction-time-press');
    await clear();
    await page.waitForFunction(selector => document.querySelector(selector)?.textContent.includes('TAP!'),
      {}, id('reaction-time-press'));
    assert.deepEqual(await heard(), { clips: [], tones: 0 }, 'No audible cue before tapping green');
    const hit = await effect('reaction-time-press', 'reaction-time-continue-button', 231);
    assert.notEqual(early, hit, 'Early and correct taps must sound different');
    console.log('Reaction Time: quiet wait and distinct tap effects PASS');

    await visit('game/guess_the_seconds/setup', 'setup-start-button');
    await click('setup-start-button');
    await click('guess-seconds-start-button');
    await visible('guess-seconds-stop-button');
    await clear();
    await delay(1250);
    assert.deepEqual(await heard(), { clips: [], tones: 0 }, 'Timer must not hint at elapsed seconds');
    const stop = await effect('guess-seconds-stop-button', 'guess-seconds-delta', 208);
    assert(![early, hit].includes(stop), 'The timer has its own stop cue');
    console.log('Guess the Seconds: no timing hints and distinct stop effect PASS');

    await visit('game/sound_match', 'game-detail-play-solo');
    await click('game-detail-play-solo');
    await visible('sound-match-play-target-button');
    await clear();
    await click('sound-match-play-target-button');
    await page.waitForFunction(() => window.sounds.tones > 0);
    await delay(500);
    assert.deepEqual(await heard(), { clips: [], tones: 1 }, 'Only the target tone should play');
    console.log('Sound Match: isolated target playback PASS');

    await visit('profile', 'profile-sound-switch');
    await click('profile-sound-switch');
    await page.waitForFunction(selector => {
      const el = document.querySelector(selector);
      return (el.querySelector('input') || el).checked === false;
    }, {}, id('profile-sound-switch'));
    await delay(250);
    await visit('game/reaction_time', 'game-detail-play-solo');
    await click('game-detail-play-solo');
    await click('reaction-time-press');
    await visible('reaction-time-continue-button');
    await delay(120);
    assert.deepEqual(await heard(), { clips: [], tones: 0 }, 'Profile mute must silence the same early tap');
    assert.deepEqual(errors, []);
    console.log('Mute persists across navigation and silences game effects PASS');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
