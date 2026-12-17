import { soundTargets } from '@/src/utils/matchTargets';
import { MatchShare, GameSlider } from './GameControls';
import { useGameActivity } from './GameActivity';
import { compactResult, matchFeedback } from './MatchResultStyles';
import { AudioStudio, studio, StudioWave } from './AudioStudio';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, withSequence, Easing } from 'react-native-reanimated';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { AudioManager } from '@/src/services/AudioManager';
import { GamePassPhoneView } from './SharedGameComponents';
import { ResultsScoreboard, RankEntry } from './ResultsScoreboard';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform } from 'react-native';
import { isWeb } from '@/src/utils/platform';
import { WebDesign } from '@/src/theme/WebDesign';
import { playWebTone } from '@/src/utils/browserMediaAdapter';

let FileSystem: any = null;
let FileSystemEncoding: any = { Base64: 'base64' };

if (Platform.OS !== 'web') {
  try {
    FileSystem = require('expo-file-system/legacy');
    if (FileSystem.EncodingType) {
      FileSystemEncoding = FileSystem.EncodingType;
    }
  } catch {
    try {
      FileSystem = require('expo-file-system');
      if (FileSystem.EncodingType) {
        FileSystemEncoding = FileSystem.EncodingType;
      }
    } catch {}
  }
}
import { Audio } from '@/src/services/GameAudio';
import { useSettingsStore } from '@/src/store/useSettingsStore';

interface Props { session: GameSession; }
type Phase = 'ready' | 'memorize' | 'recreate' | 'roundResult' | 'results';

interface PlayerRoundResult {
  skipped?: boolean;
  playerId: string;
  roundIndex: number;
  guessFrequency: number;
  targetFrequency: number;
  score: number;
}

// Custom platform-safe Base64 encoder for ArrayBuffer
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes = new Uint8Array(buffer);
  let base64 = '';
  const len = bytes.length;
  for (let i = 0; i < len; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < len ? bytes[i + 1] : 0;
    const b3 = i + 2 < len ? bytes[i + 2] : 0;

    const enc1 = b1 >> 2;
    const enc2 = ((b1 & 3) << 4) | (b2 >> 4);
    const enc3 = i + 1 < len ? (((b2 & 15) << 2) | (b3 >> 6)) : 64;
    const enc4 = i + 2 < len ? (b3 & 63) : 64;

    base64 += chars.charAt(enc1) + chars.charAt(enc2) +
              (enc3 === 64 ? '=' : chars.charAt(enc3)) +
              (enc4 === 64 ? '=' : chars.charAt(enc4));
  }
  return base64;
}

// Generate a temporary WAV file containing a sine wave of the given frequency
async function generateToneWav(frequency: number, durationSeconds: number): Promise<string> {
  const sampleRate = 22050;
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = numSamples * 2; // 16-bit PCM (2 bytes per sample)
  const fileSize = 44 + dataSize;

  const buffer = new ArrayBuffer(fileSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // RIFF Header
  writeString(0, 'RIFF');
  view.setUint32(4, fileSize - 8, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM Format
  view.setUint16(22, 1, true); // Channels (Mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  // Generate sine wave with fade-in/out envelope to prevent clicks
  const amplitude = 32767 * 0.45;
  const fadeLen = Math.min(Math.floor(sampleRate * 0.02), numSamples / 2);
  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    let envelope = 1.0;
    if (i < fadeLen) envelope = i / fadeLen;
    else if (i > numSamples - fadeLen) envelope = (numSamples - i) / fadeLen;
    const sample = Math.sin(2 * Math.PI * frequency * t) * envelope;
    const val = Math.max(-32768, Math.min(32767, Math.floor(sample * amplitude)));
    view.setInt16(44 + i * 2, val, true);
  }

  if (!FileSystem) return '';

  const base64 = arrayBufferToBase64(buffer);
  const filename = `tone_${Math.round(frequency)}.wav`;
  const fileUri = `${FileSystem.cacheDirectory}${filename}`;
  await FileSystem.writeAsStringAsync(fileUri, base64, {
    encoding: FileSystemEncoding.Base64,
  });

  return fileUri;
}

// Compute frequency matching score based on octave distance (logarithmic scale)
function calculateAuditoryScore(target: number, guess: number): number {
  const targetRounded = Math.round(target);
  const guessRounded = Math.round(guess);
  if (targetRounded === guessRounded) {
    return 10.00;
  }

  // Compute difference in octaves: diff = abs(log2(target / guess))
  const diff = Math.abs(Math.log2(targetRounded / guessRounded));

  // Define maximum tolerable difference as 1.2 octaves (about a 10th interval)
  const maxDiff = 1.2;
  const normDiff = Math.min(1.0, diff / maxDiff);

  // Power factor of 1.2 to give slightly better rewards for closer matches
  const rawScore = 10 * Math.pow(1 - normDiff, 1.2);
  return Math.max(0, Math.round(rawScore * 100) / 100);
}

const FREQ_MIN = 200;
const FREQ_MAX = 1000;

export function SoundMatchSession({ session }: Props) {
  const players = session.players;
  const registerSkip = useRegisterSkip();
  const maxRounds = session.maxRounds || 5;

  const [targetFrequencies, setTargetFrequencies] = useState(() => soundTargets(maxRounds));

  const [phase, setPhase] = useState<Phase>('ready');
  const [roundIdx, setRoundIdx] = useState(0);
  const [playerIdx, setPlayerIdx] = useState(0);

  const [currentGuessFreq, setCurrentGuessFreq] = useState(440);
  const [guesses, setGuesses] = useState<PlayerRoundResult[]>([]);

  const [temporarySound, setTemporarySound] = useState(false);
  const [toneError, setToneError] = useState(false);
  const [heardTarget, setHeardTarget] = useState(false);
  const [isPlayingTarget, setIsPlayingTarget] = useState(false);
  const [isPlayingGuess, setIsPlayingGuess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const soundGeneration = useRef(0);
  const activeSoundRef = useRef<Audio.Sound | null>(null);
  const webToneStopRef = useRef<(() => void) | null>(null);
  const webToneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const livePlayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPlayedFreqRef = useRef<number>(0);
  const activePlayer = players[playerIdx];
  useGameActivity(activePlayer?.displayName, phase);
  const activeTargetFreq = targetFrequencies[roundIdx];

  const pulseScale = useSharedValue(1);

  // Clean up any playing sounds on unmount
  useEffect(() => {
    return () => {
      soundGeneration.current++;
      if (webToneStopRef.current) {
        webToneStopRef.current();
        webToneStopRef.current = null;
      }
      if (webToneTimerRef.current) {
        clearTimeout(webToneTimerRef.current);
        webToneTimerRef.current = null;
      }
      if (livePlayTimerRef.current) {
        clearTimeout(livePlayTimerRef.current);
        livePlayTimerRef.current = null;
      }
      if (activeSoundRef.current) {
        activeSoundRef.current.unloadAsync().catch(() => {});
        activeSoundRef.current = null;
      }
    };
  }, []);

  // Score feedback animations & state
  const badgeScale = useSharedValue(0);
  const badgeShake = useSharedValue(0);

  const lastResult = guesses[guesses.length - 1];

  const [height, setHeight] = useState(460);
  const compact = height < 590;
  const short = height < 470;
  const feedbackConfig = lastResult && matchFeedback(lastResult.score);

  useEffect(() => {
    if (!isWeb && phase === 'roundResult' && lastResult) {
      const s = lastResult.score;
      badgeScale.value = 0;
      badgeShake.value = 0;

      if (s < 5.0) {
        badgeScale.value = withTiming(1, { duration: 250 });
        badgeShake.value = withSequence(
          withTiming(-12, { duration: 60 }),
          withTiming(12, { duration: 60 }),
          withTiming(-8, { duration: 60 }),
          withTiming(8, { duration: 60 }),
          withTiming(-4, { duration: 60 }),
          withTiming(4, { duration: 60 }),
          withTiming(0, { duration: 60 })
        );
      } else if (s === 10) {
        badgeScale.value = withSequence(
          withTiming(1.4, { duration: 250, easing: Easing.out(Easing.back(1.5)) }),
          withTiming(1.0, { duration: 150 })
        );
      } else {
        badgeScale.value = withSequence(
          withTiming(1.2, { duration: 200 }),
          withTiming(1.0, { duration: 100 })
        );
      }
    }
  }, [phase, lastResult]);

  const animatedBadgeStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: badgeScale.value },
        { translateX: badgeShake.value }
      ]
    };
  });

  // Pulse animation for playing sound
  const pulseAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulseScale.value }],
      opacity: (isPlayingTarget || isPlayingGuess) ? 0.35 : 0,
    };
  });

  useEffect(() => {
    if (isWeb) return;
    if (isPlayingTarget || isPlayingGuess) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.35, { duration: 450, easing: Easing.inOut(Easing.ease) }),
          withTiming(1.0, { duration: 450, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    } else {
      pulseScale.value = withTiming(1.0);
    }
  }, [isPlayingTarget, isPlayingGuess]);

  const stopActiveSound = async () => {
    soundGeneration.current++;
    if (livePlayTimerRef.current) { clearTimeout(livePlayTimerRef.current); livePlayTimerRef.current = null; }
    webToneStopRef.current?.();
    webToneStopRef.current = null;
    if (webToneTimerRef.current) clearTimeout(webToneTimerRef.current);
    webToneTimerRef.current = null;
    const sound = activeSoundRef.current;
    activeSoundRef.current = null;
    setIsPlayingTarget(false);
    setIsPlayingGuess(false);
    // unloadAsync pauses synchronously before releasing the native player.
    if (sound) await sound.unloadAsync().catch(() => {});
  };
  const transitionBusy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { transitionBusy.current = false; }, [phase, playerIdx, roundIdx]);

  const playFrequency = async (freq: number, duration: number, isTarget: boolean) => {
    const stopped = stopActiveSound();
    const generation = soundGeneration.current;
    await stopped;
    if (!mounted.current || generation !== soundGeneration.current) return;

    if (!temporarySound && !useSettingsStore.getState().isSoundEnabled) return;
    setToneError(false);
    if (isWeb) {
      AudioManager.stopWebEffects();
      const tone = playWebTone(freq, duration);
      webToneStopRef.current = tone.stop;
      const ready = await tone.ready;
      if (!mounted.current || generation !== soundGeneration.current) return;
      if (!ready) {
        tone.stop();
        setToneError(true);
        return;
      }
      if (isTarget) { setIsPlayingTarget(true); setHeardTarget(true); }
      else setIsPlayingGuess(true);
      webToneTimerRef.current = setTimeout(() => {
        setIsPlayingTarget(false);
        setIsPlayingGuess(false);
        webToneStopRef.current = null;
        webToneTimerRef.current = null;
      }, duration * 1000);
      return;
    }

    try {
      const fileUri = await generateToneWav(freq, duration);
      if (!mounted.current || generation !== soundGeneration.current) return;
      const { sound } = await Audio.Sound.createAsync(
        { uri: fileUri },
        { shouldPlay: false }
      );
      if (!mounted.current || generation !== soundGeneration.current) { await sound.unloadAsync(); return; }
      activeSoundRef.current = sound;

      sound.setOnPlaybackStatusUpdate((status) => {
        if (generation !== soundGeneration.current || !mounted.current) return;
        if ('didJustFinish' in status && status.didJustFinish) {
          sound.unloadAsync().catch(() => {});
          if (activeSoundRef.current === sound) {
            activeSoundRef.current = null;
          }
          setIsPlayingTarget(false);
          setIsPlayingGuess(false);
        }
      });
      await sound.playAsync();
      if (!mounted.current || generation !== soundGeneration.current) return;
      if (isTarget) { setIsPlayingTarget(true); setHeardTarget(true); }
      else setIsPlayingGuess(true);
    } catch (e) {
      if (!mounted.current || generation !== soundGeneration.current) return;
      setToneError(true);
      console.warn('Failed to play tone', e);
      setIsPlayingTarget(false);
      setIsPlayingGuess(false);
    }
  };

  // Live play: debounced auto-play while dragging the slider
  const schedulePlayLive = (freq: number) => {
    if (livePlayTimerRef.current) clearTimeout(livePlayTimerRef.current);

    // Only replay if frequency changed enough (> 8 Hz difference)
    const diff = Math.abs(freq - lastPlayedFreqRef.current);
    if (diff < 8) return;

    livePlayTimerRef.current = setTimeout(() => {
      lastPlayedFreqRef.current = freq;
      playFrequency(freq, 0.6, false);
    }, 80); // 80ms debounce — responsive but avoids overlapping
  };

  // Turn skipping logic
  useEffect(() => {
    if (phase === 'memorize' || phase === 'recreate') {
      registerSkip(async () => {
        if (transitionBusy.current) return;
        transitionBusy.current = true;
        await stopActiveSound();
        if (!mounted.current) return;

        const newResult: PlayerRoundResult = {
          playerId: activePlayer.id,
          roundIndex: roundIdx,
          guessFrequency: 200,
          targetFrequency: activeTargetFreq,
          score: 0,
          skipped: true,
        };

        setGuesses(prev => [...prev, newResult]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        AudioManager.play('fail');

        const isLastPlayer = playerIdx + 1 >= players.length;
        if (isLastPlayer) {
          const isLastRound = roundIdx + 1 >= maxRounds;
          if (isLastRound) {
            setPhase('results');
          } else {
            setPlayerIdx(0);
            setRoundIdx(r => r + 1);
            setPhase('ready');
          }
        } else {
          setPlayerIdx(p => p + 1);
          setPhase('ready');
        }
      }, activePlayer?.displayName);
    } else {
      registerSkip(null);
    }
    return () => {
      registerSkip(null);
    };
  }, [phase, playerIdx, roundIdx, activePlayer, activeTargetFreq]);

  const handleStartMatch = async () => {
    if (!heardTarget || toneError) return;
    if (transitionBusy.current) return;
    transitionBusy.current = true;
    await stopActiveSound();
    if (!mounted.current) return;
    setPhase('recreate');
    setCurrentGuessFreq(440);
    lastPlayedFreqRef.current = 0;
  };

  const handleSubmitGuess = async () => {
    if (transitionBusy.current) return;
    transitionBusy.current = true;
    await stopActiveSound();
    if (!mounted.current) return;
    if (livePlayTimerRef.current) clearTimeout(livePlayTimerRef.current);

    const score = calculateAuditoryScore(activeTargetFreq, currentGuessFreq);
    const newResult: PlayerRoundResult = {
      playerId: activePlayer.id,
      roundIndex: roundIdx,
      guessFrequency: currentGuessFreq,
      targetFrequency: activeTargetFreq,
      score,
    };

    setGuesses(prev => [...prev, newResult]);

    if (score === 10) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      AudioManager.play('wheelWin');
    } else if (score >= 9.0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      AudioManager.play('success');
    } else if (score >= 7.0) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      AudioManager.play('match');
    } else if (score < 5.0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      AudioManager.play('wrong');
    } else {
      Haptics.selectionAsync();
      AudioManager.play('tileFlip');
    }

    setPhase('roundResult');
  };

  const handleContinueFromRoundResult = async () => {
    if (transitionBusy.current) return;
    transitionBusy.current = true;
    await stopActiveSound();
    if (!mounted.current) return;

    const isLastPlayer = playerIdx + 1 >= players.length;
    if (isLastPlayer) {
      const isLastRound = roundIdx + 1 >= maxRounds;
      if (isLastRound) {
        AudioManager.play('gameOver');
        setPhase('results');
      } else {
        setPlayerIdx(0);
        setRoundIdx(r => r + 1);
        setPhase('ready');
      }
    } else {
      setPlayerIdx(p => p + 1);
      setPhase('ready');
    }
  };

  // Compile final standings list
  const scoreboardEntries = useMemo<RankEntry[]>(() => {
    return players.map(p => {
      const playerGuesses = guesses.filter(g => g.playerId === p.id && !g.skipped);
      const isSkipped = playerGuesses.length === 0;
      const totalScore = Math.round(playerGuesses.reduce((sum, g) => sum + g.score, 0) * 100) / 100;
      return {
        id: p.id,
        name: p.displayName,
        isSkipped,
        rankKey: [totalScore],
        primary: isSkipped ? 'Skipped' : `${totalScore.toFixed(2)} pts`,
        secondary: isSkipped ? 'Did not play' : `${(totalScore / playerGuesses.length).toFixed(2)} avg. score`,
        scoreValue: totalScore,
      };
    }).sort((a, b) => {
      if (a.isSkipped !== b.isSkipped) return a.isSkipped ? 1 : -1;
      return b.scoreValue - a.scoreValue;
    });
  }, [guesses, players]);

  const adjustFreq = (delta: number) => {
    const newFreq = Math.max(FREQ_MIN, Math.min(FREQ_MAX, currentGuessFreq + delta));
    setCurrentGuessFreq(newFreq);
    Haptics.selectionAsync();
    // Play the tone briefly to let player hear the precise change
    playFrequency(newFreq, 0.8, false);
  };

  // ─── RENDER ────────────────────────────────────────────────────────

  const soloFinal = players.length === 1 && roundIdx + 1 >= maxRounds;
  const playAgain = () => {
    void stopActiveSound();
    setTargetFrequencies(soundTargets(maxRounds, targetFrequencies));
    setRoundIdx(0);
    setPlayerIdx(0);
    setGuesses([]);
    setPhase('ready');
  };

  if (phase === 'ready') {
    return (
      <GamePassPhoneView
        playerName={activePlayer.displayName}
        title={`Round ${roundIdx + 1} of ${maxRounds}`}
        subtitle="Listen closely to the tone, then recreate it!"
        onReady={() => {
          setHeardTarget(false);
          setToneError(false);
          setPhase('memorize');
          setIsPlayingTarget(false);
          setIsPlayingGuess(false);
        }}
      />
    );
  }

  if (phase === 'results') {
    return <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
      <ResultsScoreboard entries={scoreboardEntries} title="Final Leaderboard" shareGameName="Sound Match" onPlayAgain={playAgain} />
    </ScrollView>;
  }

  const listening = phase === 'memorize';
  const needsAudio = listening && !temporarySound && !useSettingsStore.getState().isSoundEnabled;
  const playing = listening ? isPlayingTarget : isPlayingGuess;
  const diameter = listening ? Math.min(180, Math.max(110, height - 296)) : Math.min(156, Math.max(88, height - 390));
  const action = (id: string, label: string, onPress: () => void, disabled = false) => (
    <Pressable accessibilityRole="button" testID={id} disabled={disabled} onPress={onPress}
      style={[st.action, compact && phase === 'roundResult' && compactResult.action, isWeb && st.webAction, disabled && studio.disabled]}>
      <LinearGradient colors={isWeb ? [WebDesign.primary, '#633FC5'] : ['#9270FF', '#694BD9']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={[st.actionFill, { minHeight: compact ? 48 : 60 }]}>
        <IconSymbol name={isWeb && soloFinal && phase === 'roundResult' ? 'arrow.counterclockwise' : listening ? 'arrow.right' : 'checkmark'} size={21} color="#FFF" />
        <Text style={st.actionText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
  const toggleTone = (value: number, target: boolean) =>
    (target ? isPlayingTarget : isPlayingGuess) ? stopActiveSound() : playFrequency(value, 3, target);

  const dial = short ? 102 : compact ? 135 : 176;
  const webPlayback = (target: boolean) => (
    <Pressable testID={target ? 'sound-match-play-target-button' : 'sound-match-play-guess-button'}
      accessibilityRole="button" onPress={() => toggleTone(target ? activeTargetFreq : currentGuessFreq, target)}
      style={({ pressed }) => [st.playTone, compact && { minHeight: 50 }, !target && {
        height: dial, width: dial, borderRadius: dial / 2, alignSelf: 'center', flexDirection: 'column',
        boxShadow: '0 0 0 6px #1B2635, 0 0 0 8px #559891, 0 0 44px #61F3CF30', marginVertical: 10,
      }, pressed && { opacity: .82 }]}>
      <IconSymbol name={playing ? 'stop.fill' : target ? 'waveform' : 'play.fill'} size={target ? 23 : dial * .29} color="#092737" />
      <Text style={[st.playLabel, !target && { fontSize: short ? 13 : 17 }]}>{playing ? 'Stop' : target ? (heardTarget ? 'Play again' : 'Hear target') : 'Play my tone'}</Text>
    </Pressable>
  );

  return <AudioStudio testID="sound-match-studio" onHeight={setHeight} dragging={isDragging} teal>
    {(!isWeb || maxRounds > 1) && (!short || phase !== 'recreate') && <View style={studio.between}>
      <View style={st.tag}>
        <IconSymbol name="waveform" size={16} color="#69EADB" />
        <Text style={[studio.label, { color: '#69EADB' }]}>Match by ear</Text>
      </View>
      {maxRounds > 1 && <Text style={studio.hint}>Round {roundIdx + 1} / {maxRounds}</Text>}
    </View>}
    {toneError && <Text accessibilityRole="alert" style={studio.hint}>Could not play the tone. Tap again to retry.</Text>}
    {needsAudio ? <>
      <Text style={studio.title}>Sound is off</Text>
      <Text style={studio.hint}>Allow tones for this game? Your profile setting will stay off.</Text>
      {action('sound-match-allow-tone', 'Allow game tones', () => setTemporarySound(true))}
    </> : phase === 'roundResult' && lastResult ? <>
      {isWeb ? <View style={[st.result, short && { gap: 4 }]}>
        <Text style={studio.title}>Your match</Text>
        <Text style={studio.hint}>Listen again to compare.</Text>
        <Text style={[st.score, WebDesign.numbers, short && {fontSize: 34}]}>{lastResult.score.toFixed(2)}<Text style={studio.hint}> / 10</Text></Text>
      </View> : <>
      <Text style={studio.title}>Your match</Text>
      <View style={[studio.panel, { alignItems: 'center' }]}>
        <Text style={st.score}>{lastResult.score.toFixed(2)}<Text style={studio.hint}> / 10</Text></Text>
        {feedbackConfig && <Animated.View key="feedback" style={[st.tag, animatedBadgeStyle, { opacity: 1 }]}>
          <IconSymbol name={feedbackConfig.icon as any} size={16} color={feedbackConfig.color} />
          <Text style={[studio.label, { color: feedbackConfig.color }]}>{feedbackConfig.text}</Text>
        </Animated.View>}
      </View>
      </>}
      <View style={isWeb ? [st.replayPanel, short && { flexDirection: 'row' }] : studio.row}>
        {[true, false].map(target => {
          const active = target ? isPlayingTarget : isPlayingGuess;
          const label = isWeb ? (target ? 'Target sound' : 'Your guess') : (target ? 'Original' : 'Your tone');
          return <Pressable key={String(target)} style={[studio.secondary, isWeb && !short && st.replay, isWeb && active && st.activeReplay]}
            accessibilityRole="button" accessibilityLabel={(active ? 'Stop ' : 'Play ') + label}
            testID={target ? 'sound-match-replay-target' : 'sound-match-replay-guess'}
            onPress={() => toggleTone(target ? lastResult.targetFrequency : lastResult.guessFrequency, target)}>
            <IconSymbol name={active ? 'stop.fill' : 'play.fill'} color="#74E5D4" size={18} />
            <Text style={studio.label}>{label}</Text>
          </Pressable>;
        })}
      </View>
      {action('sound-match-continue-button', soloFinal ? 'Play Again' : playerIdx + 1 < players.length ?
        'Pass to Next Player' : roundIdx + 1 < maxRounds ? 'Next Round' : 'View Final Standings',
        soloFinal ? playAgain : handleContinueFromRoundResult)}
      {soloFinal && <MatchShare game="Sound Match" score={lastResult.score} total={maxRounds > 1 ? scoreboardEntries[0]?.primary : undefined} />}
    </> : <>
      {isWeb ? listening && <>
        <View testID="sound-match-target-card" style={[st.tonePanel, compact && st.compactTone]}>
          <Text style={st.toneTag}>TARGET SOUND</Text>
          <StudioWave color={playing ? '#D8FFFA' : '#71E3D5'} height={compact ? 46 : 72}/>
          <Text style={[studio.title, { textAlign: 'center' }]}>Remember this tone</Text>
          <Text style={[studio.hint, { textAlign: 'center' }]}>Listen now, then match the pitch from memory.</Text>
        </View>
        {webPlayback(true)}
      </> : <>
      <View style={{ gap: 4 }}>
        <Text style={[studio.title, compact && { fontSize: 21 }]}>{listening ? 'Remember this tone' : 'Find the same sound'}</Text>
        {(listening || !compact) && <Text style={studio.hint}>{listening ? 'Listen closely, then recreate it from memory.' : 'Slide to tune, then play it back.'}</Text>}
      </View>
      <View testID={listening ? 'sound-match-target-card' : undefined}
        style={{ alignItems: 'center', justifyContent: 'center', height: diameter + (short ? 22 : compact ? 36 : 68) }}>
        {[1.2, 1.43].map(scale => <View key={scale} pointerEvents="none"
          style={[st.ring, { width: diameter * scale, height: diameter * scale, opacity: scale > 1.3 ? 0.18 : 0.35 }]} />)}
        <Animated.View key="pulse" pointerEvents="none" style={[st.ring, { width: diameter, height: diameter }, pulseAnimatedStyle]} />
        <Pressable testID={listening ? 'sound-match-play-target-button' : 'sound-match-play-guess-button'}
          accessibilityRole="button" onPress={() => toggleTone(listening ? activeTargetFreq : currentGuessFreq, listening)}>
          <LinearGradient colors={['#A2F9EE', '#52CDBD']} style={[st.orb, { width: diameter, height: diameter }]}>
            <IconSymbol name={playing ? 'stop.fill' : 'play.fill'} size={diameter * 0.26} color="#092737" />
            <Text style={[st.actionText, { color: '#092737', fontSize: diameter < 125 ? 13 : 17 }]}>
              {playing ? 'Stop' : listening ? (heardTarget ? 'Play again' : 'Listen') : 'Play my tone'}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
      </>}
      {listening ? action('sound-match-ready-button', 'Start matching', handleStartMatch, !heardTarget || toneError) : <>
        <View testID={isWeb ? 'sound-match-guess-card' : undefined}
          style={[studio.panel, isWeb && st.guessPanel, compact && { padding: 10, gap: 4 }]}>
          {isWeb && <>
            {!short && <Text style={st.toneTag}>TUNE BY EAR</Text>}
            {!compact && <Text style={[studio.title, { textAlign: 'center' }]}>Find that tone</Text>}
            {webPlayback(false)}
          </>}
          <GameSlider label="Pitch" testID="sound-match-slider-track" value={currentGuessFreq} min={FREQ_MIN} max={FREQ_MAX}
            thumbColor="#101124" onDraggingChange={setIsDragging}
            onChange={value => {
              setCurrentGuessFreq(Math.round(value));
              schedulePlayLive(Math.round(value));
            }}
            onComplete={value => {
              lastPlayedFreqRef.current = Math.round(value);
              void playFrequency(Math.round(value), 1, false);
            }}
            renderTrack={() => <LinearGradient colors={['#9172FF', '#68E9CD']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={{ height: 12, borderRadius: 6 }} />} />
          <View style={studio.row}>
            {[-1, 1].map(delta => <Pressable key={delta} accessibilityRole="button" style={studio.secondary}
              testID={delta < 0 ? 'sound-match-freq-down-button' : 'sound-match-freq-up-button'} onPress={() => adjustFreq(delta)}>
              <IconSymbol name={delta < 0 ? 'minus' : 'plus'} color="#EEEFFF" size={17} />
              <Text style={studio.label}>{delta < 0 ? 'Lower' : 'Higher'}</Text>
            </Pressable>)}
          </View>
        </View>
        {action('sound-match-submit-button', isWeb ? 'Submit match' : 'Submit guess', handleSubmitGuess)}
      </>}
    </>}
  </AudioStudio>;
}

const st = StyleSheet.create({
  tonePanel: { ...WebDesign.panel, gap: 18, paddingVertical: 28, paddingHorizontal: 16 },
  toneTag: { color: '#79E2DA', fontFamily: 'Viral-Bold', fontSize: 14, textAlign: 'center', letterSpacing: 1.6 },
  guessPanel: { ...WebDesign.panel, paddingHorizontal: 14, paddingVertical: 18, gap: 12, backgroundColor: '#1B2030' },
  compactTone: { paddingVertical: 14, gap: 12, paddingHorizontal: 12 },
  playTone: { backgroundColor: '#70E0CC', minHeight: 60, borderRadius: 18, gap: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  playLabel: { fontSize: 20, fontFamily: 'Viral-Black', color: '#092737' },
  result: { gap: 14, alignItems: 'center' },
  replayPanel: { ...WebDesign.panel, gap: 12, padding: 14 },
  replay: { flex: 0, minHeight: 54, borderWidth: 1, borderColor: '#41445B' },
  activeReplay: { borderColor: WebDesign.success, backgroundColor: '#1D4247' },
  webAction: { marginTop: WebDesign.actionGap - 14, borderRadius: 16, height: 'auto', paddingVertical: 0 },
  tag: { backgroundColor: '#17393F', paddingHorizontal: 11, paddingVertical: 7, flexDirection: 'row', gap: 6, borderRadius: 10, alignItems: 'center' },
  ring: { position: 'absolute', borderRadius: 999, borderWidth: 1, borderColor: '#65E8D6' },
  orb: { borderRadius: 999, borderBottomWidth: 5, borderColor: '#1A8076', justifyContent: 'center', alignItems: 'center', gap: 6 },
  action: { borderRadius: 19, overflow: 'hidden' },
  actionFill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderRadius: 19 },
  actionText: { fontFamily: 'Viral-Black', fontSize: 18, color: '#FFF' },
  score: { fontFamily: 'Viral-Black', fontSize: 54, color: '#87F6E6' },
});
