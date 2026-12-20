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
  const parts = deck.map(card => /^(deck26-[a-z]+|discuss-[a-z]+|relationships-20260907)-(\d+)-(\d+)$/.exec(card.id));
  for (let i = 1; i < deck.length; i++) {
    if (!parts[i]) continue;
    for (let j = i; j < Math.min(i + 32, deck.length); j++) {
      const next = parts[j];
      let similar = false;
      for (let k = i - 1; next && k >= Math.max(0, i - (next[1].startsWith('discuss-') ? 32 : 3)); k--) {
        const last = parts[k];
        if (last && last[1] === next[1] && (i - k <= 2 && next[1].startsWith('discuss-') || last[2] === next[2] || last[3] === next[3])) {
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

/** Remember IDs only. Serialize storage writes and deals, including rapid reopens. */
export class CardDeckPicker {
  private history = new Map<string, string[]>();
  private queue: Promise<unknown> = Promise.resolve();
  constructor(private storage: Storage, private random = Math.random) {}

  private async remember(key: string, id: string) {
    const ids = this.history.get(key) || [];
    if (ids[0] === id) return;
    const updated = [id, ...ids.filter(item => item !== id)].slice(0, 64);
    this.history.set(key, updated);
    try { await this.storage.setItem('cards-recent-v2:' + key, JSON.stringify(updated)); }
    catch { /* Keep session history if storage is unavailable. */ }
  }

  seen(key: string, id: string) {
    this.queue = this.queue.then(() => this.remember(key, id));
    return this.queue;
  }

  open<T extends Identified>(key: string, cards: readonly T[], avoid?: string): Promise<T[]> {
    const task = this.queue.then(async () => {
      if (!this.history.has(key)) {
        let ids: string[] = [];
        try {
          const saved = JSON.parse(await this.storage.getItem('cards-recent-v2:' + key) || '[]');
          if (Array.isArray(saved)) ids = saved.filter(item => typeof item === 'string');
        } catch { /* Optional storage. */ }
        this.history.set(key, ids);
      }
      const ids = this.history.get(key) || [];
      const recent = new Set((avoid ? [avoid, ...ids.filter(id => id !== avoid)] : ids)
        .slice(0, Math.min(64, Math.max(0, cards.length - 1))));
      const fresh: T[] = [];
      const repeats: T[] = [];
      for (const card of shuffled(cards, this.random)) {
        (recent.has(card.id) ? repeats : fresh).push(card);
      }
      // Leave both ends fresh: a right swipe from the opener visits the tail.
      fresh.splice(Math.ceil(fresh.length * 0.75), 0, ...repeats);
      spacePrompts(fresh);
      if (fresh[0]) await this.remember(key, fresh[0].id);
      return fresh;
    });
    this.queue = task.catch(() => {});
    return task;
  }
}
