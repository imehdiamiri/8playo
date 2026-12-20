import React, { useCallback, useRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { WebDesign } from '@/src/theme/WebDesign';
import type { CardSubtype } from '@/src/models/CardModels';
import { HorizontalStrip } from '../HorizontalStrip';

type Topic = CardSubtype | null;
type Props = {
  guided?: boolean;
  topics: CardSubtype[];
  selected: Topic;
  disabled: boolean;
  reducedMotion: boolean;
  onSelect: (topic: Topic) => void;
  title: (topic: CardSubtype) => string;
};

export function CardTopicStrip({ topics, selected, disabled, reducedMotion, onSelect, title, guided = false }: Props) {
  const chips = useRef(new Map<Topic, { x: number; width: number }>());
  const [overflow, setOverflow] = React.useState(false);
  const selectedBounds = useCallback(() => chips.current.get(selected), [selected]);
  return (
    <>
    {guided && <View style={styles.heading}>
      <Text style={styles.title}>Choose a topic</Text>
      {overflow && <Text style={styles.hint}>↔  Swipe for more</Text>}
    </View>}
    <HorizontalStrip guided={guided} onOverflowChange={setOverflow} id="cards-topics" testID="cards-topic-strip" label="topics"
      style={guided ? styles.guided : styles.row} contentContainerStyle={[styles.content, guided && { paddingHorizontal: 0 }]}
      selectedBounds={selectedBounds} reducedMotion={reducedMotion}>
      {[null, ...topics].map(topic => {
        const active = selected === topic;
        return (
          <Pressable key={topic ?? 'all'} testID={`cards-filter-${topic ?? 'all'}`}
            accessibilityRole="button" disabled={disabled}
            accessibilityState={{ selected: active, disabled }}
            onLayout={e => chips.current.set(topic, e.nativeEvent.layout)}
            style={[styles.chip, guided && styles.topic, active && styles.active]}
            onPress={() => onSelect(active ? null : topic)}>
            {guided && active && <IconSymbol name="checkmark" size={16} color="#216CDF" />}
            <Text style={[styles.label, active && styles.activeLabel]}>{topic ? title(topic) : 'All'}</Text>
          </Pressable>
        );
      })}
    </HorizontalStrip>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { width: '100%', maxWidth: 640, alignSelf: 'center', flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  title: { fontFamily: 'Viral-Black', fontSize: 16, color: '#F4F7FC' },
  hint: { fontFamily: 'Viral-Regular', fontSize: 13, color: '#AFCBEE' },
  guided: { maxWidth: 640, alignSelf: 'center', paddingBottom: 8 },
  topic: { flexDirection: 'row', gap: 5, minHeight: 48, borderRadius: 19, backgroundColor: '#1D1E2D' },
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
