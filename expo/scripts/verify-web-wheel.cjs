const fs = require('node:fs');
const assert = require('node:assert/strict');
const puppeteer = require('puppeteer');
const {openReviewLibrary} = require('./open-review-library.cjs');
const id = key => '[data-testid="wheel-' + key + '"]';
const delay = ms => new Promise(ok => setTimeout(ok,ms));
const out = '.expo/web-wheel';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const browser = await puppeteer.launch({headless:true});
 try {
   const {page,click,errors} = await openReviewLibrary(browser);
   page.on('pageerror',err=>console.log('ERROR',err.message));
   page.setDefaultTimeout(9500);
   const open = async () => {
     await page.goto('https://layout.invalid/wheel', {waitUntil:'networkidle0'});
     await page.waitForSelector(id('hub'),{timeout:5000});
     await page.evaluate(()=>document.fonts.ready);
   };
   await open();
   const read = key => page.$eval(id(key), el=>el.innerText);
   const rect = key => page.$eval(id(key),el=>el.getBoundingClientRect().toJSON());
   const capture = file => page.screenshot({path:out+'/'+file+'.png'});
   const entry = async opt => {
     await page.type(id('option-input'),opt);
     await click('wheel-add-option-btn');
     await delay(60);
   };
   const check = async (width,height,name) => {
     await page.setViewport({width,height});await delay(300);
     await capture(width+'-'+name);
     const spin=await rect('spin-btn'), stage=await rect('stage'), hub=await rect('hub'), ptr=await rect('pointer');
     console.log(width,height,name,'spin end',spin.bottom,'diameter',stage.width);
     assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
     assert(spin.bottom<=height+.01);
     assert(stage.x>=0 && stage.right<=width && stage.y>=60 && stage.bottom<=height);
     if(width>500 && height<590)assert(stage.right<spin.x);
     assert(Math.abs(ptr.x+ptr.width/2 - (stage.x+stage.width/2)) < 1);
     assert(Math.abs(hub.y+hub.height/2 - (stage.y+stage.height/2)) < 1);
   };
   const selected = async () => {
     const found=await page.waitForSelector('[data-testid^="wheel-selected-"]');
     const index=await found.evaluate(el=>Number(el.dataset.testid.split('-').at(-1)));
     await delay(100);
     const caption=await rect('caption-'+index), stage=await rect('stage'), winner=await read('result-value');
     console.log('Winner',index,winner);
     assert(Math.abs(caption.x+caption.width/2 - (stage.x+stage.width/2)) < 1.5);
     assert(caption.y+caption.height/2<stage.y+stage.height*.4);
     return {index,winner};
   };
   const dimensions = [[320,568],[568,320],[844,390],[1440,900],[390,844]];
   for(const size of dimensions) await check(...size,'wheel');
   for(const name of ['Comedy','Mystery','Dance','Story']) await entry(name);
   for(const size of dimensions) await check(...size,'wheel6');
   await click('wheel-remove-winner');
   await click('wheel-spin-btn');
   await delay(400);
   assert.equal(await page.$eval(id('option-input'),el=>el.readOnly||el.disabled),true);
   const {index,winner}=await selected();
   assert.equal((await read('caption-'+index)),winner);
   assert.equal(await page.$$eval('[data-testid^="wheel-option-item-"]', els=>els.length),5);
   await capture('390-landed');
   await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);await open();
   await entry('Party');await click('wheel-remove-option-0');
   assert.equal(await read('option-item-0').then(s=>s.split('\n')[0]),'Dare');
   for(let i=2;i<24;i++)await entry('Sky '+i);
   for(const size of dimensions) await check(...size,'wheel24');
   const t=Date.now();await click('wheel-hub');
   await selected();assert(Date.now()-t<1300,'fast reduce-motion');
   await capture('390-dense');
   await click('wheel-remove-winner');
   for(let count=24;count>=2;count--) {
     const before=await page.$$eval('[data-testid^="wheel-option-item-"]', els=>els.map(el=>el.querySelector('div[dir="auto"]')?.textContent||el.innerText));
     assert.equal(before.length,count);
     await click('wheel-spin-btn');const {index,winner}=await selected();
     assert(before[index].split('\n')[0].replace(/^\d+ · /,'')===winner,[count,index,winner,JSON.stringify(before)]);
     assert.equal(await page.$$eval('[data-testid^="wheel-option-item-"]', els=>els.length),Math.max(2,count-1));
   }
   assert.deepEqual(errors,[]);
   console.log('Wheel PASS');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
