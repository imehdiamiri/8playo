import original from './cardTranslations.json';
import { conversationTranslations } from './conversationCards';

const translations: Record<string, Record<string, string>> = { ...original, ...conversationTranslations };
export default translations;
