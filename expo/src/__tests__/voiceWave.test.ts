import { voiceWave, seekFraction, webWave } from '../utils/voiceWave';

test('silent regions and a peak on the second channel retain their time', () => {
  const silence = new Float32Array(128);
  const right = silence.slice();
  right[22] = -.85;
  const wave = webWave({ numberOfChannels: 2, sampleRate: 64,
    getChannelData: (i: number) => i ? right : silence } as AudioBuffer)!;
  expect(wave.seconds).toBe(2);
  expect(wave.peaks[11]).toBe(1);
  expect(wave.peaks.filter(Boolean)).toHaveLength(1);
  expect(voiceWave(new Int16Array(128), 64).peaks.every(x => x === 0)).toBe(true);
  expect(seekFraction(-10, 200)).toBe(0);
  expect(seekFraction(40, 200)).toBe(.2);
  expect(seekFraction(300, 200)).toBeLessThan(1);
});
