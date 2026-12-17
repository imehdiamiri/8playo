import type { PartyCard } from '../models/CardModels';
import packs from './conversationPacks.json';
import discussion from './discussionPrompts.json';
import couple from './couplePrompts.json';

// Append-only rows. The first ten are situations and the next ten are compatible
// follow-ups. Their one-based positions are part of saved/favourite card IDs.
const languages = ['en', 'fa', 'tr', 'de', 'fr', 'ar'] as const;
const why = [' Why?', ' چرا؟', ' Neden?', ' Warum?', ' Pourquoi ?', ' لماذا؟'];
const firstChoiceTR = ['mı', 'mi', 'mu', 'mı', 'mi', 'mı', 'mı', 'mı', 'mı', 'mı'];
const headings = new Set(['feel', 'trust', 'memory', 'truth']);

export const CONVERSATION_CARDS: PartyCard[] = [];
export const conversationTranslations: Record<string, Record<string, string>> = {};
export const DISCUSSION_CARDS: PartyCard[] = discussion.map(([text, fa, tr, de, fr, ar], index) => {
  const id = 'deck26-debate-' + (index + 1);
  conversationTranslations[id] = { fa, tr, de, fr, ar };
  return {
    id, text, category: 'talk' as PartyCard['category'],
    subtype: 'discussion' as PartyCard['subtype'], isSpicy: false,
  };
});

export const COUPLE_CARDS: PartyCard[] = Object.entries(couple).flatMap(([subtype, rows]) =>
  rows.map(([text, fa, tr, de, fr, ar], index) => {
    const id = `deck26-couple-${subtype}-${index + 1}`;
    conversationTranslations[id] = { fa, tr, de, fr, ar };
    return {
      id, text, category: 'couple' as PartyCard['category'],
      subtype: subtype as PartyCard['subtype'], isSpicy: false,
    };
  })
);

for (const pack of packs) {
  const category = pack.id === 'mime' ? 'act' : pack.id === 'pitch' ? 'challenges' : 'talk';
  const prompts = pack.rows.slice(10);
  pack.rows.slice(0, 10).forEach((scene, i) => {
    prompts.forEach((prompt, j) => {
      const id = `deck26-${pack.id}-${i + 1}-${j + 1}`;
      const localized: Record<string, string> = {};
      languages.forEach((language, index) => {
        const separator = headings.has(pack.id) ? ' — '
          : pack.id === 'choice' && language === 'tr' ? ` ${firstChoiceTR[i]}, ` : ' ';
        localized[language] = scene[index] + separator + prompt[index] + (pack.id === 'choice' ? why[index] : '');
      });
      const { en, ...translations } = localized;
      CONVERSATION_CARDS.push({
        id, category: category as PartyCard['category'], subtype: pack.subtype as PartyCard['subtype'],
        text: en, isSpicy: false,
      });
      conversationTranslations[id] = translations;
    });
  });
}
