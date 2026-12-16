/** Shuffle a snapshot, never the session's player list. */
export function shuffled<T>(values: readonly T[], random = Math.random): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function bottleLanding(current: number, target: number, count: number, random = Math.random) {
  const step = 360 / count;
  const jitter = (random() - 0.5) * step * 0.5;
  const delta = ((step * target + jitter - current) % 360 + 360) % 360;
  return current + (10 + Math.floor(random() * 5)) * 360 + delta;
}

export function elapsedMs(start: number, now = performance.now()) {
  return Math.max(0, Math.round(now - start));
}

/** Input is already sorted by each game's own rules. All tie breakers belong in rankKey. */
export function rankedGroups<T extends { rankKey?: readonly number[] }>(sorted: T[]) {
  const groups: Array<{ rank: number; entries: T[] }> = [];
  sorted.forEach((entry, index) => {
    const last = groups[groups.length - 1];
    const key = last?.entries[0].rankKey;
    if (key && entry.rankKey?.length === key.length && key.every((v, i) => v === entry.rankKey?.[i])) {
      last.entries.push(entry);
    } else groups.push({ rank: index + 1, entries: [entry] });
  });
  return groups;
}
