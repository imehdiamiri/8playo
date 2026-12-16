// Historical A/B/C comparison. Requires the proposal export from 04f8e7e
// with both dice modes. For the approved release use verify-web-toss.cjs,
// verify-web-sand.cjs, verify-web-wheel.cjs and verify-web-tools.cjs.
// From expo/ with EXPO_REVIEW_DIR pointing at an export and ffmpeg on PATH:
// node scripts/review-tool-motion.cjs ABC all film
const { openReviewLibrary } = require('./open-review-library.cjs');
const puppeteer = require('puppeteer');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const delay = ms => new Promise(r=>setTimeout(r, ms));
const output = '.expo/tool-scenes';
fs.mkdirSync(output,{recursive:true});
const selector = id => '[data-testid="'+id+'"]';
const catalog = {
  tools:['tool-card-dice'],
  dice:['dice-stage','dice-roll-btn',2000],
  bounce:['dice-stage','dice-roll-btn',2000],
  coin:['coin-stage','coin-flip-btn',2400],
  hourglass:['hourglass-sand','hourglass-btn-start',4900],
  wheel:['wheel-stage','wheel-spin-btn',5700],
  teams:['teams-name-input','teams-split-btn',1150],
  bottle:['bottle-no-names','bottle-no-names',1200],
  free:['bottle-no-names','bottle-spin-btn',8800],
};
async function run(){
 const browser=await puppeteer.launch({headless:true,args:['--mute-audio']});
 try{
 const {page, errors, click} = await openReviewLibrary(browser);
 page.setDefaultTimeout(7500);
 await page.setViewport({width:390,height:844});
 const [styles='ABC',selection='all',action='photo'] = process.argv.slice(2);
 assert(/^[ABC]+$/.test(styles) && ['film','photo'].includes(action));
 for (const name of selection==='all'? Object.keys(catalog):selection.split(',')){
  const [ready,button,ms]=catalog[name];
  const tool = name==='bounce'?'dice':name==='free'?'bottle':name;
  await page.goto('https://layout.invalid/'+tool,{waitUntil:'domcontentloaded'});
  await page.waitForSelector(selector(ready),{visible:true});
  await page.evaluate(()=>document.fonts.ready);await delay(350);
  if(tool==='dice'){
    await click('dice-count-btn-2');
    if(name==='bounce')await click('dice-style-bounce');
  }
  if(tool==='hourglass'){
    await click('hourglass-preset-30s');
    await delay(220);
    await page.click('[aria-label="4 Seconds"]');
    await page.waitForFunction(()=>document.querySelector('[data-testid="hourglass-timer-text"]').innerText==='00:04');
  }
  if(tool==='wheel'||tool==='teams'||name==='bottle'){
    const field=tool==='wheel'?'option':'name';
    const names=tool==='wheel'?['Story','Song','Act','Dance']:['Mila','Theo','Nova','Luna','Leo','Alex'];
    for (const label of names){
      await page.type(selector(tool+'-'+field+'-input'),label);
      await click(tool+'-add-'+field+'-btn');
    }
  }
  if(name==='free')await click('bottle-no-names');
  await delay(550);
  for (const style of tool==='bottle'?['A']:[...styles]){
   const file = path.join(output,style+'-'+name);
   if(style!=='A') await page.evaluate(setStyle,style);
   await delay(280);
   if(tool==='teams'&&action!=='film'){await click(button);await delay(650)}
   if(tool==='dice'&&action!=='film'&&style==='A'){await click(button);await delay(1620)}
   await page.screenshot({path:file+'.png'});
   if(action==='film'&&button){
     const rec=await page.screencast({path:file+'.webm',format:'webm',fps:30,quality:19});
     await delay(350);await click(button);await delay(ms);await rec.stop();
     execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-i',file+'.webm','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','-y',file+'.mp4'],{windowsHide:true});
     if (tool==='hourglass'&&style!==styles.at(-1)){await click('hourglass-btn-stop');await delay(550)}
   }
   await page.evaluate(()=>document.querySelector('#motion-concept')?.remove());
   console.log(style,name,'OK');
  }
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
 if (process.argv[2]==='ABC' && process.argv[3]==='all' && process.argv[4]==='film') packageReview();
}

function packageReview() {
 const media = (file,type) => 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64');
 const data={};
 for (const tool of Object.keys(catalog)) {
   for (const theme of ['bottle','free'].includes(tool) ? ['A'] : ['A','B','C']) {
     const id=theme+'-'+tool;
     const base=path.join(output,id);
     data[id]={image:media(base+'.png','image/png'),video:tool==='tools'?null:media(base+'.mp4','video/mp4')};
   }
 }
 const html=fs.readFileSync(path.join(__dirname,'tool-review.html'),'utf8')
   .replace('%LOGO%',media('assets/images/8playo-logo.png','image/png'))
   .replace('%DATA%',JSON.stringify(data));
 fs.writeFileSync(path.join(output,'8playo-tools.html'),html);
}

if (process.argv[2]==='package') packageReview();
else run().catch(e=>{console.error(e);process.exitCode=1});

// Review-only alternatives applied to the intercepted export. Never ship style experiments in production.
function setStyle(style){
 const rule = document.createElement('style');
 rule.id = 'motion-concept';
 const felt=style==='B';
 const [accent,selected,ground,cream]=felt?['#D9AB64','#163431','#112421','#EAD8BA']:['#B6A1FF','#302253','#191A32','#EDE8FF'];
 const ids=name=>'[data-testid="'+name+'"]';
 const primary=['coin-flip-btn','dice-roll-btn','wheel-spin-btn','teams-split-btn','hourglass-btn-start','hourglass-btn-resume'].map(ids).join(',');
 const tiles='[data-testid^=tool-card-]';
 const cats='[data-testid^=cards-category-]';
 const arc=felt?'radial-gradient(ellipse at 48% 40%,#215249,#112D29 63%,#061714)':'radial-gradient(ellipse at 50% 50%,#352565,#181828 70%,#121328)';
 rule.textContent=`
 :is(${primary}), :is(${primary})>div:first-child {
  border-radius:${felt?14:29}px!important;background:${felt?'linear-gradient(175deg,#97501F,#69371C)':'linear-gradient(102deg,#5020BF,#6E48ED 65%,#623BD8)'}!important;
  box-shadow:${felt?'inset 0 0 0 1px #DCA761,inset 0px 0px 0px 4px #66330F':'0 5px 22px #624CCC25, inset 0 0 0 1px #AD93FF'}!important;
 }
 .web-toss .primary>div:first-child{box-shadow:none!important;background:transparent!important}
 .web-toss .scores div,.web-toss .scores button,.web-toss .segment button,[data-testid^=teams-count-btn-],[data-testid^=wheel-option-item-] {
  background:${ground}!important;color:${cream}!important;border:1px solid ${selected}!important;border-radius:${felt?12:28}px!important;
 }
 .web-toss .segment [aria-pressed=true],[data-testid^=teams-count-btn-][aria-selected=true],[data-testid^=wheel-option-item-]{
   background:${selected}!important;box-shadow:inset 0 0 0 1px ${accent}AA!important;
 }
 .web-toss .result b,.web-toss .result span,.web-toss .scores b {color:${cream}!important}
 .web-toss .result{background:${ground};border-radius:${felt?14:36}px;border:1px solid ${accent}66;width:fit-content;max-width:95%;align-self:center;padding:0 24px;margin-top:4px}
 .web-toss .stage {border-radius:${felt?'32px':'50%'}!important;margin:10px 0;background:${arc}!important;position:relative;isolation:isolate;overflow:visible;
  ${felt?'border:7px solid #563523;box-shadow: 0 0 0 1px #AB784B,inset 0 0 0 2px #B48752,inset 0 7px 20px #0009;':'height:auto;max-height:350px;margin:auto 0;box-shadow:0 0 0 1px #57477A,inset 0 0 70px #583AC233;'}
 }
 .web-toss .stage:before{content:'';position:absolute;inset:${felt?13:10}px;border:${felt?'1px dashed #E4C57B77':'1px dashed #B39BF877'};border-radius:${felt?'18px':'50%'};pointer-events:none;z-index:-1}
 ${felt?'':'.web-toss .stage:after{content:"";position:absolute;inset:29px;pointer-events:none;z-index:-1;border:1px solid #8147E855;border-radius:50%}'}
 .web-toss .die-face {background:${felt?'linear-gradient(130deg,#FFFBEC 15%,#D8B07F)':'linear-gradient(140deg,#FFF,#DCD6FF)'}!important}
 .web-toss .die-face span{background:${felt?'#29190D':'#402479'}!important}
 .web-toss .coin .rotor{color:${accent}}
 [data-testid=hourglass-dial],[data-testid=wheel-stage] {
  background:${arc}!important;border-radius:50%;
  box-shadow:${felt?'0 0 0 3px #BF9D6C,0 0 0 9px #4A2A1B,0 12px 28px #0009':'0 0 0 1px #8F78E0, 0 0 0 9px #31275677,0 0 76px #7B53F148'}!important;
 }
 [data-testid=hourglass-dial]>svg:first-child circle:nth-child(2) {stroke:${accent}!important}
 [data-testid=hourglass-timer-text]{color:${cream}!important}
 [data-testid=hourglass-sand]{filter:${felt?'sepia(.62) saturate(1.3)':'hue-rotate(202deg) saturate(1.5)'}}
 [data-testid^=hourglass-preset-]{background:${ground}!important;border-radius:${felt?10:28}px!important;}
 [data-testid=wheel-option-input],[data-testid=teams-name-input]{background:${ground}!important;border-radius:14px!important}
 [data-testid=wheel-add-option-btn],[data-testid=teams-add-name-btn]{background:${felt?'#874E24':'#623BD8'}!important}
 [data-testid^=teams-card-]{border-radius:${felt?12:26}px!important;box-shadow:inset 0px 0px 0px 1px ${accent}66, 0 7px 20px #0004!important}
 [data-testid=teams-stage]{background:${arc};border:1px solid ${accent}77;border-radius:24px;padding:16px 0;margin:0 12px 6px}
 [data-testid=wheel-rotor]>svg {filter:${felt?'saturate(.78) sepia(.33)':'none'}}
 [data-testid=wheel-caption-0],[data-testid=wheel-caption-3],[data-testid=wheel-caption-5]{filter:brightness(.75)}
 ${tiles}{background:${arc}!important;border-radius:${felt?16:26}px!important;isolation:isolate;box-shadow:${felt?'inset 0 0 0 2px #AD8555,inset 0 0 0 5px #4A2A18':'inset 0 0 0 1px #7964B7,0 4px 14px #20103F88'}!important}
 ${tiles}>div:first-child{background:transparent!important;border-color:transparent!important;border-width:0!important}
 ${tiles}>div:first-child>div:nth-child(-n+2){display:none!important}
 ${tiles} [data-testid^=tool-illustration-]{z-index:3!important;${felt?'transform:translateY(2px) scale(.92)':'transform:translateY(-1px) scale(1.03)'};}
 ${tiles} [data-testid^=tool-illustration-]+div{z-index:2!important;min-height:28px!important}
 ${tiles} [data-testid^=tool-illustration-]+div>div{color:${cream}!important}
 ${tiles}:before{content:'';position:absolute;pointer-events:none;${felt?'inset:8px;border:1px dashed #B4976B88;border-radius:10px;':'inset:4px 20px 32px;border-radius:50%;border:1px dashed #C5A6FF80;background:#9776FF18;'}}
 ${cats}{border-radius:${felt?13:26}px!important;box-shadow:inset 0 0 0 1px ${accent}55!important;background:${ground}!important}
 ${cats}>div:first-child{border-color:transparent!important;background:transparent!important}
 ${felt?`
 ${cats}{background:linear-gradient(115deg,#192C29,#16221F)!important;border-radius:14px!important}
 ${tiles} [data-testid^=tool-illustration-]+div{margin-bottom:3px}
 `:`
 div:has(> [data-testid=cards-category-act]){display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:9px!important}
 ${cats}{min-height:67px;border-radius:19px!important}
 ${cats}>div>div{padding:8px!important;gap:6px!important;flex:1;}
 ${cats}>div>div>div:last-child{display:none!important}
 ${cats}>div>div>div:nth-child(2)>div:nth-child(2){display:none!important}
 ${cats}:last-child{grid-column:1/-1}
 ${tiles}:before{inset:4px 20% 36px}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(1){fill:#F0DFFF}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(2){fill:#613CB0}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(3){fill:#225877}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(4){fill:#76E2DB}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(5){fill:#9C2564}
 [data-testid=wheel-rotor]>svg>path:nth-of-type(6){fill:#C7B4FC}
 [data-testid=wheel-rotor]>svg>circle:first-of-type{fill:#9274FD}
 [data-testid=wheel-pointer] svg path{fill:#A68BE8}
 `}
 `;
 if(!felt){
   ['dice','bottle','coin','hourglass','wheel','teams'].forEach((id,i)=>{
    const c=['#57429C','#863454','#805A2A','#225B72','#493694','#175D52'][i];
    rule.textContent+='[data-testid=tool-card-'+id+']{background:linear-gradient(155deg,'+c+',#12132A)!important;}';
   });
 }
 document.head.appendChild(rule);
}
