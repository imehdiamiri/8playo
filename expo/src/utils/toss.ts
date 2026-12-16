export type TossKind = 'coin' | 'dice';
export type RollStyle = 'tumble' | 'bounce';

const RANGE = 2 ** 32;

function randomWord() {
  if (globalThis.crypto?.getRandomValues) {
    return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];
  }
  return Math.floor(Math.random() * RANGE);
}

// Rejection sampling keeps every position equally likely even when the count
// does not divide 2^32. Six-sided dice skip the four highest values.
export function randomIndex(count: number, read = randomWord): number {
  if (!Number.isInteger(count) || count < 1 || count > RANGE) {
    throw new RangeError('Expected 1 to 2^32 choices');
  }
  const limit = RANGE - RANGE % count;
  let n = read();
  while (n >= limit) n = read();
  return n % count;
}

// The face normals and landing angles must be inverses. Opposites sum to 7.
export const dieFaces = [
  { x: 0, y: 0, pips: [4] },
  { x: 0, y: 90, pips: [0, 8] },
  { x: -90, y: 0, pips: [0, 4, 8] },
  { x: 90, y: 0, pips: [0, 2, 6, 8] },
  { x: 0, y: -90, pips: [0, 2, 4, 6, 8] },
  { x: 0, y: 180, pips: [0, 2, 3, 5, 6, 8] },
];

export function landing(kind: TossKind, face: number) {
  if (kind === 'coin') return { x: face === 1 ? 0 : 180, y: 0 };
  const { x, y } = dieFaces[face - 1];
  return { x: -x, y: -y };
}

const arc = (t: number) => 4 * t * (1 - t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Sample flight and contacts separately. All frames use the same transform
// list, allowing the compositor to interpolate the angles without wrapping.
export function tossFrames(kind: TossKind, style: RollStyle, from: number, to: number, index: number) {
  const coin = kind === 'coin';
  const tumble = !coin && style === 'tumble';
  const dir = index % 2 === 0 ? 1 : -1;
  const start = landing(kind, from);
  const end = landing(kind, to);
  const turnsX = end.x + 360 * (coin ? 5 : tumble ? 1 : 2);
  const turnsY = end.y + 360 * (coin ? 0 : dir * (tumble ? 2 : 1));
  const motion: Keyframe[] = [];
  const shadow: Keyframe[] = [];
  const contact = coin ? 0.76 : tumble ? 0.83 : 0.62;
  function add(offset: number, lift: number, shift: number, tilt: number, x: number, y: number) {
    motion.push({ offset, transform:
      `translate(${shift}%, ${-lift}%) rotateZ(${tilt}deg) rotateX(${x}deg) rotateY(${y}deg)` });
    shadow.push({ offset, opacity: 0.78 - lift * 0.007, transform: `scale(${1 - lift * 0.006})` });
  }
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    const lift = coin ? 82 * arc(t) : tumble ? 10 * Math.abs(Math.sin(3 * Math.PI * t)) : 44 * arc(t);
    const turn = tumble ? 1 - Math.pow(1 - t, 1.6) : t;
    const shift = dir * (tumble ? 14 : 4) * Math.sin(2 * Math.PI * t);
    add(contact * t, lift, shift, dir * (coin ? 6 : 18) * arc(t),
      mix(start.x, turnsX, turn), mix(start.y, turnsY, turn));
  }
  // Two smaller parabolic bounces with a diminishing tilt. The last frame
  // exactly matches the chosen stationary face even on repeated outcomes.
  for (let i = 1; i <= 12; i++) {
    const first = i <= 8;
    const t = first ? i / 8 : (i - 8) / 4;
    const lift = arc(t) * (first ? (tumble ? 5 : 10) : 2);
    add(contact + (1 - contact) * i / 12, lift, 0, 0,
      turnsX + (first ? 1 : -1) * lift * 1.8, turnsY + (coin ? 0 : lift * dir));
  }
  return { motion, shadow };
}
