import React, { type CSSProperties, type ReactNode } from 'react';
import type { DeterministicMemoryTile } from '@/src/models/CompetitiveRound';
import type { PathCoord } from '@/src/utils/memoryPath';

// Both memory games share the same responsive board, ornament and hit targets.
// The session owns timing, randomization, scoring and turn transitions.
const symbols: Record<string, string> = {
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  heart: 'M12 21C-9 8 7-2 12 7 17-2 33 8 12 21z',
  moon: 'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',
  sun: 'M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  bolt: 'M13 2L4 14h7l-1 8 10-13h-8z',
  flame: 'M12 2c2 5-4 7-1 11l5-6c9 7 3 15-4 15S0 14 7 8l1 3c2-2 4-5 4-9z',
  leaf: 'M5 18C-1 3 14 8 21 3c1 15-8 21-16 15zM3 21l12-10',
  drop: 'M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13z',
  snowflake: 'M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3M4 10l3-1-1-4m14 9-3 1 1 4M4 14l3 1-1 4m14-9-3-1 1-4',
  cloud: 'M7 18a5 5 0 1 1 0-10 6 6 0 0 1 11 2 4 4 0 1 1 0 8z',
  wind: 'M3 8h7a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M6 16h7a3 3 0 1 1-3 3',
  tornado: 'M2 4h20M5 8h15M8 12h10M8 16h6M7 20h3',
  sparkles: 'M10 5l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 2v6m-3-3h6M19 17v4m-2-2h4',
  bell: 'M5 16c3-3-2-12 7-12s4 9 7 12l1 2H4zM12 2v2m-2 17q2 2 4 0',
  flag: 'M5 22V4c6-5 9 4 15 0v11c-6 4-9-5-15 0',
  crown: 'M5 18L2 6l6 5 4-8 4 8 6-5-3 12zM6 21h12',
  diamond: 'M12 2l9 10-9 10-9-10z',
  globe: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2q9 10 0 20-9-10 0-20M2 12h20',
  tick: 'M4 13l5 5L20 6',
  miss: 'M5 5l14 14M19 5L5 19',
};

function SymbolMark({ name }: { name: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
    strokeLinecap="round" strokeLinejoin="round"><path d={symbols[name]} /></svg>;
}

interface BoardProps {
  cols: number;
  rows: number;
  player?: string;
  time: string;
  value: number;
  total: number;
  secondary: number;
  tries?: number;
  game: 'grid' | 'path';
  hint: string;
  history?: ReactNode;
  children: ReactNode;
}

function Board({ cols, rows, player, time, value, total, secondary, tries, game, hint, history, children }: BoardProps) {
  const grid = game === 'grid';
  return <div className={'memory-play memory-' + game}>
    <style>{boardStyles}</style>
    <div className="mb-shell" style={{ '--cols': cols, '--rows': rows, '--gap': cols >= 7 ? '4px' : '7px' } as CSSProperties}>
      <div className="mb-meta">
        <div className="mb-line">
          {player && <div className="mb-player" data-testid="game-active-player">
            <span aria-hidden="true">{Array.from(player)[0]}</span>
            <strong data-testid="game-active-player-name">{player}</strong>
          </div>}
        <b><span data-testid={grid ? 'memory-grid-move-count' : 'path-mistakes'}>{secondary}</span> {grid ? 'moves' : 'mistakes'}</b>
          <time aria-label={'Elapsed time ' + time}>{time}</time>
        </div>
        <div className="mb-scores" aria-live="polite" aria-atomic="true">
          <strong>{grid ? 'Find a pair' : 'Find the star'}</strong>
          <b>{value} / {total}</b>
        </div>
        <div className="mb-progress" role="progressbar" aria-label={grid ? 'Pairs found' : 'Steps found'}
          aria-valuenow={value} aria-valuemin={0} aria-valuemax={total}>
          {Array.from({length: total}, (_, i) => <div key={i} style={{opacity: i < value ? 1 : 0.18}}/>)}
        </div>
        {history}
        <p role="status">{tries != null ? `${tries} ${tries === 1 ? 'try' : 'tries'} left · ` : ''}{hint}</p>
      </div>
      <div className="mb-board" role="group" aria-label={grid ? 'Match pairs' : 'Find the path'}>{children}</div>
    </div>
  </div>;
}

export function WebMemoryGrid({ tiles, cols, rows, player, time, pairs, moves, resolving, onFlip }: {
  tiles: DeterministicMemoryTile[]; cols: number; rows: number; player?: string; time: string;
  pairs: number; moves: number; resolving: boolean; onFlip: (index: number) => void;
}) {
  const found = [...new Set(tiles.filter(tile => tile.isMatched).map(tile => tile.symbol.split('.')[0]))];
  return <Board game="grid" cols={cols} rows={rows} player={player} time={time}
    history={<div className="mb-found" aria-label="Matched pairs">
      {found.slice(-6).map(symbol => <SymbolMark key={symbol} name={symbol}/>)}
      {found.length > 6 ? <span>+{found.length - 6}</span> : !found.length && 'No pairs yet'}
    </div>}
    value={pairs} total={Math.floor(tiles.length / 2)} secondary={moves}
    hint={resolving ? 'No match. Remember these two!' : 'Flip two tiles to find a pair.'}>
    {tiles.map((tile, index) => {
      const shown = tile.isFlipped || tile.isMatched;
      const symbol = tile.symbol.split('.')[0];
      const label = shown ? `${tile.isMatched ? 'Matched' : 'Flipped'} ${symbol} tile ${index + 1}` : `Hidden tile ${index + 1}`;
      return <button type="button" key={tile.id} data-testid={'memory-tile-' + index}
        aria-label={label} aria-pressed={shown} disabled={shown || resolving}
        className={tile.isMatched ? 'mb-hit' : shown ? 'mb-special' : ''}
        onClick={() => onFlip(index)}>
        {shown ? <SymbolMark name={symbol}/> : <span className="mb-dot"/>}
      </button>;
    })}
  </Board>;
}

export function WebMemoryPath({ size, trail, goal, total, mistakes, tries, failed, highlight, locked, player, time, onTap }: {
  size: number; trail: PathCoord[]; goal: PathCoord; total: number; mistakes: number; tries?: number;
  failed: string | null; highlight: number | null; locked: boolean; player?: string; time: string;
  onTap: (row: number, col: number) => void;
}) {
  const head = trail[trail.length - 1];
  const done = trail.length === total + 1;
  const hint = failed ? 'Missed! Back to the start.' : done ? 'Path complete!' : 'Find the next tile on the way to the star.';
  return <Board game="path" cols={size} rows={size} player={player} time={time}
    value={trail.length - 1} total={total} secondary={mistakes} tries={tries} hint={hint}>
    {Array.from({ length: size * size }, (_, i) => {
      const row = Math.floor(i / size), col = i % size;
      const step = trail.findIndex(t => t.row === row && t.col === col);
      const hit = step !== -1;
      const end = row === goal.row && col === goal.col;
      const miss = failed === `${row},${col}`;
      const adjacent = Math.abs(row - head.row) + Math.abs(col - head.col) === 1;
      const prev = trail[step - 1];
      const join = prev && (prev.row < row ? 'top' : prev.row > row ? 'bottom' : prev.col < col ? 'left' : 'right');
      const status = miss ? 'Missed' : step === 0 ? 'Start' : hit ? 'Found' : end ? 'Goal' : adjacent ? 'Neighbor' : 'Tile';
      const face = miss ? 'mb-miss' : hit ? 'mb-hit' : end ? 'mb-special' : adjacent ? 'mb-neighbor' : '';
      return <button type="button" key={i} data-testid={`path-tile-${row}-${col}`}
        aria-label={`${status}, row ${row + 1}, column ${col + 1}`} aria-pressed={hit}
        disabled={hit || locked} className={face + (highlight === step ? ' mb-highlight' : '')}
        onClick={() => onTap(row, col)}>
        {join && <span aria-hidden="true" className={'mb-link mb-' + join}/>}
        {miss || end ? <SymbolMark name={miss ? 'miss' : 'star'}/> : hit &&
          <span className={step === trail.length - 1 ? 'mb-head' : ''}>{step || '●'}</span>}
      </button>;
    })}
  </Board>;
}

// Size against the space below the actual app header, including on rotation.
// Compact landscape moves the scoreboard beside the tiles instead of shrinking both.
const boardStyles = `
.memory-play {
  --tone:#92cfff; container: memory / size; flex:1; min-height:0; min-width:0;
  background:radial-gradient(ellipse at 50% 28%,#92cfff1a,transparent 68%),#0b0e16;
  color:#f4f7fc; font:14px/1.4 system-ui,sans-serif; font-variant-numeric:tabular-nums;
}
.memory-play.memory-path { --tone:#87e4be; background:radial-gradient(ellipse at 50% 28%,#87e4be1a,transparent 68%),#0b0e16 }
.memory-play * { box-sizing:border-box }
.memory-play .mb-shell {
  --board-w:min(342px,100cqw - 32px); --board-h:calc(100cqh - 224px);
  --cell:min((var(--board-w) - var(--gap) * (var(--cols) - 1)) / var(--cols),
             (var(--board-h) - var(--gap) * (var(--rows) - 1)) / var(--rows));
  position:relative; display:flex; align-items:center; justify-content:center; gap:13px;
  width:min(372px,100% - 32px); height:100%; margin:auto; padding:52px 0 12px; flex-direction:column;
}
.memory-play .mb-meta { display:contents }
.memory-play .mb-line { position:absolute; top:14px; width:100%; display:flex; align-items:center; gap:10px }
.memory-play .mb-player { display:flex; align-items:center; min-width:0; gap:8px }
.memory-play .mb-player span {
  flex:none; display:grid; place-items:center; width:27px; height:27px; border-radius:50%;
  font:16px Viral-Bold,sans-serif; background:var(--tone); color:#15162a;
}
.memory-play .mb-player strong { color:#dce0f1; font-weight:600; overflow:hidden; white-space:nowrap; text-overflow:ellipsis }
.memory-play .mb-line b { flex:none; font:15px Viral-Bold,sans-serif; color:var(--tone); margin-left:auto }
.memory-play .mb-line b:first-child { margin:0 auto 0 0 }
.memory-play time { color:#cbd3e9; font-size:13px; white-space:nowrap }
.memory-play .mb-scores { display:flex; align-items:center; justify-content:space-between; gap:6px; width:100%; font:24px Viral-Black,sans-serif }
.memory-play .mb-scores b { font:16px Viral-Bold,sans-serif; color:var(--tone); background:#242b41; border-radius:20px; padding:6px 12px; white-space:nowrap }
.memory-play .mb-progress { display:flex; gap:3px; width:100%; height:6px }
.memory-play .mb-progress div { flex:1; border-radius:6px; background:var(--tone) }
.memory-play .mb-found { display:flex; align-items:center; justify-content:center; height:24px; gap:8px; color:var(--tone); font-weight:600 }
.memory-play .mb-found svg { width:22px; height:22px }
.memory-grid .mb-board button.mb-hit { background:#202e43; color:#96bcda; border-color:#304765 }
.memory-path .mb-hit { font:clamp(13px, var(--cell) * .39,24px) Viral-Black,sans-serif }
.memory-path .mb-head { display:grid; place-items:center; width:80%; aspect-ratio:1; border-radius:50%; border:2px solid currentColor }
.memory-play .mb-board {
  display:grid; grid-template-columns:repeat(var(--cols),var(--cell));
  grid-auto-rows:var(--cell); gap:var(--gap);
}
.memory-play .mb-board button {
  position:relative; display:grid; place-items:center; min-width:0; min-height:0; cursor:pointer;
  padding:0; touch-action:manipulation; border-radius:min(16px,var(--cell) * .25); opacity:1;
  border:1px solid #4d5371; background:linear-gradient(155deg,#323951,#23273a); color:#e2e6f7;
}
.memory-play .mb-board button:disabled { cursor:default }
.memory-play .mb-board button:focus-visible { outline:2px solid white; outline-offset:1px; z-index:2 }
.memory-play .mb-board button:active:not(:disabled) { filter:brightness(1.3) }
.memory-play .mb-board svg { width:clamp(14px,var(--cell) * .4,30px); height:auto }
.memory-play .mb-dot { width:4px; height:4px; background:currentColor; border-radius:50% }
.memory-play .mb-board .mb-hit { background:var(--tone); color:#131523; border-color:transparent }
.memory-play .mb-board .mb-special { background:#392960; color:#e0cdff; border-color:#a28aed }
.memory-play .mb-board .mb-neighbor { background:#183d40; border-color:#4ba79d }
.memory-play .mb-board .mb-miss { background:#cb3854; color:white; border-color:#fff }
.memory-play .mb-board .mb-highlight { box-shadow:inset 0 0 0 3px white }
.memory-play .mb-link { position:absolute; background:var(--tone); pointer-events:none }
.memory-play .mb-top,.memory-play .mb-bottom { width:6px; height:calc(var(--gap) + 4px); left:calc(50% - 3px) }
.memory-play .mb-left,.memory-play .mb-right { height:6px; width:calc(var(--gap) + 4px); top:calc(50% - 3px) }
.memory-play .mb-top { bottom:100% } .memory-play .mb-bottom { top:100% }
.memory-play .mb-left { right:100% } .memory-play .mb-right { left:100% }
.memory-play p { margin:0; color:#c6c9dc; text-align:center; order:2 }
@media (prefers-reduced-motion:no-preference) {
  .memory-play .mb-board .mb-special svg { animation:mb-flip .17s ease-out }
  .memory-play .mb-progress div { transition:opacity .15s ease-out }
  @keyframes mb-flip { from { transform:rotateY(80deg) } to { transform:rotateY(0deg) } }
}
@container memory (max-height:540px) {
  .memory-play .mb-shell { --board-h:calc(100cqh - 180px); padding:40px 0 6px; gap:8px }
  .memory-play .mb-line { top:6px }
.memory-play .mb-scores { font-size:20px }
  .memory-play p { font-size:13px }
}
@container memory (max-height:430px) and (min-width:480px) {
  .memory-play .mb-shell {
    --board-w:min(342px,100cqw - 238px); --board-h:calc(100cqh - 16px);
    flex-direction:row; gap:20px; padding:0; width:100%;
  }
  .memory-play .mb-meta { width:192px; display:flex; flex-direction:column; gap:6px }
.memory-play .mb-scores {font-size:16px} .memory-play .mb-found svg { width:17px }
  .memory-play .mb-line { position:static; flex-wrap:wrap; gap:6px }
  .memory-play .mb-player { width:100% }
  .memory-play .mb-board { --gap:4px }
}
`;
