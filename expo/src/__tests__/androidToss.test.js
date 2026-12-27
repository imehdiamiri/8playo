const React = require('react');
const { create, act } = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', ScrollView: 'ScrollView', Pressable: 'Pressable',
  StyleSheet: { create: s => s, absoluteFill: {} },
}));
jest.mock('react-native-svg', () => ({
  __esModule: true, default: 'Svg', Circle: 'Circle', Defs: 'Defs',
  G: 'G', Rect: 'Rect', Stop: 'Stop', LinearGradient: 'Paint',
}));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('expo-image', () => ({ Image: 'Image' }));
jest.mock('expo-router', () => ({ useFocusEffect: fn => React.useEffect(fn, [fn]) }));
jest.mock('react-native-reanimated', () => ({ useReducedMotion: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('@/src/hooks/useToolAudio', () => ({ useToolAudio: () => ({ cue: jest.fn(), begin: jest.fn(), finish: jest.fn() }) }));
jest.mock('@/src/utils/preferredHaptics', () => ({
  impactAsync: jest.fn(), notificationAsync: jest.fn(), ImpactFeedbackStyle: {}, NotificationFeedbackType: {},
}));
jest.mock('../utils/toss', () => ({ ...jest.requireActual('../utils/toss'), randomIndex: jest.fn() }));

const AndroidToss = require('../components/tools/AndroidToss').default;
const { randomIndex } = require('../utils/toss');
const { useReducedMotion } = require('react-native-reanimated');
const props = id => screen.root.findByProps({ testID: id }).props;
const press = id => act(() => { props(id).onPress(); });
const mount = kind => act(() => { screen = create(React.createElement(AndroidToss, { kind })); });
let screen;

afterEach(() => {
  if (screen) act(() => screen.unmount());
  screen = undefined;
  jest.resetAllMocks();
  jest.useRealTimers();
  delete global.requestAnimationFrame;
  delete global.cancelAnimationFrame;
});

test('a roll locks input until landing, then each visible face agrees with the total', () => {
  jest.useFakeTimers();
  global.requestAnimationFrame = fn => setTimeout(fn, 16);
  global.cancelAnimationFrame = clearTimeout;
  useReducedMotion.mockReturnValue(false);
  [0, 5, 2, 3].forEach(n => randomIndex.mockReturnValueOnce(n));
  mount('dice');
  press('dice-count-btn-4');
  expect(screen.root.findAllByType('Svg')).toHaveLength(4);
  press('dice-roll-btn');
  act(() => jest.advanceTimersByTime(320));
  expect(props('dice-stage').disabled).toBe(true);
  expect(props('dice-count-btn-1').disabled).toBe(true);
  expect(props('dice-total-value').children).toBe('—');
  act(() => jest.advanceTimersByTime(1200));
  expect(props('dice-roll-btn').disabled).toBe(false);
  expect(randomIndex.mock.calls).toEqual([[6], [6], [6], [6]]);
  expect(screen.root.findAllByType('Svg').map(d => d.findAllByType('Circle').length)).toEqual([1, 6, 3, 4]);
  expect(props('dice-total-value').children).toBe(14);
  press('dice-count-btn-2');
  expect(props('dice-total-value').children).toBe(7);
});

test('single and double flips count every landed coin and reset only clears the counters', () => {
  useReducedMotion.mockReturnValue(true);
  randomIndex.mockReturnValueOnce(1).mockReturnValueOnce(0).mockReturnValueOnce(1);
  mount('coin');
  expect(props('coin-reset-stats-btn').disabled).toBe(true);
  press('coin-stage');
  expect(props('coin-result-text').children).toBe('Tails');
  press('coin-count-btn-2');
  expect(props('coin-result-text').children).toBe('Tap to flip');
  press('coin-flip-btn');
  expect(randomIndex.mock.calls).toEqual([[2], [2], [2]]);
  expect(props('coin-result-text').children).toBe('Heads · Tails');
  expect(props('coin-heads-count').children).toBe(1);
  expect(props('coin-tails-count').children).toBe(2);
  press('coin-reset-stats-btn');
  expect(props('coin-heads-count').children).toBe(0);
  expect(props('coin-tails-count').children).toBe(0);
  expect(props('coin-result-text').children).toBe('Heads · Tails');
  expect(props('coin-reset-stats-btn').disabled).toBe(true);
});
