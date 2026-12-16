import React, { useCallback, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import { WebDesign } from '@/src/theme/WebDesign';
import type { CardSubtype } from '@/src/models/CardModels';
import { HorizontalStrip } from '../HorizontalStrip';

type Topic = CardSubtype | null;
type Props = {
  topics: CardSubtype[];
  selected: Topic;
  disabled: boolean;
  reducedMotion: boolean;
  onSelect: (topic: Topic) => void;
  title: (topic: CardSubtype) => string;
};

export function CardTopicStrip({ topics, selected, disabled, reducedMotion, onSelect, title }: Props) {
  const chips = useRef(new Map<Topic, { x: number; width: number }>());
  const selectedBounds = useCallback(() => chips.current.get(selected), [selected]);
  return (
    <HorizontalStrip id="cards-topics" testID="cards-topic-strip" label="topics" style={styles.row} contentContainerStyle={styles.content}
      selectedBounds={selectedBounds} reducedMotion={reducedMotion}>
      {[null, ...topics].map(topic => {
        const active = selected === topic;
        return (
          <Pressable key={topic ?? 'all'} testID={`cards-filter-${topic ?? 'all'}`}
            accessibilityRole="button" disabled={disabled}
            accessibilityState={{ selected: active, disabled }}
            onLayout={e => chips.current.set(topic, e.nativeEvent.layout)}
            style={[styles.chip, active && styles.active]}
            onPress={() => onSelect(active ? null : topic)}>
            <Text style={[styles.label, active && styles.activeLabel]}>{topic ? title(topic) : 'All'}</Text>
          </Pressable>
        );
      })}
    </HorizontalStrip>
  );
}

const styles = StyleSheet.create({
  row: {
    maxWidth: 640, alignSelf: 'center', paddingVertical: 4, marginBottom: 14,
    borderRadius: 22, backgroundColor: '#161924',
  },
  content: { alignItems: 'center', gap: Platform.OS === 'web' ? 8 : 7, paddingHorizontal: 6 },
  chip: {
    flexShrink: 0, minHeight: Platform.OS === 'web' ? WebDesign.touchSize : 44,
    minWidth: Platform.OS === 'web' ? WebDesign.touchSize : 44, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 22, backgroundColor: '#252836',
    ...(Platform.OS === 'web' ? WebDesign.rowOutline : { borderWidth: 1, borderColor: '#3a3c4c' }),
  },
  active: { backgroundColor: '#fff', borderColor: '#fff' },
  label: { fontFamily: 'Viral-Black', fontSize: 13, color: '#e1e2ec', letterSpacing: 0.2 },
  activeLabel: { color: '#000' },
});
