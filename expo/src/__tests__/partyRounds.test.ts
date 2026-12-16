import { shuffled, rankedGroups, bottleLanding, elapsedMs } from '../utils/partyRounds';
import { colorTargets, soundTargets, colorTip } from '../utils/matchTargets';
import { shareRecording } from '../utils/shareRecording';

test('the same player remains under the bottle on every subsequent spin, including jitter', () => {
  let current = 0;
  for (let i = 0; i < 10; i++) {
    const next = bottleLanding(current, 1, 4, () => i % 2 ? .999 : 0);
    expect(next).toBeGreaterThan(current);
    expect(Math.round(next / 90) % 4).toBe(1);
    current = next;
  }
});

test('targets change between matches, even with identical random draws', () => {
  const random = () => 0.5;
  const colors = colorTargets(3, [], random);
  const tones = soundTargets(3, [], random);
  colorTargets(3, colors, random).forEach((target, i) => expect(target).not.toEqual(colors[i]));
  soundTargets(3, tones, random).forEach((target, i) => expect(target).not.toEqual(tones[i]));
  expect(colorTip({h: 359, s: 50, b: 80}, {h: 3, s: 50, b: 80})).toContain('-4°');
});

test('anonymous answers shuffle independently without mutating authors', () => {
  const answers = ['A', 'B', 'C'];
  expect(shuffled(answers, () => 0)).toEqual(['B', 'C', 'A']);
  expect(shuffled(answers, () => 0.6)).toEqual(['A', 'C', 'B']);
  expect(answers).toEqual(['A', 'B', 'C']);
});

test('ranking ties include all equal scores while respecting game-specific tiebreakers', () => {
  const sample = [[100], [100], [100], [75]].map((rankKey, id) => ({ rankKey, id }));
  const groups = rankedGroups(sample);
  expect(groups.map(group => group.rank)).toEqual([1, 4]);
  expect(groups[0].entries.map(entry => entry.id)).toEqual([0, 1, 2]);
  expect(rankedGroups([{rankKey: [1, 3]}, {rankKey: [1, 4]}])).toHaveLength(2);
  expect(rankedGroups([])).toEqual([]);
});

test('a delayed display tick cannot shorten a result', () => {
  expect(elapsedMs(220.12, 1220.2)).toBe(1000);
  expect(elapsedMs(220.12, 1616.2)).toBe(1396);
});

describe('WAV sharing', () => {
  const descriptors = Object.getOwnPropertyDescriptors(globalThis);
  const anchor = { click: jest.fn(), remove: jest.fn(), download: '', href: '' };
  const canShare = jest.fn();
  const share = jest.fn();
  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: () => anchor, body: { appendChild: jest.fn() } } });
    Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { share, canShare } });
  });
  afterEach(() => {
    for (const key of ['document', 'navigator'] as const) {
      if (descriptors[key]) Object.defineProperty(globalThis, key, descriptors[key]);
      else Reflect.deleteProperty(globalThis, key);
    }
  });
  test('downloads the generated file if browser file sharing is unavailable', async () => {
    canShare.mockReturnValue(false);
    expect(await shareRecording('blob:test', 'mimic.wav', new Blob())).toBe('downloaded');
    expect(anchor).toMatchObject({ href: 'blob:test', download: 'mimic.wav' });
    expect(anchor.click).toHaveBeenCalledTimes(1);
    expect(anchor.remove).toHaveBeenCalledTimes(1);
    expect(share).not.toHaveBeenCalled();
  });
  test('native browser share transmits the WAV, and cancel never downloads', async () => {
    canShare.mockReturnValue(true);
    expect(await shareRecording('blob:test', 'result.wav', new Blob(['audio']))).toBe('shared');
    expect(share.mock.calls[0][0].files[0]).toMatchObject({ name: 'result.wav', type: 'audio/wav', size: 5 });
    share.mockRejectedValueOnce({name: 'AbortError'});
    expect(await shareRecording('blob:test', 'result.wav', new Blob())).toBe('cancelled');
    expect(anchor.click).not.toHaveBeenCalled();
  });
});
