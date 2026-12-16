// Run after `expo export --platform web`. Uses request interception, no server.
const puppeteer = require('puppeteer');
process.env.EXPO_REVIEW_DIR ||= 'dist';
const { openReviewLibrary } = require('./open-review-library.cjs');
const assert = require('assert');

(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, click, errors } = await openReviewLibrary(browser);
    await page.evaluateOnNewDocument(() => {
      window.playedClips = [];
      window.stoppedClips = [];
      const stop = AudioBufferSourceNode.prototype.stop;
      AudioBufferSourceNode.prototype.stop = function (...args) {
        window.stoppedClips.push(this.buffer?.duration);
        return stop.apply(this, args);
      };
      const original = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        window.playedClips.push({ duration: this.buffer?.duration, loop: this.loop, length: this.buffer?.length });
        return original.apply(this, args);
      };
    });
    for (const [width,height] of [[320,568],[393,852],[768,1024]]) {
      await page.waitForSelector('[data-testid="games-grid"]');
      await page.setViewport({width,height,isMobile:true,hasTouch:true,deviceScaleFactor:1});
      await page.waitForSelector('[data-testid="games-grid"]');
      for (const game of ['color_match','imposter']) {
        console.log('Opening', game, width);
        await page.goto('https://layout.invalid/game/'+game+'/setup?mode=singleDevice',{waitUntil:'domcontentloaded'});
        if (game === 'imposter') {
          const inputs = '[data-testid="setup-players-card"] input';
          await page.waitForSelector(inputs);
          for (const [index, input] of (await page.$$(inputs)).entries()) {
            await input.evaluate(el => { el.focus(); el.select(); });
            await page.keyboard.type(['Mila', 'Noah', 'Aria', 'Leo'][index] || 'Player ' + (index + 1));
          }
        }
        await click('setup-start-button');
        await page.waitForSelector('[data-testid="handoff-screen"]');
        await new Promise(r=>setTimeout(r,1200));
        const rect = await page.$eval('[data-testid="handoff-screen"]',el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,height:r.height};});
        assert(rect.left<1 && rect.right>=width-1, 'handoff spans available width');
        assert(rect.bottom>=height-2, 'handoff spans available height');
        const card = await page.$eval('[data-testid="handoff-card"]',el=>({border:getComputedStyle(el).borderTopWidth,background:getComputedStyle(el).backgroundColor}));
        assert.equal(card.border,'0px'); assert.equal(card.background,'rgba(0, 0, 0, 0)');
        await page.screenshot({path:`.expo/handoff-${game}-${width}.png`});
        await click('game-ready-button');
        await page.waitForFunction(()=>!document.querySelector('[data-testid="handoff-screen"]'));
        console.log(`${game} fullscreen handoff ${width}x${height} PASS`);
        if (game === 'imposter') {
          await page.waitForSelector('[data-testid="imposter-language-row"]');
          await new Promise(resolve => setTimeout(resolve, 300));
          const layout = await page.$eval('[data-testid="imposter-language-row"]', row => {
            const bounds = row.getBoundingClientRect();
            return { left: bounds.left, right: bounds.right, cells: [...row.children].map(cell => {
              const r = cell.getBoundingClientRect();
              return { left: r.left, right: r.right, top: r.top, height: r.height };
            }) };
          });
          assert.equal(layout.cells.length, 5);
          assert(layout.cells.every(cell => Math.abs(cell.top - layout.cells[0].top) < 1 && cell.left >= layout.left - 1 && cell.right <= layout.right + 1 && cell.height <= 60));
          // Every role has the same language controls. Only a deliberate hold
          // may put a role or translated word into the document.
          const role = '[data-testid="imposter-role"]';
          const translated = '[data-testid="imposter-translated-word"]';
          const hold = '[data-testid="imposter-hold-to-reveal"]';
          let translatedWord = false;
          for (let attempt = 0; attempt < 2; attempt++) {
            await page.waitForSelector(hold);
            await new Promise(resolve => setTimeout(resolve, 600));
            if (!attempt) await page.screenshot({ path: `.expo/imposter-private-${width}.png` });
            await click('imposter-language-fa');
            assert.equal(await page.$(role), null);
            assert.equal(await page.$(translated), null);
            await page.hover(hold);
            await page.mouse.down();
            await page.waitForSelector(role);
            if ((await page.$eval(role, el => el.textContent)) !== 'Imposter') {
              await page.waitForSelector(translated);
              const font = await page.$eval(translated, async el => {
                const { fontFamily, fontWeight, direction } = getComputedStyle(el);
                const faces = await document.fonts.load(fontWeight + ' 26px Vazir', el.textContent);
                return { fontFamily, direction, loaded: faces.some(face => face.status === 'loaded') };
              });
              assert.match(font.fontFamily, /Vazir/i);
              assert.equal(font.direction, 'rtl');
              assert(font.loaded, 'Persian word should load the local Vazir font');
              await page.screenshot({path: `.expo/imposter-flags-${width}.png`});
              translatedWord = true;
            } else assert.equal(await page.$(translated), null);
            await page.mouse.up();
            await page.waitForSelector(role, { hidden: true });
            assert.equal(await page.$(translated), null);
            if (translatedWord) break;
            await click('imposter-got-it-button');
            await click('game-ready-button');
          }
          assert(translatedWord, 'At most one imposter per round');
          console.log(`Five compact language buttons in one row at ${width}px PASS`);
        }
        await click('session-exit-button');
        await click('action-confirm');
        await page.waitForSelector('[data-testid="session-exit-button"]', { hidden: true });
      }
    }
    await page.setViewport({width:393,height:852,isMobile:true,hasTouch:true,deviceScaleFactor:1});
    await page.goto('https://layout.invalid/game/drum_challenge/setup?mode=singleDevice',{waitUntil:'domcontentloaded'});
    assert(!(await page.content()).includes('Whitney Houston'));
    await click('setup-start-button');
    await click('game-ready-button');
    await page.screenshot({path:'.expo/metronome-playing.png'});
    await click('session-exit-button');
    await click('action-confirm');
    assert(!(await page.evaluate(()=>window.playedClips.some(clip=>clip.duration===12))));
    console.log('Metronome only: no retired commercial recording is played PASS');
    for (const [tool,button,duration,loop] of [['bottle','bottle-spin-btn',8,false],['dice','dice-roll-btn',1.4,false],['wheel','wheel-spin-btn',.12,false]]) {
      await page.goto('https://layout.invalid/'+tool,{waitUntil:'domcontentloaded'});
      if (tool === 'bottle') await click('bottle-no-names');
      await click(button);
      await page.waitForFunction((duration,loop)=>window.playedClips.some(c=>Math.abs(c.duration-duration)<.001 && c.loop===loop),{},duration,loop);
      console.log(tool+': actual recorded WAV playback PASS');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
