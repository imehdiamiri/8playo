// From expo/, set EXPO_REVIEW_DIR to an exported web directory and run
// node scripts/verify-library-art.cjs. All requests stay inside the test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');

const output = '.expo/library-art';
const byId = id => `[data-testid="${id}"]`;
const covers = byId('library-card-cover');
const hero = byId('game-detail-hero-img');
const categories = '[data-testid^="cards-category-"]';
const topics = '[data-testid^="cards-filter-"]';

async function checkEdges(page, selector, { square = false, scrollable = false } = {}) {
  const boxes = await page.$$eval(selector, elements => elements.map(element => {
    const style = getComputedStyle(element);
    const { left, right, width, height } = element.getBoundingClientRect();
    return {
      id: element.dataset.testid, left, right, width, height,
      border: style.borderWidth, color: style.borderColor, style: style.borderStyle,
      beveled: !!element.querySelector('[data-testid="library-bevel"]'),
    };
  }));
  assert(boxes.length, 'No elements for ' + selector);
  for (const box of boxes) {
    if (box.id === 'library-tile') {
      assert.equal(box.border, '0px', 'Game tiles have no outline');
      assert(box.beveled, 'The shaded edge separates the face from its base');
    } else {
      assert.equal(box.border, '1px', box.id + ' has a one-pixel outline');
      assert.equal(box.style, 'solid', box.id);
      assert(!['transparent', 'rgba(0, 0, 0, 0)'].includes(box.color), box.id);
    }
    assert(box.width >= 44 && box.height >= 44, box.id + ' minimum target');
    if (!scrollable) assert(box.left >= -1 && box.right <= page.viewport().width + 1, box.id + ' bounds');
    if (square) assert(Math.abs(box.height - box.width) < 1, box.id + ' square');
  }
  return boxes;
}

async function loadedArt(page, selector, count) {
  // RN Web paints a background and exposes a separate img for accessibility.
  // Verify both so a stale visible layer cannot pass on a correct img URL.
  await page.waitForFunction((selector, count) => {
    const elements = [...document.querySelectorAll(selector)];
    return elements.length === count && elements.every(el => {
      const img = el.querySelector('img');
      return img?.complete && img.naturalWidth > 0 && el.getBoundingClientRect().width > 0 &&
        getComputedStyle(el).opacity === '1' &&
        [...el.children].some(child => getComputedStyle(child).backgroundImage.includes(img.src));
    });
  }, { timeout: 10000 }, selector, count);
}

async function verifyWidth(page, click, width, height) {
  // DPR 2 catches a 1.5px regression that Chrome rounds down at DPR 1.
  await page.setViewport({ width, height, deviceScaleFactor: width <= 390 ? 2 : 1 });
  const visit = async (route, target) => {
    await page.goto('https://layout.invalid' + route, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector(byId(target), { visible: true });
  };
  // Tabs stay mounted at full width while hidden. Wait for the new route and
  // its active accessibility tree before inspecting a reused image wrapper.
  const active = (route, selector) => page.waitForFunction((route, selector) => {
    const element = document.querySelector(selector);
    return location.pathname === route && element && !element.closest('[aria-hidden="true"]');
  }, { timeout: 7000 }, route, selector);
  const capture = async name => {
    await page.evaluate(() => document.fonts.ready);
    // Allow the animated navigation and deck to settle for the screenshots.
    await new Promise(resolve => setTimeout(resolve, 420));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      name + ' no horizontal page overflow');
    await page.screenshot({ path: `${output}/${width}-${name}.png` });
  };

  await visit('/', 'games-grid');
  await loadedArt(page, covers, 20);
  const tiles = await checkEdges(page, byId('library-tile'), { square: true });
  assert.equal(tiles.length, 20);
  const games = await page.$$eval('[data-testid^="game-card-touch-"]', buttons => buttons.map(el => ({
    id: el.dataset.testid.slice('game-card-touch-'.length),
    src: el.querySelector('[data-testid="library-card-cover"] img').src,
  })));
  assert.equal(new Set(games.map(game => game.src)).size, 20);
  await capture('home');
  for (const { id, src } of games) {
    assert(new URL(src).pathname.includes('/images/covers/' + id.replaceAll('_', '-') + '.'), id + ' cover');
    const button = 'game-card-touch-' + id;
    await page.$eval(byId(button), el => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await click(button);
    await active('/game/' + id, hero);
    await loadedArt(page, hero, 1);
    const art = await page.$eval(hero, el => {
      const img = el.querySelector('img');
      const { width, height } = el.getBoundingClientRect();
      return { src: img.src, ratioError: Math.abs(width * img.naturalHeight / img.naturalWidth - height) };
    });
    assert.equal(art.src, src, id + ' uses the exact same hero as the tile');
    assert(art.ratioError < 1, id + ' preserves the natural artwork aspect ratio');
    await checkEdges(page, byId('game-detail-hero'));
    const launch = await page.evaluate(() => {
      const rect = key => document.querySelector('[data-testid="' + key + '"]')?.getBoundingClientRect();
      const actions = [rect('game-detail-mode-singleDevice'), rect('game-detail-play-solo')].filter(Boolean);
      return {
        steps: document.querySelectorAll('[data-testid^="instruction-step-"]').length,
        actions: actions.length,
        gap: rect('bottom-tab-bar').top - actions[0].bottom,
        hasChoice: !!rect('game-guide-friends'),
        solo: !!rect('game-detail-play-solo'),
      };
    });
    assert.equal(launch.actions, 1, id + ' has one start action');
    assert.equal(launch.steps, 3, id + ' has a complete guide');
    assert(launch.gap >= 4, id + ' menu clearance at ' + width + ' was ' + launch.gap);
    assert.equal(launch.hasChoice, launch.solo);
    if (launch.solo) {
      await click('game-guide-friends');
      await page.waitForSelector(byId('game-detail-mode-singleDevice'), { visible: true });
      assert.equal(await page.$(byId('game-detail-play-solo')), null);
    }
    if (id === 'memory_path') {
      await capture('hero');
      const clearance = await page.evaluate(() => {
        const rect = id => document.querySelector('[data-testid="' + id + '"]').getBoundingClientRect();
        const scroll = document.querySelector('[data-testid="game-detail-scroll"]');
        scroll.scrollTop = scroll.scrollHeight;
        return rect('bottom-tab-bar').top - rect('game-detail-instructions').bottom;
      });
      assert(clearance >= 0, 'Last instruction clears the tab bar at ' + width);
    }
    await click('game-detail-back-btn');
    await active('/', byId('games-grid'));
  }

  await visit('/game/memory_path/setup?mode=singleDevice', 'setup-start-button');
  await capture('setup');
  await visit('/tools', 'cards-category-talk');
  const rows = await checkEdges(page, categories);
  assert.equal(rows.length, 7);
  await page.$eval(byId('tools-scroll'), el => { el.scrollTop = el.scrollHeight; });
  await capture('tools');
  for (const { id } of rows) {
    const category = id.slice('cards-category-'.length);
    if (category === 'favorites') {
      await visit('/cards/favorites', 'cards-empty-deck');
      continue;
    }
    await visit('/cards/' + category, 'cards-filter-all');
    const chips = await checkEdges(page, topics, { scrollable: true });
    await page.waitForSelector(byId('front-card'), { visible: true });
    const nav = await page.$$eval('[data-testid="deck-previous-button"],[data-testid="deck-shuffle-button"],[data-testid="deck-next-button"]',
      els => els.map(el => el.getBoundingClientRect().toJSON()));
    assert.equal(nav.length, 3);
    assert(nav[0].left < nav[1].left && nav[1].left < nav[2].left);
    assert(nav.every(rect => Math.abs(rect.y + rect.height / 2 - nav[0].y - nav[0].height / 2) < 1));
    if (category !== 'talk') continue;
    assert(chips.length > 1, 'Talk has topics');
    await page.waitForSelector(byId('front-card'), { visible: true });
    await checkEdges(page, '[data-testid="front-card"] [data-testid^="card-face-"]');
    await capture('topics');
    assert.equal(chips.length, 9);
    await click('cards-topics-next');
    await page.waitForFunction(() => document.querySelector('[data-testid="cards-topic-strip"]').scrollLeft > 0);
    await page.waitForSelector(byId('topic-scroll-thumb'), { visible: true });
  }
  console.log(`${width}x${height}: 20 matching heroes, 7 category rows, topic outlines and geometry PASS`);
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    const legacyRequests = [];
    page.on('request', request => {
      if (request.url().includes('/images/heroes/')) legacyRequests.push(request.url());
    });
    for (const [width, height] of [[390, 844], [320, 568], [1440, 900]]) {
      await verifyWidth(page, click, width, height);
    }
    assert.deepEqual(legacyRequests, [], 'No legacy artwork fetched even transiently');
    assert.deepEqual(errors, []);
    console.log('Offline web library PASS. Screenshots in ' + output);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
