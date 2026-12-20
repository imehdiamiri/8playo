import { navigateCardIndex } from '../utils/cardDeck';
import fs from 'fs';
import path from 'path';
import { ALL_CARDS } from '../models/CardModels';
import { RELATIONSHIP_DISCUSSION_CARDS, RELATIONSHIP_SITUATIONS } from '../content/cardsRelationshipDiscussion';

test('next followed by previous returns to the same card, not a reshuffle', () => {
  expect(navigateCardIndex(navigateCardIndex(7, 20, 'left'), 20, 'right')).toBe(7);
});
test('decorative watermark cannot intercept language buttons', () => {
  const source = fs.readFileSync(path.join(__dirname, '../components/tools/CardsDeckRenderer.tsx'), 'utf8');
  expect(source).toContain('<View pointerEvents="none" style={styles.watermark}>');
});
test('first, last, exhausted and empty decks stay within bounds', () => {
  expect(navigateCardIndex(0, 20, 'right')).toBe(19);
  expect(navigateCardIndex(19, 20, 'left', true)).toBe(0);
  expect(navigateCardIndex(0, 1, 'right')).toBe(0);
  expect(navigateCardIndex(19, 20, 'left')).toBe(20);
  expect(navigateCardIndex(20, 20, 'right')).toBe(19);
  expect(navigateCardIndex(20, 20, 'left')).toBe(20);
  expect(navigateCardIndex(0, 0, 'right')).toBe(0);
});
test('keeps saved legacy prompts separate from the active discussion mix', () => {
  expect(RELATIONSHIP_SITUATIONS).toHaveLength(112);
  expect(RELATIONSHIP_DISCUSSION_CARDS).toHaveLength(672);
  expect(ALL_CARDS).toHaveLength(4008);
  expect(ALL_CARDS.some(c => c.id.startsWith('relationships-'))).toBe(false);
  const fresh = ALL_CARDS.filter(c => c.id.startsWith('discuss-'));
  expect(fresh).toHaveLength(672);
  for (const c of fresh) expect(c.text).not.toMatch(/@|six months from now|this week/i);
  const couple = ALL_CARDS.filter(c => c.category === 'couple');
  expect(couple).toHaveLength(287);
  expect(couple.filter(c => c.id.startsWith('deck26-couple-'))).toHaveLength(76);
  expect(couple.filter(c => c.subtype === 'coupleQuestions')).toHaveLength(96);
  expect(couple.filter(c => c.subtype === 'dynamics')).toHaveLength(96);
  expect(couple.filter(c => c.subtype === 'playful')).toHaveLength(95);
  const talk = ALL_CARDS.filter(c => c.category === 'talk');
  expect(talk).toHaveLength(2453);
  expect(talk.filter(c => c.subtype === 'discussion')).toHaveLength(1000);
  expect(talk.filter(c => c.id.startsWith('deck26-debate-'))).toHaveLength(44);
  const normalized = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
  const previous = new Set(ALL_CARDS.slice(0,2216).map(c => normalized(c.text)));
  for (const c of RELATIONSHIP_DISCUSSION_CARDS) {
    expect(c.subtype).toBe('discussion');
    expect(c.category).toBe('talk');
    expect(c.text.length).toBeLessThan(260);
    expect(previous.has(normalized(c.text))).toBe(false);
    previous.add(normalized(c.text));
  }
});

test('relationship discussions use direct, situation-specific questions', () => {
  const vaguePrompts = [
    'What could someone say to open a useful conversation?',
    'What missing detail could change your opinion?',
    'What small action would show real progress a month later?',
  ];
  for (const card of RELATIONSHIP_DISCUSSION_CARDS) {
    for (const vague of vaguePrompts) expect(card.text).not.toContain(vague);
    expect(card.text).toMatch(/\?$/);
  }
});
