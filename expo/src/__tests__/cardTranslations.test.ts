import { RELATIONSHIP_DISCUSSION_CARDS } from '../content/cardsRelationshipDiscussion';
import { discussionTranslations } from '../content/openDiscussions';
import { ALL_CARDS } from '../models/CardModels';
const catalog = [...ALL_CARDS, ...RELATIONSHIP_DISCUSSION_CARDS];
import translations from '../content/translationBank';
import { CONVERSATION_CARDS, conversationTranslations } from '../content/conversationCards';
import packs from '../content/conversationPacks.json';
import corrections from '../content/cardTranslationCorrections.json';
import { RELATIONSHIP_PERSIAN } from '../content/relationshipPersian';
import { PRACTICAL_QUESTIONS } from '../content/cardsRelationshipDiscussion';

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
  expect(bank['deck26-mind-1-1'].fa).toBe('دیروز پیامت رو خوندن، ولی هنوز جواب ندادن. توی پنج ثانیهٔ اول، چه دلیلی برای این اتفاق به ذهنت می‌رسه؟');
  expect(bank['deck26-trust-1-1'].fa).toBe('دادن رمز گوشی به همدیگه — از کجا می‌فهمی یه نفر خودش این کار رو انتخاب کرده یا برای قبول کردنش تحت فشاره؟');
});
test('every built-in card has exactly five non-empty offline translations', () => {
  expect(Object.keys(bank).sort()).toEqual(catalog.map(c => c.id).sort());
  expect(ALL_CARDS).toHaveLength(4008);
  for (const card of catalog) {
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
  for (const card of catalog) {
    if (card.id.startsWith('discuss-')) {
      expect(bank[card.id]).toEqual(discussionTranslations[card.id]);
    } else if (card.id.startsWith('deck26-')) {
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

test('Persian questions make sense outside their deck and practical prompts vary by scenario', () => {
  for (const card of catalog) {
    const { fa } = bank[card.id];
    if (card.category === 'mostLikelyTo') expect(fa).toMatch(/^به نظرت .*کدام‌یک از ما ممکن است .+؟$/);
    if (card.subtype === 'discussion') expect(fa).toMatch(/؟$/);
  }
  const prompts = RELATIONSHIP_PERSIAN.map((scene, i) =>
    bank[`relationships-20260907-${i + 1}-4`].fa.slice(scene.length + 1));
  expect(new Set(prompts).size).toBe(112);
  expect(prompts[63]).toContain('اجاره');
  expect(prompts[79]).toContain('بلاتکلیف');
  expect(bank['deck26-choice-1-1'].fa).toBe('ترجیح می‌دی هفته‌ای چهار روز کار کنی یا دیگه هیچ‌وقت توی صف منتظر نمونی؟ چرا؟');
});

test('Persian preserves the actor, action and comparative question', () => {
  expect(bank['act-12'].fa).toContain('پدربزرگ');
  expect(bank['act-22'].fa).toContain('پَر');
  expect(bank['talk-250'].fa).toBe('آیا پول از خوشبختی مهم‌تر است؟');
  expect(bank['talk-312'].fa).toContain('دیگران را');
  expect(bank['mlt-adv-2'].fa).toContain('کوسه');
  expect(bank['couple-653'].fa).toContain('آهنگِ مخصوص رابطه');
});
test('each situation uses the same reviewed follow-up in all languages', () => {
  expect(new Set(PRACTICAL_QUESTIONS).size).toBe(112);
  const reviewed = corrections as Record<string, Record<string, string>>;
  for (const card of catalog) {
    if (card.category === 'mostLikelyTo') expect(card.text).toMatch(/^Who here is most likely to [a-z].+\?$/);
    if (card.subtype === 'discussion') expect(card.text).toMatch(/\?$/);
    if (!card.id.startsWith('relationships-')) continue;
    const question = card.text.slice(card.text.indexOf('. ') + 2);
    for (const lang of languages) {
      expect(bank[card.id][lang].endsWith(' ' + reviewed[question][lang])).toBe(true);
    }
  }
  expect(PRACTICAL_QUESTIONS[63]).toContain('rent');
  expect(PRACTICAL_QUESTIONS[79]).toContain('person who left');
});
