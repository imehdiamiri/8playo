import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { Fragment, useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { WebDesign } from '@/src/theme/WebDesign';
import * as Haptics from '@/src/utils/preferredHaptics';
import { dieFaces, landing, randomIndex, tossFrames, type TossKind } from '@/src/utils/toss';

const coinFaces = [
  require('@/assets/images/tools/coin-heads.webp'),
  require('@/assets/images/tools/coin-tails.webp'),
];

function Coin() {
  return <>
    {/* Nested discs keep the gold rim visible when the coin turns edge-on. */}
    {[-2, -1, 0, 1, 2].map(z => (
      <div key={z} className="coin-edge" style={{ transform: `translateZ(${z * 0.009}em)` }} />
    ))}
    {coinFaces.map((source, i) => (
      <div key={i} className="coin-face" style={{ transform: `rotateX(${180 * i}deg) translateZ(0.024em)` }}>
        <Image style={{ width: '100%', height: '100%' }} source={source} contentFit="contain" />
      </div>
    ))}
  </>;
}

function Die() {
  return <>{dieFaces.map(({x, y, pips}, i) => {
    const rotation = `rotateX(${x}deg) rotateY(${y}deg)`;
    return (
      <Fragment key={i}>
        {/* A solid inner cube fills the rounded corners when changing faces. */}
        <div className="die-core" style={{ transform: rotation + ' translateZ(.45em)' }} />
        <div className="die-face" style={{ transform: rotation + ' translateZ(.5em)' }}>
          {pips.map(dot => (
            <span key={dot} style={{ left: 23 + dot % 3 * 27 + '%', top: 23 + Math.floor(dot / 3) * 27 + '%' }} />
          ))}
        </div>
      </Fragment>
    );
  })}</>;
}

export default function WebToss({ kind }: { kind: TossKind }) {
  const coin = kind === 'coin';
  const { bottom } = useSafeAreaInsets();
  const audio = useToolAudio(kind);
  const stage = useRef<HTMLButtonElement>(null);
  const active = useRef<Animation[] | null>(null);
  const [rolling, setRolling] = useState(false);
  const [faces, setFaces] = useState([1]);
  const [hasResult, setHasResult] = useState(false);
  const [stats, setStats] = useState([0, 0]);
  const count = faces.length;
  const busy = coin ? 'Flipping…' : 'Rolling…';
  const action = coin ? (count === 1 ? 'Flip Coin' : 'Flip Coins') : 'Roll';

  useFocusEffect(useCallback(() => () => {
    active.current?.forEach(animation => animation.cancel());
    active.current = null;
    setRolling(false);
  }, []));

  // Release the last compositor frame only after React commits the matching
  // static orientation, so there is no flash of the previous outcome.
  useLayoutEffect(() => {
    active.current?.forEach(animation => animation.cancel());
    active.current = null;
  }, [faces]);

  const changeCount = (n: number) => {
    if (active.current || n === count) return;
    setFaces(previous => Array.from({length:n}, (_, i) => previous[i] ?? 1));
    setHasResult(false);
    audio.cue();
  };

  async function toss() {
    if (active.current || !stage.current) return;
    // Select each outcome once, independently of frame rate or reduced motion.
    const next = faces.map(() => randomIndex(coin ? 2 : 6) + 1);
    const running: Animation[] = [];
    active.current = running;
    const duration = coin ? 1800 : 1400;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setRolling(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    audio.begin(reduce ? 1 : duration);
    try {
      if (!reduce && typeof stage.current.animate === 'function') {
        stage.current.querySelectorAll('.piece').forEach((piece, i) => {
          const { motion, shadow } = tossFrames(kind, faces[i], next[i], i);
          const delay = i * 35;
          const options = { duration: duration - delay, delay, fill: 'forwards' as const };
          running.push(piece.querySelector('.rotor')!.animate(motion, options));
          running.push(piece.querySelector('.floor')!.animate(shadow, options));
        });
        await Promise.all(running.map(a => a.finished));
      }
    } catch {
      // An interrupted compositor animation must not leave the controls locked.
    }
    if (active.current !== running) return; // Left the screen mid-toss.
    setFaces(next);
    if (coin) {
      const heads = next.filter(value => value === 1).length;
      setStats(([h, t]) => [h + heads, t + count - heads]);
    }
    setHasResult(true);
    setRolling(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    audio.finish();
  }

  const coinResult = hasResult ? faces.map(f => f === 1 ? 'Heads' : 'Tails').join(' · ') : 'Tap to flip';
  return (
    <div className={coin ? 'web-toss' : 'web-toss dice-tool'} style={{ paddingBottom:Math.max(bottom + 12, 28) }}>
      <style>{css}</style>
      {coin && (
        <div className="scores">
          {['Heads', 'Tails'].map((label, i) => (
            <div key={label}>{label} <b data-testid={`coin-${label.toLowerCase()}-count`}>{stats[i]}</b></div>
          ))}
          <button data-testid="coin-reset-stats-btn" aria-label="Reset flip counts"
            disabled={rolling || !stats.some(Boolean)} onClick={() => { setStats([0, 0]); audio.cue(); }}>
            <IconSymbol name="arrow.counterclockwise" size={18} color="white" />
          </button>
        </div>
      )}
      <div className="segment" role="group" aria-label={coin ? 'Number of coins' : 'Number of dice'}>
        {(coin ? [1, 2] : [1, 2, 3, 4]).map(n => (
          <button key={n} data-testid={`${kind}-count-btn-${n}`} aria-pressed={count === n}
            disabled={rolling} onClick={() => changeCount(n)}>
            {n} {coin ? (n === 1 ? 'Coin' : 'Coins') : (n === 1 ? 'Die' : 'Dice')}
          </button>
        ))}
      </div>
      <button ref={stage} className="stage" data-testid={kind + '-stage'} disabled={rolling}
        aria-label={action} onClick={toss}>
        <div className={`pieces ${kind} count-${count}`} aria-hidden="true">
          {faces.map((face,i) => {
            const { x, y } = landing(kind, face);
            return (
              <div key={i} className="piece">
                <div className="floor" />
                <div data-testid={`${kind}-motion-${i}`} data-face={face} className="rotor"
                  style={{transform:`rotateX(${x}deg) rotateY(${y}deg)`}}>
                  {coin ? <Coin /> : <Die />}
                </div>
              </div>
            );
          })}
        </div>
      </button>
      <div className="result" aria-live="polite">
        {!coin && <span>{count === 1 ? 'Value' : 'Total'}</span>}
        <b data-testid={coin ? 'coin-result-text' : 'dice-total-value'}>
          {rolling ? (coin ? busy : '—') : coin ? coinResult : faces.reduce((a,b) => a + b, 0)}
        </b>
      </div>
      <button data-testid={coin ? 'coin-flip-btn' : 'dice-roll-btn'} className="primary"
        disabled={rolling} onClick={toss}>
        <IconSymbol name={coin ? 'arrow.triangle.2.circlepath' : 'dice.fill'} size={19} color="white" />
        {rolling ? busy : action}
      </button>
    </div>
  );
}

const css = `
.web-toss { flex:1; display:flex; flex-direction:column; padding:0 16px; width:100%;
  max-width:600px; min-height:0; overflow-y:auto; align-self:center; box-sizing:border-box;
  color:white; font:600 15px system-ui,sans-serif; background:#090911; gap:8px; font-variant-numeric:tabular-nums }
.web-toss button { display:flex; align-items:center; justify-content:center; cursor:pointer; color:inherit;
  font:inherit; border:0; padding:0; background:transparent; gap:8px; touch-action:manipulation;
  min-height:${WebDesign.touchSize}px; flex-shrink:0; border-radius:14px; -webkit-tap-highlight-color:transparent }
.web-toss button:focus-visible { outline:2px solid ${WebDesign.accent}; outline-offset:-2px }
.web-toss button:disabled { cursor:default }
.web-toss .segment,.web-toss .scores { display:flex; flex-shrink:0; gap:6px }
.web-toss .segment button { flex:1; font-size:14px; font-weight:700; color:#AAB8CD; border-radius:16px;
  background:#171927; border:1px solid #393D54 }
.web-toss .segment [aria-pressed=true] { color:white; background:#39276A; border-color:#9F83EF }
.web-toss .scores { gap:8px; align-items:center }
.web-toss .scores button,.web-toss .scores div { background:#1D1F2C; border-radius:14px; min-width:48px }
.web-toss .scores button:disabled { opacity:.5 }
.web-toss .scores div { flex:1; display:flex; justify-content:space-between; align-items:center;
  min-height:48px; color:#B6C1D6; font-size:14px; padding:0 12px }
.web-toss .scores b { color:#FFF2CD; font-size:18px }
.web-toss .primary { background:linear-gradient(105deg,${WebDesign.primary},#6035C6); margin-inline:4px;
  border-radius:16px; height:54px; font:700 17px system-ui; margin-top:12px }
.web-toss .primary:disabled { opacity:.7 }
.web-toss .primary:active,.web-toss .segment button:active { filter:brightness(.86) }
.web-toss .result { min-height:54px; display:flex; justify-content:center; align-items:center; gap:14px }
.web-toss .result b { color:#FFF2CD; font:28px Viral-Black,system-ui }
.web-toss .result span { letter-spacing:2px; text-transform:uppercase; color:#B6C1D6; font-size:13px }
.web-toss .result span + b { font:44px Viral-Black,system-ui; color:${WebDesign.accent} }
.web-toss .stage { flex:1; min-height:146px; container-type:size;
  background:radial-gradient(ellipse closest-side, #251B3680, transparent) }
.web-toss .pieces { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:.74em;
  font-size:100px; font-size:min(202px,58cqw,52cqh); padding-top:.25em }
.web-toss .pieces.dice.count-2 { font-size:min(146px,28cqw,51cqh) }
.web-toss .pieces.dice:is(.count-3,.count-4) { font-size:min(125px,28cqw,26cqh); width:2.8em }
.web-toss .pieces.coin { font-size:min(245px,66cqw,48cqh); padding-top:.82em; gap:.16em }
.web-toss .pieces.coin.count-2 { font-size:min(190px,42cqw,48cqh) }
.web-toss .piece { width:1em; height:1em; position:relative; perspective:6em }
.web-toss .rotor { position:absolute; inset:0; transform-style:preserve-3d }
.web-toss .floor { position:absolute; width:116%; height:17%; left:-8%; bottom:-10%; border-radius:50%;
  background:radial-gradient(ellipse closest-side,black 20%,transparent); opacity:.78 }
.web-toss .coin-edge,.web-toss .coin-face { position:absolute; inset:0; border-radius:50%; overflow:hidden }
.web-toss .coin-edge { inset:2%; background:linear-gradient(105deg,#955317,#FFDF8B,#8F4405,#FFCB4E) }
.web-toss .coin-face { backface-visibility:hidden }
.web-toss .die-core { position:absolute; inset:4.9%; background:#DFD4BF; backface-visibility:hidden }
.web-toss .die-face { position:absolute; inset:0; border-radius:12%; backface-visibility:hidden;
  background:linear-gradient(140deg,#FFF,#DCD6FF);
  box-shadow:inset .012em .018em .024em #FFFDF4, inset -.018em -.024em .04em #9C876999,
    0 0 .01em .004em #C6B79F }
.web-toss .die-face span { position:absolute; width:18%; height:18%; margin:-9%; border-radius:50%;
  background:#402479;
  box-shadow:inset .009em .016em .018em #0C0909,0 .01em .012em white }
.dice-tool .segment button { background:#191A32; color:#EDE8FF; border:1px solid #302253; border-radius:28px }
.dice-tool .segment [aria-pressed=true] { background:#302253; color:#EDE8FF;
  border-color:#302253; box-shadow:inset 0 0 0 1px #B6A1FFAA }
.dice-tool .primary { border-radius:29px; background:linear-gradient(102deg,#5020BF,#6E48ED 65%,#623BD8);
  box-shadow:0 5px 22px #624CCC25, inset 0 0 0 1px #AD93FF }
.dice-tool .result { background:#191A32; border-radius:36px; border:1px solid #B6A1FF66; width:fit-content;
  max-width:95%; align-self:center; padding:0 24px; margin-top:4px }
.dice-tool .result span,.dice-tool .result span + b { color:#EDE8FF }
.dice-tool .stage { border-radius:50%; width:100%; max-width:358px; max-height:350px; margin:auto;
  position:relative; isolation:isolate; overflow:visible;
  background:radial-gradient(ellipse at 50% 50%,#352565,#181828 70%,#121328);
  box-shadow:0 0 0 1px #57477A,inset 0 0 70px #583AC233 }
.dice-tool .stage::before,.dice-tool .stage::after { content:""; position:absolute; pointer-events:none;
  z-index:-1; border-radius:50%; inset:10px; border:1px dashed #B39BF877 }
.dice-tool .stage::after { inset:29px; border:1px solid #8147E855 }
@media (max-height:480px) and (min-width:540px) {
  .web-toss { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(260px,1fr);
    grid-template-rows:auto auto 1fr auto; max-width:880px; gap:4px 12px }
  .web-toss .stage { grid-column:1; grid-row:1/5 }
  .dice-tool { grid-template-rows:auto 1fr auto }
  .dice-tool .stage { grid-row:1/4; height:100% }
  .dice-tool .result { justify-self:center }
  .web-toss .result { min-height:34px }
  .web-toss .result span + b { font-size:32px }
  .web-toss .primary { margin-top:0 }
}
`;
