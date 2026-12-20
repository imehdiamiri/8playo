import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export function BackFace() {
  return <View style={styles.back}>
    <Svg width={22} height={22} viewBox="0 0 24 24">
      <Path d="M20 12H4m7-7-7 7 7 7" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  </View>;
}

export function SkipFace() {
  return <View style={styles.skip}>
    <Text numberOfLines={1} style={styles.label}>Skip</Text>
    <Svg width={15} height={15} viewBox="0 0 20 20">
      <Path d="M3 4v12l9-6Z M15 4h2v12h-2Z" fill="#83C4FF" />
    </Svg>
  </View>;
}

const styles = StyleSheet.create({
  back: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#1E1F30',
    borderWidth: 1, borderColor: '#393D54', alignItems: 'center', justifyContent: 'center',
  },
  skip: {
    height: 36, width: '100%', borderRadius: 18, flexDirection: 'row', gap: 4,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
    backgroundColor: '#12283F', borderColor: '#274F77',
  },
  label: { fontSize: 13, fontWeight: '700', flexShrink: 1, color: '#A9D7FF' },
});
