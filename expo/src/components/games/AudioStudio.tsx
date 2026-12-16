import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { isWeb } from '@/src/utils/platform';

type Props = {
  children: React.ReactNode;
  testID: string;
  onHeight: (height: number) => void;
  dragging?: boolean;
  teal?: boolean;
};

const bars = [6, 42, 14, 10, 24, 16, 36, 50, 24, 10, 18, 38, 22, 8, 16, 29, 42, 33, 13, 21, 38, 50, 25, 12, 7, 22, 27, 48, 16, 11, 26, 38, 45, 19, 10, 18, 34, 46, 26, 11];

// Decorative, fixed pattern. It must not reveal the hidden pitch.
export function StudioWave({ color, height, idle = false }: { color: string; height: number; idle?: boolean }) {
  return <View aria-hidden style={[studio.wave, { height }]}>
    {bars.map((bar, i) => <View key={i} style={{ backgroundColor: color, width: 4, borderRadius: 3, height: idle ? 5 : bar * height / 50 }} />)}
  </View>;
}

// Measure the space left by the game header and safe area, including on rotation.
export function AudioStudio({ children, testID, onHeight, dragging, teal }: Props) {
  return (
    <LinearGradient colors={isWeb ? ['#0B0E16', '#0B0E16'] : teal ? ['#112731', '#10111F', '#10111F'] : ['#191A33', '#10111F', '#10111F']} style={{ flex: 1 }}>
      <ScrollView testID={testID} scrollEnabled={!dragging} bounces={false}
        onLayout={event => onHeight(event.nativeEvent.layout.height)}
        contentContainerStyle={studio.container}>
        <View style={[studio.column, !teal && { gap: 10 }]}>{children}</View>
      </ScrollView>
    </LinearGradient>
  );
}

export const studio = StyleSheet.create({
  wave: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', width: '100%' },
  container: { flexGrow: 1, paddingVertical: 12, paddingHorizontal: 16, justifyContent: 'center' },
  column: { alignSelf: 'center', width: '100%', maxWidth: 460, gap: 14 },
  row: { flexDirection: 'row', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { color: '#FFFFFF', fontFamily: 'Viral-Black', fontSize: 25 },
  hint: { color: '#C0C4DF', fontSize: 14, lineHeight: 19 },
  panel: { backgroundColor: '#1C1E32', borderRadius: 23, padding: 16, borderColor: '#35384F', borderWidth: 1, gap: 10 },
  secondary: { flex: 1, minHeight: 48, borderRadius: 16, backgroundColor: '#2B2D45', paddingHorizontal: 6,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  label: { fontSize: 14, fontWeight: '700', textAlign: 'center', color: '#FFF', flexShrink: 1 },
  disabled: { opacity: 0.45 },
});
