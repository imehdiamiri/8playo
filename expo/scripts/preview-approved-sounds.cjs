// node scripts/preview-approved-sounds.cjs .expo/8playo-sounds.html [--screens]
// Optional captures come from the verify-web-tools, -sand, -toss, -wheel
// and -tool-sounds checks. They are local fixtures, never live account data.
// Creates a standalone listening page. The source WAVs and synthesized clips
// are mixed at their in-app levels; the browser never needs network access.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.join(__dirname, '..');
const load = name => fs.readFileSync(path.join(root, name));
const output = process.argv[2];
assert(output && /\.html$/i.test(output), 'Pass an output .html path');

function service(name) {
  const source = load('src/services/' + name + '.ts').toString('utf8');
  const code = ts.transpile(source, {module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022});
  const exports = {};
  new Function('exports', code)(exports);
  return exports;
}

const { TOOL_AUDIO_PROFILE, toolTickVolume } = service('ToolSoundDesign');
const { GAME_VOICES, GAME_SAMPLE_RATE, synthesizeGameCue } = service('GameSoundDesign');
const tools = [
  ['dice','Dice','غلتیدن و نشستن تاس',1.4],
  ['bottle','Bottle','چرخش و توقف بطری',8],
  ['hourglass','Hourglass','سه ثانیه تا زنگ پایان',3],
  ['coin','Coin Flip','پرتاب و فرود سکه',1.8],
  ['teams','Team Splitter','تقسیم بازیکن‌ها',0.5],
  ['wheel','Wheel','چرخش و توقف گردونه',5],
];
const games = [
  ['reverse_singing','Reverse Singing','ذخیرهٔ ضبط','takeSaved',0.6],
  ['guess_the_seconds','Guess the Seconds','تغییر مرحله','phaseChange'],
  ['imposter','Imposter','تأیید انتخاب','match',0.6],
  ['memory_grid','Memory Grid','برگشتن کارت','tileFlip',0.65],
  ['reaction_time','Reaction Time','لمس زودهنگام','wrong',0.5],
  ['eye_sight','Eye Sight','پاسخ درست','success'],
  ['drum_challenge','Drum Challenge','ضربهٔ درام','drumHit'],
  ['color_match','Color Match','تطابق عالی','wheelWin'],
  ['sound_match','Sound Match','تطابق صدا','match'],
  ['memory_path','Memory Path','قدم درست','scoreUp',0.6],
  ['tap_in_order','Tap in Order','لمس عدد درست','scoreUp',0.5],
  ['color_trap','Color Trap','گرفتن امتیاز','scoreUp',0.6],
  ['draw_rush','Draw & Rush','پایان شمارش','countdownFinal'],
  ['spin_bottle','Truth or Dare','چرخش بطری','bottleSpin',0.75],
  ['pass_guess','Pass & Guess','تأیید پاسخ','match',0.6],
  ['ten_tangle','Ten Tangle','تأیید انتخاب','match',0.6],
];

const rate = 24000;
function readClip(kind, cue) {
  const bytes = load('assets/sounds/tools/web/' + kind + '-' + cue + '.wav');
  const fmt = bytes.indexOf('fmt ');
  const data = bytes.indexOf('data');
  assert(fmt >= 12 && data > fmt && bytes.readUInt16LE(fmt+8) === 1 &&
    bytes.readUInt16LE(fmt+10) === 1 && bytes.readUInt32LE(fmt+12) === rate &&
    bytes.readUInt16LE(fmt+22) === 16, 'Expected mono 24 kHz PCM16');
  const samples = new Float32Array(bytes.readUInt32LE(data+4)/2);
  for (let i = 0; i < samples.length; i++) samples[i] = bytes.readInt16LE(data+8+i*2)/32768;
  return samples;
}

function mixTool(kind, seconds) {
  const profile = TOOL_AUDIO_PROFILE[kind];
  const sound = readClip(kind, 'tick');
  const end = readClip(kind, 'end');
  const cut = Math.round(seconds * rate);
  const pcm = new Float32Array(cut + end.length);
  const cue = (time, gain) => {
    const offset = Math.round(time * rate);
    for (let i = 0; i < sound.length && i + offset < cut; i++) pcm[i + offset] += sound[i] * gain;
  };
  cue(0, profile.volume);
  if (kind === 'hourglass') {
    for (let t = 1; t < seconds; t++) cue(t, profile.volume * toolTickVolume(t/seconds));
  } else if (kind === 'wheel') {
    // One possible spin. Sample the real 24 detents and quartic ease-out
    // at 60 Hz, respecting the same minimum interval as the web tool.
    let position = 0, last = 0;
    for (let frame = 1; frame < seconds * 60; frame++) {
      const t = frame/60;
      const next = Math.floor(7 * 24 * (1 - (1 - t/seconds) ** 4));
      if (next !== position && (t-last)*1000 >= profile.interval && (seconds-t)*1000 > profile.interval) {
        cue(t, profile.volume * toolTickVolume(t/seconds));
        last = t;
      }
      position = next;
    }
  }
  for (let i = 0; i < end.length; i++) pcm[cut+i] = end[i] * profile.endVolume;
  return pcm;
}

function wav(samples, hz) {
  const out = Buffer.alloc(44 + 2*samples.length);
  out.write('RIFF'); out.writeUInt32LE(out.length-8, 4); out.write('WAVEfmt ',8);
  out.writeUInt32LE(16,16); out.writeUInt16LE(1,20); out.writeUInt16LE(1,22);
  out.writeUInt32LE(hz,24); out.writeUInt32LE(hz*2,28);
  out.writeUInt16LE(2,32); out.writeUInt16LE(16,34); out.write('data',36);
  out.writeUInt32LE(out.length-44,40);
  assert(samples.some(v => Math.abs(v)>0.001) && samples.every(Number.isFinite), 'Empty or invalid cue');
  samples.forEach((v,i) => out.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),44+2*i));
  return 'data:audio/wav;base64,' + out.toString('base64');
}

const image = file => 'data:image/' + path.extname(file).slice(1) + ';base64,' +
  load('assets/images/' + file).toString('base64');
const duration = n => new Intl.NumberFormat('fa-IR',{maximumFractionDigits:2}).format(n) + ' ثانیه';
const tracks = [];
function row(title, label, art, samples, hz) {
  const key = tracks.push(wav(samples, hz)) - 1;
  return '<button class="track" data-index="' + key + '" aria-pressed="false"><img alt="" src="' +
    image(art) + '"><span><b dir="ltr">' + title + '</b><small>' + label +
    '</small></span><em>' + duration(samples.length/hz) + '</em><i aria-hidden="true"></i></button>';
}
const toolRows = tools.map(([kind,title,label,time]) =>
  row(title,label,'tools/'+kind+'.png',mixTool(kind,time),rate)).join('');
const captures = [
  ['Tools · A','web-tools/390-tools'],
  ['Dice · C · Bounce','web-toss/390-bounce-landed'],
  ['Hourglass · C','web-sand/390-running'],
  ['Coin · A','web-toss/390-coin-landed'],
  ['Wheel · A','web-wheel/390-wheel6'],
  ['Teams · A','390-teams-dealt'],
  ['Bottle','web-tools/390-bottle-no-names'],
];
const screens = !process.argv.includes('--screens') ? '' :
  '<details><summary>دیدن طرح‌های نهایی ابزارها</summary><div class="screens">' +
  captures.map(([label,file]) => '<figure><figcaption dir="ltr">' + label +
    '</figcaption><img alt="' + label + '" src="data:image/png;base64,' +
    load('.expo/' + file + '.png').toString('base64') + '"></figure>').join('') +
  '</div></details>';
const gameRows = games.map(([game,title,label,id,gain=1]) => {
  assert(Object.hasOwn(GAME_VOICES,game), 'Missing game voice ' + game);
  const samples = synthesizeGameCue(id,game).map(v => v * gain * 0.35);
  return row(title,label,'covers/'+game.replaceAll('_','-')+'.webp',samples,GAME_SAMPLE_RATE);
}).join('');

const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>شنیدن صداهای 8Playo</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#090911;color:#f8f7ff;font:15px/1.75 Tahoma,Arial,sans-serif}
main{margin:auto;max-width:1080px;padding:20px 22px 48px}header,.player,.track,h2{display:flex;align-items:center;gap:12px}
header{justify-content:space-between}header img{width:106px}h1{font-size:22px;margin:0}h2{font-size:18px;margin:22px 0 10px}
h2 span{border-radius:14px;color:#C1A8FF;background:#302253;font:600 13px/24px Tahoma;padding:0 9px}
p{margin:6px 0 16px;color:#c6c7d8}button{color:inherit;cursor:pointer;border:0;text-align:inherit;font:inherit;touch-action:manipulation}
button:focus-visible{outline:2px solid #8df4e2;outline-offset:2px}.player{position:sticky;top:0;z-index:2;padding:10px 0;background:#090911}
.player span{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#D9CCFF}
progress{height:6px;width:44%;appearance:none;border:0;background:#333049;border-radius:9px;overflow:hidden;direction:ltr}
progress::-webkit-progress-bar{background:#333049}progress::-webkit-progress-value{background:#74e2cf}progress::-moz-progress-bar{background:#74e2cf}
#stop{background:#7148D6;min-height:44px;min-width:94px;text-align:center;border-radius:14px}
#stop:disabled{background:#222335;color:#a5a9bb;cursor:default}
details{margin-top:12px}summary{cursor:pointer;color:#c5adff;padding:10px 0;font-weight:bold}
.screens{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-color:#6a5397 #1a1825}
figure{margin:0;flex:0 0 min(76vw,255px);scroll-snap-align:start}
figcaption{font:bold 16px system-ui;padding:6px 0 12px;text-align:center}
figure img{width:100%;border:1px solid #353349;border-radius:20px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.track{position:relative;border:1px solid #353752;border-radius:18px;background:#171927;padding:10px 12px;min-width:0;gap:12px}
.track:hover{border-color:#9F83EF}.track[aria-pressed=true]{background:#302253;border-color:#B6A1FF}
.track img{width:60px;height:60px;object-fit:cover;border-radius:13px;background:#25213e}
.tools img{padding:5px;object-fit:contain;background:#25233a}.track span{flex:1}
.track b{display:block;font:700 16px/1.35 system-ui,sans-serif;text-align:right}.track small{font-size:13px;color:#c6c7d8}
.track em{font:13px Tahoma;color:#B7BFDE;white-space:nowrap}
i{display:grid;place-items:center;min-width:40px;height:40px;border-radius:50%;color:#082422;background:#81e1d4}
i::before{content:"";margin-left:3px;border-inline:0;border-left:11px solid;border-block:7px solid transparent}
.track[aria-pressed=true] i::before{margin:0;border:0;width:12px;height:12px;border-radius:2px;background:currentColor}
@media(max-width:760px){main{padding:12px}h1{font-size:19px}header img{width:80px}.grid{grid-template-columns:1fr;gap:8px}
.track{padding:9px;gap:9px}.track img{width:50px;height:50px}.track b{font-size:14px}.track small,.track em{font-size:12px}
progress{width:24%}.player{gap:8px}.player span{font-size:13px}#stop{min-width:72px}}
@media(max-width:365px){.track em{display:none}}
</style></head><body><main>
<header><h1>پیش‌نمایش صداها</h1><img alt="8Playo" src="${image('8playo-logo.png')}"></header>
<p>برای شنیدن روی هر ردیف بزن. صدای ابزارها از شروع حرکت تا پایان پخش می‌شود. برای هر بازی یک نمونهٔ کوتاه انتخاب شده است.</p>
<div class="player"><span role="status" id="now" dir="auto">آمادهٔ پخش</span><progress aria-label="پیشرفت پخش" max="1" value="0"></progress>
<button id="stop" disabled>توقف</button></div>
<h2>ابزارها <span>۶</span></h2><section class="grid tools">${toolRows}</section>
${screens}
<h2>بازی‌ها <span>۱۶</span></h2><section class="grid games">${gameRows}</section>
</main><script>
const clips=${JSON.stringify(tracks)}, now=document.getElementById('now'), stopBtn=document.getElementById('stop'), progress=document.querySelector('progress');
let current, frame;
function stop(){
  if(!current)return;
  current.audio.pause();
  current.button.setAttribute('aria-pressed','false');
  current=null;
  cancelAnimationFrame(frame);
  progress.value=0;stopBtn.disabled=true;now.textContent='آمادهٔ پخش';
}
function update(){
  if(!current)return;
  const a=current.audio;
  if(a.duration)progress.value=a.currentTime/a.duration;
  frame=requestAnimationFrame(update);
}
document.querySelectorAll('.track').forEach(button=>{
  button.onclick=()=>{
    const same=current?.button===button;
    stop();
    if(same)return;
    const audio=new Audio(clips[button.dataset.index]);
    current={button,audio};
    stopBtn.disabled=false;
    now.textContent=button.querySelector('b').textContent;
    button.setAttribute('aria-pressed','true');
    audio.onended=()=>{if(current?.audio===audio)stop()};
    audio.play().catch(()=>{if(current?.audio===audio){stop();now.textContent='پخش نشد. دوباره امتحان کن.'}});
    update();
  };
});
stopBtn.onclick=stop;
window.onpagehide=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
</script></body></html>`;
fs.writeFileSync(output,html);
console.log(output, tracks.length + ' listening samples', Buffer.byteLength(html) + ' bytes');
