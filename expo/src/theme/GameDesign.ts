import { Platform } from 'react-native';
import { WebDesign } from './WebDesign';

/** Shared game surfaces, interaction sizes and primary-action styling. */
export const GameDesign = {
  background: '#0B0E16', surface: '#171D29', border: '#303A4B',
  text: '#F4F7FC', muted: '#AAB8CD', primary: Platform.OS === 'web' ? WebDesign.primary : '#2465DC',
  radius: 20, buttonRadius: 16, touchSize: Platform.OS === 'web' ? WebDesign.touchSize : 44, contentWidth: 560,
  spacing: { small: 8, medium: 16, large: 24 },
} as const;
