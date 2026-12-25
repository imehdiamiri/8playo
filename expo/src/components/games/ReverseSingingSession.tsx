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
import type { NativeVoiceTake } from '@/src/services/NativeVoiceTake';
import { canStartReverseTake } from '@/src/utils/reverseSingingFlow';

// Platform-safe imports
let Audio: any = null;
let Sharing: any = null;

if (Platform.OS !== 'web') {
  try {
    const av = require('@/src/services/GameAudio');
    Audio = av.Audio;
  } catch {}
  try { Sharing = require('expo-sharing'); } catch {}
}

interface Props {
  session: GameSession;
}

const MAX_RECORD_SECONDS = 60;

async function restoreAudioMode() {
  try {
    await Audio.setAudioModeAsync({ allowsRecordingIOS: false, playsInSilentModeIOS: true, playThroughEarpieceAndroid: false });
  } catch { /* Playback also requests the speaker route before starting. */ }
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

  const takes = useRef<Partial<Record<1 | 2, NativeVoiceTake>>>({});
  function releaseTakes(from: 1 | 2 = 1) {
    for (const player of [1, 2] as const) {
      if (player < from) continue;
      takes.current[player]?.dispose();
      delete takes.current[player];
    }
  }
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
      releaseTakes();
      webRecorderRef.current?.revokeAllCreatedUrls();
      setP1Uri(null); setP1ReversedUri(null); setP1Duration(0);
      setP2Uri(null); setP2ReversedUri(null); setP2Duration(0);
      setP1Recording(null); setP2Recording(null);
      setMicError(null);
    } finally { captureOperation.current = false; setCaptureBusy(false); }
  }

  // Stop at the deadline even if a busy frame delayed the visible counter.
  useEffect(() => {
    if (!p1Recording && !p2Recording) return;
    const player = p1Recording ? 1 : 2;
    const update = p1Recording ? setP1Duration : setP2Duration;
    const start = Date.now();
    const interval = setInterval(() => {
      update(Math.min(MAX_RECORD_SECONDS, Math.floor((Date.now() - start) / 1000)));
    }, 250);
    const deadline = setTimeout(() => { void stopRecording(player); }, MAX_RECORD_SECONDS * 1000);
    return () => { clearInterval(interval); clearTimeout(deadline); };
  }, [p1Recording, p2Recording]);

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
      p1RecRef.current?.discard();
      p2RecRef.current?.discard();
      if (p1RecRef.current || p2RecRef.current) void restoreAudioMode();
      if (soundRef.current) { void soundRef.current.unloadAsync().catch(() => {}); soundRef.current = null; }
      releaseTakes();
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
    if (!mounted.current) return;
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
        const recorder = webRecorderRef.current;
        await recorder.start();
        if (!mounted.current || AppState.currentState === 'background') { recorder.cleanup(); return; }
        setTrack(null);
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
      } catch {
        if (mounted.current) setMicError('Could not start recording. Check microphone access in your browser and try again.');
      }
      return;
    }

    if (!Audio) {
      Alert.alert('Audio Error', 'Audio module is not available.');
      return;
    }
    try {
      setMicError(null);
      const { granted } = await Audio.requestPermissionsAsync();
      if (!mounted.current || AppState.currentState === 'background') return;
      if (!granted) {
        setMicError('Microphone access is off. Enable it in Settings, then tap Record again.');
        return;
      }
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      if (!mounted.current || AppState.currentState === 'background') {
        await restoreAudioMode();
        return;
      }
      const { recording } = await Audio.Recording.createAsync();
      if (!mounted.current || AppState.currentState === 'background') {
        recording.discard();
        await restoreAudioMode();
        return;
      }
      releaseTakes(player);
      setTrack(null);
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
      await restoreAudioMode();
      if (mounted.current) setMicError('Could not start recording. Please try again.');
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
      } catch {
        if (mounted.current) setMicError('Could not process the recording. Record a little longer and try again.');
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
      if (!mounted.current) { rec.discard(); return; }
      const take: NativeVoiceTake | undefined = rec.take;
      if (!take) throw new Error('Could not save this recording. Try again.');
      takes.current[player] = take;
      saveWave(player, take.uri, rec.wave);
      const duration = Math.max(1, Math.round(rec.wave?.seconds || 0));
      if (player === 1) {
        setP1Uri(take.uri);
        setP1ReversedUri(take.reversedUri);
        setP1Duration(duration);
      } else {
        setP2Uri(take.uri);
        setP2ReversedUri(take.reversedUri);
        setP2Duration(duration);
      }
    } catch {
      if (mounted.current) setMicError('Could not save the recording. Check your available space and try again.');
    } finally {
      await restoreAudioMode();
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
      } catch {
        if (mounted.current && generation === playbackGeneration.current) {
          setIsPlaying(false);
          setMicError('Could not play this recording. Tap Play to try again.');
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
        const take = takes.current[1];
        if (!take || take.reversedUri !== uri) return;
        playbackUri = await take.slowUri();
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
    } catch {
      if (generation === playbackGeneration.current && mounted.current) {
        const failedSound = soundRef.current;
        soundRef.current = null;
        if (failedSound) void failedSound.unloadAsync().catch(() => {});
        setIsPlaying(false);
        setMicError('Could not play this recording. Tap Play to try again.');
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
