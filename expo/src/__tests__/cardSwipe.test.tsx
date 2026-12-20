import React from 'react';
jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Path: 'Path' }));
import { AudioManager } from '../services/AudioManager';
jest.mock('../services/AudioManager', () => ({ AudioManager: { play: jest.fn() } }));
import { useCustomCardsStore } from '../store/useCustomCardsStore';
import { useSavedCardsStore } from '../store/useSavedCardsStore';
import { AccessibilityInfo, Animated } from 'react-native';
import { CardsDeckRenderer } from '../components/tools/CardsDeckRenderer';
import { CardCategory } from '../models/CardModels';
import { act, create } from 'react-test-renderer';
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

// Keep the real deck renderer; advance its animation in steps so that the
// visible incoming card can be checked before the index commits.
jest.mock('react-native', () => {
  class Value {
    constructor(public value = 0) {}
    read() { return this.value; }
    interpolate({ inputRange, outputRange }: any): any {
      const source = this;
      return { read() {
        const x = Math.max(inputRange[0], Math.min(inputRange[inputRange.length - 1], source.value));
        const i = Math.max(0, inputRange.findIndex((n: number) => n >= x) - 1);
        const t = (x - inputRange[i]) / (inputRange[i + 1] - inputRange[i]);
        const a = outputRange[i], b = outputRange[i + 1];
        const value = parseFloat(a) + (parseFloat(b) - parseFloat(a)) * t;
        return typeof a === 'string' ? `${value}deg` : value;
      } };
    }
  }
  class ValueXY {
    x = new Value(); y = new Value();
    setValue(v: any) { this.x.value = v.x; this.y.value = v.y; }
    stopAnimation() {}
  }
  let pending: any;
  return {
    View: 'View', Text: 'Text', ScrollView: 'ScrollView', Pressable: 'Pressable', Modal: 'Modal',
    TextInput: 'TextInput', KeyboardAvoidingView: 'KeyboardAvoidingView', TouchableOpacity: 'TouchableOpacity',
    Platform: { OS: 'web' }, StyleSheet: { create: (s: any) => s },
    useWindowDimensions: () => ({ width: 390, height: 844 }),
    AccessibilityInfo: { isReduceMotionEnabled: async () => false, addEventListener: () => ({ remove() {} }) },
    Easing: { cubic: (x: number) => x, inOut: (f: any) => f, out: (f: any) => f },
    PanResponder: { create: (handlers: any) => ({ panHandlers: handlers }) },
    Animated: {
      View: 'AnimatedView', ValueXY,
      timing: (value: any, options: any) => ({ start: (callback: any) => { pending = { value, options, callback }; } }),
      finish: () => { const p = pending; pending = undefined; p.value.setValue(p.options.toValue); p.callback?.({ finished: true }); },
    },
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: async () => null, setItem: async () => {} }));
jest.mock('../utils/cardDeck', () => ({
  ...jest.requireActual('../utils/cardDeck'),
  CardDeckPicker: class { seen = jest.fn(); open(_key: string, cards: any[]) { return Promise.resolve(cards); } },
}));
jest.mock('../models/CardModels', () => ({
  CardCategory: { Act: 'act', Favorites: 'favorites' }, CardSubtype: { Pantomime: 'pantomime', Dare: 'dare' },
  CardCategoryInfo: { favorites: { title: 'Favorites', accentColor: '#FACC15', icon: 'star' }, act: { title: 'Act', accentColor: '#22C55E', icon: 'star' } },
  ALL_CARDS: [
    ...['a', 'b', 'c'].map(id => ({ id, category: 'act', subtype: 'pantomime', text: `Prompt ${id}` })),
    ...['d', 'e', 'f', 'g'].map(id => ({ id, category: 'talk', subtype: 'discussion', text: `Prompt ${id}` })),
  ],
}));
jest.mock('../store/profileStorage', () => ({
  profileStorage: { setItem: async () => {}, getItem: async () => null },
}));

let screen: any;
const card = (id: string) => screen.root.findByProps({ testID: id });
const faceID = (node: any) => node.findAll((n: any) => n.type === 'View' && n.props.testID?.startsWith('card-face-'))[0].props.testID;
const pose = (node: any) => {
  const s = node.props.style[1];
  const read = (value: any) => value?.read ? value.read() : value;
  return { transform: s.transform.map((t: any) => Object.fromEntries(Object.entries(t).map(([k, v]: any) => [k, read(v)]))), opacity: read(s.opacity) };
};
const press = async (id: string) => act(async () => card(id).props.onPress());
const finish = async () => act(async () => (Animated as any).finish());
beforeEach(async () => { await act(async () => { screen = create(<CardsDeckRenderer categoryId={CardCategory.Act} />); }); });
afterEach(async () => {
  await act(async () => screen.unmount());
  useCustomCardsStore.getState().clearAll();
  useSavedCardsStore.getState().clearAll();
  jest.restoreAllMocks();
});

test('left then right promotes the exact incoming card without changing its face or geometry', async () => {
  const first = card('front-card');
  const second = card('stack-card-1');
  expect(faceID(first)).toBe('card-face-a');
  await press('card-language-fa');
  const originalText = card('card-english-text');
  const originalTranslation = card('card-translation-text');
  await press('deck-next-button');
  await finish();
  expect(card('front-card')).toBe(second);
  expect(faceID(card('front-card'))).toBe('card-face-b');
  const previous = card('previous-card');
  expect(previous).toBe(first);
  expect(faceID(previous)).toBe('card-face-a');
  expect(pose(previous).transform[0]).toEqual({ translateX: 0 });
  expect(pose(previous).opacity).toBe(0);
  expect(previous.props.style[1].zIndex).toBeLessThan(card('front-card').props.style[1].zIndex);
  const next = card('stack-card-1');
  const nextRest = pose(next);
  // Drag toward Previous before releasing. Only that destination is revealed;
  // the following face stays hidden instead of having its text swapped.
  await act(async () => card('front-card').props.onPanResponderMove(null, { dx: 489, dy: 0 }));
  expect(pose(previous).transform).toEqual([{ translateX: 0 }, { translateY: 0 }, { scale: 1 }, { rotate: '0deg' }]);
  expect(pose(previous).opacity).toBe(1);
  expect(pose(next)).toEqual(nextRest);
  const beforeCommit = pose(previous);
  await act(async () => card('front-card').props.onPanResponderRelease(null, { dx: 489, dy: 0 }));
  await finish();
  expect(card('front-card')).toBe(previous);
  expect(faceID(card('front-card'))).toBe('card-face-a');
  expect(pose(card('front-card'))).toEqual(beforeCommit);
  expect(card('card-english-text')).toBe(originalText);
  expect(card('card-english-text').props.children).toBe('Prompt a');
  expect(card('card-translation-text')).toBe(originalTranslation);
});

test('right from the opener previews the last card and reversing restores the opener and language', async () => {
  await press('card-language-fa');
  const first = card('front-card');
  const tail = card('previous-card');
  expect(card('deck-previous-button').props.disabled).toBe(false);
  expect(faceID(tail)).toBe('card-face-c');
  await act(async () => first.props.onPanResponderMove(null, { dx: 110, dy: 0 }));
  expect(pose(first).transform[0]).toEqual({ translateX: 110 });
  expect(pose(tail).opacity).toBe(1);
  expect(pose(card('stack-card-1')).opacity).toBe(0);
  await act(async () => first.props.onPanResponderRelease(null, { dx: 110, dy: 0 }));
  await finish();
  expect(card('front-card')).toBe(tail);
  expect(card('stack-card-1')).toBe(first);
  await act(async () => tail.props.onPanResponderRelease(null, { dx: -110, dy: 0 }));
  await finish();
  expect(card('front-card')).toBe(first);
  expect(card('card-language-fa').props.accessibilityState.checked).toBe(true);
});

test('two favorites share a single destination face and a single favorite has no previous', async () => {
  await act(async () => {
    useSavedCardsStore.setState({ savedCardIds: ['a', 'b'] });
    screen.update(<CardsDeckRenderer categoryId={CardCategory.Favorites} />);
  });
  const destination = card('previous-card');
  for (const dx of [-100, 100]) {
    await act(async () => card('front-card').props.onPanResponderMove(null, { dx, dy: 0 }));
    expect(pose(destination).opacity).toBe(1);
  }
  await press('deck-previous-button'); await finish();
  expect(card('front-card')).toBe(destination);
  await press('deck-next-button'); await finish();
  expect(faceID(card('front-card'))).toBe('card-face-a');
  await press('deck-save-button');
  expect(card('deck-previous-button').props.disabled).toBe(true);
  expect(faceID(card('front-card'))).toBe('card-face-b');
});

test('cancelled right drags retain the current card', async () => {
  jest.mocked(AudioManager.play).mockClear();
  await press('deck-next-button'); await finish();
  const current = card('front-card');
  await act(async () => current.props.onPanResponderMove(null, { dx: 40, dy: 0 }));
  await act(async () => current.props.onPanResponderRelease(null, { dx: 40, dy: 0 }));
  await finish();
  expect(AudioManager.play).toHaveBeenCalledTimes(1);
  expect(AudioManager.play).toHaveBeenCalledWith('deckFlick', .24);
  expect(card('front-card')).toBe(current);
  expect(faceID(current)).toBe('card-face-b');
  expect(pose(card('previous-card')).opacity).toBe(0);
  expect(pose(card('previous-card')).transform[0]).toEqual({ translateX: 0 });
});

test('left swipes expose only the next face, without previous-card text bleeding through', async () => {
  await press('deck-next-button'); await finish();
  const next = card('stack-card-1');
  expect(faceID(next)).toBe('card-face-c');
  await act(async () => card('front-card').props.onPanResponderMove(null, { dx: -245, dy: 0 }));
  expect(pose(card('previous-card')).opacity).toBe(0);
  expect(pose(next).opacity).toBe(1);
  await act(async () => card('front-card').props.onPanResponderRelease(null, { dx: -245, dy: 0 }));
  await finish();
  expect(card('front-card')).toBe(next);
  expect(faceID(card('front-card'))).toBe('card-face-c');
});

test.each(['left', 'right'])('%s commit preserves every painted layer and has no newly appearing tail card', async direction => {
  if (direction === 'right') { await press('deck-next-button'); await finish(); }
  const front = card('front-card');
  const dx = direction === 'left' ? -489 : 489;
  await act(async () => front.props.onPanResponderMove(null, { dx, dy: 0 }));
  const layers = () => screen.root.findAll((n: any) => n.type === 'AnimatedView' &&
    /^(front-card|previous-card|stack-card-|deck-back-)/.test(n.props.testID || ''));
  const painted = () => layers().filter((n: any) => pose(n).opacity > 0);
  const endpoints = new Map(painted().map((node: any) => [node, pose(node)]));
  expect(pose(front).opacity).toBe(0); // Returning this face behind is invisible.
  await act(async () => front.props.onPanResponderRelease(null, { dx, dy: 0 }));
  await finish();
  expect(painted()).toHaveLength(endpoints.size);
  for (const node of painted()) {
    expect(endpoints.has(node)).toBe(true);
    expect(pose(node)).toEqual(endpoints.get(node));
  }
});

test('rapid navigation is locked until animation completes, then exhausted decks can go back', async () => {
  await press('deck-next-button');
  await press('deck-next-button');
  await finish();
  expect(faceID(card('front-card'))).toBe('card-face-b');
  await press('deck-next-button'); await finish();
  await act(async () => card('front-card').props.onPanResponderMove(null, { dx: -489, dy: 0 }));
  expect(pose(card('deck-back-0')).opacity).toBe(0);
  await press('deck-next-button'); await finish();
  const empty = card('cards-empty-deck');
  await act(async () => empty.props.onPanResponderRelease(null, { dx: 100, dy: 0 }));
  expect(faceID(card('front-card'))).toBe('card-face-c');
});

test('adding a custom card respects the selected subtype and deletion clears just that favorite', async () => {
  await press('cards-filter-pantomime');
  await press('deck-add-button');
  await act(async () => card('custom-card-prompt').props.onChangeText('Dancing in the rain'));
  await press('confirm-card-add');
  const [custom] = useCustomCardsStore.getState().customCards;
  expect(custom.subtype).toBe('pantomime');
  expect(card('card-english-text').props.children).toBe('Dancing in the rain');
  await press('deck-save-button');
  expect(useSavedCardsStore.getState().isCardSaved(custom.id)).toBe(true);
  await press('deck-delete-button');
  await press('cancel-card-delete');
  expect(useCustomCardsStore.getState().customCards).toHaveLength(1);
  await press('deck-delete-button');
  await press('confirm-card-delete');
  expect(useCustomCardsStore.getState().customCards).toEqual([]);
  expect(useSavedCardsStore.getState().isCardSaved(custom.id)).toBe(false);
  expect(faceID(card('front-card'))).toBe('card-face-a');
});

test('removing favorite four of seven shows the original fifth card in the selected language', async () => {
  await act(async () => {
    useSavedCardsStore.setState({ savedCardIds: ['a','b','c','d','e','f','g'] });
    screen.update(<CardsDeckRenderer categoryId={CardCategory.Favorites} />);
  });
  for (let i = 0; i < 3; i++) { await press('deck-next-button'); await finish(); }
  await press('card-language-fa');
  await press('deck-save-button');
  expect(faceID(card('front-card'))).toBe('card-face-e');
  expect(card('card-language-fa').props.accessibilityState.checked).toBe(true);
  await press('deck-previous-button'); await finish();
  expect(faceID(card('front-card'))).toBe('card-face-c');
});

test('twenty direction changes preserve the incoming face and lock actions while moving', async () => {
  for (let i = 0; i < 20; i++) {
    const forward = i % 2 === 0;
    const destination = card(forward ? 'stack-card-1' : 'previous-card');
    await press(forward ? 'deck-next-button' : 'deck-previous-button');
    for (const name of ['add','save','shuffle']) expect(card(`deck-${name}-button`).props.disabled).toBe(true);
    await finish();
    expect(card('front-card')).toBe(destination);
    expect(card('card-english-text').props.children).toBe(forward ? 'Prompt b' : 'Prompt a');
  }
});

test('reduce motion leaves a dragged card still and switches without animation on release', async () => {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
  await act(async () => screen.update(<CardsDeckRenderer key="reduced" categoryId={CardCategory.Act} />));
  const first = card('front-card');
  const initial = pose(first);
  await act(async () => first.props.onPanResponderMove(null, { dx: -300, dy: 0 }));
  expect(pose(first)).toEqual(initial);
  await act(async () => first.props.onPanResponderRelease(null, { dx: -300, dy: 0 }));
  expect(faceID(card('front-card'))).toBe('card-face-b');
});
