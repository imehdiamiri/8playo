type Color = { h: number; s: number; b: number };
const frequencies = [261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880];

export function colorTargets(rounds: number, previous: readonly Color[] = [], random = Math.random) {
  return Array.from({ length: rounds }, (_, round) => {
    const h = Math.floor(random() * 360);
    const s = Math.floor(65 + random() * 35);
    const b = Math.floor(55 + random() * 35);
    const old = previous[round];
    return old && old.h === h && old.s === s && old.b === b ? { h: (h + 180) % 360, s, b } : { h, s, b };
  });
}

export function soundTargets(rounds: number, previous: readonly number[] = [], random = Math.random) {
  return Array.from({ length: rounds }, (_, round) => {
    const pool = frequencies.filter(value => value !== previous[round]);
    return pool[Math.floor(random() * pool.length)];
  });
}

export function colorTip(target: Color, guess: Color) {
  const hue = ((target.h - guess.h + 540) % 360) - 180;
  const changes = [
    { name: 'Hue', value: hue, unit: '°', weight: Math.abs(hue) / 180 },
    { name: 'Saturation', value: target.s - guess.s, unit: '%', weight: Math.abs(target.s - guess.s) / 100 },
    { name: 'Brightness', value: target.b - guess.b, unit: '%', weight: Math.abs(target.b - guess.b) / 100 },
  ];
  const biggest = changes.sort((a, b) => b.weight - a.weight)[0];
  const delta = Math.round(biggest.value);
  return delta ? `Biggest difference · ${biggest.name} ${delta > 0 ? '+' : ''}${delta}${biggest.unit}` : 'All three settings match';
}
