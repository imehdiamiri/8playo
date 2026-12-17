// Exercise the three one-phone games on an intercepted, offline web export.
// From expo/: EXPO_REVIEW_DIR=.expo/party-v1 node scripts/verify-party-games.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { openReviewLibrary } = require('./open-review-library.cjs');

// Optional Playwright run: node scripts/verify-party-games.cjs webkit 390 664
const [engine, width = '390', height = '664'] = process.argv.slice(2);
if (engine) assert(['webkit', 'chromium'].includes(engine));
const mobile = engine && require('playwright-core');
const phone = mobile && { ...mobile.devices[engine === 'chromium' ? 'Pixel 5' : 'iPhone 13'], deviceScaleFactor: 1,
  viewport: { width: Number(width), height: Number(height) } };
const output = engine ? `.expo/party-games-${engine}-${width}x${height}` : '.expo/party-games';
const byId = id => '[data-testid="' + id + '"]';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const names = ['Maya', 'Theo', 'Iris'];

(async () => {
  const browser = await (mobile ? mobile[engine] : require('puppeteer')).launch({ headless: true, ...(engine === 'chromium' && { channel: 'chrome' }) });
  try {
    const { page, errors, click } = await openReviewLibrary(browser, phone);
    fs.mkdirSync(output, { recursive: true });
    page.setDefaultTimeout(25000);
    const visible = id => page.waitForSelector(byId(id), phone ? { state: 'visible' } : { visible: true });
    const hidden = id => page.waitForSelector(byId(id), phone ? { state: 'hidden' } : { hidden: true });
    const text = id => page.$eval(byId(id), el => el.textContent.trim());
    const absent = async id => assert.equal(await page.$(byId(id)), null, id + ' unexpectedly mounted');
    const seen = async value => assert(await page.evaluate(s => document.body.innerText.includes(s), value), 'Missing ' + value);
    const capture = async (name, ...controls) => {
      await page.evaluate(() => document.fonts.ready);
      await pause(320);
      await page.screenshot({ path: output + '/' + name + '.png' });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' overflow');
      if (name.endsWith('-results')) {
        const clipped = await page.$eval(byId('party-results'), el => el.scrollHeight - el.clientHeight);
        assert(clipped <= 1, name + ' unexpectedly needs scrolling for a small group: ' + clipped);
      }
      for (const id of controls) {
        const box = await page.$eval(byId(id), el => {
          const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
          return { width, height, inside: left >= -1 && top >= -1 && right <= innerWidth + 1 && bottom <= innerHeight + 1 };
        });
        assert(box.inside && box.width >= 48 && box.height >= 48, id + ' ' + JSON.stringify(box));
      }
    };
    const start = async (game, players, option) => {
      console.log('Starting ' + game);
      const tile = 'game-card-touch-' + game;
      await visible(tile);
      await page.$eval(byId(tile), el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await click(tile);
      await visible('game-detail-hero');
      await visible('game-detail-mode-singleDevice');
      await absent('game-detail-play-solo');
      assert((await text('game-detail-instructions')).length > 45, game + ' instructions');
      await capture(game + '-hero', 'game-detail-mode-singleDevice');
      await click('game-detail-mode-singleDevice');
      await visible('setup-start-button');
      const inputs = byId('setup-players-card') + ' input';
      const count = await page.$$eval(inputs, els => els.length);
      for (let i = 0; i < Math.abs(players - count); i++) {
        await click('setup-player-' + (players < count ? 'minus' : 'plus'));
      }
      const fields = await page.$$(inputs);
      assert.equal(fields.length, players);
      for (const [i, field] of fields.entries()) {
        if (phone) await field.fill(names[i]);
        else {
          await field.evaluate(el => { el.focus(); el.select(); });
          await page.keyboard.type(names[i]);
        }
      }
      await click('party-option-' + option);
      const unit = { mind_sync: 'rounds', wrong_answers_only: 'sec', secret_mission: 'min' }[game];
      await seen(players + ' players · ' + option + ' ' + unit);
      assert.deepEqual(await page.$$eval(inputs, els => els.map(el => el.value)), names.slice(0, players));
      await capture(game + '-setup', 'setup-start-button');
      await click('setup-start-button');
      await visible('session-exit-button');
    };
    const replayAndExit = async (first, resetLabel) => {
      await click('party-replay');
      await visible(first);
      await absent('party-results');
      await seen(resetLabel);
      await click('session-exit-button');
      await click('action-confirm');
      await hidden('session-exit-button');
      await visible('games-grid');
    };

    await start('mind_sync', 2, 3);
    const prompts = new Set();
    for (let turn = 0; turn < 3; turn++) {
      await visible('sync-start');
      await seen('Round ' + (turn + 1) + ' / 3');
      await absent('sync-prompt');
      await click('sync-start');
      await visible('sync-prompt');
      prompts.add(await text('sync-prompt'));
      await absent('sync-match');
      await absent('sync-different');
      if (!turn) await capture('sync-countdown');
      await visible('sync-match');
      await seen('GO!');
      if (!turn) await capture('sync-judge', 'sync-match', 'sync-different');
      await click(turn === 1 ? 'sync-different' : 'sync-match');
    }
    assert.equal(prompts.size, 3);
    await visible('sync-score');
    assert.equal(await text('sync-score'), '2 / 3');
    await capture('sync-results', 'party-replay');
    await replayAndExit('sync-start', '0 matches');
    console.log('Mind Sync: hidden prompts, countdown, unique prompts, team score, replay and exit PASS');

    await start('wrong_answers_only', 2, 15);
    const questions = new Set();
    for (const [turn, action] of ['wrong-pass', 'wrong-valid'].entries()) {
      await visible('wrong-start');
      await seen('15 sec');
      await seen(names[turn]);
      await absent('wrong-question');
      await click('wrong-start');
      await visible('wrong-question');
      questions.add(await text('wrong-question'));
      if (!turn) await capture('wrong-play', 'wrong-pass', 'wrong-valid');
      await click(action);
      questions.add(await text('wrong-question'));
      // Let the actual 15-second timer expire, including an unanswered last card.
      await visible('wrong-next');
      await absent('wrong-valid');
      await absent('wrong-question');
      await seen(turn ? '1 pt' : '0 pts');
      await click('wrong-next');
    }
    assert.equal(questions.size, 4);
    await visible('results-winner');
    assert.match(await text('results-winner'), /Theo\s*1 pt/);
    assert.match(await text('party-results'), /Maya\s*0 pts/);
    await capture('wrong-results', 'party-replay');
    await replayAndExit('wrong-start', 'Player 1 / 2');
    console.log('Wrong Answers Only: pass, valid answer, expiry, fresh questions, ranking, replay and exit PASS');

    await start('secret_mission', 3, 3);
    const assignments = [];
    const holdMission = async () => {
      await page.hover(byId('mission-show'));
      await page.mouse.down();
      await visible('mission-text');
    };
    const privateScreen = async () => {
      await absent('mission-text');
      const body = await page.evaluate(() => document.body.textContent);
      for (const task of assignments) assert(!body.includes(task), 'Secret still present outside its reveal');
    };
    for (const [i, name] of names.entries()) {
      await visible('mission-show');
      await privateScreen();
      await seen(name);
      if (!i) await capture('mission-handoff', 'mission-show');
      await holdMission();
      assignments.push(await text('mission-text'));
      if (!i) {
        await capture('mission-private', 'mission-hide');
        await page.evaluate(() => window.dispatchEvent(new Event('blur')));
        await page.mouse.up();
        await visible('mission-show');
        await privateScreen();
        await holdMission();
        assert.equal(await text('mission-text'), assignments[i]);
      }
      await page.mouse.up();
      await hidden('mission-text');
      await privateScreen();
      await click('mission-hide');
    }
    assert.equal(new Set(assignments).size, 3);
    await visible('mission-start');
    await privateScreen();
    await seen('3:00');
    await click('mission-start');
    await visible('mission-end');
    await capture('mission-clock', 'mission-end');
    if (process.env.PARTY_WAIT_FOR_TIMER === '1') {
      await page.waitForSelector(byId('mission-reveal'), { timeout: 195000 });
    } else {
      await click('mission-end');
      await click('action-cancel');
      await hidden('action-cancel');
      await absent('mission-reveal');
      await click('mission-end');
      await click('action-confirm');
    }
    for (const [i, task] of assignments.entries()) {
      await visible('mission-reveal');
      await privateScreen();
      await seen(names[i]);
      await click('mission-reveal');
      await visible('mission-text');
      assert.equal(await text('mission-text'), task);
      if (!i) await capture('mission-review', 'mission-caught', 'mission-done');
      await click(i === 1 ? 'mission-caught' : 'mission-done');
    }
    await visible('party-results');
    await privateScreen();
    assert.match(await text('party-results'), /2 \/ 3 completed\s*MayaDone · 1 ptTheoMissed · 0 ptsIrisDone · 1 pt/);
    await capture('mission-results', 'party-replay');
    await replayAndExit('mission-show', '1 / 3');
    await privateScreen();
    console.log('Secret Mission: handoff privacy, blur, timer, cancel, public reveal, scores, replay and exit PASS');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
