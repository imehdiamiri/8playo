import { stretchVoice } from './stretchVoice';
import { getWebAudioContext } from './browserMediaAdapter';
import { setBrowserAudioSession } from './browserAudioSession';
import { normalizeVoiceChannels } from './voiceGain';

/** Recording playback uses the PCM buffers already decoded at Stop.
 * It does not depend on a detached HTMLAudioElement accepting a blob URL.
 * Keep each take separately: starting the mimic must not replace the source.
 */
export class BrowserRecordingPlayback {
  private buffers = new Map<string, AudioBuffer>();
  private slowBuffers = new Map<string, AudioBuffer>();
  private source: AudioBufferSourceNode | null = null;
  private generation = 0;
  private clock?: () => number;
  progress() { return this.clock?.() ?? 0; }
  constructor(private getContext: () => AudioContext | null = getWebAudioContext) {}

  remember(uri: string, buffer: AudioBuffer | null) {
    if (buffer) { this.buffers.set(uri, buffer); this.slowBuffers.delete(uri); }
  }
  forget(uri: string) { this.buffers.delete(uri); this.slowBuffers.delete(uri); }

  async play(uri: string, rate = 1, onEnded?: () => void, fraction = 0): Promise<boolean> {
    this.stop();
    const generation = this.generation;
    setBrowserAudioSession('playback');
    const ctx = this.getContext();
    if (!ctx) throw new Error('Audio playback is not available in this browser.');
    // Called directly from the Play gesture, before any fetch/decode await (Safari).
    if (ctx.state === 'suspended') await ctx.resume();
    if (generation !== this.generation) return false;
    let buffer = this.buffers.get(uri);
    if (!buffer) {
      const response = await fetch(uri);
      if (!response.ok) throw new Error('The recording could not be loaded. Please try recording again.');
      buffer = await ctx.decodeAudioData(await response.arrayBuffer());
      if (generation !== this.generation) return false;
      normalizeVoiceChannels(Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer!.getChannelData(index)), buffer.sampleRate);
      this.buffers.set(uri, buffer);
    }
    if (rate === 0.5) {
      let slow = this.slowBuffers.get(uri);
      if (!slow) {
        const channels = stretchVoice(Array.from({ length: buffer.numberOfChannels }, (_, index) => buffer!.getChannelData(index)), buffer.sampleRate);
        normalizeVoiceChannels(channels, buffer.sampleRate);
        slow = ctx.createBuffer(channels.length, channels[0].length, buffer.sampleRate);
        channels.forEach((channel, index) => slow!.getChannelData(index).set(channel));
        this.slowBuffers.set(uri, slow);
      }
      buffer = slow;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate === 0.5 ? 1 : rate;
    source.connect(ctx.destination);
    source.onended = () => {
      if (this.source !== source) return;
      source.disconnect();
      this.source = null;
      onEnded?.();
    };
    this.source = source;
    const seconds = buffer.duration || buffer.length / buffer.sampleRate;
    const offset = seconds * fraction;
    const start = ctx.currentTime;
    this.clock = () => Math.min(1, (offset + (ctx.currentTime - start) * source.playbackRate.value) / seconds);
    try { source.start(0, offset); }
    catch (error) { this.stop(); throw error; }
    return true;
  }
  stop() {
    this.generation++;
    this.clock = undefined;
    if (this.source) {
      this.source.onended = null;
      try { this.source.stop(); } catch {}
      this.source.disconnect();
      this.source = null;
    }
  }
  clear() { this.stop(); this.buffers.clear(); this.slowBuffers.clear(); }
}
