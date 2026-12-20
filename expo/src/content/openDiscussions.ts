import type { PartyCard } from '../models/CardModels';
import topics from './discussionTopics.json';
import direct from './discussionDirect.json';

// Rows are EN, FA, TR, DE, FR, AR. Keep indices stable for saved favourites.
export const OPEN_DISCUSSIONS: PartyCard[] = [];
export const discussionTranslations: Record<string, Record<string, string>> = {};

function add(id: string, [text, fa, tr, de, fr, ar]: string[]) {
  OPEN_DISCUSSIONS.push({
    id, text, category: 'talk' as PartyCard['category'],
    subtype: 'discussion' as PartyCard['subtype'], isSpicy: false,
  });
  discussionTranslations[id] = { fa, tr, de, fr, ar };
}

for (const { id, subjects, questions } of topics) {
  subjects.forEach((subject, i) => questions.forEach((question, j) => {
    const row = question.map((pattern, lang) =>
      pattern.replace('@', subject[lang]).replace(/^./u, c =>
        lang === 2 ? c.toLocaleUpperCase('tr') : c.toUpperCase()));
    add(`discuss-${id}-${i + 1}-${j + 1}`, row);
  }));
}
direct.forEach((row, i) => add(`discuss-people-${i + 1}`, row));
