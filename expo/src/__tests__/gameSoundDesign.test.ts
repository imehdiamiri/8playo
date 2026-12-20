import { GAME_SOUND_FILES, GAME_SAMPLE_RATE, GAME_VOICES, type GameSoundId, synthesizeGameCue } from '../services/GameSoundDesign';
import { Games } from '../models/AppModels';

jest.mock('react-native', () => ({ Platform: { OS: 'web' } }));

test('all games have an individual instrument and tuning', () => {
  expect(Object.keys(GAME_VOICES).sort()).toEqual(Object.values(Games).map(game => game.id).sort());
  const cues = Object.keys(GAME_VOICES).map(id => synthesizeGameCue('match', id));
  expect(new Set(cues.map(samples => samples.slice(0, 10).join(','))).size).toBe(cues.length);
});

test('web cues are reproducible, bounded, and fade to silence', () => {
  const ids = [...Object.keys(GAME_SOUND_FILES), 'cardSlide', 'deckFlick', 'drumHit', 'takeSaved'] as GameSoundId[];
  for (const scene of Object.keys(GAME_VOICES)) {
    for (const id of ids) {
      const samples = synthesizeGameCue(id, scene);
      expect(samples.length).toBeLessThan(GAME_SAMPLE_RATE / 2);
      expect(samples[0]).toBe(0);
      expect(Math.abs(samples[samples.length - 1])).toBe(0);
      expect(samples.every(value => Number.isFinite(value) && Math.abs(value) < .8)).toBe(true);
      expect(samples.some(value => Math.abs(value) > .2)).toBe(true);
    }
  }
  expect(synthesizeGameCue('drumHit')).toEqual(synthesizeGameCue('drumHit'));
});
test.each(Object.keys(GAME_SOUND_FILES) as (keyof typeof GAME_SOUND_FILES)[])('%s is short, bounded, original event audio', id => {
  const pcm = synthesizeGameCue(id);
  expect(pcm.length / GAME_SAMPLE_RATE).toBeLessThan(0.5);
  expect(pcm.every(x => Number.isFinite(x) && Math.abs(x) <= 0.8)).toBe(true);
  expect(pcm.some(x => Math.abs(x) > 0.02)).toBe(true);
  expect(Math.abs(pcm[pcm.length - 1])).toBeLessThan(0.001);
});
test('flip, match and mismatch have distinct waveforms', () => {
  expect(Array.from(synthesizeGameCue('tileFlip'))).not.toEqual(Array.from(synthesizeGameCue('match')));
  expect(Array.from(synthesizeGameCue('match'))).not.toEqual(Array.from(synthesizeGameCue('wrong')));
});

test('deck swipe is softer and shorter than game card feedback', () => {
  const flick = synthesizeGameCue('deckFlick');
  const slide = synthesizeGameCue('cardSlide');
  expect(flick.length).toBeLessThan(slide.length);
  expect(Math.max(...flick.map(Math.abs)) * .24).toBeLessThan(Math.max(...slide.map(Math.abs)) * .58 / 3);
});
