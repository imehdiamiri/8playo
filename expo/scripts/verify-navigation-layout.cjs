// Static export verification: every request is intercepted; no server or real account.
const assert = require('assert/strict');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    // Static pages hydrate after the offline profile resolves. Wait for the
    // active route and fonts rather than 500 ms of network idle per URL.
    const activeRoute = async (pathname, selector) => {
      await page.waitForFunction((path, selector) =>
        location.pathname === path && [...document.querySelectorAll(selector)].filter(el =>
          !el.closest('[aria-hidden="true"]') && el.getBoundingClientRect().width > 0
        ).length === 1, { timeout: 10000 }, pathname, selector).catch(error => {
          throw new Error('Missing active ' + selector + ' on ' + pathname + ' at ' + page.url(), {cause: error});
        });
    };
    const library = '[data-testid="games-grid"]';
    const setup = '[data-testid="setup-start-button"]';
    const visit = async (route, selector, pathname = route) => {
      await page.goto('https://layout.invalid'+route, {waitUntil:'domcontentloaded'});
      await activeRoute(pathname, selector);
      await page.evaluate(() => document.fonts.ready);
    };
    const games=await page.$$eval('[data-testid^="game-card-"]:not([data-testid^="game-card-touch-"])',es=>es.map(e=>e.dataset.testid.replace('game-card-','')));
    assert.deepEqual(games.slice(-2),['pass_guess','ten_tangle']);
    const assertSingleLibrary = async source => {
      const counts = await page.evaluate(() => ['games-grid', 'library-tile', 'bottom-tab-bar']
        .map(id => document.querySelectorAll('[data-testid="'+id+'"]').length));
      assert.deepEqual(counts, [1, games.length, 1], source + ' keeps one grid, one copy of all tiles and one menu');
    };
    // Don't reload between games. An extra hidden tab tree on each exit
    // passes a visibility check but retains a full library in memory.
    for (const game of ['sound_match', 'memory_path', 'reverse_singing']) {
      await click('game-card-touch-' + game);
      await activeRoute('/game/' + game, '[data-testid="game-detail-hero-img"]');
      if (game === 'sound_match') {
        await click('game-detail-play-solo');
      } else {
        await click('game-detail-mode-singleDevice');
        if (game === 'memory_path') {
          await click('setup-back-btn');
          await click('game-detail-mode-singleDevice');
        }
        await click('setup-start-button');
      }
      await click('session-exit-button');
      await click('action-confirm');
      await activeRoute('/', library);
      await assertSingleLibrary(game);
    }
    await visit('/tools', '[data-testid="cards-category-talk"]');
    const categories=await page.$$eval('[data-testid^="cards-category-"]',es=>es.map(e=>e.dataset.testid.replace('cards-category-','')));
    // Resize the mounted screen as well as testing fresh route entries below.
    for (const width of [320, 360, 375, 390, 430, 768, 844, 1440]) {
      await page.setViewport({width, height: width === 844 ? 390 : 844});
      await page.waitForFunction(w => innerWidth === w, {}, width);
      const tiles = await page.$$eval('[data-testid^="tool-card-"]', elements => elements.map(el => {
        const rect = el.getBoundingClientRect();
        const label = [...el.querySelectorAll('*')].find(child =>
          child.childElementCount === 0 && child.textContent === el.getAttribute('aria-label'));
        const box = label?.getBoundingClientRect();
        return {x:rect.x, y:rect.y, width:rect.width, height:rect.height,
          labelFits: !!box && box.top >= rect.top && box.bottom <= rect.bottom + 1
            && label.scrollHeight <= label.clientHeight + 1 && label.scrollWidth <= label.clientWidth + 1};
      }));
      assert.equal(tiles.length, 6);
      tiles.forEach((tile, i) => {
        assert(Math.abs(tile.width - tile.height) <= 1 && tile.width >= 44, 'square touch target at '+width);
        assert(tile.labelFits, 'tool label fits at '+width);
        assert(Math.abs(tile.y - tiles[i < 3 ? 0 : 3].y) <= 1, 'three tools per row at '+width);
        assert(Math.abs(tile.x - tiles[i % 3].x) <= 1, 'columns align at '+width);
        if (i % 3) assert(tile.x > tiles[i-1].x + tiles[i-1].width, 'column gap at '+width);
      });
      assert(tiles[3].y > tiles[0].y + tiles[0].height, 'separate tool rows at '+width);
      if (width === 320 || width === 390) await page.screenshot({path:'.expo/review-tools-'+width+'.png'});
    }
    async function header(width, route){
      const box=await page.evaluate(()=>{
        const h=[...document.querySelectorAll('[data-testid="screen-header"]')].find(e=>{const r=e.getBoundingClientRect();return !e.closest('[aria-hidden="true"]')&&r.width>0&&r.left>=-1&&r.right<=innerWidth+1;});
        if(!h)return null;
        const r=h.getBoundingClientRect(),title=h.querySelector('[data-testid="screen-header-title"]'),t=title.getBoundingClientRect();
        return {left:r.left,right:r.right,center:t.left+t.width/2,titleClipped:title.scrollHeight>title.clientHeight+1,buttons:[...h.querySelectorAll('[role="button"]')].map(e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,height:b.height,width:b.width};})};
      });
      assert(box,route+' has a visible shared header');
      assert(Math.abs(box.center-width/2)<1.1,route+' centered title');
      assert(!box.titleClipped,route+' title is not vertically clipped');
      assert(box.left>=-1&&box.right<=width+1,route+' bounded header');
      assert(box.buttons.every(b=>b.height>=44&&b.width>=44&&b.left>=box.left&&b.right<=box.right),route+' accessible bounded navigation targets');
      return box;
    }
    const reviewed=[];
    const viewports=process.env.LAYOUT_REVIEW_VIEWPORTS?JSON.parse(process.env.LAYOUT_REVIEW_VIEWPORTS):[[320,568],[390,844],[844,390],[768,1024],[1440,900],[2560,1440]];
    for(const [width,height] of viewports){
      await page.setViewport({width,height});
      await visit('/', library);
      const align=await page.evaluate(()=>{
        const rect=id=>{const r=document.querySelector('[data-testid="'+id+'"]').getBoundingClientRect();return {left:r.left,right:r.right,height:r.height};};
        return {grid:rect('games-grid'),logo:rect('home-logo-img'),profile:rect('home-profile-btn')};
      });
      assert(Math.abs(align.logo.left-align.grid.left)<1.1,'logo aligned to grid at '+width);
      assert(Math.abs(align.profile.right-align.grid.right)<1.1,'profile aligned to grid at '+width);
      assert(align.profile.height>=44,'profile target');
      assert.equal(await page.$$eval('[data-testid="library-card-cover"]',es=>es.length),19,'all covers at '+width);
      assert.equal(align.logo.height,32,'keep the original logo height');
      assert(await page.$$eval('[data-testid="library-cover-title"]',es=>es.length===19 && es.every(e=>e.scrollHeight<=e.clientHeight+1)),'library titles fit two lines at '+width);
      assert(await page.$$eval('[data-testid="library-tile"]',es=>es.length===19 && es.every(e=>parseFloat(getComputedStyle(e).borderTopWidth)>=1)),'visible card edges at '+width);
      await page.screenshot({path:'.expo/review-library-'+width+'.png'});
      // All setup routes at phone and desktop widths; representative ones elsewhere.
      const ids=[320,390,1440].includes(width)?games:['drum_challenge','color_match','sound_match'];
      for(const game of ids){
        await visit('/game/'+game+'/setup', setup);
        await header(width,game+' setup');
        const geometry=await page.evaluate(()=>{
          const rect=id=>{const r=document.querySelector('[data-testid="'+id+'"]').getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,height:r.height};};
          const card=rect('setup-players-card');
          const buttons=[...document.querySelector('[data-testid="setup-players-card"]').querySelectorAll('[role="button"]')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,height:r.height};});
          return {card,buttons,footer:rect('setup-start-button'),back:rect('setup-back-btn'),scroll:rect('setup-scroll')};
        });
        assert(Math.abs(geometry.card.left-geometry.back.left)<1.1,game+' back matches content gutter');
        assert(geometry.buttons.every(b=>b.left>=geometry.card.left&&b.right<=geometry.card.right&&b.height>=44),game+' player controls remain inside their card');
        assert(Math.abs(geometry.footer.left-geometry.card.left)<1.1&&Math.abs(geometry.footer.right-geometry.card.right)<1.1,game+' start footer matches cards');
        assert(geometry.footer.bottom<=height+1&&geometry.footer.top>=geometry.scroll.bottom-1,game+' footer visible without overlapping scroller');
        assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),game+' no document overflow');
        reviewed.push(width+':'+game);
        if(game==='drum_challenge')await page.screenshot({path:'.expo/review-setup-'+width+'.png'});
      }
      await visit('/friends', '[data-testid="friends-scroll"]');
      // The web Friends screen only stores local names. Online tabs are native-only.
      assert.equal(await page.$$eval('[data-testid^="friends-segment-"]', els=>els.length), 0);
      const segments = await page.$$eval('[data-testid="friends-scroll"] [data-testid="page-toolbar"], [data-testid="friends-profile-btn"]', elements =>
        elements.map(element => {
          const box = element.getBoundingClientRect();
          return box.width > 0 && box.left >= 0 && box.right <= innerWidth + 1
            && element.scrollWidth <= element.clientWidth + 1;
        }));
      assert(segments.length === 2 && segments.every(Boolean), 'friends header and profile fit at '+width);
      const detailGames = [320,1440].includes(width) ? games : ['color_match'];
      for(const route of [...detailGames.map(id=>'/game/'+id),'/dice','/bottle','/hourglass','/coin','/wheel','/teams','/profile','/invite','/paywall','/purchase-detail',...categories.map(id=>'/cards/'+id)]){
        if (route === '/paywall' || route === '/purchase-detail') {
          // Retired modal deep links must reuse the existing root.
          await visit(route, library, '/');
          await assertSingleLibrary(route);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
            'redirected library fits at '+width);
        } else {
          await visit(route, '[data-testid="screen-header"]');
          await header(width,route);
        }
      }
      if([320,1440].includes(width)) for(const game of games){
        await visit('/game/'+game+'/setup', setup);
        await click('setup-start-button');
        await activeRoute('/game/'+game+'/session', '[data-testid="session-exit-button"]');
        await header(width,game+' session');
        await click('session-exit-button');await click('action-cancel');
        assert(page.url().includes('/session'),game+' cancel keeps session');
        await click('session-exit-button');await click('action-confirm');
        await activeRoute('/', library);
      }
      console.log(width+'x'+height+': library alignment, setup headers/footers and menu headers PASS');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+reviewed.length+' setup viewport cases. Offline mock identity; no real account/server/native device.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
