const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', ScrollView: 'ScrollView', Pressable: 'Pressable', Modal: 'Modal',
  StyleSheet: { create: s => s }, Platform: { OS: 'web' },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
}));
jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Path: 'Path' }));
jest.mock('@/src/services/AudioManager', () => ({ AudioManager: { play: jest.fn() } }));
jest.mock('@/src/components/games/ResultsScoreboard', () => ({ ResultsScoreboard: 'Scoreboard' }));

const { PartySession } = require('@/src/components/games/PartySession');
const { syncPairs, syncTopics, missions, wrongQuestions } = require('@/src/components/games/partyGameContent');

let screen;
const find = testID => screen.root.findByProps({ testID });
const absent = testID => expect(screen.root.findAllByProps({ testID })).toHaveLength(0);
const press = testID => act(async () => { await find(testID).props.onPress(); });
const peek = () => screen.root.findByProps({ 'data-testid': 'mission-show' }).props;
const hold = () => act(async () => peek().onPointerDown({
  button: 0, pointerId: 2, isPrimary: true, preventDefault: jest.fn(),
  currentTarget: { setPointerCapture: jest.fn() },
}));
const release = () => act(async () => peek().onPointerUp());
const advance = ms => act(async () => { jest.advanceTimersByTime(ms); });
async function mount(id, n, gameConfig) {
  const players = Array.from({ length: n }, (_, i) => ({ id: 'p' + i, displayName: 'Player ' + (i + 1) }));
  const session = { id: 'test', game: { id }, players, gameConfig, mode: 'singleDevice' };
  await act(async () => { screen = create(React.createElement(PartySession, { session })); });
}
beforeEach(() => { jest.useFakeTimers(); });
afterEach(async () => {
  if (screen) await act(async () => screen.unmount());
  screen = null;
  jest.useRealTimers();
});

test('decks have no duplicate prompts and cover the longest game', () => {
  for (const deck of [syncTopics, missions, wrongQuestions]) {
    expect(new Set(deck).size).toBe(deck.length);
    expect(deck.every(prompt => prompt.trim())).toBe(true);
  }
  expect(syncTopics.length).toBeGreaterThanOrEqual(7 * 6);
  expect(missions.length).toBeGreaterThanOrEqual(12);
});

test('rounds include every player, rotate odd seats and never pair a player with themselves', () => {
  for (let n = 2; n <= 12; n++) {
    const pairs = syncPairs(n, 7);
    const count = Math.ceil(n / 2);
    expect(pairs).toHaveLength(count * 7);
    const appearances = Array(n).fill(0);
    for (let round = 0; round < 7; round++) {
      const group = pairs.slice(round * count, (round + 1) * count);
      expect(new Set(group.flat()).size).toBe(n);
      for (const [a, b] of group) {
        expect(a).not.toBe(b);
        appearances[a]++;
        appearances[b]++;
      }
    }
    expect(Math.max(...appearances) - Math.min(...appearances)).toBeLessThanOrEqual(1);
  }
});

test('the first tap on a new control still works after a tap at the same position in setup', async () => {
  await mount('mind_sync', 2);
  await act(async () => find('sync-start').props.onPress({ nativeEvent: { detail: 2 } }));
  expect(find('sync-prompt')).toBeDefined();
});

test('Mind Sync waits for GO on every card and reports shared matches, including replay', async () => {
  await mount('mind_sync', 3, { partyRounds: 3 });
  const topics = new Set();
  for (let i = 0; i < 6; i++) {
    absent('sync-prompt');
    await press('sync-start');
    topics.add(find('sync-prompt').props.children);
    await advance(2999);
    absent('sync-match');
    await advance(1);
    await press(i < 4 ? 'sync-match' : 'sync-different');
  }
  expect(topics.size).toBe(6);
  expect(find('sync-score').props.children.join('')).toBe('4 / 6');
  await press('party-replay');
  expect(find('sync-start')).toBeDefined();
  absent('party-results');
});

test('Wrong Answers gives every player the selected time, rejects double taps and ranks by valid answers', async () => {
  await mount('wrong_answers_only', 2, { partySeconds: 15 });
  await press('wrong-start');
  const first = find('wrong-question').props.children;
  await press('wrong-pass');
  const second = find('wrong-question').props.children;
  expect(second).not.toBe(first);
  await press('wrong-valid');
  expect(find('wrong-question').props.children).toBe(second);
  await advance(14999);
  expect(find('wrong-valid')).toBeDefined();
  await advance(1);
  absent('wrong-valid');
  await press('wrong-next');
  await press('wrong-start');
  expect(find('wrong-question').props.children).not.toBe(second);
  await press('wrong-valid');
  await advance(15000);
  await press('wrong-next');
  expect(screen.root.findByType('Scoreboard').props.entries.map(e => [e.id, e.primary]))
    .toEqual([['p1', '1 pt'], ['p0', '0 pts']]);
  await press('party-replay');
  expect(find('wrong-start')).toBeDefined();
});

async function distribute() {
  await mount('secret_mission', 3, { partyMinutes: 3 });
  const tasks = [];
  for (let i = 0; i < 3; i++) {
    absent('mission-text');
    expect(find('mission-hide').props.disabled).toBe(true);
    await hold();
    tasks.push(find('mission-text').props.children);
    await release();
    absent('mission-text');
    expect(find('mission-hide').props.disabled).toBe(false);
    await press('mission-hide');
  }
  absent('mission-text');
  expect(new Set(tasks).size).toBe(3);
  await press('mission-start');
  return tasks;
}

test('Secret Mission keeps handoffs private and confirms early finish before public judging', async () => {
  const tasks = await distribute();
  await press('mission-end');
  await press('action-cancel');
  absent('mission-reveal');
  await press('mission-end');
  await press('action-confirm');
  for (let i = 0; i < 3; i++) {
    absent('mission-text');
    await press('mission-reveal');
    expect(find('mission-text').props.children).toBe(tasks[i]);
    await press(i ? 'mission-done' : 'mission-caught');
  }
  expect(find('party-results')).toBeDefined();
  expect(screen.root.findAllByType('Text').map(node => [node.props.children].flat().join('')))
    .toEqual(expect.arrayContaining(['2 / 3 completed', 'Done · 1 pt', 'Missed · 0 pts']));
  await press('party-replay');
  absent('mission-text');
  expect(peek()).toBeDefined();
});

test('Secret Mission ignores a double click on Hide and covers an open card on tab switch', async () => {
  const listeners = {};
  const originalWindow = globalThis.window, originalDocument = globalThis.document;
  const events = {
    addEventListener: (name, cb) => { listeners[name] = cb; },
    removeEventListener: name => { delete listeners[name]; },
  };
  globalThis.window = events;
  globalThis.document = events;
  try {
    await mount('secret_mission', 3);
    await hold();
    const first = find('mission-text').props.children;
    await act(async () => listeners.visibilitychange());
    absent('mission-text');
    expect(listeners).toEqual({});
    await hold();
    expect(find('mission-text').props.children).toBe(first);
    await release();
    await press('mission-hide');
    await act(async () => find('mission-hide').props.onPress({ nativeEvent: { detail: 2 } }));
    absent('mission-text');
    await hold();
    expect(find('mission-text').props.children).not.toBe(first);
    await act(async () => listeners.blur());
    absent('mission-text');
    await hold();
    await act(async () => listeners.pagehide());
    absent('mission-text');
    // Mobile Chromium can keep incrementing detail at the same screen coordinates.
    await act(async () => find('mission-hide').props.onPress({ nativeEvent: { detail: 3 } }));
    expect(find('mission-hide').props.disabled).toBe(true);
  } finally {
    globalThis.window = originalWindow;
    globalThis.document = originalDocument;
  }
});

test('passing after a swipe requires a fresh tap and never advances twice', async () => {
  await mount('secret_mission', 3);
  const pointer = (x = 20) => ({
    nativeEvent: { pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: x, clientY: 20 },
  });
  const control = () => screen.root.findAllByType('View').find(node => node.props.onPointerUp).props;
  const tap = async () => act(async () => {
    const handlers = control();
    handlers.onPointerDown(pointer());
    handlers.onPointerUp(pointer());
  });
  await tap();
  await hold();
  const first = find('mission-text').props.children;
  await release();
  await act(async () => {
    control().onPointerDown(pointer());
    control().onPointerCancel();
    control().onPointerUp(pointer());
    control().onPointerDown(pointer());
    control().onPointerUp(pointer(90));
  });
  await hold();
  expect(find('mission-text').props.children).toBe(first);
  await release();
  const click = find('mission-hide').props.onPress;
  await tap();
  expect(find('mission-hide').props.disabled).toBe(false);
  await act(async () => click({ nativeEvent: { detail: 1 } }));
  await advance(500);
  expect(find('mission-hide').props.disabled).toBe(true);
  await hold();
  expect(find('mission-text').props.children).not.toBe(first);
  await release();
  await tap();
  await advance(500);
  expect(find('mission-hide').props.disabled).toBe(true);
  expect(peek()).toBeDefined();
});

test('Secret Mission hides on pointer cancellation, lost capture and keyboard release', async () => {
  await mount('secret_mission', 3);
  await press('mission-hide');
  expect(find('mission-hide').props.disabled).toBe(true);
  for (const event of ['onPointerCancel', 'onLostPointerCapture', 'onBlur']) {
    await hold();
    expect(find('mission-text')).toBeDefined();
    await act(async () => peek()[event]());
    absent('mission-text');
  }
  for (const key of [' ', 'Enter']) {
    await act(async () => peek().onKeyDown({ key, preventDefault: jest.fn() }));
    expect(find('mission-text')).toBeDefined();
    await act(async () => peek().onKeyUp({ key }));
    absent('mission-text');
  }
});

test('Secret Mission expires even when end confirmation is open and no longer advances the clock', async () => {
  await distribute();
  await press('mission-end');
  await advance(179999);
  absent('mission-reveal');
  await advance(1);
  absent('action-confirm');
  expect(find('mission-reveal')).toBeDefined();
  jest.runAllTicks();
  expect(jest.getTimerCount()).toBe(0);
});

test('a suspended browser updates an expired turn immediately when visible', async () => {
  const original = globalThis.document;
  let resume;
  globalThis.document = {
    addEventListener(name, fn) { if (name === 'visibilitychange') resume = fn; },
    removeEventListener(name, fn) { if (name === 'visibilitychange' && resume === fn) resume = undefined; },
  };
  try {
    await mount('wrong_answers_only', 2, { partySeconds: 15 });
    await press('wrong-start');
    jest.setSystemTime(Date.now() + 16000);
    await act(async () => resume());
    absent('wrong-valid');
    await press('wrong-next');
    expect(resume).toBeUndefined();
  } finally {
    globalThis.document = original;
  }
});

test('exiting cancels an active timer', async () => {
  await mount('wrong_answers_only', 2);
  await press('wrong-start');
  jest.runAllTicks();
  expect(jest.getTimerCount()).toBe(1);
  await act(async () => screen.unmount());
  screen = null;
  jest.runAllTicks();
  expect(jest.getTimerCount()).toBe(0);
});
