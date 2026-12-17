import { shuffled } from './shuffle';

interface Identified { id: string }
// Going back from the opener browses the tail without shuffling. Forward
// navigation returns to the opener in that case, but a normal deal still ends.
export function navigateCardIndex(index: number, length: number, direction: 'left' | 'right', fromEnd = false): number {
  if (length <= 0) return 0;
  if (direction === 'right' && index === 0) return length - 1;
  if (direction === 'left' && fromEnd && index === length - 1 && length > 1) return 0;
  return Math.max(0, Math.min(length, index + (direction === 'left' ? 1 : -1)));
}
interface Storage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<unknown>;
}

// Keep whole cards intact, including their translations and favourite IDs.
// In a topic made from situation/question pairs, spread both halves out.
function spacePrompts(deck: Identified[]) {
  const parts = deck.map(card => /^(deck26-[a-z]+|relationships-20260907)-(\d+)-(\d+)$/.exec(card.id));
  for (let i = 1; i < deck.length; i++) {
    if (!parts[i]) continue;
    for (let j = i; j < Math.min(i + 16, deck.length); j++) {
      const next = parts[j];
      let similar = false;
      for (let k = i - 1; next && k >= Math.max(0, i - 3); k--) {
        const last = parts[k];
        if (last && last[1] === next[1] && (last[2] === next[2] || last[3] === next[3])) {
          similar = true;
          break;
        }
      }
      if (!similar) {
        [deck[i], deck[j]] = [deck[j], deck[i]];
        [parts[i], parts[j]] = [parts[j], parts[i]];
        break;
      }
    }
  }
}

/** Shuffle, excluding the previous opener when alternatives exist. */
export function shuffleCardDeck<T extends Identified>(cards: readonly T[], previous = '', random = Math.random): T[] {
  const result = shuffled(cards, random);
  if (result.length > 1 && result[0].id === previous) {
    const index = 1 + Math.floor(random() * (result.length - 1));
    [result[0], result[index]] = [result[index], result[0]];
  }
  spacePrompts(result);
  return result;
}

/** Persist only the last opener, not private custom-card text. Serialize rapid opens. */
export class CardDeckPicker {
  private last = new Map<string, string>();
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private storage: Storage, private random = Math.random) {}

  open<T extends Identified>(key: string, cards: readonly T[], avoid?: string): Promise<T[]> {
    const task = this.queue.then(async () => {
      const storageKey = `cards-opener-v1:${key}`;
      let previous = this.last.get(key) || '';
      if (!this.last.has(key)) {
        try { previous = await this.storage.getItem(storageKey) || ''; } catch { /* Storage is optional. */ }
      }
      const result = shuffleCardDeck(cards, avoid || previous, this.random);
      if (result[0]) {
        this.last.set(key, result[0].id);
        try { await this.storage.setItem(storageKey, result[0].id); } catch { /* Retain in-memory history. */ }
      }
      return result;
    });
    this.queue = task.catch(() => {});
    return task;
  }
}
