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
  guided?: boolean;
  onOverflowChange?: (overflow: boolean) => void;
};

export function HorizontalStrip({
  id, testID, label, children, style, contentContainerStyle, selectedBounds, reducedMotion = true, guided = false, onOverflowChange,
}: Props) {
  const strip = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(0);
  const [content, setContent] = useState(0);
  const [viewport, setViewport] = useState(0);
  const [offset, setOffset] = useState(0);
  // Compare with the full row, never with the narrower viewport between arrows.
  const overflow = width > 0 && content > width + 1;
  const max = Math.max(0, content - viewport);
  useEffect(() => { onOverflowChange?.(overflow); }, [overflow, onOverflowChange]);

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
      {!guided && arrow(false)}
      <ScrollView ref={strip} horizontal testID={testID ?? `${id}-strip`} style={styles.strip}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, contentContainerStyle]} showsHorizontalScrollIndicator={false}
        onLayout={e => setViewport(e.nativeEvent.layout.width)}
        onContentSizeChange={w => setContent(w)} scrollEventThrottle={16}
        onScroll={e => setOffset(e.nativeEvent.contentOffset.x)} bounces={false}>
        {children}
      </ScrollView>
      {!guided && arrow(true)}
      {guided && overflow && <>
        <Pressable testID={`${id}-next`} style={styles.more} accessibilityRole="button"
          accessibilityLabel={offset >= max - 1 ? 'Back to first topic' : 'Show more topics'}
          onPress={() => strip.current?.scrollTo({
            x: offset >= max - 1 ? 0 : Math.min(max, offset + viewport * 0.72), animated: !reducedMotion,
          })}>
          <IconSymbol name={offset >= max - 1 ? 'arrow.left' : 'arrow.right'} size={21} color="#8EC3FF" />
        </Pressable>
        <View pointerEvents="none" style={styles.track}>
          <View testID="topic-scroll-thumb" style={{ height: 3, borderRadius: 2, backgroundColor: '#609FFF',
            width: viewport * viewport / content, left: Math.max(0, Math.min(max, offset)) * viewport / content }} />
        </View>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  more: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#182D50', borderWidth: 1,
    borderColor: '#28528C', alignItems: 'center', justifyContent: 'center', marginLeft: 6 },
  track: { position: 'absolute', left: 0, right: 54, bottom: 0, height: 3, borderRadius: 2, backgroundColor: '#282B40' },
  row: { width: '100%', flexDirection: 'row', alignItems: 'center' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  inactive: { opacity: 0.3 },
  strip: { flex: 1, minWidth: 0 },
  content: { flexDirection: 'row', flexShrink: 0 },
});
