export type TossKind = 'coin' | 'dice';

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

// Draw the entire flight from elapsed time, independently of display refresh rate.
export function tossFlight(kind: TossKind, from: number, to: number, index: number, jitter = Math.random) {
  const coin = kind === 'coin';
  // Cosmetic entropy only. Even a repeat outcome gets a fresh trajectory.
  const sign = () => jitter() < 0.5 ? -1 : 1;
  const dir = sign();
  const start = landing(kind, from);
  const end = landing(kind, to);
  const turnsX = end.x + 360 * dir * (coin ? 4 : 2 + Math.floor(jitter() * 2));
  const turnsY = end.y + (coin ? 0 : 720 * sign());
  const turnsZ = coin ? 0 : 360 * sign();
  const height = coin ? 82 : 60 + jitter() * 8;
  const drift = (index % 2 ? 1 : -1) * (1 + jitter() * 2);
  const precession = sign() * (22 + jitter() * 27);
  const contact = coin ? 0.76 : 0.68;
  return (progress: number) => {
    if (progress < contact) {
      const t = progress / contact;
      const flight = arc(t);
      const phase = t + 0.055 * flight;
      const wobble = flight * Math.sin(2 * Math.PI * t);
      return {
        lift: height * flight, shift: drift * flight,
        z: coin ? dir * 9 * flight : turnsZ * phase + 22 * wobble,
        x: mix(start.x, turnsX, phase),
        y: mix(start.y, turnsY, t) + (coin ? 0 : precession * wobble),
      };
    }
    const hops = (progress - contact) / (1 - contact);
    const first = hops < 2 / 3;
    const lift = first ? 10 * arc(hops * 1.5) : 2 * arc(hops * 3 - 2);
    return {
      lift, shift: 0, z: turnsZ + (coin ? 0 : dir * lift),
      x: turnsX + (first ? 1 : -1) * lift * 1.8, y: turnsY + (coin ? 0 : lift * dir),
    };
  };
}

const radians = Math.PI / 180;

// Orthographic projection of a cube after X and Y rotations. The outer
// element handles Z. Return each face's screen basis and outward normal.
export function projectDie(x: number, y: number) {
  const sx = Math.sin(x * radians), cx = Math.cos(x * radians);
  const sy = Math.sin(y * radians), cy = Math.cos(y * radians);
  const right = [cy, sx * sy, -cx * sy];
  const up = [0, cx, sx];
  const front = [sy, -sx * cy, cx * cy];
  const reverse = (axis: number[]) => axis.map(n => -n);
  const back = reverse(front);
  // Match the ordering and local axes in dieFaces.
  return [
    [right, up, front], [back, up, right], [right, back, up],
    [right, front, reverse(up)], [front, up, reverse(right)], [reverse(right), up, back],
  ];
}

export function projectCoin(x: number) {
  const normal = Math.cos(x * radians);
  const thickness = Math.sin(x * radians) * 6.4;
  return {
    face: normal >= 0 ? 1 : 2,
    scale: Math.abs(normal),
    offset: (normal >= 0 ? -1 : 1) * thickness / 2,
    band: Math.abs(thickness),
  };
}
