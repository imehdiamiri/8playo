import { dieFaces, landing, projectCoin, projectDie, randomIndex, tossFlight } from '../utils/toss';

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

test('every toss starts and lands with only the expected face visible, even on repeats', () => {
  for (const kind of ['dice', 'coin'] as const) {
    const count = kind === 'dice' ? 6 : 2;
    for (let from = 1; from <= count; from++) {
      for (let to = 1; to <= count; to++) {
        for (const n of [0.01, 0.99]) {
          const sample = tossFlight(kind, from, to, 0, () => n);
          for (const [t, face] of [[0, from], [1, to]]) {
            const { x, y, z, lift, shift } = sample(t);
            expect(lift).toBeCloseTo(0);
            expect(shift).toBeCloseTo(0);
            expect(Math.abs(z % 360)).toBe(0);
            if (kind === 'coin') {
              expect(projectCoin(x).face).toBe(face);
              expect(projectCoin(x).scale).toBeCloseTo(1);
            } else {
              const visible = projectDie(x, y).map(([, , axis], i) => axis[2] > 0.0001 ? i + 1 : 0);
              expect(visible.filter(Boolean)).toEqual([face]);
              for (const axis of ['x', 'y', 'z'] as const) {
                expect(Math.abs(sample(1)[axis] - sample(0)[axis])).toBeGreaterThanOrEqual(360);
              }
            }
          }
        }
      }
    }
  }
});

test('fresh tumble with a high toss and two diminishing bounces', () => {
  const sample = tossFlight('dice', 2, 4, 0, () => 0.5);
  expect(sample(0.34).lift).toBeCloseTo(64);
  expect(sample(0.68 + 0.32 / 3).lift).toBeCloseTo(10);
  expect(sample(0.68 + 0.32 * 5 / 6).lift).toBeCloseTo(2);
  expect(sample(0.2)).not.toEqual(tossFlight('dice', 2, 4, 0, () => 0.1)(0.2));
});

test('edge-on coins retain a solid rim and dice project visible area throughout flight', () => {
  for (let angle = 0; angle <= 360; angle++) {
    const coin = projectCoin(angle);
    expect(coin.scale * 100 + coin.band).toBeGreaterThanOrEqual(6.39);
    const area = projectDie(angle, angle * 1.7).reduce((sum, [u, v, n]) => {
      const determinant = u[0] * v[1] - u[1] * v[0];
      expect(determinant).toBeCloseTo(n[2]);
      return sum + Math.max(determinant, 0);
    }, 0);
    expect(area).toBeGreaterThan(0.999);
  }
});
