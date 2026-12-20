import { SecondaryPlayerLabel, useGameActivity } from './GameActivity';
import { Colors } from '@/src/theme/Colors';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, Alert, AppState, AppStateStatus } from 'react-native';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { BrowserRecordingPlayback } from '@/src/utils/browserRecordingPlayback';
import { LinearGradient } from 'expo-linear-gradient';
import { RecordingWave } from './RecordingWave';
import { webWave, type VoiceWave } from '@/src/utils/voiceWave';
import { AudioStudio, studio } from './AudioStudio';
import { WebDesign } from '@/src/theme/WebDesign';
import { shareRecording } from '@/src/utils/shareRecording';
import { isWeb } from '@/src/utils/platform';
import { AudioManager } from '@/src/services/AudioManager';
import { WebAudioRecorder, isWebMediaRecorderSupported, revokeWebAudioUrl } from '@/src/utils/browserMediaAdapter';
import { slowVoiceWav } from '@/src/utils/slowVoiceWav';
import { canStartReverseTake } from '@/src/utils/reverseSingingFlow';

// Platform-safe imports
let Audio: any = null;
let FileSystem: any = null;
let FileSystemEncoding: any = { Base64: 'base64', UTF8: 'utf8' };
let Sharing: any = null;

if (Platform.OS !== 'web') {
  try {
    const av = require('@/src/services/GameAudio');
    Audio = av.Audio;
  } catch {}
  try {
    // SDK 54+: legacy API path for readAsStringAsync/writeAsStringAsync/getInfoAsync
    const fs = require('expo-file-system/legacy');
    FileSystem = fs;
    if (fs.EncodingType) {
      FileSystemEncoding = fs.EncodingType;
    }
  } catch {
    try {
      const fs = require('expo-file-system');
      FileSystem = fs;
      if (fs.EncodingType) {
        FileSystemEncoding = fs.EncodingType;
      }
    } catch {}
  }
  try { Sharing = require('expo-sharing'); } catch {}
}

interface Props {
  session: GameSession;
}

const MAX_RECORD_SECONDS = 60;
const WAVEFORM_BARS = [7, 40, 16, 13, 10, 18, 38, 14, 42, 16, 8, 21, 32, 44, 17, 9, 19, 12, 25, 34, 42, 27, 9, 22, 14, 17, 32, 39, 20, 10];

// ─── Audio Reversal (Pure JS, no WebView) ─────────────────

/**
 * Reverses audio data from a recorded file and outputs a WAV.
 * Supports WAV (RIFF/WAVE), CAF (iOS), and raw PCM fallback.
 * Uses native Hermes atob/btoa for performance.
 */
async function reverseAudioFile(inputUri: string): Promise<{ uri: string | null; error?: string }> {
  if (!FileSystem) return { uri: null, error: 'FileSystem not available' };

  try {
    // 1. Read file as base64
    const b64 = await FileSystem.readAsStringAsync(inputUri, {
      encoding: FileSystemEncoding.Base64,
    });
    if (!b64 || b64.length < 100) return { uri: null, error: `File too small (${b64?.length || 0} chars)` };

    // 2. Decode base64 → bytes
    const raw = atob(b64);
    const len = raw.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = raw.charCodeAt(i);

    // 3. Detect format and locate PCM data
    const magic = len > 4 ? String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) : '';
    const wavId = len > 12 ? String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) : '';

    let dataStart = 0;
    let dataLen = 0;
    let sampleRate = 44100;
    let channels = 1;
    let bitDepth = 16;
    let format = 'raw';

    if (magic === 'RIFF' && wavId === 'WAVE') {
      // ── WAV ──
      format = 'wav';
      let off = 12;
      while (off < len - 8) {
        const id = String.fromCharCode(bytes[off], bytes[off+1], bytes[off+2], bytes[off+3]);
        const sz = (bytes[off+4] | (bytes[off+5] << 8) | (bytes[off+6] << 16) | (bytes[off+7] << 24)) >>> 0;
        if (id === 'fmt ' && sz >= 16) {
          channels = bytes[off+10] | (bytes[off+11] << 8);
          sampleRate = (bytes[off+12] | (bytes[off+13] << 8) | (bytes[off+14] << 16) | (bytes[off+15] << 24)) >>> 0;
          bitDepth = bytes[off+22] | (bytes[off+23] << 8);
        } else if (id === 'data') {
          dataStart = off + 8;
          dataLen = Math.min(sz, len - dataStart);
          break;
        }
        off += 8 + sz + (sz % 2);
        if (off <= 12) break;
      }
    } else if (magic === 'caff') {
      // ── CAF (iOS) ──
      format = 'caf';
      let off = 8;
      while (off < len - 12) {
        const id = String.fromCharCode(bytes[off], bytes[off+1], bytes[off+2], bytes[off+3]);
        const szHi = ((bytes[off+4] << 24) | (bytes[off+5] << 16) | (bytes[off+6] << 8) | bytes[off+7]) >>> 0;
        const szLo = ((bytes[off+8] << 24) | (bytes[off+9] << 16) | (bytes[off+10] << 8) | bytes[off+11]) >>> 0;
        const isInf = szHi === 0xFFFFFFFF && szLo === 0xFFFFFFFF;
        const chunkLen = isInf ? (len - off - 12) : szLo;

        if (id === 'desc' && chunkLen >= 32) {
          const d = off + 12;
          // CAF Audio Description: sampleRate(f64) formatID(4) formatFlags(4) bytesPerPacket(4) framesPerPacket(4) channelsPerFrame(4) bitsPerChannel(4)
          try {
            const buf = new ArrayBuffer(8);
            const dv = new DataView(buf);
            for (let i = 0; i < 8; i++) dv.setUint8(i, bytes[d + i]);
            sampleRate = Math.round(dv.getFloat64(0, false));
          } catch {}
          // channelsPerFrame at offset 24, bitsPerChannel at offset 28
          channels = ((bytes[d+24] << 24) | (bytes[d+25] << 16) | (bytes[d+26] << 8) | bytes[d+27]) >>> 0;
          bitDepth = ((bytes[d+28] << 24) | (bytes[d+29] << 16) | (bytes[d+30] << 8) | bytes[d+31]) >>> 0;
        } else if (id === 'data') {
          dataStart = off + 12 + 4; // +4 for editCount
          dataLen = isInf ? (len - dataStart) : Math.max(0, chunkLen - 4);
          dataLen = Math.min(dataLen, len - dataStart);
          break;
        }
        off += 12 + chunkLen;
        if (chunkLen <= 0 && !isInf) break;
      }
    }

    // Raw PCM fallback: if we couldn't find data in any known format,
    // just skip the first 44 bytes (likely a header) and treat rest as PCM
    if (dataLen <= 0) {
      format = 'raw-fallback';
      dataStart = Math.min(44, len);
      dataLen = len - dataStart;
      sampleRate = 44100;
      channels = 1;
      bitDepth = 16;
    }

    // 4. Sanity
    if (channels <= 0) channels = 1;
    if (bitDepth <= 0) bitDepth = 16;
    if (sampleRate <= 0) sampleRate = 44100;
    const blockAlign = channels * (bitDepth / 8);
    if (blockAlign <= 0 || dataLen <= 0 || dataStart >= len) {
      return { uri: null, error: `Bad audio: fmt=${format} magic=${magic} dataStart=${dataStart} dataLen=${dataLen} len=${len}` };
    }
    dataLen = Math.min(dataLen, len - dataStart);

    const rawSize = Math.floor(dataLen / blockAlign) * blockAlign;
    const numSamples = Math.floor(rawSize / blockAlign);
    if (numSamples <= 0) {
      return { uri: null, error: `No samples: fmt=${format} rawSize=${rawSize} blockAlign=${blockAlign}` };
    }

    // 5. Build reversed WAV
    const outLen = 44 + rawSize;
    const out = new Uint8Array(outLen);

    // WAV header
    const s = (o: number, str: string) => { for (let i = 0; i < str.length; i++) out[o+i] = str.charCodeAt(i); };
    const u16 = (o: number, v: number) => { out[o] = v & 0xFF; out[o+1] = (v >> 8) & 0xFF; };
    const u32 = (o: number, v: number) => { out[o] = v & 0xFF; out[o+1] = (v >> 8) & 0xFF; out[o+2] = (v >> 16) & 0xFF; out[o+3] = (v >> 24) & 0xFF; };

    s(0, 'RIFF');
    u32(4, 36 + rawSize);
    s(8, 'WAVE');
    s(12, 'fmt ');
    u32(16, 16);
    u16(20, 1); // PCM
    u16(22, channels);
    u32(24, sampleRate);
    u32(28, sampleRate * blockAlign);
    u16(32, blockAlign);
    u16(34, bitDepth);
    s(36, 'data');
    u32(40, rawSize);

    // Reverse samples
    for (let i = 0; i < numSamples; i++) {
      const src = dataStart + i * blockAlign;
      const dst = 44 + (numSamples - 1 - i) * blockAlign;
      for (let b = 0; b < blockAlign; b++) {
        out[dst + b] = bytes[src + b];
      }
    }

    // 6. Encode to base64 (chunked — CHUNK must be multiple of 3 to avoid padding in middle!)
    let outB64 = '';
    const CHUNK = 24576; // 3 × 8192 — ensures no '=' padding between chunks
    for (let i = 0; i < outLen; i += CHUNK) {
      let bin = '';
      const end = Math.min(i + CHUNK, outLen);
      for (let j = i; j < end; j++) bin += String.fromCharCode(out[j]);
      outB64 += btoa(bin);
    }

    // 7. Write output
    const outputUri = inputUri.replace(/\.[^.]+$/, '_reversed.wav');
    await FileSystem.writeAsStringAsync(outputUri, outB64, {
      encoding: FileSystemEncoding.Base64,
    });

    // 8. Verify
    const info = await FileSystem.getInfoAsync(outputUri);
    if (!info.exists) return { uri: null, error: 'Output file not found after write' };
    return { uri: outputUri };

  } catch (err: any) {
    return { uri: null, error: err?.message || String(err) };
  }
}


// ─── Component ───────────────────────────────────────────

export function ReverseSingingSession({ session }: Props) {
  const p1Name = session.players[0]?.displayName || 'Player 1';
  const p2Name = session.players[1]?.displayName || 'Player 2';

  // Player 1 State
  const [p1Recording, setP1Recording] = useState<any>(null);
  const [p1Uri, setP1Uri] = useState<string | null>(null);
  const [p1ReversedUri, setP1ReversedUri] = useState<string | null>(null);
  const [p1Duration, setP1Duration] = useState(0);
  const [p1Reversing, setP1Reversing] = useState(false);

  // Player 2 State
  const [p2Recording, setP2Recording] = useState<any>(null);
  const [p2Uri, setP2Uri] = useState<string | null>(null);
  const [p2ReversedUri, setP2ReversedUri] = useState<string | null>(null);
  const [p2Duration, setP2Duration] = useState(0);
  const [p2Reversing, setP2Reversing] = useState(false);
  const [captureBusy, setCaptureBusy] = useState(false);
  const captureOperation = useRef(false);
  const mounted = useRef(true);
  const [waves, setWaves] = useState<Record<string, VoiceWave | undefined>>({});
  const [track, setTrack] = useState<{ uri: string; rate: number } | null>(null);
  const playbackGeneration = useRef(0);
  const [shareOpen, setShareOpen] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const soundRef = useRef<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const p1RecRef = useRef<any>(null);
  const p2RecRef = useRef<any>(null);
  const webRecorderRef = useRef<WebAudioRecorder | null>(null);
  const webPlaybackRef = useRef<BrowserRecordingPlayback | null>(null);
  if (!webPlaybackRef.current) webPlaybackRef.current = new BrowserRecordingPlayback();
  const trackedUrlsRef = useRef<Set<string>>(new Set());

  const registerTrackedUrl = (url?: string | null) => {
    if (url && url.startsWith('blob:')) {
      trackedUrlsRef.current.add(url);
    }
  };

  const revokeTrackedUrl = (url?: string | null) => {
    if (url && url.startsWith('blob:')) {
      webPlaybackRef.current?.forget(url);
      if (webRecorderRef.current) webRecorderRef.current.revokeUrl(url);
      else revokeWebAudioUrl(url);
      trackedUrlsRef.current.delete(url);
    }
  };

  const revokeAllTrackedUrls = () => {
    webPlaybackRef.current?.clear();
    for (const url of trackedUrlsRef.current) {
      revokeWebAudioUrl(url);
    }
    trackedUrlsRef.current.clear();
  };

  const p1Locked = !!p1Uri;
  const p2Ready = !!p1ReversedUri && !p1Recording && !p1Reversing;
  useGameActivity(p2Uri ? `${p1Name} & ${p2Name}` : p1Locked ? p2Name : p1Name, p2Uri ? 'result' : p1Locked && !p2Ready ? 'ready' : 'playing');
  const recordingNow = !!p1Recording || !!p2Recording;
  const controlsBusy = captureBusy || recordingNow || p1Reversing || p2Reversing;
  // Persistent source lock applies ONLY to Record. Already-created audio remains
  // playable while another take is being reversed, but not while the mic is live.
  const playbackBlocked = recordingNow || (captureBusy && !p1Reversing && !p2Reversing);

  async function stopPlayback() {
    playbackGeneration.current++;
    webPlaybackRef.current?.stop();
    const previous = soundRef.current;
    soundRef.current = null;
    if (previous) { try { await previous.unloadAsync(); } catch {} }
    setIsPlaying(false);
  }

  async function retryRound() {
    if (captureOperation.current || recordingNow || p1Reversing || p2Reversing) return;
    captureOperation.current = true;
    setCaptureBusy(true);
    try {
      await stopPlayback();
      setShareOpen(false);
      setTrack(null); setWaves({});
      revokeAllTrackedUrls();
      webRecorderRef.current?.revokeAllCreatedUrls();
      setP1Uri(null); setP1ReversedUri(null); setP1Duration(0);
      setP2Uri(null); setP2ReversedUri(null); setP2Duration(0);
      setP1Recording(null); setP2Recording(null);
      setMicError(null);
    } finally { captureOperation.current = false; setCaptureBusy(false); }
  }

  // ── Request mic permission ──
  useEffect(() => {
    if (isWeb) return;
    if (!Audio) return;
    (async () => {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        Alert.alert('Microphone Access Needed', 'Please enable microphone access in Settings.');
      }
    })();
  }, []);

  // ── Recording timer ──
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (p1Recording) {
      interval = setInterval(() => {
        setP1Duration(prev => {
          if (prev >= MAX_RECORD_SECONDS) { stopRecording(1); return prev; }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [p1Recording]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (p2Recording) {
      interval = setInterval(() => {
        setP2Duration(prev => {
          if (prev >= MAX_RECORD_SECONDS) { stopRecording(2); return prev; }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [p2Recording]);

  // ── Stop recording on background ──
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state !== 'active') {
        void stopPlayback();
        if (p1RecRef.current || (isWeb && p1Recording)) stopRecording(1);
        if (p2RecRef.current || (isWeb && p2Recording)) stopRecording(2);
      }
    });
    return () => sub.remove();
  }, [p1Recording, p2Recording]);

  // ── Cleanup on unmount ──
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      playbackGeneration.current++;
      if (p1RecRef.current) try { p1RecRef.current.stopAndUnloadAsync(); } catch {}
      if (p2RecRef.current) try { p2RecRef.current.stopAndUnloadAsync(); } catch {}
      if (soundRef.current) { void soundRef.current.unloadAsync().catch(() => {}); soundRef.current = null; }
      if (webRecorderRef.current) {
        try {
          webRecorderRef.current.cleanup();
          webRecorderRef.current.revokeAllCreatedUrls();
        } catch {}
        webRecorderRef.current = null;
      }
      webPlaybackRef.current?.clear();
      revokeAllTrackedUrls();
    };
  }, []);

  // ── Recording ──
  async function startRecording(player: 1 | 2) {
    if (!canStartReverseTake(player, p1Locked, p2Ready, captureOperation.current || recordingNow || p1Reversing || p2Reversing)) return;
    captureOperation.current = true;
    setCaptureBusy(true);
    try {
    await stopPlayback();
    if (isWeb) {
      AudioManager.stopWebEffects();
      setShareOpen(false);
      if (!isWebMediaRecorderSupported()) {
        setMicError('Microphone recording is not supported in this browser. Please use Chrome, Safari, Firefox, or Edge.');
        return;
      }
      try {
        setMicError(null);
        if (!webRecorderRef.current) {
          webRecorderRef.current = new WebAudioRecorder();
        }
        await webRecorderRef.current.start();
        if (mounted.current) setTrack(null);
        if (!mounted.current) { webRecorderRef.current?.cleanup(); return; }
        if (player === 1) {
          if (p1Uri) revokeTrackedUrl(p1Uri);
          if (p1ReversedUri) revokeTrackedUrl(p1ReversedUri);
          if (p2Uri) revokeTrackedUrl(p2Uri);
          if (p2ReversedUri) revokeTrackedUrl(p2ReversedUri);

          setP1Recording({} as any);
          setP1Uri(null);
          setP1ReversedUri(null);
          setP1Duration(0);
          setP2Uri(null);
          setP2ReversedUri(null);
          setP2Duration(0);
        } else {
          if (p2Uri) revokeTrackedUrl(p2Uri);
          if (p2ReversedUri) revokeTrackedUrl(p2ReversedUri);

          setP2Recording({} as any);
          setP2Uri(null);
          setP2ReversedUri(null);
          setP2Duration(0);
        }
      } catch (err: any) {
        setMicError(err?.message || 'Could not start recording. Please allow microphone access in your browser.');
      }
      return;
    }

    if (!Audio) {
      Alert.alert('Audio Error', 'Audio module is not available.');
      return;
    }
    try {
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });

      const recordingOptions = {
        isMeteringEnabled: false,
        android: {
          extension: '.wav',
          // GameAudio records real PCM WAV on both platforms; no compressed encoder.
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: 'lpcm',
          audioQuality: 127,
          sampleRate: 44100,
          numberOfChannels: 1,
          bitRate: 705600,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
        web: {},
      };

      const { recording } = await Audio.Recording.createAsync(recordingOptions);
      if (mounted.current) setTrack(null);
      if (!mounted.current) { await recording.stopAndUnloadAsync(); return; }

      if (player === 1) {
        setP1Recording(recording);
        p1RecRef.current = recording;
        setP1Uri(null);
        setP1ReversedUri(null);
        setP1Duration(0);
        setP2Uri(null);
        setP2ReversedUri(null);
        setP2Duration(0);
      } else {
        setP2Recording(recording);
        p2RecRef.current = recording;
        setP2Uri(null);
        setP2ReversedUri(null);
        setP2Duration(0);
      }
    } catch (err: any) {
      Alert.alert('Audio Error', 'Could not start recording. Please try again.');
    }
    } finally {
      captureOperation.current = false;
      if (mounted.current) setCaptureBusy(false);
    }
  }

  async function stopRecording(player: 1 | 2) {
    if (captureOperation.current) return;
    captureOperation.current = true;
    setCaptureBusy(true);
    try {
    if (isWeb) {
      if (!webRecorderRef.current) return;
      if (player === 1) { setP1Reversing(true); setP1Recording(null); }
      else { setP2Reversing(true); setP2Recording(null); }

      try {
        const res = await webRecorderRef.current.stop();
        if (!mounted.current) { revokeWebAudioUrl(res.originalWavUri); revokeWebAudioUrl(res.reversedWavUri); return; }
        saveWave(player, res.originalWavUri, webWave(webRecorderRef.current.originalBuffer));
        webPlaybackRef.current?.remember(res.originalWavUri, webRecorderRef.current.originalBuffer);
        webPlaybackRef.current?.remember(res.reversedWavUri, webRecorderRef.current.reversedBuffer);
        registerTrackedUrl(res.originalWavUri);
        registerTrackedUrl(res.reversedWavUri);
        void AudioManager.play('takeSaved', .6);

        const durSec = Math.max(1, Math.round(res.durationMs / 1000));
        if (player === 1) {
          setP1Uri(res.originalWavUri);
          setP1ReversedUri(res.reversedWavUri);
          setP1Duration(durSec);
          setP1Recording(null);
        } else {
          setP2Uri(res.originalWavUri);
          setP2ReversedUri(res.reversedWavUri);
          setP2Duration(durSec);
          setP2Recording(null);
        }
      } catch (err: any) {
        setMicError(err?.message || 'Failed to process audio. Please record again.');
      } finally {
        if (player === 1) setP1Reversing(false);
        else setP2Reversing(false);
      }
      return;
    }

    try {
      const rec = player === 1 ? p1RecRef.current : p2RecRef.current;
      if (!rec) return;

      await rec.stopAndUnloadAsync();

      const uri = rec.getURI();
      if (uri && mounted.current) saveWave(player, uri, rec.wave);
      if (!mounted.current) return;

      if (player === 1) {
        setP1Uri(uri);
        setP1Recording(null);
        p1RecRef.current = null;
      } else {
        setP2Uri(uri);
        setP2Recording(null);
        p2RecRef.current = null;
      }

      // Switch to playback mode BEFORE reversal
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, playThroughEarpieceAndroid: false });

      // Reverse the audio
      if (uri) {
        if (player === 1) setP1Reversing(true);
        else setP2Reversing(true);

        try {
          const result = await reverseAudioFile(uri);
          if (!mounted.current) return;
          if (player === 1) setP1ReversedUri(result.uri);
          else setP2ReversedUri(result.uri);

          if (!result.uri) {
            Alert.alert('Reverse Failed', result.error || 'Unknown error');
          }
        } catch (e: any) {
          if (player === 1) setP1ReversedUri(null);
          else setP2ReversedUri(null);
          Alert.alert('Reverse Error', `${e?.message || 'Unknown error'}`);
        }

        if (player === 1) setP1Reversing(false);
        else setP2Reversing(false);
      }
    } catch (err: any) {
      setMicError(err?.message || 'Could not finish the recording. Please try again.');
    }
    } finally {
      captureOperation.current = false;
      if (mounted.current) {
        setCaptureBusy(false);
        if (player === 1) { setP1Recording(null); setP1Reversing(false); p1RecRef.current = null; }
        else { setP2Recording(null); setP2Reversing(false); p2RecRef.current = null; }
      }
    }
  }

  // ── Playback ──
  function saveWave(player: number, uri: string, wave?: VoiceWave) {
    setWaves(previous => player === 2 && p1Uri
      ? { [p1Uri]: previous[p1Uri], [uri]: wave }
      : { [uri]: wave });
    setTrack(null);
  }

  async function playSound(uri: string | null, rate: number = 1.0, fraction = 0) {
    if (!uri || playbackBlocked) return;
    setMicError(null);
    setTrack({ uri, rate });
    const generation = ++playbackGeneration.current;

    if (isWeb) {
      try {
        AudioManager.stopWebEffects();
        const started = await webPlaybackRef.current!.play(uri, rate, () => {
          if (mounted.current && generation === playbackGeneration.current) setIsPlaying(false);
        }, fraction);
        if (mounted.current && generation === playbackGeneration.current) setIsPlaying(started);
      } catch (error: any) {
        if (mounted.current && generation === playbackGeneration.current) {
          setIsPlaying(false);
          setMicError(error?.message || 'Could not play this recording. Tap Play to try again.');
        }
      }
      return;
    }

    if (!Audio) { setMicError('Audio playback is unavailable. Please reopen the game.'); return; }
    try {
      const previous = soundRef.current;
      soundRef.current = null;
      if (previous) { try { await previous.unloadAsync(); } catch {} }
      if (generation !== playbackGeneration.current || !mounted.current) return;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, playThroughEarpieceAndroid: false });
      let playbackUri = uri;
      if (rate === 0.5) {
        const slowUri = uri.replace(/\.wav$/i, '_slow_pitch_v2.wav');
        if (!(await FileSystem.getInfoAsync(slowUri)).exists) {
          const raw = atob(await FileSystem.readAsStringAsync(uri, { encoding: FileSystemEncoding.Base64 }));
          const bytes = slowVoiceWav(Uint8Array.from(raw, char => char.charCodeAt(0)));
          let encoded = '';
          for (let offset = 0; offset < bytes.length; offset += 24576) {
            encoded += btoa(String.fromCharCode(...bytes.subarray(offset, offset + 24576)));
          }
          await FileSystem.writeAsStringAsync(slowUri, encoded, { encoding: FileSystemEncoding.Base64 });
        }
        playbackUri = slowUri;
      }
      if (generation !== playbackGeneration.current || !mounted.current) return;

      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: playbackUri },
        { volume: 1.0 }
      );

      if (generation !== playbackGeneration.current || !mounted.current) { await newSound.unloadAsync(); return; }
      // Set rate after loading; discard playback overtaken by Retry or recording.
      if (rate !== 1.0 && rate !== 0.5) {
        await newSound.setRateAsync(rate, true, Audio.PitchCorrectionQuality?.High ?? 1);
      }
      if (generation !== playbackGeneration.current || !mounted.current) { await newSound.unloadAsync(); return; }
      if (fraction) {
        const source = uri === p1ReversedUri ? p1Uri : uri === p2ReversedUri ? p2Uri : uri;
        const seconds = source && waves[source]?.seconds;
        if (seconds) {
          try { await newSound.setPositionAsync(fraction * seconds * 1000 / rate); }
          catch (error) { await newSound.unloadAsync(); throw error; }
        }
        if (generation !== playbackGeneration.current || !mounted.current) { await newSound.unloadAsync(); return; }
      }
      soundRef.current = newSound;
      setIsPlaying(true);
      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish && generation === playbackGeneration.current && mounted.current) setIsPlaying(false);
      });
      await newSound.playAsync();
    } catch (err: any) {
      if (generation === playbackGeneration.current && mounted.current) {
        setIsPlaying(false);
        setMicError(err?.message || 'Could not play this recording. Tap Play to try again.');
      }
    }
  }

  // ── Sharing ──
  async function handleShare(uri: string | null) {
    if (!uri) return;
    try {
      if (isWeb) {
        const name = uri === p2ReversedUri ? '8Playo-result.wav' : '8Playo-mimic.wav';
        await shareRecording(uri, name, webRecorderRef.current?.wavBlob?.(uri));
        if (mounted.current) setShareOpen(false);
        return;
      }
      if (!Sharing || !(await Sharing.isAvailableAsync())) {
        setMicError('Sharing is unavailable on this device.');
        return;
      }
      await Sharing.shareAsync(uri, { mimeType: 'audio/wav', dialogTitle: 'Share Recording' });
    } catch (error) {
      if (mounted.current && (error as Error)?.name !== 'AbortError') setMicError('Could not share this recording. Please try again.');
    }
  }

  function showShareOptions() {
    if (isWeb) { setShareOpen(show => !show); return; }
    const options: { label: string; uri: string | null }[] = [];
    if (p2Uri) options.push({ label: 'Share Player 2 Raw Mimic', uri: p2Uri });
    if (p2ReversedUri) options.push({ label: 'Share Result (Reversed Mimic)', uri: p2ReversedUri });
    else if (p1ReversedUri) options.push({ label: 'Share Reversed Player 1', uri: p1ReversedUri });

    if (options.length === 0) { Alert.alert('Nothing to share yet'); return; }
    if (options.length === 1) { handleShare(options[0].uri); return; }

    Alert.alert('Share', 'Choose what to share', [
      ...options.map(opt => ({ text: opt.label, onPress: () => handleShare(opt.uri) })),
      { text: 'Cancel', style: 'cancel' as const },
    ]);
  }

  const [dragging, setDragging] = useState(false);
  const [height, setHeight] = useState(620);
  const step = p2Uri ? 2 : p1Locked ? 1 : 0;
  const compact = height < 620;
  const processing = p1Reversing || p2Reversing;
  const duration = p2Recording ? p2Duration : p1Duration;
  const recordPlayer = p1Locked ? 2 : 1;
  const recordDisabled = captureBusy || processing || (p1Locked && !p2Ready);
  const selected = track?.uri || p2ReversedUri || p1ReversedUri || p2Uri || p1Uri;
  const mimic = !!selected && (selected === p2ReversedUri || selected === p2Uri);
  const reversed = !!selected && (selected === p1ReversedUri || selected === p2ReversedUri);
  const rate = track?.rate ?? 1;
  const baseUri = mimic ? p2Uri : p1Uri;
  const sourceWave = baseUri ? waves[baseUri] : undefined;
  const visibleWave = React.useMemo(() => sourceWave && ({
    peaks: reversed ? [...sourceWave.peaks].reverse() : sourceWave.peaks,
    seconds: sourceWave.seconds / rate,
  }), [sourceWave, reversed, rate]);
  const waveTitle = (mimic ? 'Mimic' : 'Original') + (reversed ? rate === .5 ? ' · 0.5× Reverse' : ' · Reverse' : '');
  function renderWave(live: boolean) {
    return <RecordingWave onDrag={setDragging} compact={compact} recording={live} playing={!live && isPlaying}
      disabled={playbackBlocked || !selected} wave={live ? undefined : visibleWave}
      level={() => (isWeb ? webRecorderRef.current : p1RecRef.current || p2RecRef.current)?.readLevel?.() ?? 0}
      progress={() => (isWeb ? webPlaybackRef.current : soundRef.current)?.progress?.() ?? 0}
      seek={fraction => playSound(selected, rate, fraction)} />;
  }
  const webPadHeight = step === 0 ? (compact ? 116 : 152) :
    Math.max(74, Math.min(136, Math.floor((height - (compact ? 334 : 420) - (step === 2 ? 38 : 0)) / 2)));

  function pad(id: string, title: string, hint: string, icon: React.ComponentProps<typeof IconSymbol>['name'],
    disabled: boolean, onPress: () => void, record = false) {
      const disc = compact ? 42 : 60;
      return <Pressable testID={'reverse-singing-' + id} accessibilityRole="button" accessibilityLabel={title + ', ' + hint}
        disabled={disabled} onPress={onPress} style={({pressed}) => [styles.webPad, (pressed || disabled) && studio.disabled]}>
        <LinearGradient colors={record ? ['#F64162', '#BE1C48'] : ['#8B62F6', '#6240C8']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.webFace, { minHeight: webPadHeight }]}>
          <View style={[styles.webDisc, { height: disc, width: disc }]}>
            <IconSymbol name={icon} color="#FFF" size={disc * .52} />
          </View>
          <View style={styles.webPadCopy}>
            <Text style={[styles.webTitle, compact && {fontSize: 20}]}>{title}</Text>
            <Text style={styles.webHint}>{hint}</Text>
          </View>
        </LinearGradient>
      </Pressable>;
  }

  function small(id: string, title: string, icon: React.ComponentProps<typeof IconSymbol>['name'], onPress: () => void, disabled: boolean) {
    return <Pressable testID={'reverse-singing-' + id} accessibilityRole="button" disabled={disabled}
      onPress={onPress} style={[studio.secondary, disabled && studio.disabled]}>
      <IconSymbol name={icon} size={18} color="#FFF" />
      <Text style={studio.label}>{title}</Text>
    </Pressable>;
  }

  if (step === 1) {
    const section = [studio.panel, { padding: compact ? 8 : 14, gap: compact ? 6 : 12 }];
    return <AudioStudio dragging={dragging} testID="reverse-singing-content" onHeight={setHeight}>
      <View style={studio.between}>
        <Text numberOfLines={1} style={[studio.title, { flex: 1, fontSize: compact ? 20 : 24 }]}>Sing it backwards</Text>
      {p1Locked && <Pressable testID="reverse-singing-retry" accessibilityRole="button" accessibilityLabel="Restart round"
        disabled={controlsBusy} onPress={retryRound} style={[styles.retry, isWeb && styles.webTarget, controlsBusy && studio.disabled]}>
        <IconSymbol name="arrow.counterclockwise" size={21} color="#FFF" />
      </Pressable>}
      </View>
      {micError && (
        <View testID="reverse-singing-mic-error" style={styles.errorBanner}>
          <IconSymbol name="exclamationmark.triangle.fill" size={20} color={Colors.yellow} />
          <Text style={styles.errorBannerText}>{micError}</Text>
          <Pressable testID="reverse-singing-dismiss-error" accessibilityRole="button" accessibilityLabel="Dismiss error" onPress={() => setMicError(null)} style={isWeb && styles.webTarget}>
            <IconSymbol name="xmark" size={16} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>
      )}
      <View testID="reverse-original-panel" style={section}>
        <View style={studio.between}>
          <Text style={studio.label}>{waveTitle}</Text>
          {isPlaying ? <Pressable testID="reverse-singing-stop-playback" accessibilityRole="button"
            accessibilityLabel="Stop playback" onPress={stopPlayback} style={[styles.stop, styles.webTarget]}>
            <Text style={studio.label}>Stop</Text>
          </Pressable> : <Text style={studio.hint}>{p1Reversing ? 'Reversing…' : p1Duration + 's'}</Text>}
        </View>
        {renderWave(false)}
        {pad('p1-play-reverse', 'Play reverse', 'Listen as often as you like', 'backward.fill',
          !p1ReversedUri || playbackBlocked, () => playSound(p1ReversedUri))}
    {p1Locked && <View style={studio.row}>
      {small('p1-play', 'Original', 'play.fill', () => playSound(p1Uri), playbackBlocked)}
      {small('p1-play-slow', '0.5× Reverse', 'tortoise.fill', () => playSound(p1ReversedUri, 0.5), !p1ReversedUri || playbackBlocked)}
    </View>}
      </View>
      <View testID="reverse-mimic-panel" style={[...section, { backgroundColor: '#281E31', borderColor: '#743950' }]}>
        <View style={studio.between}>
          <Text style={studio.label}>02 · Your turn</Text>
          <Text style={studio.hint}>{p2Recording ? 'Recording · ' + p2Duration + 's' : 'Copy the sound'}</Text>
        </View>
        {p2Recording ? renderWave(true) :
          <View style={{ marginVertical: compact ? 5 : 12, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#E17794' }}/>}
        {pad('p2-record', p2Recording ? 'Stop' : 'Record mimic', p2Recording ? 'Save this take' : 'Tap again to stop',
          p2Recording ? 'stop.fill' : 'mic.fill', recordDisabled,
          () => p2Recording ? stopRecording(2) : startRecording(2), true)}
      </View>
    </AudioStudio>;
  }

  return <AudioStudio dragging={dragging} testID="reverse-singing-content" onHeight={setHeight}>
    <View style={studio.row}>
      {['Record', 'Mimic', 'Compare'].map((label, i) => (
        <View key={label} style={[styles.step, { borderColor: i < step ? '#53C6AD' : i === step ? '#9877FF' : '#31324B' }]}>
          <Text style={[styles.stepText, { color: i < step ? '#67E6CD' : i === step ? '#FFF' : '#A6ABC7' }]}>
            {i < step ? '✓ ' : (i + 1) + ' · '}{label}
          </Text>
        </View>
      ))}
    </View>
    <View style={studio.between}>
      <View style={{ flex: 1, gap: 4 }}>
        {step !== 2 && <SecondaryPlayerLabel name={step === 0 ? p1Name : p2Name}>
          <Text numberOfLines={1} style={[studio.hint, { color: WebDesign.success }]}>{step === 0 ? p1Name : p2Name}</Text>
        </SecondaryPlayerLabel>}
        <Text style={[studio.title, compact && { fontSize: 21 }]}>
          {step === 0 ? 'Sing a short line' : 'How close was it?'}
        </Text>
        <Text style={studio.hint} numberOfLines={2}>
          {step === 2 ? 'Compare both takes.' : 'Record a sound for your friend.'}
        </Text>
      </View>
      {p1Locked && <Pressable testID="reverse-singing-retry" accessibilityRole="button" accessibilityLabel="Restart round"
        disabled={controlsBusy} onPress={retryRound} style={[styles.retry, styles.webTarget, controlsBusy && studio.disabled]}>
        <IconSymbol name="arrow.counterclockwise" size={21} color="#FFF" />
      </Pressable>}
    </View>
      {micError && (
        <View testID="reverse-singing-mic-error" style={styles.errorBanner}>
          <IconSymbol name="exclamationmark.triangle.fill" size={20} color={Colors.yellow} />
          <Text style={styles.errorBannerText}>{micError}</Text>
          <Pressable testID="reverse-singing-dismiss-error" accessibilityRole="button" accessibilityLabel="Dismiss error" onPress={() => setMicError(null)} style={styles.webTarget}>
            <IconSymbol name="xmark" size={16} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>
      )}
    <View style={[studio.panel, WebDesign.panel, compact && { padding: 10, gap: 4 },
      compact && {paddingVertical: step === 2 ? 0 : 6}]}>
      <View style={[studio.between, { minHeight: WebDesign.touchSize }]}>
        <Text style={studio.label}>{recordingNow ? (p2Recording ? 'Mimic' : 'Original') : waveTitle}</Text>
        {isPlaying ? <Pressable testID="reverse-singing-stop-playback" accessibilityRole="button"
          accessibilityLabel="Stop playback" onPress={stopPlayback} hitSlop={6} style={[styles.stop, {minHeight: WebDesign.touchSize}]}>
          <IconSymbol name="stop.fill" size={14} color="#FFF" />
          <Text style={studio.label}>Stop</Text>
        </Pressable> : <Text accessibilityLiveRegion="polite" style={studio.hint}>
          {recordingNow ? 'Recording · ' + duration + 's' : processing ? 'Reversing…' : p1Uri ? 'Saved' : 'Ready'}
        </Text>}
      </View>
      {renderWave(recordingNow)}
    </View>
    <View style={styles.webPads}>
      {step === 2 && pad('p2-result', 'Play result', 'Reversed mimic', 'play.fill',
        !p2ReversedUri || playbackBlocked, () => playSound(p2ReversedUri))}
      {pad(p1Locked ? 'p2-record' : 'p1-record', recordingNow ? 'Stop' : p2Uri ? 'Re-record' : p1Locked ? 'Record mimic' : 'Record',
        recordingNow ? 'Save this take' : 'Tap again to stop',
        recordingNow ? 'stop.fill' : 'mic.fill', recordDisabled,
        () => recordingNow ? stopRecording(recordPlayer) : startRecording(recordPlayer), true)}
    </View>
    {p1Locked && <View style={studio.row}>
      {small('p1-play', 'Original', 'play.fill', () => playSound(p1Uri), playbackBlocked)}
      {small('p1-play-slow', '0.5× Reverse', 'tortoise.fill', () => playSound(p1ReversedUri, 0.5), !p1ReversedUri || playbackBlocked)}
    </View>}
    {p2Uri && <View style={studio.row}>
      {small('p1-play-reverse', 'Reverse', 'backward.fill', () => playSound(p1ReversedUri), !p1ReversedUri || playbackBlocked)}
      {small('p2-play', 'Mimic', 'play.fill', () => playSound(p2Uri), playbackBlocked)}
      {small('p2-share', 'Share', 'square.and.arrow.up', showShareOptions, controlsBusy)}
    </View>}
      {isWeb && shareOpen && !playbackBlocked && p2Uri && <View style={{ gap: 8 }}>
        {[{ label: 'Mimic', uri: p2Uri }, { label: 'Result', uri: p2ReversedUri }].map(({ label, uri }) =>
          uri && <Pressable key={label} testID={`reverse-singing-share-${label}`} accessibilityRole="button"
            onPress={() => handleShare(uri)} style={{ minHeight: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', backgroundColor: '#253451' }}>
            <Text style={{ color: '#fff', fontSize: 16 }}>Share or download · {label} WAV</Text>
          </Pressable>)}
      </View>}
  </AudioStudio>;
}

const styles = StyleSheet.create({
  webTarget: { width: WebDesign.touchSize, height: WebDesign.touchSize, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  webPads: { width: '100%', flexDirection: 'column', gap: 12 },
  webPad: { width: '100%', borderRadius: 20, overflow: 'hidden' },
  webFace: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 18, paddingVertical: 10 },
  webDisc: { borderRadius: 40, backgroundColor: '#FFFFFF2B', alignItems: 'center', justifyContent: 'center' },
  webPadCopy: { flex: 1, gap: 4 },
  webTitle: { color: '#FFF', fontFamily: 'Viral-Black', fontSize: 24 },
  webHint: { color: '#FFF', fontSize: 13, fontWeight: '600' },
  step: { flex: 1, borderBottomWidth: 3, paddingBottom: 9 },
  stepText: { fontSize: 13, fontWeight: '700' },
  pad: { flex: 1, borderRadius: 24, overflow: 'hidden' },
  face: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 6, paddingVertical: 12,
    borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.26)' },
  disc: { backgroundColor: 'rgba(255,255,255,0.13)', borderWidth: 6, borderColor: 'rgba(255,255,255,0.07)',
    borderRadius: 60, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  padTitle: { fontFamily: 'Viral-Black', fontSize: 21, textAlign: 'center', color: '#FFF' },
  padHint: { color: '#FFF', textAlign: 'center', fontWeight: '600', fontSize: 13 },
  retry: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#2A2C43' },
  wave: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  stop: { backgroundColor: '#3C405F', borderRadius: 12, paddingHorizontal: 12, minHeight: 32, flexDirection: 'row', gap: 6, alignItems: 'center' },
  errorBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#432427', borderRadius: 16, gap: 8, padding: 14 },
  errorBannerText: { color: '#FFE4E5', fontSize: 14, flex: 1 },
});
