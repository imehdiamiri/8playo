const React = require('react');
const { act, create } = require('react-test-renderer');

let mockId, mockUser, mockSize;
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true };
const mockStart = jest.fn();
jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: mockId }), useRouter: () => mockRouter,
}));
jest.mock('react-native', () => ({
  Platform: { OS: 'android' }, StyleSheet: { create: styles => styles },
  View: 'View', Text: 'Text', Image: 'Image', Pressable: 'Pressable', ScrollView: 'ScrollView',
  TouchableOpacity: 'TouchableOpacity', ActivityIndicator: 'ActivityIndicator',
  useWindowDimensions: () => mockSize,
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 20, bottom: 24 }) }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('@/src/components/AppBackgroundView', () => ({ AppBackgroundView: 'Background' }));
jest.mock('@/src/components/ScreenHeader', () => ({ ScreenHeader: 'Header' }));
jest.mock('@/src/components/ads/AdBanner', () => ({ AdBanner: 'Banner' }));
jest.mock('@/src/store/useAuthStore', () => ({ useAuthStore: { getState: () => ({ currentUser: mockUser }) } }));
jest.mock('@/src/store/useGameStore', () => ({ useGameStore: { getState: () => ({ startSingleDeviceSession: mockStart }) } }));
jest.mock('@/src/store/useSettingsStore', () => ({
  useSettingsStore: { getState: () => ({ playerName: 'Alex', lastGameConfigs: { memory_grid: { rows: 3 } } }) },
}));
jest.mock('@/src/utils/platform', () => ({ get isWeb() { return require('react-native').Platform.OS === 'web'; } }));

const { Platform } = require('react-native');
const { GamesDefinitions } = require('../models/AppModels');
const { tabContentBottom } = require('../utils/mobileLayout');
const Detail = require('../../app/(tabs)/game/[id]').default;
const roomGames = ['guess_the_seconds', 'memory_grid', 'reaction_time', 'tap_in_order'];
let screen;
const render = async id => {
  mockId = id;
  await act(async () => {
    if (screen) screen.update(React.createElement(Detail));
    else screen = create(React.createElement(Detail));
  });
};
const find = testID => screen.root.findByProps({ testID });
const press = testID => act(async () => find(testID).props.onPress());

beforeEach(() => {
  jest.clearAllMocks();
  Platform.OS = 'android';
  mockSize = { width: 320, height: 568 };
  mockUser = { isAnonymous: false };
});
afterEach(async () => {
  if (screen) await act(async () => screen.unmount());
  screen = null;
});

function luminance(color) {
  expect(color).toMatch(/^#[0-9a-f]{6}$/i);
  const [r, g, b] = color.slice(1).match(/../g).map(hex => {
    const value = parseInt(hex, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test.each(['android', 'web', 'ios'])('%s instruction numbers stay legible in compact layouts', async platform => {
  Platform.OS = platform;
  for (const size of [{ width: 320, height: 568 }, { width: 568, height: 320 }]) {
    mockSize = size;
    await render('memory_grid');
    for (const step of [1, 2, 3]) {
      const badge = find('instruction-step-' + step).children[0];
      const number = badge.findByType('Text');
      const style = Object.assign({}, ...badge.props.style.filter(Boolean));
      expect(number.props.children).toBe(step);
      expect(style.flexShrink).toBe(0);
      expect(style.height).toBeGreaterThanOrEqual(number.props.style.fontSize);
      const a = luminance(number.props.style.color), b = luminance(style.backgroundColor);
      expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test.each(['android', 'web', 'ios'])('%s uses the shared guide and platform ad policy for every game', async platform => {
  Platform.OS = platform;
  expect(GamesDefinitions.length).toBeGreaterThanOrEqual(20);
  for (const { id: game, cover } of GamesDefinitions) {
    await render(game.id);
    expect(find('game-detail-hero-img').props.source).toBe(cover);
    expect(find('game-detail-instructions').findAll(n => n.props.testID?.startsWith('instruction-step-'))).toHaveLength(3);
    const scroll = find('game-detail-scroll');
    const rooms = platform !== 'web' && roomGames.includes(game.id);
    expect(scroll.findAllByProps({ testID: 'game-guide-room' })).toHaveLength(rooms ? 1 : 0);
    expect(scroll.findAllByType('Banner')).toHaveLength(platform === 'ios' ? 0 : 1);
    expect(scroll.findAllByProps({ testID: 'game-guide-example' })).toHaveLength(platform === 'web' ? 1 : 0);
    if (platform === 'ios') {
      expect(scroll.props.contentContainerStyle).toContainEqual({ paddingBottom: tabContentBottom(24) });
    } else {
      expect(scroll.children.at(-1).type).toBe('Banner');
      expect(scroll.props.style.marginBottom).toBe(tabContentBottom(24));
    }
  }
});

test('solo retains saved settings and shared-phone setup still supports one player', async () => {
  await render('memory_grid');
  await press('game-detail-play-solo');
  expect(mockStart).toHaveBeenCalledWith(expect.objectContaining({ id: 'memory_grid' }), ['Alex'], 1, { rows: 3 });
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/game/[id]/session', params: { id: 'memory_grid' } });
  await press('game-guide-friends');
  await press('game-detail-mode-singleDevice');
  expect(mockRouter.push).toHaveBeenLastCalledWith('/game/memory_grid/setup?mode=singleDevice');
});

test.each(roomGames)('Multi Phone opens the correct room from %s in compact landscape', async id => {
  mockSize = { width: 568, height: 320 };
  await render(id);
  await press('game-guide-room');
  expect(find('game-guide-room').props.accessibilityState.checked).toBe(true);
  expect(screen.root.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(1);
  await press('game-detail-mode-multiDevice');
  expect(mockRouter.push).toHaveBeenCalledWith('/game/' + id + '/lobby/create');
});

test.each([null, { isAnonymous: true }])('missing or anonymous accounts must sign in for a room', async user => {
  mockUser = user;
  await render('reaction_time');
  await press('game-guide-room');
  await press('game-detail-mode-multiDevice');
  expect(mockRouter.push).toHaveBeenCalledWith('/auth');
});

test('web retains group setup without Android room controls', async () => {
  Platform.OS = 'web';
  await render('memory_grid');
  expect(screen.root.findAllByProps({ testID: 'game-guide-room' })).toHaveLength(0);
  expect(screen.root.findAllByType('Banner')).toHaveLength(1);
  await press('game-guide-friends');
  await press('game-detail-mode-singleDevice');
  expect(mockRouter.push).toHaveBeenCalledWith({ pathname: '/game/[id]/setup',
    params: { id: 'memory_grid', mode: 'singleDevice', group: '1' } });
});

test('iOS can open a room from the shared guide without showing an ad', async () => {
  Platform.OS = 'ios';
  await render('reverse_singing');
  expect(screen.root.findAllByType('Banner')).toHaveLength(0);
  await render('memory_grid');
  expect(screen.root.findAllByType('Banner')).toHaveLength(0);
  await press('game-guide-room');
  await press('game-detail-mode-multiDevice');
  expect(mockRouter.push).toHaveBeenCalledWith('/game/memory_grid/lobby/create');
});
