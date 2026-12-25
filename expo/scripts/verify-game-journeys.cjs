// Static export, isolated browser storage, simulated identity. No live multiplayer or purchases.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const pw = require('playwright-core');
const { openReviewLibrary } = require('./open-review-library.cjs');
const [engine, ...games] = process.argv.slice(2);
const apple = engine === 'webkit';
assert(apple || engine === 'chromium');
const phone = { ...pw.devices[apple ? 'iPhone 13' : 'Pixel 5'], deviceScaleFactor: 1,
  viewport: apple ? {width:390,height:745} : {width:412,height:820} };
const dir = '.expo/journeys-' + engine;
const wait = ms => new Promise(r => setTimeout(r, ms));
const group = { guess_the_seconds:2, imposter:4, pass_guess:3, memory_path:2, spin_bottle:3, draw_rush:2, ten_tangle:3, reverse_singing:2 };
const id = key => '[data-testid="' + key + '"]';
// Some WinCairo builds ship without any audio APIs. Only enable a UI
// harness when explicitly requested. This cannot validate sound output.
function audioControlsFixture(){
 if(window.AudioContext || window.webkitAudioContext)throw Error('Use the browser audio backend instead');
 const param={value:1,setValueAtTime(){},exponentialRampToValueAtTime(){},linearRampToValueAtTime(){}};
 const node=()=>({gain:param,frequency:param,playbackRate:{value:1},connect(){},disconnect(){},
   start(){this.timer=setTimeout(()=>this.onended?.(),1800)},stop(){clearTimeout(this.timer)}});
 window.AudioContext=class{
   state='running';currentTime=0;destination={};
   createGain=node;createOscillator=node;createBufferSource=node;
   createBuffer(numberOfChannels,length,sampleRate){
     const data=Array.from({length:numberOfChannels},()=>new Float32Array(length));
     return {numberOfChannels,length,sampleRate,duration:length/sampleRate,getChannelData:i=>data[i]};
   }
   async decodeAudioData(){
     const b=this.createBuffer(1,28800,16000);
     b.getChannelData(0).set(Float32Array.from({length:b.length},(_,i)=>Math.sin(i*.17)*.2));
     return b;
   }
 };
 Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>({getTracks:()=>[]})}});
 window.MediaRecorder=class{
   start(){this.state='recording'}
   stop(){this.state='inactive';this.ondataavailable({data:new Blob(['fixture'])});this.onstop()}
 };
}
(async()=>{
 const browser = await pw[engine].launch({headless:true, ...(!apple && {channel:'chrome', args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--mute-audio']})});
 fs.mkdirSync(dir,{recursive:true});
 try {
 for (const game of games.length ? games : Object.keys(flows)) {
  let p;
  try {
   const {page,errors} = await openReviewLibrary(browser, phone);
   p=page;
   if(apple && process.env.WEBKIT_AUDIO_CONTROLS_ONLY==='1' && ['reverse_singing','sound_match'].includes(game)){
     console.log(game,'UI ONLY with simulated Web Audio and MediaRecorder');
     await p.evaluate(audioControlsFixture);
   }
   p.setDefaultTimeout(9000);
   const loc=k=>p.locator(id(k)).first();
   const seen=k=>loc(k).isVisible();
   const visible=(k,timeout=11000)=>loc(k).waitFor({state:'visible',timeout});
   const tap=async k=>{await loc(k).tap();await wait(150)};
   const btn=async label=>{await p.getByText(label,{exact:true}).first().tap();await wait(200)};
   const shot=async name=>{
    await wait(270);
    await p.screenshot({path:dir+'/'+game+'-'+name+'.png'});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow');
   };
   const ready=async()=>{await tap('game-ready-button')};
   if(game==='imposter')await p.evaluate(()=>{
    Object.defineProperty(navigator,'share',{configurable:true,value:undefined});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async message=>{window.copiedResult=message}}});
   });
   const replay=async()=>{
    await visible('final-results');await shot('results');
    if(game==='imposter'){
     for(const key of ['results-play-again','results-share']){
      assert(await loc(key).evaluate(el=>{
       const rect=el.getBoundingClientRect();
       return rect.top>=0 && rect.bottom<=innerHeight && rect.height>=44;
      }),key+' must fit without scrolling with four players');
     }
     assert.equal(await p.evaluate(()=>window.copiedResult),undefined);
     await tap('results-share');
     assert.match(await p.evaluate(()=>window.copiedResult),/8Playo/);
    }
    await btn('Play Again');await loc('final-results').waitFor({state:'hidden'});
   };
   await tap('game-card-touch-'+game);
   await visible('game-detail-hero');
   const players=group[game];
   if(players){
    await tap('game-detail-mode-singleDevice');
    await visible('setup-start-button');
    const inputs=p.locator(id('setup-players-card')+' input');
    if(await inputs.count()){
      for(let i=0;i<10&&await inputs.count()!==players;i++)await tap('setup-player-'+((await inputs.count())>players?'minus':'plus'));
      assert.equal(await inputs.count(),players);
      for(let i=0;i<players;i++)await inputs.nth(i).fill(['Mia','Joe','Kai','Ada'][i]);
    }
    if(game==='draw_rush')await btn('Free Draw');
    if(game==='memory_path')await tap('memory-path-mode-turnBased');
    await tap('setup-start-button');
   }else await tap('game-detail-play-solo');
   await visible('session-exit-button');
   await wait(400);
   await flows[game]({p,loc,tap,btn,visible,seen,shot,ready,replay,players});
   await tap('session-exit-button');
   await tap('action-confirm');
   await visible('games-grid');
   assert.deepEqual(errors,[]);
   console.log(game,'PASS');
  }catch(err){
   console.log(game,'FAIL',err.message.slice(0,290),err.stack.split('\n').filter(x=>x.includes('.cjs:')).slice(-2).join(' '));
   if(p) {
     await p.screenshot({path:dir+'/'+game+'-failure.png'}).catch(()=>{});
     console.log((await p.locator('body').innerText()).slice(-240));
   }
   process.exitCode=1;
  }finally{if(p)await p.context().close()}
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});

const flows={
 async memory_grid({p,visible,replay,shot}){
   await visible('memory-tile-0');
   const faces=new Map();
   const board=()=>p.locator('.mb-board button').evaluateAll(els=>els.map(e=>({key:e.dataset.testid,label:e.getAttribute('aria-label'),busy:e.disabled})));
   for(let i=0;i<100;i++){
     const cells=await board();
     if(!cells.length)break;
     let flipped=cells.find(c=>c.label.startsWith('Flipped'));
     const free=cells.filter(c=>!c.busy);
     if(!free.length){await wait(350);continue}
     const seenPair=free.find(c=>faces.has(c.key)&&free.some(d=>d!==c&&faces.get(d.key)===faces.get(c.key)));
     const next=(flipped?free.find(c=>faces.has(c.key)&&faces.get(c.key)===faces.get(flipped.key)):seenPair)||free.find(c=>!faces.has(c.key))||free[0];
     await p.locator(id(next.key)).tap();
     await wait(110);
     const face=(await board()).find(c=>c.key===next.key);
     if(face&&!face.label.startsWith('Hidden'))faces.set(face.key,face.label.split(' ')[1]);
     if(i===6)await shot('board');
   }
   await replay()
 },
 async memory_path({ready,visible,p,players,replay,shot}){
   for(let i=0;i<players;i++){
    await ready();await visible('path-tile-0-0');
    for(let j=0;j<3;j++){
     await p.locator('.mb-board button[aria-label^="Tile,"]').first().tap();
     await wait(920)
    }
   }
   await replay()
 },
 async draw_rush({ready,p,players,tap,replay,shot}){
   for(let i=0;i<players*2;i++){
    await ready();await tap('draw-rush-start-drawing');
    const canvas=p.locator(id('draw-rush-canvas'));
    const b=await canvas.boundingBox();
    await p.mouse.move(b.x+40,b.y+35);await p.mouse.down();
    await p.mouse.move(b.x+120,b.y+90,{steps:10});await p.mouse.up();
    if(!i){await tap('draw-rush-clear');await tap('draw-rush-restore');await shot('restored')}
    await tap('draw-rush-done-drawing');await tap(i%2?'draw-rush-guess-wrong':'draw-rush-guess-correct');await tap('draw-rush-next-round')
   }
   await replay()
 },
 async imposter({p,players,ready,tap,btn,visible,loc,seen,replay,shot}){
   for(let i=0;i<players;i++){
    await ready();
    await tap('imposter-language-fa');
    const b=await loc('imposter-hold-to-reveal').boundingBox();
    await p.mouse.move(b.x+50,b.y+20);await p.mouse.down();
    await visible('imposter-role');await p.mouse.up();
    await loc('imposter-role').waitFor({state:'hidden'});await tap('imposter-got-it-button')
   }
   await tap('imposter-start-discussion-button');await tap('imposter-skip-to-voting-button');
   for(let i=0;i<players;i++){
    await p.locator('[data-testid^="imposter-suspect-"]').first().tap();await tap('imposter-confirm-vote-button')
   }
   await tap('imposter-continue-button');await btn('Finish Game');await replay()
 },
 async pass_guess({p,players,ready,tap,loc,replay,shot}){
   await tap('pass-guess-start-round');
   for(let i=0;i<players;i++){
    await ready();await loc('pass-guess-answer-input').fill(['Grapes','Lemons','Oranges'][i]);await tap('pass-guess-submit-answer')
   }
   for(let guesser=0;guesser<players;guesser++){
     await ready();
     for(let i=0;i<players-1;i++){await p.locator('[data-testid^="pass-guess-chip-"]').nth(i).tap();await wait(240)}
     await tap('pass-guess-submit-guesses');
   }
   await tap('pass-guess-next-phase');await replay()
 },
 async reverse_singing({p,tap,visible,loc,shot}){
   // Chrome uses its own fake microphone. No physical input required.
   const key=k=>'reverse-singing-'+k;
   for(const n of [1,2]){
    const record=key('p'+n+'-record');
    await tap(record);await wait(1200);
    if(!apple) {
      const live=p.locator(id('recording-wave')).last();
      assert(await live.evaluate(el=>[...el.querySelectorAll('div')].some(bar=>bar.childElementCount===0 && bar.offsetHeight>2)), 'live mic peaks');
      if(n===1)await shot('live');
    }
    await wait(450);await tap(record);
    const play=key(n===1?'p1-play-reverse':'p2-result');
    await tap(play);await visible(key('stop-playback'));
    if(!apple){
      const wave=loc('recording-wave');
      const box=await wave.boundingBox();
      assert(box && box.height>=44);
      if(n===1) await wave.tap({position:{x:box.width*.55,y:18}});
      else {
        const touch=await p.context().newCDPSession(p);
        for(const [type,ratio] of [['touchStart',.15],['touchMove',.35],['touchMove',.55],['touchEnd',0]]) {
          await touch.send('Input.dispatchTouchEvent',{type,touchPoints:ratio?[{x:box.x+ratio*box.width,y:box.y+18}]:[]});
        }
        await touch.detach();
      }
      await wait(110);
      const [at,total]=(await wave.innerText()).split('/').map(parseFloat);
      const value=100*at/total;
      assert(value>=50 && value<=85, 'seek on reverse waveform: '+value);
      await shot('seek-'+n);
    }
    await tap(key('stop-playback'));
    if(n===1){await tap(key('p1-play-slow'));await visible(key('stop-playback'));await wait(750);await tap(key('stop-playback'))}
   }
   await shot('result');await tap(key('retry'));await visible(key('p1-record'))
 },
 async guess_the_seconds({tap,seen,visible,players,shot,replay}){
  for(let i=0;i<players*10;i++){
    if(await seen('final-results'))break;
    if(await seen('game-ready-button'))await tap('game-ready-button');
    if(!i)await tap('guess-preset-5');
    await tap('guess-seconds-start-button');await wait(400);await tap('guess-seconds-stop-button');
    await visible('guess-seconds-delta');await tap('guess-seconds-next-button');await wait(450);
  }
  await replay()
 },
 async reaction_time({tap,loc,p,replay}){
  for(let i=0;i<3;i++){
    if(i)await p.waitForFunction(()=>document.querySelector('[data-testid="reaction-time-press"]')?.textContent.includes('TAP!'));
    await tap('reaction-time-press');await tap('reaction-time-continue-button')
  }
  await replay()
 },
 async eye_sight({tap,visible,replay}){
  for(const key of '123')await tap('eyesight-key-'+key);
  await tap('eyesight-slot-1');await tap('eyesight-key-5');await tap('eyesight-key-submit');
  await tap('eyesight-continue-button');await replay()
 },
 async drum_challenge({tap,visible,loc,seen,shot,replay}){
   for(let i=0;i<3;i++){
    if(!i||await seen('drum-start-listening'))await tap('drum-start-listening');
    await loc('drum-challenge-tap-btn').tap({timeout:21000});await visible('drum-timing-delta');
    await tap('drum-challenge-next-attempt');await wait(500)
   }
   await replay()
 },
 async color_match({p,tap,loc,visible,shot}){
   await visible('color-match-submit-button');
   for(const key of ['hue','brightness','saturation'])await loc('color-slider-'+key).tap({position:{x:88,y:24}});
   await shot('mix');await tap('color-match-submit-button');await visible('color-match-score');
   await tap('color-match-continue-button');await visible('color-match-studio')
 },
 async sound_match({tap,loc,visible,p,shot}){
   await tap('sound-match-play-target-button');await wait(3200);await tap('sound-match-ready-button');
   await tap('sound-match-slider-track');await tap('sound-match-freq-up-button');await tap('sound-match-freq-down-button');
   await tap('sound-match-play-guess-button');await shot('guess');
   assert(!/\d+\s*Hz/i.test(await loc('sound-match-studio').innerText()));
   await tap('sound-match-submit-button');await tap('sound-match-replay-target');await tap('sound-match-replay-guess');
   await tap('sound-match-continue-button');await visible('sound-match-play-target-button')
 },
 async tap_in_order({p,tap,visible,replay,shot}){
   await visible('tap-prompt');
   const nums=await p.locator('[data-testid^="tap-cell-"]').evaluateAll(els=>els.map(e=>[Number(e.textContent),e.dataset.testid]).filter(x=>x[0]>0).sort((a,b)=>a[0]-b[0]));
   assert(nums.length>1);
   await tap('tap-hide-numbers');await visible('tap-next-number');
   for(const [,name] of nums)await tap(name);
   await replay()
 },
 async color_trap({tap,p,replay,shot,visible}){
   await tap('color-trap-ready-button');await visible('color-trap-warning');await wait(900);
   await p.locator('[data-testid^="color-trap-tile-"]').first().tap();await shot('playing');
   await visible('final-results',65000);await replay()
 },
 async spin_bottle({tap,visible,shot}){
   for(const action of ['truth','dare']){
    await tap('spin-bottle-spin-btn');await visible('spin-bottle-selected');
    await tap('spin-bottle-'+action+'-btn');await shot(action);await tap(action==='truth'?'spin-bottle-done-btn':'spin-bottle-pass')
   }
   await visible('spin-bottle-spin-btn')
 },
 async ten_tangle({players,tap,btn,p,ready,replay,shot}){
   for(let i=0;i<players;i++){
     await tap('ten-tangle-announce-continue');
     for(let j=1;j<players;j++){await ready();await tap('ten-tangle-got-it')}
     await tap('ten-tangle-start-acting');await tap('ten-tangle-start-guessing');
     await p.locator('[data-testid^="ten-tangle-num-"][data-testid$="-2"]').first().tap();
     await tap('ten-tangle-submit-guesses');await tap('ten-tangle-show-scoreboard');await btn(i===players-1?'Final Results':'Next Round')
   }
   await replay()
 },
};
