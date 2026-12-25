import { File } from 'expo-file-system';
import { reversePcmFramesInPlace } from '../utils/pcmWav';
import { slowVoiceWav } from '../utils/slowVoiceWav';

// Each round owns its three temporary files. Never delete unrelated cache entries.
export class NativeVoiceTake {
  private readonly reversed: File;
  private readonly slow: File;
  private disposed = false;
  private slowWrite?: Promise<string>;

  constructor(private readonly original: File) {
    const base = original.uri.replace(/\.wav$/i, '');
    this.reversed = new File(base + '_reversed.wav');
    this.slow = new File(base + '_reversed_slow_pitch_v2.wav');
  }

  get uri() { return this.original.uri; }
  get reversedUri() { return this.reversed.uri; }

  async save(wav: Uint8Array, channels: number) {
    try {
      await this.original.write(wav);
      // The write has completed. Reuse this buffer instead of reading, decoding,
      // copying and encoding a second copy through the JS string bridge.
      reversePcmFramesInPlace(wav, channels);
      await this.reversed.write(wav);
    } catch (error) {
      this.dispose();
      throw error;
    }
  }

  async slowUri() {
    if (this.disposed) throw new Error('Recording discarded');
    return this.slowWrite ??= this.prepareSlow().catch(error => {
      this.slowWrite = undefined;
      throw error;
    });
  }

  private async prepareSlow() {
    const bytes = await this.reversed.bytes();
    if (this.disposed) throw new Error('Recording discarded');
    try {
      await this.slow.write(slowVoiceWav(bytes));
      if (this.disposed) throw new Error('Recording discarded');
      return this.slow.uri;
    } catch (error) {
      this.remove(this.slow);
      throw error;
    }
  }

  private remove(file: File) {
    try { if (file.exists) file.delete(); } catch { /* OS cache may already be gone. */ }
  }

  dispose() {
    this.disposed = true;
    for (const file of [this.original, this.reversed, this.slow]) this.remove(file);
  }
}
