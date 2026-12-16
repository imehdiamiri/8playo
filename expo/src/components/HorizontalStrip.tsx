import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { installStripNavigation } from './stripNavigation';

type Props = {
  id: string;
  testID?: string;
  label: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle: StyleProp<ViewStyle>;
  selectedBounds?: () => { x: number; width: number } | undefined;
  reducedMotion?: boolean;
};

export function HorizontalStrip({
  id, testID, label, children, style, contentContainerStyle, selectedBounds, reducedMotion = true,
}: Props) {
  const strip = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [content, setContent] = useState(0);
  const [viewport, setViewport] = useState(0);
  const [offset, setOffset] = useState(0);
  // Compare with the full row, never with the narrower viewport between arrows.
  const overflow = width > 0 && content > width + 1;
  const max = Math.max(0, content - viewport);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    // React Native Web forwards the host scrolling element as the ref.
    const node = strip.current as unknown as HTMLElement | null;
    if (node) return installStripNavigation(node);
  }, []);

  useLayoutEffect(() => {
    const chip = selectedBounds?.();
    if (!chip || !viewport) return;
    const x = chip.x - (viewport - chip.width) / 2;
    strip.current?.scrollTo({ x: Math.max(0, Math.min(max, x)), animated: !reducedMotion });
  }, [selectedBounds, viewport, max, reducedMotion]);

  const arrow = (next: boolean) => {
    if (!overflow) return null;
    const inactive = next ? offset >= max - 1 : offset <= 1;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={next ? `Show more ${label}` : `Show earlier ${label}`}
        testID={`${id}-${next ? 'next' : 'previous'}`}
        disabled={inactive} accessibilityState={{ disabled: inactive }}
        style={[styles.arrow, inactive && styles.inactive]}
        onPress={() => {
          const step = Math.max(44, viewport - 60);
          const x = Math.max(0, Math.min(max, offset + (next ? step : -step)));
          strip.current?.scrollTo({ x, animated: !reducedMotion });
        }}>
        <IconSymbol name={next ? 'chevron.right' : 'chevron.left'} size={21} color="#FFF" />
      </Pressable>
    );
  };

  return (
    <View style={[styles.row, style]} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      {arrow(false)}
      <ScrollView ref={strip} horizontal testID={testID ?? `${id}-strip`} style={styles.strip}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, contentContainerStyle]} showsHorizontalScrollIndicator={false}
        onLayout={e => setViewport(e.nativeEvent.layout.width)}
        onContentSizeChange={w => setContent(w)} scrollEventThrottle={16}
        onScroll={e => setOffset(e.nativeEvent.contentOffset.x)} bounces={false}>
        {children}
      </ScrollView>
      {arrow(true)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  inactive: { opacity: 0.3 },
  strip: { flex: 1, minWidth: 0 },
  content: { flexDirection: 'row', flexShrink: 0 },
});
