import type { TextStyle } from 'react-native';

/** Web library and gameplay surfaces. Keep a single stroke around each hit area.
 * Native styling stays on its current release until the web review is complete.
 * See DESIGN_GUIDE.md for layout, states, artwork and accessibility rules.
 */
const stroke = 1;
const primary = '#7148D6';
const touchSize = 48;
const numbers: TextStyle = { fontVariant: ['tabular-nums'] };
export const WebDesign = {
  primary, touchSize, numbers,
  success: '#66D4CF',
  error: '#FF6778',
  accent: '#BCA7FF',
  actionGap: 20,
  action: { backgroundColor: primary, borderRadius: 16, minHeight: touchSize },
  panel: { backgroundColor: '#171927', borderRadius: 20, borderWidth: stroke, borderColor: '#393D54' },
  tileOutline: { borderWidth: stroke, borderColor: '#626583' },
  rowOutline: { borderWidth: stroke, borderColor: '#50536D' },
  deckOutline: { borderWidth: stroke, borderColor: '#CFD2DF' },
} as const;
