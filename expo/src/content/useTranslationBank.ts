import bank from './translationBank';

// Installed builds always include the complete offline deck.
export function useTranslationBank() {
  return { bank, failed: false, retry: () => {} };
}
