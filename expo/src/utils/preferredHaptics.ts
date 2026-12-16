import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '@/src/store/useSettingsStore';

export { ImpactFeedbackStyle, NotificationFeedbackType } from 'expo-haptics';

// Tools already own their sound effects. Keep tactile feedback independent.
async function vibrate(play: () => Promise<void>) {
  if (Platform.OS === 'web' || !useSettingsStore.getState().isVibrationEnabled) return;
  try { await play(); } catch { /* Hardware feedback is optional. */ }
}

export const impactAsync = (style?: Haptics.ImpactFeedbackStyle) =>
  vibrate(() => Haptics.impactAsync(style));
export const notificationAsync = (type?: Haptics.NotificationFeedbackType) =>
  vibrate(() => Haptics.notificationAsync(type));
export const selectionAsync = () => vibrate(() => Haptics.selectionAsync());
