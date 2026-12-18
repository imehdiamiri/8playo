// Offline Expo export only. EXPO_REVIEW_DIR=.expo/fingers node scripts/verify-finger-count.cjs webkit 10
const pw = require('playwright-core');
const assert = require('node:assert/strict');
const {openReviewLibrary} = require('./open-review-library.cjs');
const engine = process.argv[2] || 'webkit';
const chrome = engine === 'chromium';
const n = Number(process.argv[3] || 2);
const phone = {...pw.devices[chrome?'Pixel 5':'iPhone 13'], viewport:chrome?{width:360,height:680}:{width:390,height:745},deviceScaleFactor:1};
(async()=>{
 const browser=await pw[engine].launch({headless:true,...(chrome && {executablePath:await require('puppeteer').executablePath({headless:'shell'})})});
 try {
  // Advance the real Web Audio graph on headless Chrome even on a machine
  // without a speaker. Windows Playwright WebKit may have no Web Audio API.
  const fixture = { async newPage(options) {
    const page = await browser.newPage(options);
    if (chrome) await page.addInitScript(() => {
      window.AudioContext = class extends AudioContext {
        constructor(options) { super({ ...options, sinkId: { type: 'none' } }); }
      };
    });
    return page;
  }};
  const {page,errors,click}=await openReviewLibrary(fixture,phone);
  page.setDefaultTimeout(7000);
  const shot = id=>page.screenshot({path:'.expo/fingers-'+engine+'-'+id+'.png'});
  const ui = id=>page.getByTestId(id);
  const wait = ms=>page.waitForTimeout(ms);
  const check = async text=>{
   await page.waitForFunction(v=>document.querySelector('[data-testid=finger-count]')?.textContent.trim()===v,text);
  };
  try {
   const tile='game-card-touch-finger_count';
   await ui(tile).scrollIntoViewIfNeeded();
   await click(tile);
   await ui('game-detail-hero').waitFor();
   await wait(350);await shot('hero');
   await click('game-detail-mode-singleDevice');
   await ui('setup-start-button').waitFor();
   const inputs=ui('setup-players-card').locator('input');
   const initial=await inputs.count();
   for(let i=0;i<Math.abs(n-initial);i++)await click('setup-player-'+(n>initial?'plus':'minus'));
   assert.equal(await inputs.count(),n);
   const names=['Mehdi','Donya','Maya','Ali','Jay','Rose','Aziz','Ana','Rob','Liz'];
   for(let i=0;i<n;i++)await inputs.nth(i).fill(names[i]);
   await click('party-option-1');await click('setup-start-button');
   await ui('finger-surface').waitFor();await wait(400);
   await page.evaluate(()=>{
     window.fingerCues=[];
     if (!window.AudioBufferSourceNode) return;
     const play=AudioBufferSourceNode.prototype.start;
     AudioBufferSourceNode.prototype.start=function(...args){
       const pcm=this.buffer.getChannelData(0);
       window.fingerCues.push({
         ms:Math.round(1000*this.buffer.duration),
         crossings:pcm.reduce((n,x,i)=>n+Number(x>0 && pcm[i-1]<=0),0),
       });
       return play.apply(this,args);
     };
   });
   const box=await ui('finger-surface').boundingBox();
   const client=chrome?await page.context().newCDPSession(page):null;
   let points=[];
   const set = async total=>{
    const next=Array.from({length:total},(_,i)=>({id:i+1,x:Math.round(box.x+box.width*(i%2?.84:.16)),y:Math.round(box.y+box.height*(.12+Math.floor(i/2)*.18))}));
    const down=total>points.length;
    if(client && (down || !total)) {
      if(down)await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:next});
      else await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    } else {
      // WebKit has no CDP touch injection. For partial lifts use the touch IDs
      // delivered by the browser, since CDP touchEnd releases every contact.
      await ui('finger-surface').evaluate((el,{down,changes,next})=>{
        const event=new Event(down?'touchstart':'touchend',{bubbles:true,cancelable:true});
        const point=p=>({identifier:window.fingerIds?.[p.id-1]??p.id,clientX:p.x,clientY:p.y,pageX:p.x,pageY:p.y,target:el});
        Object.defineProperty(event,'changedTouches',{value:changes.map(point)});
        Object.defineProperty(event,'touches',{value:next.map(point)});
        Object.defineProperty(event,'targetTouches',{value:next.map(point)});
        el.dispatchEvent(event);
      }, {down,next,changes:down?next.slice(points.length):points.slice(total)});
    }
    points=next;
   };
   if(client)await ui('finger-surface').evaluate(el=>el.addEventListener('touchstart',e=>{
     window.fingerIds=Array.from(e.touches,t=>t.identifier);
   }));
   for(let i=0;i<n;i++){
    await check('0/'+n);assert.equal(await ui('finger-name').innerText(),names[i]);
    if(!i){await set(n);await check('3');await set(0);await check('0/'+n);}
    await wait(110);
    await page.evaluate(()=>{window.fingerCues=[];});
    if(!i){await set(1);await check('1/'+n);await wait(110);}
    await set(n);await check('3');
    if(!i){
      assert.equal(await ui('finger-ring').count(),n);
      if(client){
        points[0].y+=30;
        await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:points});
        await wait(100);
        const ring=await ui('finger-ring').first().boundingBox();
        assert(Math.abs(ring.y+ring.height/2-points[0].y)<2,'ring follows the finger');
      }
      await shot('hold');
    }
    await check('GO!');
    const left=i===0?0:i===1?n:Math.min(i,n);
    if(left!==n)await set(left);
    await check(String(left));
    if(left){
      assert.equal(await ui('finger-ring').count(),left);
      await set(0);
    }
    await ui('finger-correct').waitFor();
    const cues=await page.evaluate(()=>window.fingerCues);
    if(chrome || await page.evaluate(()=>!!window.AudioBufferSourceNode)){
      assert.deepEqual(cues.map(c=>c.ms),[...(!i?[84]:[]),84,112,112,112,208],
        'touch, three countdown beats and GO only');
      const [three,two,one]=cues.slice(-4);
      assert(three.crossings<two.crossings && two.crossings<one.crossings,'countdown rises in pitch');
      console.log('Web Audio PASS', cues.map(c=>c.ms));
    } else if (!i) console.log('No Web Audio API in this engine: touch and scoring checks only');
    if(!i||i===3)await shot('result');
    await click(i===0?'finger-correct':'finger-wrong');
    console.log(i+1,'of',n,'OK');
   }
   await ui('party-results').waitFor();await shot('scores');
   assert.match(await ui('party-results').innerText(),/1 pt/);
   await click('party-replay');await check('0/'+n);
   await click('session-exit-button');await click('action-confirm');await ui('games-grid').waitFor();
   assert.deepEqual(errors,[]);console.log('PASS',engine,n);
  }catch(e){await shot('error');console.log(errors, (await page.locator('body').innerText()).slice(-260));throw e;}
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
