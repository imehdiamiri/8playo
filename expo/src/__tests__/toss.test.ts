import { dieFaces, landing, randomIndex, tossFrames } from '../utils/toss';

const range = 2 ** 32;

test.each([2, 6, 7, 30])('every one of %i choices gets the same number of samples at both ends', count => {
  const end = range - (range % count);
  for (let i = 0; i < count; i++) {
    expect(randomIndex(count, () => i)).toBe(i);
    expect(randomIndex(count, () => end - count + i)).toBe(i);
  }
});

test('dice discard all four extra values before mapping to faces', () => {
  const values = [range - 4, range - 3, range - 2, range - 1, 5];
  expect(randomIndex(6, () => values.shift()!)).toBe(5);
  expect(values).toEqual([]);
});

test('invalid ranges cannot lock up the sampler', () => {
  for (const n of [0, -1, 2.5, range + 1, NaN]) expect(() => randomIndex(n)).toThrow(RangeError);
});

test('the readable die face points forward at rest, and opposite faces sum to seven', () => {
  dieFaces.forEach(({ x, y, pips }, i) => {
    const opposite = dieFaces[5 - i];
    expect(Math.abs(opposite.x - x) + Math.abs(opposite.y - y)).toBe(180);
    expect(new Set(pips).size).toEqual(i + 1);
    expect(landing('dice', i + 1)).toEqual({ x: -x, y: -y });
  });
});

test('flight starts on the previous face and ends on the sampled one, even for repeat rolls', () => {
  for (const kind of ['dice', 'coin'] as const) {
    const count = kind === 'dice' ? 6 : 2;
    for (let from = 1; from <= count; from++) {
      for (let to = 1; to <= count; to++) {
        const { motion, shadow } = tossFrames(kind, from, to, 1);
        expect(motion[0].offset).toBe(0);
        expect(motion.at(-1)?.offset).toBe(1);
        expect(shadow.at(-1)?.opacity).toBe(shadow[0].opacity);
        for (const [index, face] of [[0, from], [-1, to]]) {
          const transform = String(motion.at(index)!.transform);
          const angles = /rotateX\(([-\d]+)deg\) rotateY\(([-\d]+)deg\)/.exec(transform)!;
          const { x, y } = landing(kind, face);
          expect(Number.isInteger((Number(angles[1]) - x) / 360)).toBe(true);
          expect(Number.isInteger((Number(angles[2]) - y) / 360)).toBe(true);
        }
      }
    }
  }
});

test('dice use a high bounce followed by two diminishing hops', () => {
  const { motion } = tossFrames('dice', 2, 4, 0);
  const lifts = motion.map(frame => -Number(/%, ([-\d.]+)%/.exec(String(frame.transform))![1]));
  const peaks = lifts.filter((lift, i) => lift > lifts[i - 1] && lift > lifts[i + 1]);
  expect(peaks).toEqual([44, 10, 2]);
});
