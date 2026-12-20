/** Original short, event-driven cues. No ambient loops or rhythm hints during play. */
export const GAME_SOUND_FILES = {
  tileFlip: 'tile_flip', match: 'match', wrong: 'wrong', countdown: 'countdown',
  countdownFinal: 'countdown_final', success: 'success', fail: 'fail',
  bottleSpin: 'bottle_spin', buttonTap: 'button_tap', phaseChange: 'phase_change',
  scoreUp: 'score_up', gameOver: 'game_over', wheelSpin: 'wheel_spin', wheelWin: 'wheel_win',
  fingerDown: 'finger_down', fingerThree: 'finger_three', fingerTwo: 'finger_two',
  fingerOne: 'finger_one', fingerGo: 'finger_go',
} as const;
export type GameSoundId = keyof typeof GAME_SOUND_FILES | 'takeSaved' | 'cardSlide' | 'deckFlick' | 'drumHit';
export const GAME_SAMPLE_RATE = 22050;

// Each instrument describes the resonances of one material. Tuples are
// frequency multiplier, relative strength and decay time (seconds).
const materials = {
  felt: [[1, 1, .040], [2.01, .23, .026], [3.02, .12, .017]],
  wood: [[1, 1, .042], [2.76, .41, .018], [4.08, .16, .010]],
  glass: [[1, 1, .080], [2.32, .20, .045], [3.58, .09, .025]],
  mallet: [[1, 1, .069], [2, .29, .036], [4.02, .32, .019]],
  switch: [[1, 1, .019], [1.48, .64, .014], [3.21, .35, .009]],
  string: [[1, 1, .082], [2.003, .45, .039], [3, .22, .025], [4.01, .08, .020]],
} as const;
type Voice = readonly [keyof typeof materials, number];
export const GAME_VOICES: Record<string, Voice> = {
  reverse_singing: ['string', 329.63], guess_the_seconds: ['switch', 587.33],
  imposter: ['felt', 293.66], memory_grid: ['wood', 440],
  reaction_time: ['mallet', 523.25], eye_sight: ['glass', 493.88],
  drum_challenge: ['wood', 196], color_match: ['glass', 392],
  sound_match: ['string', 440], memory_path: ['wood', 349.23],
  tap_in_order: ['mallet', 392], color_trap: ['felt', 554.37],
  draw_rush: ['wood', 493.88], spin_bottle: ['glass', 587.33],
  finger_count: ['mallet', 493.88],
  mind_sync: ['glass', 440], wrong_answers_only: ['wood', 392], secret_mission: ['felt', 349.23],
  pass_guess: ['string', 392], ten_tangle: ['mallet', 329.63],
};

// Semitone intervals, spacing and tail. Keep frequent actions short and quiet.
const patterns: Record<GameSoundId, [number[], number, number]> = {
  buttonTap: [[0], 0, .082], tileFlip: [[0, 7], .032, .099],
  match: [[0, 7], .055, .176], scoreUp: [[7, 12], .042, .125],
  wrong: [[-3, -7], .069, .126], fail: [[0, -5, -7], .082, .18],
  countdown: [[5], 0, .093], countdownFinal: [[12], 0, .187],
  // Finger Count climbs C–E–G, then lands on a bright octave with a fifth.
  fingerDown: [[-8], 0, .084], fingerThree: [[1], 0, .112],
  fingerTwo: [[5], 0, .112], fingerOne: [[8], 0, .112],
  fingerGo: [[13, 8], .016, .192],
  success: [[0, 4, 7], .074, .225], wheelWin: [[0, 7, 12, 16], .066, .24],
  phaseChange: [[-5, 0], .063, .145], gameOver: [[7, 4, 0], .078, .216],
  bottleSpin: [[0, 7], .084, .238], wheelSpin: [[0], 0, .074],
  deckFlick: [[], 0, .105],
  takeSaved: [[7, 12], .046, .141], cardSlide: [[-7], 0, .163],
  drumHit: [[0], 0, .32],
};

export function synthesizeGameCue(id: GameSoundId, scene = ''): Float32Array {
  // The native WAV generator has no active scene. Use the same tuning as web.
  const finger = id.startsWith('finger');
  const [material, root] = GAME_VOICES[finger ? 'finger_count' : scene] ?? ['felt', 466.16];
  const [notes, step, tail] = patterns[id];
  const length = Math.ceil(((notes.length - 1) * step + tail) * GAME_SAMPLE_RATE);
  const samples = new Float32Array(length);
  const dry = id === 'buttonTap' || id === 'countdown' || id === 'wheelSpin'
    || (finger && id !== 'fingerGo');
  const flick = id === 'deckFlick';
  const paper = flick || id === 'cardSlide' || id === 'tileFlip';
  const modes = materials[id === 'fingerGo' ? 'glass' : paper ? 'wood' : material];
  const tau = Math.PI * 2;
  for (const [index, note] of notes.entries()) {
    const start = Math.round(index * step * GAME_SAMPLE_RATE);
    const hz = root * 2 ** (note / 12);
    const level = index === 0 ? 1 : .84;
    for (let i = start; i < length; i++) {
      const t = (i - start) / GAME_SAMPLE_RATE;
      const attack = Math.min(1, t / (dry ? .0015 : .003));
      if (id === 'fingerDown') {
        // Soft bubble with a quick downward glide, below the first countdown note.
        const pop = tau * (hz * t + .86 * (1 - Math.exp(-t / .012)));
        samples[i] = attack * Math.exp(-t / .023) * (Math.sin(pop) + .18 * Math.sin(2 * pop));
        continue;
      }
      if (id === 'drumHit') {
        // The head drops rapidly into a resonant body. The short rim transient
        // keeps the hit audible on phone speakers without raising the bass.
        const phase = tau * (105 * t + 3.4 * (1 - Math.exp(-t / .023)));
        samples[i] = attack * (Math.sin(phase) * Math.exp(-t / .074)
          + .56 * Math.sin(phase * 1.59) * Math.exp(-t / .045)
          + .32 * Math.sin(tau * 735 * t) * Math.exp(-t / .009));
        continue;
      }
      const phase = tau * hz * t;
      const decay = dry ? t * 2.2 : t;
      let tone = 0;
      for (const [ratio, strength, release] of modes) {
        tone += Math.sin(phase * ratio) * strength * Math.exp(-decay / release);
      }
      samples[i] += tone * attack * level * (paper ? .22 : 1);
    }
  }

  // Seeded, band-limited brushes soften the card edge, bottle roll and drum skin.
  const brush = paper || id === 'bottleSpin' || id === 'drumHit' || id === 'takeSaved';
  let seed = 137, fast = 0, slow = 0, peak = 0;
  for (let i = 0; i < length; i++) {
    if (brush) {
      const t = i / GAME_SAMPLE_RATE;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      fast += (flick ? .16 : .45) * (seed / 0x80000000 - 1 - fast);
      slow += (flick ? .04 : .08) * (fast - slow);
      const envelope = paper || id === 'bottleSpin'
        ? Math.sin(Math.PI * i / length) ** 2 * (paper ? .65 : .27)
        : Math.min(1, t / .001) * Math.exp(-t / .014) * .6;
      samples[i] += (fast - slow) * envelope;
    }
    samples[i] *= Math.min(1, (length - 1 - i) / (GAME_SAMPLE_RATE * .018));
    peak = Math.max(peak, Math.abs(samples[i]));
  }
  const target = flick ? .32 : dry ? .39 : paper ? .48 : .73;
  for (let i = 0; i < length; i++) samples[i] *= target / (peak || 1);
  return samples;
}
