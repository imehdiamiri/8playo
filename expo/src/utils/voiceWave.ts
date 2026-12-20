export interface VoiceWave {
  peaks: number[];
  seconds: number;
}

export function voiceWave(samples: Float32Array | Int16Array, rate: number, channels = 1): VoiceWave {
  const peaks = Array<number>(64).fill(0);
  let max = samples instanceof Int16Array ? 327 : .01;
  for (let i = 0; i < samples.length; i++) {
    const index = Math.floor(i * peaks.length / samples.length);
    const amplitude = Math.abs(samples[i]);
    if (amplitude > peaks[index]) peaks[index] = amplitude;
    if (amplitude > max) max = amplitude;
  }
  return { peaks: peaks.map(x => Math.sqrt(x / max)), seconds: samples.length / channels / rate };
}

export function webWave(buffer: AudioBuffer | null) {
  if (!buffer) return undefined;
  const data = buffer.getChannelData(0);
  if (buffer.numberOfChannels === 1) return voiceWave(data, buffer.sampleRate);
  const merged = data.slice();
  for (let ch = 1; ch < buffer.numberOfChannels; ch++) {
    const other = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) merged[i] = Math.max(Math.abs(merged[i]), Math.abs(other[i]));
  }
  return voiceWave(merged, buffer.sampleRate);
}

export const seekFraction = (x: number, width: number) =>
  width > 0 ? Math.max(0, Math.min(.999, x / width)) : 0;
