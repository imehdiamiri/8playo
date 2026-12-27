const React = require('react');
const { create, act } = require('react-test-renderer');

jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', Pressable: 'Pressable',
  StyleSheet: { create: styles => styles },
  useWindowDimensions: () => ({ width: 360, height: 640 }),
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true, default: { View: 'AnimatedView' },
  FlipInEasyY: { duration: () => ({}) },
}));
jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Path: 'Path' }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'LinearGradient' }));

const { AndroidMemoryGrid } = require('../components/games/AndroidMemoryGrid');
const { generateDeterministicMemoryGridBoard } = require('../models/CompetitiveRound');

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let view;
const element = id => view.root.findByProps({ testID: id });
const mount = props => act(async () => {
  const board = React.createElement(AndroidMemoryGrid, props);
  if (view) view.update(board);
  else view = create(board);
});
const layout = (target, width, height) => act(async () => {
  target.props.onLayout({ nativeEvent: { layout: { width, height } } });
});
afterEach(async () => {
  if (view) await act(async () => view.unmount());
  view = undefined;
});

test('Android hides symbols, respects the mismatch lock, and uses the latest session handler', async () => {
  const tiles = generateDeterministicMemoryGridBoard(3, 4, 101);
  const props = { tiles, cols: 3, rows: 4, time: '0.0', pairs: 0, moves: 0, resolving: false, onFlip: jest.fn() };
  await mount(props);
  await layout(element('memory-grid-board'), 288, 330);
  expect(view.root.findAllByType('Pressable')).toHaveLength(12);
  expect(view.root.findAllByType('Path')).toHaveLength(0);
  expect(view.root.findAllByProps({testID: 'game-active-player'})).toHaveLength(0);
  expect(element('memory-tile-0').props.accessibilityLabel).toBe('Hidden tile 1');
  const next = jest.fn();
  await mount({ ...props, time: '0.1', onFlip: next });
  element('memory-tile-11').props.onPress();
  expect(next).toHaveBeenCalledWith(11);
  expect(props.onFlip).not.toHaveBeenCalled();
  await mount({ ...props, resolving: true, tiles: tiles.map((tile, i) => ({ ...tile, isFlipped: i < 2 })) });
  expect(view.root.findAllByType('Path')).toHaveLength(2);
  expect(view.root.findAllByType('Pressable').every(tile => tile.props.disabled)).toBe(true);
  expect(view.root.findByProps({ children: 'No match. Remember these two!' })).toBeDefined();
});

test('Android 6×6 board fits compact landscape and displays all distinct matched pairs', async () => {
  const tiles = generateDeterministicMemoryGridBoard(6, 6, 129).map(t => ({ ...t, isMatched: true }));
  await mount({ tiles, cols: 6, rows: 6, time: '12.5', pairs: 18, moves: 24, resolving: false, player: 'Mila', onFlip: jest.fn() });
  await layout(view.root.findAllByType('LinearGradient')[0], 540, 280);
  await layout(element('memory-grid-board'), 296, 260);
  const size = element('memory-tile-35').props.style[1].width;
  expect(size * 6 + 4 * 5).toBeLessThanOrEqual(260);
  expect(size).toBeGreaterThanOrEqual(39);
  expect(element('game-active-player-name').props.children).toBe('Mila');
  expect(element('memory-grid-move-count').props.children).toBe(24);
  const symbols = element('memory-grid-board').findAllByType('Path').map(p => p.props.d);
  expect(symbols).toHaveLength(36);
  expect(symbols.every(Boolean)).toBe(true);
  expect(new Set(symbols).size).toBe(18);
  expect(view.root.findByProps({ accessibilityRole: 'progressbar' }).props.accessibilityValue.now).toBe(18);
  expect(view.root.findAllByType('Path')).toHaveLength(42);
});
