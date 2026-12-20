import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { CardSubtype } from '@/src/models/CardModels';

const icons: Record<string, [string, string]> = {
  all: ['#8cbcfe', 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z'],
  psychology: ['#c7a8ff', 'M12 6a4 4 0 0 0-8 1 4 4 0 0 0-1 7 4 4 0 0 0 2 5 4 4 0 0 0 7-2V6a4 4 0 0 1 8 1 4 4 0 0 1 1 7 4 4 0 0 1-2 5 4 4 0 0 1-7-2M5 7q3 0 3 3m11-3q-3 0-3 3M4 15q2-3 4-1m12 1q-2-3-4-1'],
  relationships: ['#ff94bb', 'M12 21 3.7 12C-1 5 7 0 12 6c5-6 13-1 8.3 6Z'],
  starters: ['#ffc86a', 'm10 3 2.5 6.5L19 12l-6.5 2.5L10 21l-2.5-6.5L1 12l6.5-2.5ZM19 2v5m-2.5-2.5h5'],
  personal: ['#81c5ff', 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0'],
  discussion: ['#78e1cf', 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6'],
  truth: ['#97d9ff', 'M12 2 3 6v6q1 7 9 10 8-3 9-10V6ZM8 12l3 3 5-6'],
  explainGuess: ['#f8b969', 'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4ZM10 21h4'],
  icebreaker: ['#92baff', 'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4M21 13l-4 2 1 4'],
};

type Props = {
  topics: CardSubtype[];
  selected: CardSubtype | null;
  disabled: boolean;
  count: number;
  title: (topic: CardSubtype) => string;
  onSelect: (topic: CardSubtype | null) => void;
};

export function TalkTopicGrid({ topics, selected, disabled, count, title, onSelect }: Props) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width / (fontScale || 1) < 470;
  const options = [null, ...topics];
  return <View testID="cards-topic-strip" style={styles.panel}>
    <View style={styles.heading}>
      <Text style={styles.title}>Choose a topic</Text>
      <Text style={styles.count}>{count.toLocaleString('en-US')} {count === 1 ? 'card' : 'cards'}</Text>
    </View>
    {Array.from({ length: Math.ceil(options.length / 3) }, (_, row) =>
      <View key={row} style={styles.row}>
        {options.slice(row * 3, row * 3 + 3).map(topic => {
          const key = topic ?? 'all';
          const active = selected === topic;
          const [color, path] = icons[key] ?? icons.all;
          const label = topic ? title(topic) : 'All';
          return <Pressable key={key} testID={'cards-filter-' + key} style={styles.target}
            accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active, disabled }}
            disabled={disabled} onPress={() => onSelect(active ? null : topic)}>
            <View testID={'talk-option-' + key} style={[styles.face, stacked && styles.stacked, active && styles.active]}>
              <Svg width={stacked ? 15 : 17} height={stacked ? 15 : 17} viewBox="0 0 24 24">
                <Path d={active ? 'M4 12l5 5L20 6' : path} fill="none" stroke={active ? '#9BC8FF' : color}
                  strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
              <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.label, stacked && styles.small,
                width < 350 && { fontSize: 11 }, active && styles.bold]}>{label}</Text>
            </View>
          </Pressable>;
        })}
      </View>)}
  </View>;
}

const styles = StyleSheet.create({
  panel: { alignSelf: 'center', width: '100%', maxWidth: 640 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  title: { fontFamily: 'Viral-Black', fontSize: 16, color: '#F4F7FC' },
  count: { fontFamily: 'Viral-Regular', fontSize: 13, color: '#ADB7D1' },
  row: { flexDirection: 'row', gap: 6 },
  target: { flex: 1, minWidth: 0, minHeight: 48, paddingVertical: 4 },
  face: { flexGrow: 1, minHeight: 40, justifyContent: 'center', alignItems: 'center', flexDirection: 'row',
    gap: 5, borderRadius: 13, backgroundColor: '#1B1C2A', borderWidth: 1, borderColor: '#35384C' },
  stacked: { flexDirection: 'column', gap: 1 },
  active: { backgroundColor: '#193968', borderColor: '#4A97FF' },
  label: { color: '#F4F7FC', fontFamily: 'Viral-Regular', fontSize: 14, flexShrink: 1 },
  small: { fontSize: 12, lineHeight: 15 },
  bold: { fontFamily: 'Viral-Black', color: 'white' },
});
