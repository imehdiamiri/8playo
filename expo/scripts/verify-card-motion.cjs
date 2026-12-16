// Static export verification: every request is intercepted; no server or real account.
const assert = require('assert/strict');
const puppeteer = require('puppeteer');
const { openReviewLibrary } = require('./open-review-library.cjs');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  const browser = await puppeteer.launch({ headless: true });
  try {
    const { page, errors, click } = await openReviewLibrary(browser);
    let transitions = 0;
    for (const [width, height] of [[320,568],[390,844],[1440,900]]) {
      await page.setViewport({width,height});
      for (const category of ['act','talk','challenges','penalty','couple','mostLikelyTo']) {
        await page.goto('https://layout.invalid/cards/'+category,{waitUntil:'networkidle0'});
        await page.waitForSelector('[data-testid="stack-card-1"]');
        for (const translated of [false,true]) {
          if (translated) await click('card-language-fa');
          const result = await page.evaluate(async () => {
            const preview = document.querySelector('[data-testid="stack-card-1"]');
            const face = preview.querySelector('[data-testid^="card-face-"]');
            const text = preview.querySelector('[data-testid^="card-preview-text-"]');
            const geometry = () => ({top:text.offsetTop,height:text.offsetHeight,area:text.parentElement.clientHeight,content:text.parentElement.scrollHeight});
            const before = geometry(), faceID = face.dataset.testid;
            const inaccessible = preview.getAttribute('aria-hidden') === 'true';
            const buttons = [...preview.querySelectorAll('[role="radio"]')];
            const previewControls = buttons.length===5 && buttons.every(b=>b.tabIndex===-1);
            const frontTranslation = !!document.querySelector('[data-testid="card-translation-text"]');
            const previewTranslation = !!preview.querySelector('[aria-live="off"]');
            const frames = [];
            document.querySelector('[data-testid="deck-next-button"]').click();
            const started = performance.now();
            while (performance.now()-started < 900) {
              await new Promise(requestAnimationFrame);
              frames.push(geometry());
            }
            const front = document.querySelector('[data-testid="front-card"]');
            return {before,after:geometry(),frames,faceID,promotedID:front.querySelector('[data-testid^="card-face-"]').dataset.testid,
              sameNode:front.contains(text)&&text.isConnected,inaccessible,previewControls,frontTranslation,previewTranslation,
              interactive:front.querySelectorAll('[data-testid^="card-language-"]').length===5,
              singleEnglish:document.querySelectorAll('[data-testid="card-english-text"]').length===1};
          });
          assert.equal(result.promotedID,result.faceID,'the preview card is promoted');
          assert(result.sameNode,'the same text node remains mounted');
          assert(result.inaccessible && result.previewControls,'background controls are not focusable or announced');
          assert(result.interactive && result.singleEnglish,'only front controls become active');
          assert.equal(result.frontTranslation,translated);
          if (translated) assert(result.previewTranslation,'selected translation is already laid out behind');
          for (const frame of [...result.frames,result.after]) for (const key of ['top','height','area','content']) {
            assert(Math.abs(frame[key]-result.before[key])<1.1,category+' text '+key+' jumps at '+width+': '+JSON.stringify(result));
          }
          transitions++;
        }
        // Returning to the previous card remains available after promotion.
        await click('deck-previous-button'); await wait(550);
        assert(await page.$('[data-testid="front-card"]'));
      }
      await page.screenshot({path:'.expo/review-card-motion-'+width+'.png'});
      console.log(width+'x'+height+': stable text geometry throughout 12 transitions PASS');
    }
    assert.deepEqual(errors,[]);
    console.log('PASS '+transitions+' card promotions across six decks, English/Persian and three viewports. Offline mocked identity; no account/server/native device.');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
