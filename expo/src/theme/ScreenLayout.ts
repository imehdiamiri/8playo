import { Platform, StyleSheet } from 'react-native';
import { WebDesign } from './WebDesign';

/** Page widths include the same gutters as their header and footer. */
export const SCREEN_LAYOUT = {
  gutter: 16,
  touchTarget: Platform.OS === 'web' ? WebDesign.touchSize : 44,
  headerSlot: 76,
  form: 680,
  content: 720,
  tools: 680,
  library: 1200,
} as const;

export const screenLayout = StyleSheet.create({
  frame: { width: '100%', alignSelf: 'center', paddingHorizontal: SCREEN_LAYOUT.gutter },
  toolbar: { minHeight: SCREEN_LAYOUT.touchTarget, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  profileTarget: { width: SCREEN_LAYOUT.touchTarget, height: SCREEN_LAYOUT.touchTarget, alignItems: 'center', justifyContent: 'center' },
});
