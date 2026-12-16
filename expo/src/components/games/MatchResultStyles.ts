import { StyleSheet } from 'react-native';

// Leave the main action above the fold on short phones. The score and badge can
// wrap independently at large text sizes and MatchStudio remains scrollable.
export const compactResult = StyleSheet.create({
  card: { gap: 12, padding: 0 },
  scoreRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  bubble: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  value: { fontSize: 28, fontVariant: ['tabular-nums'] },
  badge: { marginTop: 0, paddingHorizontal: 8 },
  comparison: { marginVertical: 0 },
  swatch: { height: 88 },
  action: { marginTop: 0, height: 'auto', paddingVertical: 12 },
});

export function matchFeedback(score: number) {
  if (score === 10) return { text: 'PERFECT 10!', color: '#FFD700', icon: 'crown.fill' };
  if (score >= 9) return { text: 'EXCELLENT', color: '#2ECC71', icon: 'sparkles' };
  if (score >= 7) return { text: 'GOOD JOB', color: '#62B8F1', icon: 'checkmark.circle.fill' };
  if (score < 5) return { text: 'TRY AGAIN', color: '#FF8478', icon: 'exclamationmark.triangle.fill' };
  return { text: 'OKAY', color: '#F1C40F', icon: 'circle' };
}
