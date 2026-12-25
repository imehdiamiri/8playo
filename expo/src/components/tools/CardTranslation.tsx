import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform, useWindowDimensions } from 'react-native';
import { WebDesign } from '@/src/theme/WebDesign';
import { useTranslationBank } from '@/src/content/useTranslationBank';

export const CARD_LANGUAGES = [
  { code: 'fa', label: 'فارسی', rtl: true },
  { code: 'tr', label: 'Türkçe', rtl: false },
  { code: 'de', label: 'Deutsch', rtl: false },
  { code: 'fr', label: 'Français', rtl: false },
  { code: 'ar', label: 'العربية', rtl: true },
] as const;
export type CardLanguage = typeof CARD_LANGUAGES[number]['code'];

export function CardLanguageButtons({ selected, onSelect, active = true }: { selected: CardLanguage | null; onSelect: (language: CardLanguage | null) => void; active?: boolean }) {
  const { width } = useWindowDimensions();
  const narrow = Platform.OS === 'web' && width < 360;
  return <View style={styles.languages}>
    {CARD_LANGUAGES.map(language => <Pressable key={language.code}
      testID={active ? `card-language-${language.code}` : undefined} accessibilityRole="radio"
      disabled={!active} focusable={active} tabIndex={active ? 0 : -1}
      accessibilityLabel={`Translate to ${language.label}`} accessibilityState={{ checked: selected === language.code }}
      onPress={() => onSelect(selected === language.code ? null : language.code)}
      style={[styles.language, selected === language.code && styles.selected]}>
      <Text style={[styles.label, selected === language.code && styles.selectedLabel, language.code === 'fa' && styles.persian]}>
        {narrow && !language.rtl ? language.code.toUpperCase() : language.label}
      </Text>
    </Pressable>)}
  </View>;
}
export function CardTranslationText({ cardId, language, active = true, compact = false }: { cardId: string; language: CardLanguage | null; active?: boolean; compact?: boolean }) {
  const { bank, failed, retry } = useTranslationBank();
  if (!language) return null;
  if (failed) return <Pressable accessibilityRole="button" disabled={!active} onPress={retry}
    testID={active ? 'retry-card-translation' : undefined} style={[styles.translation, { minHeight: 48 }]}>
    <Text style={styles.text}>Translations unavailable. Tap to retry.</Text>
  </Pressable>;
  const text = bank?.[cardId]?.[language];
  const rtl = CARD_LANGUAGES.find(l => l.code === language)?.rtl;
  return <View style={[styles.translation, compact && { marginTop: 8, paddingTop: 8 }]}>
    <Text testID={active ? 'card-translation-text' : undefined} accessibilityLiveRegion={active ? 'polite' : 'none'}
      style={[styles.text, compact && { fontSize: 16, lineHeight: 23 }, { writingDirection: text && rtl ? 'rtl' : 'ltr' },
        !!text && language === 'fa' && styles.persian]}>
      {text || (bank ? 'Translations are available for built-in cards only.' : 'Loading translation…')}
    </Text>
  </View>;
}
const styles = StyleSheet.create({
  // Use the same face on the always-visible label, the front and the card underneath.
  // Loading a different weight on the first swipe can change the number of lines.
  persian: Platform.OS === 'web' ? { fontFamily: 'Vazir', fontWeight: '400', direction: 'rtl' } : {},
  languages: { zIndex: 3, flexDirection: 'row', paddingHorizontal: Platform.OS === 'web' ? 3 : 8, gap: Platform.OS === 'web' ? 2 : 3, paddingBottom: 8 },
  language: { flex: 1, minHeight: Platform.OS === 'web' ? WebDesign.touchSize : 44, justifyContent: 'center', alignItems: 'center', borderRadius: 10, backgroundColor: '#ECEEF2', paddingHorizontal: 2 },
  selected: { backgroundColor: '#1C293D' },
  label: { color: '#354052', fontSize: 11, fontWeight: '600', textAlign: 'center' },
  selectedLabel: { color: 'white' },
  translation: { marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderColor: '#D5DAE2', width: '100%' },
  text: { color: '#334155', fontSize: 18, lineHeight: 28, textAlign: 'center' },
});
