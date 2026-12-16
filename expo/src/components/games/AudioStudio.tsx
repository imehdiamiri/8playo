import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type Props = {
  children: React.ReactNode;
  testID: string;
  onHeight: (height: number) => void;
  dragging?: boolean;
  teal?: boolean;
};

// Measure the space left by the game header and safe area, including on rotation.
export function AudioStudio({ children, testID, onHeight, dragging, teal }: Props) {
  return (
    <LinearGradient colors={teal ? ['#112731', '#10111F', '#10111F'] : ['#191A33', '#10111F', '#10111F']} style={{ flex: 1 }}>
      <ScrollView testID={testID} scrollEnabled={!dragging} bounces={false}
        onLayout={event => onHeight(event.nativeEvent.layout.height)}
        contentContainerStyle={studio.container}>
        <View style={[studio.column, !teal && { gap: 10 }]}>{children}</View>
      </ScrollView>
    </LinearGradient>
  );
}

export const studio = StyleSheet.create({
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
