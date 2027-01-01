import React from 'react';
import { act, create } from 'react-test-renderer';
import Hourglass from '../../app/(tools)/hourglass';
import Teams from '../../app/(tools)/teams';
import Wheel from '../../app/(tools)/wheel';
import Bottle from '../../app/(tools)/bottle';
import Coin from '../../app/(tools)/coin';
import Dice from '../../app/(tools)/dice';
import { WebDesign } from '../theme/WebDesign';
import { shuffled } from '../utils/shuffle';
import { impactAsync, notificationAsync, selectionAsync } from 'expo-haptics';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
let mockVibration = false;
const mockSettings = { getState: () => ({ isVibrationEnabled: mockVibration }) };
jest.mock('../store/useSettingsStore', () => ({ useSettingsStore: { getState: () => mockSettings.getState() } }));
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(), notificationAsync: jest.fn(), selectionAsync: jest.fn(),
  NotificationFeedbackType: {}, ImpactFeedbackStyle: {},
}));
jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', Image: 'Image', ScrollView: 'ScrollView', Pressable: 'Pressable', TextInput: 'TextInput',
  TouchableOpacity: 'TouchableOpacity', Keyboard: { dismiss: jest.fn() },
  Platform: { OS: 'ios', select: (value: any) => value.ios },
  StyleSheet: { create: (styles: any) => styles },
  useWindowDimensions: () => ({ width: 320, height: 568 }),
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true, default: { View: 'AnimatedView' },
  useAnimatedStyle: (fn: any) => fn(), useReducedMotion: () => false,
  useSharedValue: (value: any) => React.useRef({ value, set(next: number) { this.value = next; } }).current,
  useAnimatedReaction: jest.fn(), cancelAnimation: jest.fn(), runOnJS: (fn: any) => fn,
  withSpring: (n: number) => n, withRepeat: (n: number) => n,
  Easing: { bezier: jest.fn(), poly: jest.fn(), out: jest.fn() },
  withTiming: (n: number, opts: any, done?: (finished: boolean) => void) => {
    if (done) setTimeout(() => done(true), opts.duration);
    return n;
  },
}));
jest.mock('react-native-svg', () => ({
  __esModule: true, default: 'Svg', G: 'G', Circle: 'Circle', Path: 'Path',
  Text: 'SvgText', Rect: 'Rect', LinearGradient: 'Paint', Defs: 'Defs', RadialGradient: 'RadialGradient', Stop: 'Stop',
}));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('expo-image', () => ({ Image: 'Image' }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0, top: 0 }) }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('../components/FriendSuggestions', () => ({ FriendSuggestions: 'FriendSuggestions' }));
jest.mock('../components/games/SharedGameComponents', () => ({ CurrentTurnPill: 'Pill', BeerBottleView: 'Bottle' }));
jest.mock('../hooks/useToolAudio', () => {
  const audio = { begin: jest.fn(), tick: jest.fn(), finish: jest.fn(), cancel: jest.fn(), cue: jest.fn(),
    later: (fn: () => void, ms: number) => setTimeout(fn, ms) };
  return { useToolAudio: () => audio };
});

let screen: any;
const byId = (testID: string) => screen.root.findAll((node: any) =>
  typeof node.type === 'string' && node.props.testID === testID)[0];
const press = (id: string) => act(() => {
  const { disabled, onPress } = byId(id).props;
  if (!disabled) onPress();
});
const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const addName = (tool: string, name: string) => {
  const field = tool === 'wheel' ? 'option' : 'name';
  act(() => { byId(`${tool}-${field}-input`).props.onChangeText(name); });
  press(`${tool}-add-${field}-btn`);
};
beforeEach(() => {
  jest.useFakeTimers();
  mockVibration = false;
  globalThis.requestAnimationFrame = (fn) => setTimeout(() => fn(performance.now()), 16) as unknown as number;
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
});
afterEach(() => {
  act(() => { screen?.unmount(); });
  screen = null;
  Reflect.deleteProperty(globalThis, "requestAnimationFrame");
  Reflect.deleteProperty(globalThis, "cancelAnimationFrame");
  jest.restoreAllMocks();
  jest.clearAllMocks();
  jest.useRealTimers();
});

test('wheel removes the exact winner once and keeps at least two options', () => {
  act(() => { screen = create(<Wheel />); });
  addName('wheel', 'Dare');
  expect(screen.root.findByProps({ accessibilityRole: 'alert' })).toBeDefined();
  addName('wheel', 'Dance');
  press('wheel-remove-winner');
  press('wheel-spin-btn');
  expect(byId('wheel-remove-option-0').props.disabled).toBe(true);
  advance(13000);
  const winner = byId('wheel-result-value').props.children;
  const survivors = [0,1].map(i => byId(`wheel-remove-option-${i}`).props.accessibilityLabel);
  expect(survivors).not.toContain('Remove ' + winner);
  expect(byId('wheel-remove-option-2')).toBeUndefined();
  expect(byId('wheel-remove-option-1').props.disabled).toBe(true);
  press('wheel-spin-btn');
  advance(13000);
  expect(byId('wheel-remove-option-1')).toBeDefined();
});

test('bottle locks names while turning and never transfers a selection after editing', () => {
  act(() => { screen = create(<Bottle />); });
  for (const player of ['A','B','C']) addName('bottle', player);
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
  expect(byId('bottle-no-names')).toBeDefined();
  press('bottle-spin-btn');
  expect(byId('bottle-name-input').props.editable).toBe(false);
  expect(byId('bottle-remove-0').props.disabled).toBe(true);
  advance(8000);
  expect(byId('bottle-selected-pill').props.children).toBe('Selected \u00b7 B');
  press('bottle-remove-0');
  expect(byId('bottle-selected-pill')).toBeUndefined();
});

test('shuffle preserves input and reaches each of six equiprobable branches', () => {
  const input = ['A','B','C'];
  const outcomes = new Set<string>();
  for (const i of [0,1,2]) for (const j of [0,1]) {
    const picks = [(i + 0.5) / 3, (j + 0.5) / 2];
    outcomes.add(shuffled(input, () => picks.shift()!).join(''));
  }
  expect(input).toEqual(['A','B','C']);
  expect(outcomes.size).toBe(6);
});

test('team results reset on every roster and team-count edit', () => {
  act(() => { screen = create(<Teams />); });
  for (const player of ['A','B','C','D','a']) addName('teams', player);
  expect(screen.root.findByProps({ accessibilityRole: 'alert' })).toBeDefined();
  press('teams-split-btn');
  advance(500);
  expect(byId('teams-card-1')).toBeDefined();
  press('teams-count-btn-3');
  expect(byId('teams-card-0')).toBeUndefined();
  press('teams-split-btn');
  advance(500);
  expect(byId('teams-card-2')).toBeDefined();
  press('teams-remove-1');
  advance(500);
  expect(byId('teams-card-0')).toBeUndefined();
});

test('reset stays locked during a flip and zero counts stay zero after a reset', () => {
  act(() => { screen = create(<Coin />); });
  press('coin-flip-btn'); advance(3200);
  press('coin-flip-btn');
  expect(byId('coin-reset-stats-btn').props.disabled).toBe(true);
  advance(3200);
  press('coin-reset-stats-btn');
  advance(4000);
  for (const side of ['heads','tails']) expect(byId('coin-' + side + '-count').props.children).toBe(0);
});

test('presets sync both wheel offsets and scroll-only input cannot start a zero timer', () => {
  const offsets: Record<string, number> = {};
  act(() => {
    screen = create(<Hourglass />, { createNodeMock: (node: any) => ({
      scrollTo: ({ y }: { y: number }) => { offsets[node.props.testID] = y; },
    }) });
  });
  for (const [key, m, s] of [['30s',0,30], ['1min',1,0], ['10min',10,0]] as const) {
    press('hourglass-preset-' + key);
    expect(offsets['hourglass-picker-MIN']).toBe(m * WebDesign.touchSize);
    expect(offsets['hourglass-picker-SEC']).toBe(s * WebDesign.touchSize);
  }
  act(() => { byId('hourglass-picker-MIN').props.onScroll({ nativeEvent: { contentOffset: { y: 0 } } }); });
  advance(150);
  expect(byId('hourglass-btn-start').props.disabled).toBe(true);
  press('hourglass-preset-30s'); press('hourglass-btn-start'); advance(1500);
  press('hourglass-btn-pause'); advance(3000);
  expect(byId('hourglass-timer-text').props.children).toBe('00:29');
  press('hourglass-btn-resume'); advance(500);
  expect(byId('hourglass-timer-text').props.children).toBe('00:28');
});

test('vibration preference is read live, independent of sound', () => {
  act(() => { screen = create(<Dice />); });
  press('dice-roll-btn'); advance(2000);
  expect(impactAsync).not.toHaveBeenCalled();
  expect(notificationAsync).not.toHaveBeenCalled();
  expect(selectionAsync).not.toHaveBeenCalled();
  mockVibration = true;
  press('dice-roll-btn'); advance(2000);
  expect(impactAsync).toHaveBeenCalled();
  expect(notificationAsync).toHaveBeenCalled();
});
