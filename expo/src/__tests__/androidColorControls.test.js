const React = require('react');
const { act, create } = require('react-test-renderer');

jest.mock('react-native', () => ({
  Platform: { OS: 'android' }, StyleSheet: { create: styles => styles },
  View: 'View', Text: 'Text', Pressable: 'Pressable',
}));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));
jest.mock('@/src/hooks/useResultShare', () => ({ useResultShare: jest.fn() }));

const { GameSlider, GameActionButton } = require('../components/games/GameControls');
const { WebDesign } = require('../theme/WebDesign');

test.each(['android', 'ios'])('%s color rows and action use the shared design and keep native slider dragging', async platform => {
  require('react-native').Platform.OS = platform;
  const onChange = jest.fn(), onDraggingChange = jest.fn();
  const row = React.createElement(GameSlider, {
    testID: 'hue', label: 'Hue', icon: 'paintpalette.fill', formatValue: n => n + '°',
    min: 0, max: 360, value: 180, renderTrack: () => null, onChange, onDraggingChange,
  });
  let screen;
  await act(async () => {
    screen = create(React.createElement(React.Fragment, null, row,
      React.createElement(GameActionButton, { testID: 'submit', onPress: jest.fn() })));
  });
  const track = screen.root.findByProps({ testID: 'hue', accessibilityRole: 'adjustable' });
  expect(screen.root.findByType('Icon').props.name).toBe('paintpalette.fill');
  expect(track.props.style).toContainEqual({ height: WebDesign.touchSize });
  expect(screen.root.findByType('Pressable').props.style({ pressed: false }))
    .toContainEqual(expect.objectContaining({ backgroundColor: WebDesign.primary }));
  await act(async () => track.props.onLayout({ nativeEvent: { layout: { width: 200 } } }));
  track.props.onResponderGrant({ nativeEvent: { pageX: 110, locationX: 100 } });
  track.props.onResponderMove({ nativeEvent: { pageX: 160 } });
  track.props.onResponderRelease();
  expect(onChange).toHaveBeenLastCalledWith(270);
  expect(onDraggingChange.mock.calls).toEqual([[true], [false]]);
  await act(async () => screen.unmount());
});
