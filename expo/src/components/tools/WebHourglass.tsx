import React, { useId, useLayoutEffect, useRef } from 'react';

export type TimerPhase = 'setup' | 'running' | 'paused' | 'finished';

const glass = 'M16 14 C7 52 23 66 45 82 C57 91 57 93 45 102 C23 118 7 132 16 170 H96 C105 132 89 118 67 102 C55 93 55 91 67 82 C89 66 105 52 96 14 Z';

function sandProfiles(fraction: number) {
  // The surface travels faster near the narrow neck. The lower mound grows
  // in height and width before reaching its angle of repose.
  const travel = Math.pow(fraction, 0.7);
  const top = 92 - 64 * travel;
  const base = 116 + 50 * travel;
  const rise = Math.min(18, 32 * Math.sqrt(1 - fraction));
  const peak = base - rise;
  return {
    top: fraction === 0 ? '' : `M8 ${top} Q45 ${top - 2} 56 ${top + 1} Q67 ${top - 2} 104 ${top} V92 H8 Z`,
    bottom: fraction === 1 ? '' : `M8 ${base} H${56 - 2 * rise} L54 ${peak} Q56 ${peak - 1} 58 ${peak} L${56 + 2 * rise} ${base} H104 V172 H8 Z`,
  };
}

type Props = {
  height: number;
  phase: TimerPhase;
  total: number;
  deadline: React.RefObject<number>;
  pausedMs: React.RefObject<number>;
  reducedMotion: boolean;
  remaining: number;
};

/** The dial and glass use the same clock. Drawing mutates only the two sand
 * boundaries and the stream, without a React render for every animation frame. */
export function WebHourglass({ height, phase, total, deadline, pausedMs, reducedMotion, remaining }: Props) {
  const id = 'glass' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const top = useRef<SVGPathElement>(null);
  const bottom = useRef<SVGPathElement>(null);
  const stream = useRef<SVGLineElement>(null);
  const running = phase === 'running';
  const tick = reducedMotion ? remaining : null;

  useLayoutEffect(() => {
    const upper = top.current;
    const lower = bottom.current;
    if (!upper || !lower) return;
    let frame = 0;
    const draw = () => {
      const left = running ? deadline.current - Date.now() : phase === 'paused' ? pausedMs.current : 0;
      const fraction = phase === 'setup' || !total ? 1 : Math.max(0, Math.min(1, left / (total * 1000)));
      const profiles = sandProfiles(fraction);
      upper.setAttribute('d', profiles.top);
      lower.setAttribute('d', profiles.bottom);
      if (running && !reducedMotion && left > 0) {
        stream.current?.setAttribute('stroke-dashoffset', String((left / 8) % 16));
        frame = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [phase, running, total, deadline, pausedMs, reducedMotion, tick]);

  const initial = sandProfiles(1);
  return (
    <svg aria-hidden="true" data-testid="hourglass-sand" viewBox="0 0 112 184"
      width={height * 112 / 184} height={height} style={{ filter: 'hue-rotate(202deg) saturate(1.5)' }}>
      <defs>
        <clipPath id={id + 'body'}><path d={glass} /></clipPath>
        <linearGradient id={id + 'metal'}>
          <stop stopColor="#071D2C" /><stop offset=".12" stopColor="#257184" />
          <stop offset=".18" stopColor="#B6FAF6" /><stop offset=".24" stopColor="#408F9B" />
          <stop offset=".42" stopColor="#124958" /><stop offset=".76" stopColor="#071E2F" />
          <stop offset=".91" stopColor="#4B95A2" /><stop offset="1" stopColor="#092D3C" />
        </linearGradient>
        <linearGradient id={id + 'crystal'}>
          <stop stopColor="#638398" /><stop offset=".18" stopColor="#BED6E1" />
          <stop offset=".42" stopColor="#40556A" /><stop offset=".72" stopColor="#222F45" />
          <stop offset=".92" stopColor="#627F97" /><stop offset="1" stopColor="#C5E1F7" />
        </linearGradient>
        <linearGradient id={id + 'sand'} x1="0%" y1="0%" x2="35%" y2="100%">
          <stop stopColor="#FFE79A" /><stop offset=".27" stopColor="#FFC14F" />
          <stop offset=".75" stopColor="#EC8D22" /><stop offset="1" stopColor="#B44F17" />
        </linearGradient>
      </defs>
      <path d={glass} fill={`url(#${id}crystal)`} />
      <g clipPath={`url(#${id}body)`}>
        <g fill={`url(#${id}sand)`} stroke="#FFDA85" strokeWidth="1.5">
          <path data-testid="hourglass-sand-top" ref={top} d={initial.top} />
          {running && !reducedMotion && (
            <line data-testid="hourglass-sand-stream" ref={stream} x1="56" x2="56" y1="91" y2="165"
              strokeWidth="2.8" strokeDasharray="5 2 2 1 3 3" />
          )}
          <path data-testid="hourglass-sand-bottom" ref={bottom} d={initial.bottom} />
        </g>
        <path d="M21 17 Q15 49 35 65 Q25 44 32 17 M34 119 Q14 139 21 168 H31 Q23 143 34 119" fill="#FFF" opacity=".57" />
        <path d="M93 25 Q98 52 76 69 M77 116 Q98 133 93 159" fill="none" stroke="#FFF" strokeWidth="2.4" opacity=".69" />
      </g>
      <path d={glass} fill="none" stroke="#D9F1FF" strokeWidth="2.2" />
      {[2, 166].map(y => (
        <g key={y} transform={`translate(0 ${y})`}>
          <rect x="11" width="90" height="16" rx="5" fill={`url(#${id}metal)`} stroke="#75AFBB" />
          <path d="M17 2 H95" stroke="#B8EFF1" opacity=".8" strokeWidth="1.5" />
          <path d="M14 14 H98" stroke="#051827" opacity=".7" strokeWidth="2" />
        </g>
      ))}
    </svg>
  );
}
