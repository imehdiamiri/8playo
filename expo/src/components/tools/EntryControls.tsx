import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';

export function EntryError({ message }: { message: string }) {
  if (!message) return null;
  return <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{message}</Text>;
}

export function RemoveEntry({ name, disabled, onRemove, testID, selected = false }: {
  name: string;
  disabled: boolean;
  onRemove: () => void;
  testID: string;
  selected?: boolean;
}) {
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={`Remove ${name}`}
    disabled={disabled} onPress={onRemove}
    style={({ pressed }) => [styles.remove, (disabled || pressed) && styles.dimmed]}>
    <IconSymbol name="xmark" size={13} color={selected ? '#08150F' : 'white'} weight="bold" />
  </Pressable>;
}

const styles = StyleSheet.create({
  error: { color: '#FFBDB8', fontSize: 14, paddingHorizontal: 18, marginVertical: 6 },
  remove: {
    width: SCREEN_LAYOUT.touchTarget, height: SCREEN_LAYOUT.touchTarget,
    alignItems: 'center', justifyContent: 'center',
  },
  dimmed: { opacity: 0.45 },
});
