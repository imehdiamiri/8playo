import { emptyTurn, updateTurn, type FingerTurn } from '../components/games/fingerCount';

const points = Array.from({ length: 10 }, (_, i) => ({ id: i + 5, x: i * 24, y: 50 }));
const start = (n: number) => updateTurn(emptyTurn, { type: 'down', changes: points.slice(0, n), now: 0 }, n);
const tick = (turn: FingerTurn, now: number) => updateTurn(turn, { type: 'tick', now }, 5);

test('one finger per player, no duplicate contacts, early releases restart the countdown', () => {
  const first = updateTurn(start(5), { type: 'up', changes: [points[0]], now: 2100 }, 5);
  expect(first).toMatchObject({ phase: 'waiting', retry: true });
  const second = updateTurn(first, { type: 'down', changes: points.slice(0, 2), now: 2400 }, 5);
  expect(second).toMatchObject({ phase: 'countdown', seconds: 3, deadline: 5400 });
  expect(tick(second, 3400).seconds).toBe(2);
  expect(tick(second, 4400).seconds).toBe(1);
  expect(tick(second, 5400).phase).toBe('go');
});

test.each([0, 1, 2, 5])('freeze the count after %i releases, even when the last tick is delayed', lifted => {
  const go = tick(start(5), 3000);
  const before = updateTurn(go, { type: 'up', changes: points.slice(0, lifted), now: 3499 }, 5);
  expect(before.remaining).toBeNull();
  const result = updateTurn(before, { type: 'up', changes: points, now: 3500 }, 5);
  expect(result).toMatchObject({ phase: 'result', remaining: 5 - lifted, contacts: [] });
  expect(tick(result, 3700).remaining).toBe(5 - lifted);
});

test('light follows only the moving fingertip without restarting the timer', () => {
  const moved = { ...points[2], x: 91, y: 210 };
  const turn = updateTurn(start(5), { type: 'move', changes: [moved, points[8]], now: 1800 }, 5);
  expect(turn.deadline).toBe(3000);
  expect(turn.contacts).toEqual([points[0], points[1], moved, points[3], points[4]]);
});

test('ten simultaneous fingers, delayed cue and cancellation', () => {
  const go = updateTurn(start(10), { type: 'tick', now: 3100 }, 10);
  expect(go.deadline).toBe(3600);
  expect(updateTurn(go, { type: 'tick', now: 3600 }, 10).remaining).toBe(10);
  expect(updateTurn(go, { type: 'cancel', now: 3450 }, 10)).toMatchObject({
    phase: 'waiting', contacts: [], remaining: null,
  });
  const extra = updateTurn(start(5), { type: 'down', changes: [points[5]], now: 100 }, 5);
  expect(extra.phase).toBe('waiting');
});
