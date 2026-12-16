import React from 'react';
import { act, create } from 'react-test-renderer';
import { CardTopicStrip } from '../components/tools/CardTopicStrip';
import { CardSubtype } from '../models/CardModels';

(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' }, StyleSheet: { create: (s: unknown) => s },
  View: 'View', ScrollView: 'ScrollView', Pressable: 'Pressable', Text: 'Text',
}));
jest.mock('@/components/ui/icon-symbol', () => ({ IconSymbol: 'Icon' }));

test('the strip reveals clipped topics, centers a selection and hides arrows when everything fits', async () => {
  const scrollTo = jest.fn();
  const onSelect = jest.fn();
  const layout = (width: number, x = 0) => ({ nativeEvent: { layout: { width, x } } });
  const strip = (selected: CardSubtype | null) => (
    <CardTopicStrip topics={[CardSubtype.Personal, CardSubtype.Discussion]} selected={selected}
      disabled={false} reducedMotion onSelect={onSelect} title={topic => topic} />
  );
  let tree: any;
  await act(async () => {
    tree = create(strip(null), { createNodeMock: () => ({ scrollTo }) });
  });
  const byId = (testID: string) => tree.root.findByProps({ testID });
  const scroll = tree.root.findByType('ScrollView');
  const row = scroll.parent;
  const arrows = () => tree.root.findAllByProps({ testID: 'cards-topics-next' });
  await act(async () => {
    row.props.onLayout(layout(300));
    scroll.props.onContentSizeChange(280);
    scroll.props.onLayout(layout(300));
  });
  expect(arrows()).toHaveLength(0);
  await act(async () => {
    row.props.onLayout(layout(240));
    scroll.props.onLayout(layout(152));
    byId('cards-filter-discussion').props.onLayout(layout(120, 154));
  });
  expect(byId('cards-topics-previous').props.disabled).toBe(true);
  await act(async () => byId('cards-topics-next').props.onPress());
  expect(scrollTo).toHaveBeenLastCalledWith({ x: 92, animated: false });
  expect(onSelect).not.toHaveBeenCalled();
  await act(async () => tree.update(strip(CardSubtype.Discussion)));
  expect(scrollTo).toHaveBeenLastCalledWith({ x: 128, animated: false });
  await act(async () => scroll.props.onScroll({ nativeEvent: { contentOffset: { x: 128 } } }));
  expect(byId('cards-topics-next').props.disabled).toBe(true);
  expect(byId('cards-topics-previous').props.disabled).toBe(false);
  await act(async () => row.props.onLayout(layout(300)));
  expect(arrows()).toHaveLength(0);
  await act(async () => tree.unmount());
});
