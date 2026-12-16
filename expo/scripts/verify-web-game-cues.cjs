// EXPO_REVIEW_DIR points to a static Expo web export. No server or real sign-in.
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const id = key => `[data-testid="${key}"]`;
const widths = [[390, 844], [320, 568], [844, 390], [1440, 900]];
const settle = () => new Promise(resolve => setTimeout(resolve, 450));

async function verifyMemoryPath(page, click) {
  await page.goto('https://layout.invalid/game/memory_path/setup', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector(id('memory-path-settings'));
  const expectSteps = count => page.waitForFunction(count => {
    const summary = document.querySelector('[data-testid="memory-path-summary"]');
    const settings = document.querySelector('[data-testid="memory-path-settings"]');
    return summary?.textContent.includes('6×6 · ' + count + ' steps') && settings?.textContent.includes(count + ' steps');
  }, {}, count);
  await click('memory-path-size-6');
  await expectSteps(9);
  await click('memory-path-more');
  await expectSteps(10);
  for (const [width, height] of widths) {
    await page.setViewport({ width, height });
    await settle();
    assert(await page.evaluate(() => {
      const box = key => document.querySelector('[data-testid="' + key + '"]').getBoundingClientRect();
      const summary = box('memory-path-summary'), start = box('setup-start-button');
      return summary.top >= 0 && summary.bottom <= start.top && start.bottom <= innerHeight + 1 &&
        ['memory-path-size-6', 'memory-path-less', 'memory-path-more'].every(name => {
          const r = box(name);
          return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 1;
        });
    }), 'Memory Path summary and controls at ' + width);
    await page.screenshot({ path: '.expo/memory-path-settings-' + width + '.png' });
  }
  console.log('memory_path: board size, playable step count and Start summary PASS');
}

async function verifyTapOrder(page, click) {
  await page.waitForSelector(id('tap-prompt'));
  const preview = await page.$$eval('[data-testid^="tap-cell-"]', cells =>
    Object.fromEntries(cells.filter(cell => cell.textContent).map(cell => [cell.textContent, cell.dataset.testid])));
  assert(preview[1] && preview[2], 'Numbers 1 and 2 appear during the preview');
  await page.waitForSelector(id('tap-next-number'));
  await settle();
  assert.equal(await page.$eval(id('tap-next-number'), el => el.textContent), '1');
  assert(!await page.$eval(id(preview[1]), el => el.getAttribute('aria-label').endsWith(', 1')),
    'The cell label does not give away its answer');
  await click(preview[2]);
  await page.waitForFunction(() => document.querySelector('[data-testid="tap-mistakes"]').textContent.includes('1'));
  assert.equal(await page.$eval(id('tap-next-number'), el => el.textContent), '1', 'Wrong tap keeps the same target');
  await click(preview[1]);
  await page.waitForFunction(() => document.querySelector('[data-testid="tap-next-number"]').textContent === '2');
  assert.equal(await page.evaluate(() => document.body.innerText.match(/mistakes/gi)?.length), 1);
  for (const [width, height] of widths) {
    await page.setViewport({ width, height });
    await settle();
    const geometry = await page.evaluate(() => {
      const box = key => document.querySelector('[data-testid="' + key + '"]').getBoundingClientRect();
      const hint = box('tap-prompt');
      const cells = [...document.querySelectorAll('[data-testid^="tap-cell-"]')].map(el => el.getBoundingClientRect());
      const quit = box('tap-give-up');
      return {
        centered: Math.abs(hint.left + hint.right - cells[0].left - cells.at(-1).right) <= 2,
        above: hint.bottom <= cells[0].top + 1,
        fits: [...cells, quit].every(r => r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 &&
          r.right <= innerWidth + 1 && r.width >= 44 && r.height >= 44),
      };
    });
    assert.deepEqual(geometry, { centered: true, above: true, fits: true }, 'Tap in Order at ' + width);
    await page.screenshot({ path: '.expo/tap-prompt-' + width + '.png' });
  }
}

async function verifyColorTrap(page, click) {
  await page.waitForSelector(id('color-trap-ready-button'));
  await settle();
  const key = await page.$$eval('[data-testid^="color-trap-key-"]', dots => dots.map(el => ({
    fill: getComputedStyle(el).backgroundColor, shape: el.querySelector('svg path').getAttribute('d'),
    label: el.parentElement.getAttribute('aria-label').split(',')[0],
  })));
  for (const field of ['fill', 'shape', 'label']) assert.equal(new Set(key.map(item => item[field])).size, 5, field);
  const symbol = selector => page.$eval(id(selector), el => ({
    fill: getComputedStyle(el).backgroundColor, shape: el.querySelector('svg path').getAttribute('d'),
  }));
  const forbidden = await symbol('color-trap-ready-target');
  assert(key.some(item => item.fill === forbidden.fill && item.shape === forbidden.shape));
  await page.screenshot({ path: '.expo/color-trap-key.png' });
  await click('color-trap-ready-button');
  await page.waitForSelector(id('color-trap-warning'));
  assert.deepEqual(await symbol('color-trap-warning'), forbidden, 'Avoid cue matches the initial warning');
  // Let the first pair appear fully before capturing the initial portrait.
  await page.waitForFunction(() => [...document.querySelectorAll('[data-testid^="color-trap-tile-"]')]
    .filter(tile => Number(getComputedStyle(tile.firstElementChild).opacity) >= 0.9).length >= 2);
  for (const [width, height] of widths) {
    await page.setViewport({ width, height });
    await settle();
    await page.waitForSelector('[data-testid^="color-trap-tile-"]');
    const orbs = await page.$$eval('[data-testid^="color-trap-tile-"]', tiles => tiles.map(tile => {
      const r = tile.getBoundingClientRect();
      return {
        fill: getComputedStyle(tile.firstElementChild).backgroundColor,
        shape: tile.querySelector('svg path').getAttribute('d'), label: tile.getAttribute('aria-label'),
        fits: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 &&
          r.width >= 48 && r.height >= 48,
      };
    }));
    assert(orbs.length);
    for (const { fits, ...orb } of orbs) {
      assert(fits, 'Orb stays inside the arena at ' + width);
      assert.deepEqual(orb, key.find(item => item.fill === orb.fill), 'Orb matches the legend');
    }
    await page.screenshot({ path: '.expo/color-trap-orbs-' + width + '.png' });
  }
}

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    await verifyMemoryPath(page, click);
    for (const [game, verify] of [['tap_in_order', verifyTapOrder], ['color_trap', verifyColorTrap]]) {
      await page.setViewport({ width: 390, height: 844 });
      await page.goto('https://layout.invalid/game/' + game, { waitUntil: 'domcontentloaded' });
      await click('game-detail-play-solo');
      await verify(page, click);
      await click('session-exit-button');
      await click('action-confirm');
      await page.waitForFunction(() => location.pathname === '/' &&
        document.querySelector('[data-testid="games-grid"]')?.getBoundingClientRect().width > 0);
      console.log(game + ': visual cues and touch targets PASS');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
