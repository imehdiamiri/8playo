import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';
import { Asset } from 'expo-asset';
import { useSettingsStore } from '../store/useSettingsStore';
import { TOOL_AUDIO_PROFILE, toolTickVolume, type ToolKind, type ToolCue } from './ToolSoundDesign';
import { toolClips as assets } from './ToolClips';
import { AudioManager } from './AudioManager';

let context: AudioContext | undefined;

/** One screen owns its recorded effects, one-shot motions and deferred work. */
export class ToolAudio {
  private players: AudioPlayer[] = [];
  private nodes = new Set<AudioBufferSourceNode>();
  private buffers = new Map<ToolCue, AudioBuffer>();
  private loads = new Map<ToolCue, Promise<AudioBuffer>>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private enabled = false;
  private active = false;
  private startedAt = 0;
  private duration = 1;
  private lastTick = -Infinity;
  private slot = 0;
  private generation = 0;
  private unsubscribe?: () => void;
  constructor(private kind: ToolKind) {}

  prepare() {
    this.enabled = true;
    this.unsubscribe?.();
    this.unsubscribe = useSettingsStore.subscribe(state => {
      if (!state.isSoundEnabled) this.stopSounds();
    });
    if (Platform.OS === 'web') {
      for (const cue of ['tick', 'end'] as const) void this.loadBuffer(cue).catch(() => {});
    } else if (!this.players.length) {
      try {
        // Three voices allow short per-detent tails without restarting another voice.
        this.players = [0, 0, 0, 1].map(index => createAudioPlayer(assets[this.kind][index]));
      } catch { this.players.forEach(player => player.remove()); this.players = []; }
    }
  }

  begin(durationMs = 1000) {
    this.stopSounds();
    this.active = true;
    this.duration = Math.max(1, durationMs);
    this.startedAt = Date.now();
    this.lastTick = Date.now();
    this.cue('tick', TOOL_AUDIO_PROFILE[this.kind].volume); // Synchronous user gesture also unlocks mobile-browser audio.
  }

  tick() {
    const profile = TOOL_AUDIO_PROFILE[this.kind];
    const now = Date.now();
    if (!this.active || !profile.repeated || now - this.lastTick < profile.interval) return;
    const elapsed = now - this.startedAt;
    // The last detent can share a frame with the landing. Let the catch play alone.
    if (Platform.OS === 'web' && this.kind === 'wheel' && elapsed >= this.duration - profile.interval) return;
    this.lastTick = now;
    this.cue('tick', profile.volume * toolTickVolume(elapsed / this.duration));
  }

  finish() {
    if (!this.active) return;
    this.active = false;
    this.stopSounds();
    this.cue('end', TOOL_AUDIO_PROFILE[this.kind].endVolume);
  }

  cue(cue?: ToolCue, volume = TOOL_AUDIO_PROFILE[this.kind].volume) {
    if (!this.enabled || !useSettingsStore.getState().isSoundEnabled) return;
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined' || document.hidden) return;
      // Editing a count or preset should never trigger the full motion recording.
      if (!cue) { void AudioManager.play('buttonTap', 0.55); return; }
      const requestedAt = Date.now();
      try {
        const AudioCtor = window.AudioContext ?? (window as any).webkitAudioContext;
        if (!AudioCtor) return;
        context ??= new AudioCtor();
        const ctx = context!;
        // Must be called during the initiating gesture, not after awaiting a fetch.
        void ctx.resume().catch(() => {});
        const generation = this.generation;
        const play = (buffer: AudioBuffer) => {
          if (!this.enabled || generation !== this.generation || document.hidden || !useSettingsStore.getState().isSoundEnabled) return;
          // Keep physical impacts in sync even if the first download was late.
          const offset = Math.max(0, Date.now() - requestedAt) / 1000;
          if (offset >= buffer.duration || (offset > 0.12 && buffer.duration < 1)) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          source.loop = false;
          gain.gain.value = volume;
          source.connect(gain).connect(ctx.destination);
          this.nodes.add(source);
          source.onended = () => { this.nodes.delete(source); source.disconnect(); gain.disconnect(); };
          source.start(0, offset);
        };
        const buffer = this.buffers.get(cue);
        if (buffer) play(buffer);
        else void this.loadBuffer(cue).then(play).catch(() => {});
      } catch { /* Audio support must never block a tool. */ }
    } else {
      const player = this.players[cue === 'end' ? 3 : this.slot++ % 3];
      if (!player?.isLoaded) return;
      const generation = this.generation;
      player.loop = false;
      player.volume = volume;
      void player.seekTo(0).then(() => {
        if (this.enabled && generation === this.generation && useSettingsStore.getState().isSoundEnabled) player.play();
      }).catch(() => {});
    }
  }

  private loadBuffer(cue: ToolCue): Promise<AudioBuffer> {
    const existing = this.loads.get(cue);
    if (existing) return existing;
    const promise = (async () => {
      const AudioCtor = window.AudioContext ?? (window as any).webkitAudioContext;
      if (!AudioCtor) throw new Error('Web Audio unavailable');
      context ??= new AudioCtor();
      const asset = Asset.fromModule(assets[this.kind][cue === 'end' ? 1 : 0]);
      const response = await fetch(asset.uri);
      if (!response.ok) throw new Error('Tool sound unavailable');
      const buffer = await context!.decodeAudioData(await response.arrayBuffer());
      if (this.enabled) this.buffers.set(cue, buffer);
      return buffer;
    })();
    this.loads.set(cue, promise);
    void promise.catch(() => this.loads.delete(cue));
    return promise;
  }

  later(callback: () => void, delay: number) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (this.enabled) callback();
    }, delay);
    this.timers.add(timer);
    return timer;
  }

  stopSounds() {
    this.generation++;
    this.nodes.forEach(source => { try { source.stop(); source.disconnect(); } catch {} });
    this.nodes.clear();
    this.players.forEach(player => { try { player.pause(); } catch {} });
  }

  cancel() { this.active = false; this.stopSounds(); }
  dispose() {
    this.enabled = false;
    this.cancel();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.unsubscribe?.();
    this.players.forEach(player => { try { player.remove(); } catch {} });
    this.players = [];
    this.buffers.clear();
    this.loads.clear();
  }
}
