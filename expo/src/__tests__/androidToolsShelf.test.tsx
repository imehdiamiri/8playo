import React from 'react';
import { act, create } from 'react-test-renderer';
import ToolsScreen from '../../app/(tabs)/tools';
import Hourglass from '../../app/(tools)/hourglass';
import Bottle from '../../app/(tools)/bottle';
import Wheel from '../../app/(tools)/wheel';
import Teams from '../../app/(tools)/teams';
import { WebDesign } from '../theme/WebDesign';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
const mockPush = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }), useFocusEffect: jest.fn() }));
jest.mock('react-native', () => ({
  View: 'View', Text: 'Text', ScrollView: 'ScrollView', Image: 'Image',
  Pressable: 'Pressable', TouchableOpacity: 'TouchableOpacity', TextInput: 'TextInput',
  Platform: { OS: 'android', select: (x: any) => x.android }, StyleSheet: { create: (s: any) => s },
  Keyboard: { dismiss: jest.fn() }, useWindowDimensions: () => ({ width: 360, height: 640 }),
}));
jest.mock('react-native-reanimated', () => ({
  __esModule: true, default: { View: 'AnimatedView' },
  useReducedMotion: () => true, useAnimatedStyle: (fn: any) => fn(),
  useSharedValue: (n: number) => React.useRef({ value: n, set(next: number) { this.value = next; } }).current,
  useAnimatedReaction: jest.fn(), cancelAnimation: jest.fn(),
}));
jest.mock('expo-image', () => ({ Image: 'Image' }));
jest.mock('../utils/preferredHaptics', () => ({
  selectionAsync: jest.fn(), impactAsync: jest.fn(), notificationAsync: jest.fn(),
  ImpactFeedbackStyle: {}, NotificationFeedbackType: {},
}));
jest.mock('../components/FriendSuggestions', () => ({ FriendSuggestions: 'Suggestions' }));
jest.mock('../components/games/SharedGameComponents', () => ({ BeerBottleView: 'Bottle' }));
jest.mock('../hooks/useToolAudio', () => {
  const audio = { begin: jest.fn(), cue: jest.fn(), finish: jest.fn(), tick: jest.fn(), cancel: jest.fn() };
  return { useToolAudio: () => audio };
});
jest.mock('react-native-svg', () => ({
  __esModule: true, default: 'Svg', Path: 'Path', Circle: 'Circle', Text: 'SvgText',
  Defs: 'Defs', Stop: 'Stop', RadialGradient: 'RadialGradient', LinearGradient: 'LinearGradient',
}));
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('expo-linear-gradient', () => ({ LinearGradient: 'Gradient' }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('../components/AppBackgroundView', () => ({ AppBackgroundView: 'Background' }));
jest.mock('../components/ProfileButton', () => ({ ProfileButton: 'Profile' }));
jest.mock('../components/LiquidGlass', () => ({ LiquidGlass: 'Glass' }));
jest.mock('../models/CardModels', () => ({
  ALL_CARDS: Array(4008),
  CardCategoriesList: [{ id: 'talk', title: 'Talk', subtitle: 'Discuss', accentColor: '#00FF00' }],
}));
// ts-jest does not resolve Metro's platform-specific component extensions.
jest.mock('../components/tools/ToolIllustration', () => jest.requireActual('../components/tools/ToolIllustration.android'));

test('Android shelf uses tinted tiles, the six-sector dial and compact card categories', () => {
  let screen: any;
  act(() => { screen = create(<ToolsScreen />); });
  try {
    const shelf = screen.root;
    const buttons = shelf.findAllByType('Pressable');
    expect(buttons.map((button: any) => button.props.accessibilityLabel)).toEqual([
      'Dice', 'Bottle', 'Hourglass', 'Coin Flip', 'Team Splitter', 'Wheel',
    ]);
    expect(buttons.map((button: any) => button.parent.children.length)).toEqual([3, 3, 3, 3, 3, 3]);
    expect(shelf.findAllByType('Glass').every((tile: any) => tile.props.tintColor)).toBe(true);
    expect(shelf.findAllByType('Image')).toHaveLength(5);
    const dial = buttons[5].findByType('Svg');
    expect(dial.findAllByType('Path').map((p: any) => p.props.fill)).toEqual([
      '#F9E8C9', '#9C3920', '#14575C', '#E8B060', '#473978', '#ABD3C2',
    ]);
    expect(dial.findByType('SvgText').props.children).toBe('8');
    expect(shelf.findByProps({ children: '4,008' }).props.style.color).toBe(WebDesign.success);
    const talk = shelf.findByProps({ testID: 'cards-category-talk' });
    expect(talk.props.style).toMatchObject(WebDesign.rowOutline);
    buttons[5].props.onPress();
    talk.props.onPress();
    expect(mockPush.mock.calls).toEqual([['/(tools)/wheel'], ['/cards/talk']]);
  } finally {
    act(() => screen.unmount());
  }
});

test('Android tools keep native controls, both bottle modes, wheel results and a running timer', () => {
  let screen: any;
  const button = (testID: string) => screen.root.findByProps({ testID });
  const press = (id: string) => act(() => button(id).props.onPress());
  const checkNative = () => {
    expect(screen.root.findAll((n: any) => typeof n.type === 'string' && /^[a-z]/.test(n.type))).toEqual([]);
  };
  jest.useFakeTimers();
  try {
    act(() => { screen = create(<Teams />); });
    checkNative();
    expect(screen.root.findAllByType('Image')).toHaveLength(1);
    act(() => screen.update(<Bottle />));
    expect(button('bottle-spin-btn').props.disabled).toBe(true);
    press('bottle-no-names');
    expect(button('bottle-spin-btn').props.disabled).toBe(false);
    press('bottle-with-names');
    expect(button('bottle-name-input')).toBeDefined();
    checkNative();
    act(() => screen.update(<Wheel />));
    press('wheel-hub');
    expect(['Truth', 'Dare']).toContain(button('wheel-result-value').props.children);
    checkNative();
    act(() => screen.update(<Hourglass />));
    press('hourglass-preset-30s');
    press('hourglass-btn-start');
    act(() => jest.advanceTimersByTime(1200));
    expect(button('hourglass-dial').props['aria-valuenow']).toBe(29);
    press('hourglass-btn-pause');
    act(() => jest.advanceTimersByTime(2500));
    expect(button('hourglass-timer-text').props.children).toBe('00:29');
    checkNative();
  } finally {
    act(() => screen?.unmount());
    jest.useRealTimers();
  }
});
