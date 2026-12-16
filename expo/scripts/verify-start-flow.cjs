// Run after `expo export --platform web`. Uses request interception, no server.
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
const assert = require('assert');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors } = await openReviewLibrary(browser);
    const click = id => page.locator(`[data-testid="${id}"]`).click();
    const openGame = async id => {
      if (await page.$('[data-testid="session-exit-button"]')) {
        await click('session-exit-button');
        await click('action-confirm');
        await page.waitForSelector('[data-testid="session-exit-button"]', { hidden: true });
      }
      const tile = 'game-card-touch-' + id;
      await page.waitForSelector('[data-testid="' + tile + '"]', {visible:true});
      await page.$eval('[data-testid="' + tile + '"]', el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await click(tile);
      await page.waitForFunction(game => location.pathname === '/game/' + game &&
        document.querySelector('[data-testid="game-detail-instructions"]')?.getBoundingClientRect().width > 0, {}, id);
    };
    const assertNoGuide = async () => assert.equal(await page.$('[data-testid="game-start-guide"]'), null);
    const assertSolo = async id => {
      await page.waitForFunction(game => location.pathname === `/game/${game}/session`, {}, id);
      for (const testId of ['handoff-screen', 'game-active-player', 'session-skip-button', 'setup-start-button']) {
        assert.equal(await page.$(`[data-testid="${testId}"]`), null, `solo hides ${testId}`);
      }
      await assertNoGuide();
    };

    await page.setViewport({width:393,height:771,hasTouch:true});
    await openGame('color_match');
    await page.waitForSelector('[data-testid="game-detail-play-solo"]');
    const help = await page.$eval('[data-testid="game-detail-instructions"]', el => el.textContent);
    assert.match(help, /color/i);
    assert.doesNotMatch(help, /This game is ready to play/);
    await page.screenshot({path:'.expo/start-flow-detail.png'});
    await click('game-detail-play-solo');
    await page.waitForSelector('[data-testid="color-slider-hue"]');
    await assertSolo('color_match');
    await click('color-match-submit-button');
    await page.waitForSelector('[data-testid="color-match-tip"]');
    assert.match(await page.$eval('[data-testid="color-match-continue-button"]', el => el.textContent), /Play Again/);
    await click('color-match-continue-button');
    await page.waitForSelector('[data-testid="color-slider-hue"]');
    await assertSolo('color_match');

    await openGame('color_match');
    await click('game-guide-friends');
    await click('game-detail-mode-singleDevice');
    await page.waitForSelector('[data-testid="setup-players-card"]');
    assert(await page.$$eval('[data-testid="setup-players-card"] input', inputs => inputs.length >= 2));
    await click('setup-start-button');
    await page.waitForSelector('[data-testid="handoff-screen"]');
    await assertNoGuide();
    await click('game-ready-button'); await page.waitForSelector('[data-testid="color-slider-hue"]');

    await openGame('sound_match');
    await click('game-detail-play-solo');
    await page.waitForSelector('[data-testid="sound-match-ready-button"]');
    await assertSolo('sound_match');

    await openGame('color_trap');
    await click('game-detail-play-solo');
    await page.waitForSelector('[data-testid="color-trap-ready-button"]');
    await assertSolo('color_trap');
    assert.doesNotMatch(await page.$eval('body', el => el.innerText), /Skip this player/);

    await openGame('pass_guess');
    await click('game-detail-mode-singleDevice');
    assert.equal(await page.$('[data-testid="game-detail-play-solo"]'), null);
    await click('setup-start-button');
    await click('pass-guess-start-round');
    await page.waitForSelector('[data-testid="handoff-screen"]');
    await assertNoGuide();
    assert.deepEqual(errors,[]);
    console.log('PASS: direct solo launch, hero instructions, no entry guide and group handoff');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
