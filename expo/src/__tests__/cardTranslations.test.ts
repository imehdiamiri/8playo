import { ALL_CARDS } from '../models/CardModels';
import translations from '../content/translationBank';
import { CONVERSATION_CARDS, conversationTranslations } from '../content/conversationCards';
import packs from '../content/conversationPacks.json';
import corrections from '../content/cardTranslationCorrections.json';
import { RELATIONSHIP_PERSIAN } from '../content/relationshipPersian';

const bank = translations as Record<string, Record<string, string>>;
const languages = ['ar', 'de', 'fa', 'fr', 'tr'];
test('the 1,000 new cards have complete matching rows and distinct text in every language', () => {
  expect(CONVERSATION_CARDS).toHaveLength(1000);
  for (const pack of packs) {
    expect(pack.rows).toHaveLength(20);
    for (const row of pack.rows) {
      expect(row).toHaveLength(6);
      expect(row.every(value => value.trim().length > 0)).toBe(true);
    }
  }
  for (const [topic, count] of Object.entries({ psychology: 200, relationships: 200, pantomime: 100, speech: 100 })) {
    expect(CONVERSATION_CARDS.filter(c => c.subtype === topic)).toHaveLength(count);
  }
  for (const lang of ['en', ...languages]) {
    const texts = ALL_CARDS.map(c => (lang === 'en' ? c.text : bank[c.id][lang]).toLowerCase().replace(/[^\p{L}\d]/gu, ''));
    expect(new Set(texts).size).toBe(ALL_CARDS.length);
  }
  expect(bank['deck26-mind-1-1'].fa).toBe('پیامت رو دیروز دیدن و هنوز جوابی نیومده. تو پنج ثانیهٔ اول ذهنت چه داستانی می‌سازه؟');
  expect(bank['deck26-trust-1-1'].fa).toBe('دادن رمز گوشی به همدیگه — از کجا به بعد انتخاب تبدیل به فشار می‌شه؟');
});
test('every built-in card has exactly five non-empty offline translations', () => {
  expect(Object.keys(bank).sort()).toEqual(ALL_CARDS.map(c => c.id).sort());
  expect(ALL_CARDS).toHaveLength(3888);
  for (const card of ALL_CARDS) {
    expect(Object.keys(bank[card.id]).sort()).toEqual(languages);
    for (const lang of languages) {
      const value = bank[card.id][lang];
      expect(value.trim().length).toBeGreaterThan(1);
      expect(value).not.toMatch(/__\w+__|<\/s>|undefined|NaN/);
      if (lang === 'fa' || lang === 'ar') expect(value).toMatch(/[\u0600-\u06FF]/);
    }
  }
});

test('every Persian card uses its AI-reviewed English source unit', () => {
  const reviewed = corrections as Record<string, Record<string, string>>;
  for (const card of ALL_CARDS) {
    if (card.id.startsWith('deck26-')) {
      expect(bank[card.id].fa).toBe(conversationTranslations[card.id].fa);
    } else if (card.id.startsWith('relationships-')) {
      const [, , scenario] = card.id.split('-');
      const question = card.text.slice(card.text.indexOf('. ') + 2);
      expect(bank[card.id].fa).toBe(`${RELATIONSHIP_PERSIAN[Number(scenario) - 1]} ${reviewed[question].fa}`);
    } else {
      expect(reviewed[card.text]?.fa).toBeTruthy();
      expect(bank[card.id].fa).toBe(reviewed[card.text].fa);
    }
  }
});

test('Persian preserves the actor, action and comparative question', () => {
  expect(bank['act-12'].fa).toContain('پدربزرگ');
  expect(bank['act-22'].fa).toContain('پَر');
  expect(bank['talk-250'].fa).toBe('آیا پول از خوشبختی مهم‌تر است؟');
  expect(bank['talk-312'].fa).toContain('دیگران را');
  expect(bank['mlt-adv-2'].fa).toContain('کوسه');
  expect(bank['couple-653'].fa).toContain('آهنگِ مخصوص رابطه');
});
test('reviewed discussion questions are present in each translated scenario', () => {
  const question = 'What would a fair compromise look like here?';
  for (const lang of languages) {
    expect(bank['relationships-20260907-1-1'][lang]).toContain(corrections[question][lang as keyof typeof corrections[typeof question]]);
  }
});
