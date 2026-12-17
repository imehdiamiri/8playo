import React from 'react';
import { StyleSheet, View } from 'react-native';
import { WebDesign } from '@/src/theme/WebDesign';

// Shared drawing primitives for the web gameplay layouts.
export const play = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, width: '100%' },
  pill: { fontFamily: 'Viral-Bold', color: '#E7E6FF', fontSize: 14, paddingHorizontal: 12,
    paddingVertical: 7, backgroundColor: '#282940', borderRadius: 24, textAlign: 'center' },
  key: { flex: 1, backgroundColor: '#2B324F', minHeight: WebDesign.touchSize, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: 'Viral-Bold', color: '#F4F7FC', fontSize: 17 },
  title: { color: '#F4F7FC', fontFamily: 'Viral-Black', fontSize: 28, textAlign: 'center' },
  card: { backgroundColor: '#1B2034', padding: 16, borderRadius: 22, borderWidth: 1, borderColor: '#383D59', gap: 12 },
});

export function StepTrack({ total, value, color }: { total: number; value: number; color: string }) {
  return <View aria-hidden style={[play.row, { gap: 4 }]}>
    {Array.from({ length: total }, (_, i) =>
      <View key={i} style={{ flex: 1, height: 6, borderRadius: 4, backgroundColor: i < value ? color : '#373858' }} />)}
  </View>;
}
