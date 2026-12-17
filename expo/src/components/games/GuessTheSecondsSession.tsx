import { SecondaryPlayerLabel, useGameActivity, GAME_UI } from './GameActivity';
import { Colors } from '@/src/theme/Colors';
import { GameDesign } from '@/src/theme/GameDesign';
import { WebDesign } from '@/src/theme/WebDesign';
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, useWindowDimensions } from 'react-native';
import { play } from './WebPlay';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useGameSync } from '@/src/hooks/useGameSync';
import { useMultiplayerStore } from '@/src/store/useMultiplayerStore';
import { ResultsScoreboard, RankEntry } from './ResultsScoreboard';
import { AudioManager } from '@/src/services/AudioManager';
import { PhaseTransition } from './PhaseTransition';
import { LiquidGlass } from '@/src/components/LiquidGlass';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import Animated, { FadeInUp, FadeInDown, ZoomIn, useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence, withSpring } from 'react-native-reanimated';

import * as Haptics from '@/src/utils/safeHaptics';

interface Props {
  session: GameSession;
}

interface TurnResult {
  playerId: string;
  playerName: string;
  round: number;
  targetTime: number;
  actualTime: number;
  difference: number;
  skipped?: boolean;
}

type TurnPhase = 'ready' | 'running' | 'reveal';

function WebTurnFeedback({ result }: { result: TurnResult }) {
  // Direction is only feedback. Rankings still use the absolute error.
  const { actualTime, targetTime, difference } = result;
  const direction = actualTime < targetTime ? 'early' : 'late';
  return (
    <View style={styles.webFeedback}>
      <Text style={styles.webLabel}>Your timing</Text>
      <Text testID="guess-seconds-delta" accessibilityLiveRegion="polite"
        style={[styles.webDelta, difference === 0 && { color: WebDesign.success }]}>
        {difference === 0 ? 'Right on time!' : `${difference}s ${direction}`}
      </Text>
      <View style={styles.webTimes}>
        <View style={styles.webTime}>
          <Text style={styles.webLabel}>Target</Text>
          <Text style={styles.metricValue}>{targetTime.toFixed(2)}s</Text>
        </View>
        <View style={styles.webTime}>
          <Text style={styles.webLabel}>Stopped at</Text>
          <Text style={styles.metricValue}>{actualTime.toFixed(2)}s</Text>
        </View>
      </View>
    </View>
  );
}

interface SyncState {
  activeTurnIndex: number;
  turnPhase: TurnPhase;
  startedAt: number | null;          // epoch ms when host started; clients derive elapsed
  results: TurnResult[];
  roundTargets: Record<number, number>;
  lastResult: TurnResult | null;
  selectedTime: number;              // current edit value for round target
}

const initialSync: SyncState = {
  activeTurnIndex: 0,
  turnPhase: 'ready',
  startedAt: null,
  results: [],
  roundTargets: {},
  lastResult: null,
  selectedTime: 15.0,
};

const web = Platform.OS === 'web';

export function GuessTheSecondsSession({ session }: Props) {
  const players = session.players;
  const roundsPerPlayer = Math.max(1, session.maxRounds || 3);
  const totalTurns = players.length * roundsPerPlayer;
  const { localPlayerId } = useMultiplayerStore();
  const registerSkip = useRegisterSkip();

  // Build turn order: [P1-R1, P2-R1, P1-R2, P2-R2, ...]
  const turnOrder = useMemo(() => {
    const order: { playerIndex: number; round: number }[] = [];
    for (let r = 0; r < roundsPerPlayer; r++) {
      for (let p = 0; p < players.length; p++) {
        order.push({ playerIndex: p, round: r + 1 });
      }
    }
    return order;
  }, [players.length, roundsPerPlayer]);

  const [sync, setSync] = useState<SyncState>(initialSync);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Authoritative reducer — runs on host only (or single-device).
  const apply = useCallback((type: string, data: any, prev: SyncState): SyncState => {
    switch (type) {
      case 'setTarget': {
        const next = Math.min(Math.max(Math.round(data.value * 100) / 100, 1), 60);
        return { ...prev, selectedTime: next };
      }
      case 'start': {
        if (prev.turnPhase !== 'ready' || prev.activeTurnIndex >= totalTurns) return prev;
        const turn = turnOrder[prev.activeTurnIndex];
        const roundTargets = { ...prev.roundTargets };
        if (roundTargets[turn.round] === undefined) {
          roundTargets[turn.round] = Math.round(prev.selectedTime * 100) / 100;
        }
        return {
          ...prev,
          turnPhase: 'running',
          startedAt: Date.now(),
          roundTargets,
        };
      }
      case 'stop': {
        if (prev.turnPhase !== 'running' || !prev.startedAt) return prev;
        const turn = turnOrder[prev.activeTurnIndex];
        const player = players[turn.playerIndex];
        if (!player) return prev;
        const actualTime = Math.round(((Date.now() - prev.startedAt) / 1000) * 100) / 100;
        const targetTime = prev.roundTargets[turn.round] ?? Math.round(prev.selectedTime * 100) / 100;
        const difference = Math.round(Math.abs(targetTime - actualTime) * 100) / 100;
        const result: TurnResult = {
          playerId: player.id,
          playerName: player.displayName,
          round: turn.round,
          targetTime,
          actualTime,
          difference,
        };
        return {
          ...prev,
          turnPhase: 'reveal',
          startedAt: null,
          results: [...prev.results, result],
          lastResult: result,
        };
      }
      case 'skip': {
        if (prev.activeTurnIndex >= totalTurns) return prev;
        const turn = turnOrder[prev.activeTurnIndex];
        const player = players[turn.playerIndex];
        if (!player) return prev;
        const targetTime = prev.roundTargets[turn.round] ?? Math.round(prev.selectedTime * 100) / 100;
        const result: TurnResult = {
          playerId: player.id,
          playerName: player.displayName,
          round: turn.round,
          targetTime,
          actualTime: 0,
          difference: 0,
          skipped: true,
        };
        const roundTargets = { ...prev.roundTargets };
        if (roundTargets[turn.round] === undefined) {
          roundTargets[turn.round] = targetTime;
        }
        return {
          ...prev,
          turnPhase: 'reveal',
          startedAt: null,
          results: [...prev.results, result],
          lastResult: result,
          roundTargets,
        };
      }
      case 'continue': {
        const nextIdx = prev.activeTurnIndex + 1;
        return {
          ...prev,
          activeTurnIndex: nextIdx,
          turnPhase: 'ready',
          lastResult: null,
        };
      }
      case 'playAgain':
        return { ...initialSync };
      default:
        return prev;
    }
  }, [totalTurns, turnOrder, players]);

  const onActionReceived = useCallback((type: string, data: any) => {
    setSync(prev => {
      const next = apply(type, data, prev);
      // Host syncs the resulting state below via syncState callback.
      return next;
    });
  }, [apply]);

  const { syncState, sendAction, isHost, isMultiplayer } = useGameSync<SyncState>(
    session.mode,
    sync,
    setSync,
    onActionReceived
  );

  // Host: whenever local sync changes, push the snapshot. (Host's reducer
  // updates state immediately; broadcast keeps clients in lock step.)
  useEffect(() => {
    if (!isMultiplayer || !isHost) return;
    syncState(sync);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sync, isHost, isMultiplayer]);

  // Compute elapsed time locally for smooth UI on every device.
  useEffect(() => {
    // The web timer deliberately shows no clock before Stop.
    if (web) return;
    if (sync.turnPhase !== 'running' || !sync.startedAt) {
      setElapsedTime(0);
      return;
    }
    const tick = () => setElapsedTime((Date.now() - (sync.startedAt as number)) / 1000);
    tick();
    const id = setInterval(tick, 50);
    return () => clearInterval(id);
  }, [sync.turnPhase, sync.startedAt]);

  const breathing = useSharedValue(0.4);
  useEffect(() => {
    if (sync.turnPhase === 'running') {
      breathing.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800 }),
          withTiming(0.4, { duration: 800 })
        ),
        -1,
        true
      );
    } else {
      breathing.value = 0.4;
    }
  }, [sync.turnPhase]);

  const breathingStyle = useAnimatedStyle(() => ({
    opacity: breathing.value,
  }));


  // ───────── Derived state ─────────
  const isFinished = sync.activeTurnIndex >= totalTurns;
  const currentTurn = !isFinished ? turnOrder[sync.activeTurnIndex] : null;
  const currentRoundNumber = currentTurn ? currentTurn.round : roundsPerPlayer;
  const currentPlayer = currentTurn ? players[currentTurn.playerIndex] : null;
  useGameActivity(currentPlayer?.displayName, isFinished ? 'results' : sync.turnPhase === 'reveal' ? 'result' : sync.turnPhase === 'ready' ? 'playing' : sync.turnPhase);
  const isFirstPlayerOfCurrentRound = currentTurn ? currentTurn.playerIndex === 0 : false;
  const currentRoundTargetLocked = sync.roundTargets[currentRoundNumber] !== undefined;
  const displayedTargetTime = sync.roundTargets[currentRoundNumber] ?? sync.selectedTime;

  // In multi-device, only the active player drives controls. In single-device
  // anyone can drive (one phone passed around).
  const isLocalActive = !isMultiplayer
    ? true
    : !!currentPlayer && (currentPlayer.id === localPlayerId || isHost);

  useEffect(() => {
    if (!isFinished && (sync.turnPhase === 'ready' || sync.turnPhase === 'running') && isLocalActive) {
      registerSkip(() => {
        sendAction('skip', {});
      }, currentPlayer?.displayName);
    } else {
      registerSkip(null);
    }
    return () => registerSkip(null);
  }, [isFinished, sync.turnPhase, isLocalActive, currentPlayer, registerSkip]);

  const canEditTargetTime =
    sync.turnPhase === 'ready' &&
    !isFinished &&
    isFirstPlayerOfCurrentRound &&
    !currentRoundTargetLocked &&
    isLocalActive;

  // Build per-player score summary
  const playerScores = useMemo(() => {
    if (players.length === 0) return [];
    return players.map(p => {
      const pResults = sync.results.filter(r => r.playerId === p.id && !r.skipped);
      const isSkipped = pResults.length === 0;
      const total = Math.round(pResults.reduce((sum, r) => sum + r.difference, 0) * 100) / 100;
      const avg = pResults.length > 0 ? total / pResults.length : 0;
      return { player: p.displayName, total, avg, turns: pResults.length, isSkipped };
    }).sort((a, b) => {
      if (a.isSkipped !== b.isSkipped) return a.isSkipped ? 1 : -1;
      return b.turns - a.turns || a.total - b.total;
    });
  }, [sync.results, players]);

  if (players.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: 'white', fontSize: 16 }}>No players found. Go back and add players.</Text>
      </View>
    );
  }

  // ───────── Action dispatchers ─────────
  const adjustTargetTime = (delta: number) => {
    if (!canEditTargetTime) return;
    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
    AudioManager.play('buttonTap');
    sendAction('setTarget', { value: sync.selectedTime + delta });
  };

  const startTurn = () => {
    if (sync.turnPhase !== 'ready' || isFinished || !isLocalActive) return;
    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Medium);
    AudioManager.play('buttonTap');
    sendAction('start', {});
  };

  const stopTurn = () => {
    if (sync.turnPhase !== 'running' || !isLocalActive) return;
    Haptics?.notificationAsync?.(Haptics.NotificationFeedbackType.Success);
    sendAction('stop', {});
    AudioManager.play(Platform.OS === 'web' ? 'phaseChange' : 'buttonTap');
  };

  const continueToNextTurn = () => {
    Haptics?.impactAsync?.(Haptics.ImpactFeedbackStyle.Light);
    AudioManager.play('phaseChange');
    sendAction('continue', {});
  };

  const playAgain = () => {
    AudioManager.play('buttonTap');
    sendAction('playAgain', {});
  };

  const getAccuracyBand = (diff: number) => {
    if (diff === 0) return { title: 'Perfect!', color: Colors.green, icon: 'target' as const };
    if (diff < 1) return { title: 'Close', color: Colors.blue, icon: 'scope' as const };
    if (diff <= 2) return { title: 'Okay', color: Colors.yellow, icon: 'scope' as const };
    return { title: 'Far', color: Colors.red, icon: 'scope' as const };
  };

  // Whose-turn label suffix used in multi-device to remind non-active players to watch.
  const turnHint = isMultiplayer && !isLocalActive && currentPlayer
    ? 'Waiting for the current player…'
    : null;

  const webControls = web && !isFinished && sync.turnPhase !== 'reveal';
  const compact = useWindowDimensions().height < 680;
  const counting = sync.turnPhase === 'running';
  return (
    <ScrollView style={web && { backgroundColor: GameDesign.background }}
      contentContainerStyle={[styles.container, webControls && styles.webControls]}>

      {/* Header Card */}
      {webControls ? (
        <View style={[styles.webStage, compact && { gap: 8 }]}>
          <Text style={styles.webLabel}>Round {currentRoundNumber} / {roundsPerPlayer}</Text>
          <Text style={styles.webCue}>STOP AT</Text>
          <Text testID="guess-seconds-target" style={[styles.webTarget, compact && { fontSize: 48 }]}>
            {displayedTargetTime.toFixed(2)}
          </Text>
          <Text style={styles.webUnit}>seconds</Text>
          {canEditTargetTime && <>
            <View aria-hidden style={play.row}>
              {Array.from({ length: 25 }, (_, i) =>
                <View key={i} style={{ flex: 1, maxWidth: 3, borderRadius: 2,
                  backgroundColor: i === 12 ? '#83E6FB' : '#427488', height: i === 12 ? 28 : i % 4 ? 9 : 16 }} />)}
            </View>
            <View style={play.row}>
              {[-1, 1].map(delta => <Pressable key={delta} style={play.key}
                testID={delta < 0 ? 'guess-seconds-minus' : 'guess-seconds-plus'}
                accessibilityRole="button" accessibilityLabel={delta < 0 ? 'Decrease target time' : 'Increase target time'}
                onPress={() => adjustTargetTime(delta)}>
                <Text style={play.keyText}>{delta < 0 ? '−' : '+'} 1 s</Text>
              </Pressable>)}
            </View>
            <View style={play.row}>
              {[5, 10, 15, 30].map(seconds => {
                const selected = seconds === displayedTargetTime;
                return <Pressable key={seconds} testID={'guess-preset-' + seconds} accessibilityRole="button"
                  accessibilityState={{ selected }} onPress={() => adjustTargetTime(seconds - sync.selectedTime)}
                  style={[play.key, selected && { backgroundColor: '#83E6FB' }]}>
                  <Text style={[play.keyText, selected && { color: '#101523' }]}>{seconds} s</Text>
                </Pressable>;
              })}
            </View>
          </>}
          <Text style={styles.webHint}>{turnHint || 'Count in your head. No clock.'}</Text>
          <Pressable key={sync.turnPhase} accessibilityRole="button" disabled={!isLocalActive}
            testID={counting ? 'guess-seconds-stop-button' : 'guess-seconds-start-button'}
            style={({ pressed }) => [styles.webStart, counting && { backgroundColor: '#CE324F' },
              { opacity: !isLocalActive ? 0.5 : pressed ? 0.82 : 1 }]}
            onPress={counting ? stopTurn : startTurn}>
            <Text style={[styles.webStartText, counting && { color: 'white' }]}>{counting ? 'Stop' : 'Start'}</Text>
          </Pressable>
        </View>
      ) : <LiquidGlass radius={24} style={styles.card}>
        <View style={[styles.headerRow, web && { gap: 8, justifyContent: 'space-between' }]}>
          <Text style={styles.roundText}>
            {isFinished ? 'All rounds complete' : `Round ${currentRoundNumber} / ${roundsPerPlayer}`}
          </Text>
          {currentPlayer && !isFinished && sync.turnPhase === 'reveal' && (
            <SecondaryPlayerLabel name={currentPlayer.displayName}><PhaseTransition phaseKey={currentPlayer.id} type="scale" style={web && { minWidth: 0, flexShrink: 1 }}>
              <View style={styles.nowPlayingBadge}>
                <Text numberOfLines={web ? 1 : undefined} style={[styles.nowPlayingText, web ? { fontSize: 18, color: WebDesign.success } : { fontSize: 22, color: '#68E8A8' }]}>{currentPlayer.displayName}</Text>
              </View>
            </PhaseTransition></SecondaryPlayerLabel>
          )}
          {(!web || sync.turnPhase !== 'reveal') && <>
          <View style={{flex: 1}}/>
          <Text style={[styles.statusLabel, {
            color: sync.turnPhase === 'running' ? Colors.blue
              : sync.turnPhase === 'reveal' ? Colors.yellow
              : isFinished ? Colors.green
              : 'rgba(255,255,255,0.5)'
          }]}>
            {isFinished ? 'Finished' : sync.turnPhase === 'running' ? 'Running' : sync.turnPhase === 'reveal' ? 'Result' : 'Ready'}
          </Text>
          </>}
        </View>
        {turnHint && <Text style={styles.waitingHint}>{turnHint}</Text>}
      </LiquidGlass>}

      {/* Turn Result Banner */}
      {sync.turnPhase === 'reveal' && sync.lastResult && (
        <PhaseTransition phaseKey="reveal" type="scale">
        <LiquidGlass radius={24} style={[styles.card, { borderColor: getAccuracyBand(sync.lastResult.difference).color + '55' }]}>
          {sync.lastResult.skipped ? <Text style={styles.resultTitle}>Turn skipped · No time recorded</Text>
          : web ? <WebTurnFeedback result={sync.lastResult} /> : <>
          <View style={styles.resultHeader}>
            <IconSymbol name="flag.checkered" size={20} color={getAccuracyBand(sync.lastResult.difference).color} />
            <Text style={styles.resultTitle}>Round {sync.lastResult.round} result</Text>
            <View style={{flex: 1}}/>
            <View style={[styles.badge, { backgroundColor: getAccuracyBand(sync.lastResult.difference).color + '33' }]}>
              <Text style={[styles.badgeText, { color: getAccuracyBand(sync.lastResult.difference).color }]}>
                {getAccuracyBand(sync.lastResult.difference).title}
              </Text>
            </View>
          </View>
          <Animated.View entering={ZoomIn.springify().damping(12).stiffness(100).duration(600)} style={{ width: '100%', marginBottom: 12 }}>
            <LiquidGlass radius={20} variant="low" style={styles.resultMainMetricBox}>
              <Text style={styles.metricLabel}>Stopped at</Text>
              <Text style={[styles.mainMetricValue, { color: getAccuracyBand(sync.lastResult.difference).color }]}>
                {sync.lastResult.actualTime.toFixed(2)}s
              </Text>
            </LiquidGlass>
          </Animated.View>
          <View style={styles.resultSubMetrics}>
            <LiquidGlass radius={16} variant="low" style={styles.metricBox}>
              <Text style={styles.metricLabel}>Target</Text>
              <Text style={[styles.metricValue, { color: 'rgba(255,255,255,0.7)' }]}>{sync.lastResult.targetTime.toFixed(2)}</Text>
            </LiquidGlass>
            <LiquidGlass radius={16} variant="low" style={styles.metricBox}>
              <Text style={styles.metricLabel}>Difference</Text>
              <Text style={[styles.metricValue, { color: getAccuracyBand(sync.lastResult.difference).color }]}>
                {sync.lastResult.difference.toFixed(2)}
              </Text>
            </LiquidGlass>
          </View>

          </>}
          <Pressable
            testID="guess-seconds-next-button"
            accessibilityRole="button"
            style={[
              styles.primaryButton,
              { backgroundColor: web ? WebDesign.primary : Colors.blue, marginTop: 16 },
              isMultiplayer && !isHost && { opacity: 0.5 },
            ]}
            onPress={continueToNextTurn}
            disabled={isMultiplayer && !isHost}
          >
            <IconSymbol name="arrow.right" size={20} color="white" />
            <Text style={styles.primaryButtonText}>
              {sync.activeTurnIndex + 1 >= totalTurns ? 'See Results' : 'Next Turn'}
            </Text>
          </Pressable>
        </LiquidGlass>
        </PhaseTransition>
      )}

      {/* Control Card */}
      {!web && !isFinished && sync.turnPhase !== 'reveal' && (
        <PhaseTransition phaseKey={sync.turnPhase} type="scale">
        <LiquidGlass radius={24} style={styles.card}>
          <Text style={styles.sectionTitle}>Target Time</Text>
          <Text style={styles.sectionSubtitle}>
            {currentRoundTargetLocked ? "This round target is locked for all players." : "Choose the target for this round."}
          </Text>

          <View style={styles.selectorArea}>
            <Pressable
              style={[styles.stepperButton, !canEditTargetTime && styles.stepperDisabled]}
              testID="guess-seconds-minus" accessibilityRole="button" accessibilityLabel="Decrease target time"
              onPress={() => adjustTargetTime(-1)}
              disabled={!canEditTargetTime}
            >
              <IconSymbol name="minus" size={24} color={canEditTargetTime ? "white" : "rgba(255,255,255,0.3)"} />
            </Pressable>

            <LiquidGlass radius={20} variant="low" style={styles.timeDisplayBox}>
              {sync.turnPhase === 'running' ? (
                <Animated.View style={[styles.runningIndicator, breathingStyle]}>
                  <IconSymbol name="timer" size={32} color="rgba(255,255,255,0.3)" />
                  <Text style={styles.runningLabel}>Counting…</Text>
                </Animated.View>
              ) : (
                <Text testID="guess-seconds-target" style={styles.timeDisplay}>
                  {displayedTargetTime.toFixed(2)}
                </Text>
              )}
            </LiquidGlass>

            <Pressable
              style={[styles.stepperButton, !canEditTargetTime && styles.stepperDisabled]}
              testID="guess-seconds-plus" accessibilityRole="button" accessibilityLabel="Increase target time"
              onPress={() => adjustTargetTime(1)}
              disabled={!canEditTargetTime}
            >
              <IconSymbol name="plus" size={24} color={canEditTargetTime ? "white" : "rgba(255,255,255,0.3)"} />
            </Pressable>
          </View>

          <View style={styles.controlButtons}>
            {sync.turnPhase === 'ready' && (
              <PhaseTransition phaseKey="start-btn" type="scale">
                <Pressable
                  testID="guess-seconds-start-button"
                  accessibilityRole="button"
                  style={[styles.primaryButton, styles.giantButton, { backgroundColor: web ? WebDesign.primary : Colors.blue }, !isLocalActive && { opacity: 0.5 }]}
                  onPress={startTurn}
                  disabled={!isLocalActive}
                >
                  <IconSymbol name="play.fill" size={48} color="white" />
                  <Text style={styles.giantButtonText}>Start</Text>
                </Pressable>
              </PhaseTransition>
            )}
            {sync.turnPhase === 'running' && (
              <PhaseTransition phaseKey="stop-btn" type="scale">
                <Pressable
                  testID="guess-seconds-stop-button"
                  accessibilityRole="button"
                  style={[styles.primaryButton, styles.giantButton, { backgroundColor: Colors.red }, !isLocalActive && { opacity: 0.5 }]}
                  onPress={stopTurn}
                  disabled={!isLocalActive}
                >
                  <IconSymbol name="stop.fill" size={48} color="white" />
                  <Text style={styles.giantButtonText}>Stop</Text>
                </Pressable>
              </PhaseTransition>
            )}
          </View>
        </LiquidGlass>
        </PhaseTransition>
      )}

      {/* Live Score Table */}
      {sync.results.length > 0 && !isFinished && (
        <LiquidGlass radius={24} style={styles.card}>
          <Text style={styles.sectionTitle}>Scores</Text>
          <Text style={styles.sectionSubtitle}>Lower difference is better</Text>

          <View style={styles.scoreTable}>
            <View style={styles.scoreHeaderRow}>
              <Text style={[styles.scoreHeaderCell, { flex: 2 }]}>Player</Text>
              {Array.from({ length: currentRoundNumber }, (_, i) => (
                <Text key={i} style={styles.scoreHeaderCell}>R{i + 1}</Text>
              ))}
              <Text style={[styles.scoreHeaderCell, { fontWeight: 'bold' }]}>Total</Text>
            </View>

            {players.map((p) => {
              const pResults = sync.results.filter(r => r.playerId === p.id);
              const total = Math.round(pResults.reduce((sum, r) => sum + r.difference, 0) * 100) / 100;
              return (
                <View
                  key={p.id}
                  style={[
                    styles.scoreRow,
                    currentPlayer?.displayName === p.displayName && sync.turnPhase !== 'reveal' && styles.scoreRowActive,
                  ]}
                >
                  <Text style={[styles.scoreCell, { flex: 2 }]} numberOfLines={1}>{p.displayName}</Text>
                  {Array.from({ length: currentRoundNumber }, (_, roundIdx) => {
                    const roundResult = pResults.find(r => r.round === roundIdx + 1);
                    if (!roundResult || roundResult.skipped) return <Text key={roundIdx} style={styles.scoreCell}>—</Text>;
                    const band = getAccuracyBand(roundResult.difference);
                    return (
                      <Text key={roundIdx} style={[styles.scoreCell, { color: band.color }]}>
                        {roundResult.difference.toFixed(web ? 2 : 1)}
                      </Text>
                    );
                  })}
                  <Text style={[styles.scoreCell, { fontWeight: 'bold' }]}>{pResults.some(r => !r.skipped) ? total.toFixed(2) : '—'}</Text>
                </View>
              );
            })}
          </View>
        </LiquidGlass>
      )}

      {/* Final Ranking Card */}
      {isFinished && (
        <PhaseTransition phaseKey="finished" type="fade">
        <LiquidGlass radius={24} style={styles.card}>
          <ResultsScoreboard
            title="Final Results"
            subtitle="Most turns completed, then lowest total difference."
            entries={playerScores.map<RankEntry>((rank) => ({
              id: rank.player,
              name: rank.player,
              rankKey: [rank.turns, rank.total],
              isSkipped: rank.isSkipped,
              primary: rank.isSkipped ? 'Skipped' : `${rank.total.toFixed(2)}s diff`,
              secondary: rank.isSkipped ? 'Did not play' : `${rank.turns}/${roundsPerPlayer} turns · Avg ${rank.avg.toFixed(2)}s`,
            }))}
          />

          <Pressable
            style={[
              styles.primaryButton,
              { backgroundColor: Colors.green, marginTop: 16 },
              isMultiplayer && !isHost && { opacity: 0.5 },
            ]}
            onPress={playAgain}
            disabled={isMultiplayer && !isHost}
          >
            <IconSymbol name="arrow.counterclockwise" size={20} color="white" />
            <Text style={styles.primaryButtonText}>Play Again</Text>
          </Pressable>
        </LiquidGlass>
        </PhaseTransition>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  webControls: { flexGrow: 1, maxWidth: 480, paddingBottom: 16 },
  webStage: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 20 },
  webCue: { fontFamily: 'Viral-Bold', fontSize: 15, letterSpacing: 2, color: '#83E6FB' },
  webTarget: { ...WebDesign.numbers, color: '#F4F7FC', fontFamily: 'Viral-Black', fontSize: 68 },
  webUnit: { color: GameDesign.text, fontSize: 16 },
  webHint: { color: GameDesign.muted, fontSize: 16, textAlign: 'center' },
  webStart: { ...WebDesign.action, width: '100%', minHeight: 58, alignItems: 'center', justifyContent: 'center' },
  webStartText: { fontFamily: 'Viral-Bold', fontSize: 21, color: '#FFF' },
  webFeedback: { alignItems: 'center', gap: 8 },
  webLabel: { fontSize: 14, fontWeight: '600', color: GameDesign.muted },
  webDelta: { ...WebDesign.numbers, color: GameDesign.text, fontSize: 32, fontFamily: 'Viral-Black', textAlign: 'center' },
  webTimes: { flexDirection: 'row', width: '100%', gap: 8, marginTop: 8 },
  webTime: { flex: 1, alignItems: 'center', paddingVertical: 12, gap: 4, backgroundColor: GameDesign.surface, borderRadius: 16, ...WebDesign.rowOutline },
  container: { padding: 16, gap: 16, paddingBottom: 40, maxWidth: 600, width: '100%', alignSelf: 'center' },
  card: {
    padding: 20,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  roundText: { color: web ? GameDesign.muted : 'rgba(255,255,255,0.5)', fontSize: 14, fontWeight: '600' },
  nowPlayingBadge: {
    backgroundColor: 'rgba(52, 199, 89, 0.12)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14,
    borderWidth: 1, borderColor: 'rgba(52, 199, 89, 0.25)',
  },
  nowPlayingText: { color: Colors.green, fontSize: 16, fontFamily: 'Viral-Black' },
  statusLabel: { fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  waitingHint: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13, marginTop: 8, fontStyle: 'italic',
  },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  resultTitle: { color: 'white', fontSize: 16, fontFamily: 'Viral-Black' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  badgeText: { fontSize: 13, fontWeight: '700' },
  resultMainMetricBox: {
    paddingVertical: 24, alignItems: 'center',
    marginBottom: 12,
  },
  mainMetricValue: { color: 'white', fontSize: 72, fontFamily: 'Viral-Black', fontVariant: ['tabular-nums'] },
  resultSubMetrics: { flexDirection: 'row', gap: 10 },
  metricBox: {
    flex: 1,
    paddingVertical: 14, alignItems: 'center',
  },
  metricLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 12, fontWeight: '600', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  metricValue: { color: 'white', fontSize: 18, fontFamily: 'Viral-Black', fontVariant: ['tabular-nums'] },
  sectionTitle: { color: 'white', fontSize: 16, fontFamily: 'Viral-Black' },
  sectionSubtitle: { color: 'rgba(255,255,255,0.45)', fontSize: 14, marginTop: 2, marginBottom: 16 },
  selectorArea: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  stepperButton: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: 'rgba(10, 132, 255, 0.25)', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(10, 132, 255, 0.4)',
  },
  stepperDisabled: { backgroundColor: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.06)' },
  timeDisplayBox: {
    flex: 1,
    paddingVertical: 20, alignItems: 'center', justifyContent: 'center',
  },
  timeDisplay: { color: 'white', fontSize: web ? 40 : 54, fontFamily: 'Viral-Black', fontVariant: ['tabular-nums'] },
  runningIndicator: { alignItems: 'center', justifyContent: 'center', gap: 6 },
  runningLabel: { color: 'rgba(255,255,255,0.3)', fontSize: 15, fontWeight: '600' },
  controlButtons: { gap: 14 },
  primaryButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    paddingVertical: 18,  overflow: 'hidden', minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  primaryButtonText: { color: 'white', fontSize: 16, fontFamily: 'Viral-Black' },
  giantButton: { paddingVertical: 40, borderRadius: 28 },
  giantButtonText: { color: 'white', fontSize: 22, fontFamily: 'Viral-Black' },
  scoreTable: { gap: 2 },
  scoreHeaderRow: {
    flexDirection: 'row', paddingVertical: 8, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  scoreHeaderCell: { flex: 1, color: 'rgba(255,255,255,0.45)', fontSize: 12, fontWeight: '600', textAlign: 'center', textTransform: 'uppercase' },
  scoreRow: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 4, borderRadius: 10 },
  scoreRowActive: { backgroundColor: 'rgba(10, 132, 255, 0.1)' },
  scoreCell: { flex: 1, color: 'white', fontSize: 15, textAlign: 'center', fontVariant: ['tabular-nums'] },
});
