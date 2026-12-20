import { discussionTranslations } from './openDiscussions';
import original from './cardTranslations.json';
import { conversationTranslations } from './conversationCards';

const translations: Record<string, Record<string, string>> = { ...original, ...conversationTranslations, ...discussionTranslations };
export default translations;
