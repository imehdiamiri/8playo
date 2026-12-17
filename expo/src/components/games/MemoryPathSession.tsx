import { AudioManager } from '@/src/services/AudioManager';
import { isWeb } from '@/src/utils/platform';
import { WebMemoryPath } from './WebMemoryBoard';
import { SecondaryPlayerLabel, useGameActivity } from './GameActivity';
import { Colors } from '@/src/theme/Colors';
import { elapsedMs } from '@/src/utils/partyRounds';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSequence, withTiming } from 'react-native-reanimated';

import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { GamePassPhoneView, GameResultsScreen, GamePlayerCompleteView } from './SharedGameComponents';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import * as Haptics from '@/src/utils/safeHaptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ResultsScoreboard } from './ResultsScoreboard';
import { PhaseTransition } from './PhaseTransition';

interface Props { session: GameSession; }
type Phase = 'ready' | 'countdown' | 'playing' | 'playerComplete' | 'results';
import { generatePath, type PathCoord } from '@/src/utils/memoryPath';
type TileState = 'hidden' | 'start' | 'end' | 'correct' | 'wrong';
interface PlayerResult { playerId: string; timeMs: number; attempts: number; finished: boolean; progress: number; }

const GRID_MAP: Record<string, number> = { easy: 5, medium: 6, hard: 7, expert: 8 };
const DEFAULT_GRID = 5;

export function MemoryPathSession({ session }: Props) {
  const registerSkip = useRegisterSkip();
  const GRID = GRID_MAP[session.gameConfig?.gridSize] ?? DEFAULT_GRID;
  const pathLength = session.gameConfig?.pathLength ?? 8;
  const gameMode: 'timeRace' | 'turnBased' = session.gameConfig?.gameMode ?? 'timeRace';
  const MAX_ATTEMPTS = 3; // for turn-based mode

  const [phase, setPhase] = useState<Phase>('ready');
  const [playerIndex, setPlayerIndex] = useState(0);
  useGameActivity(isWeb ? undefined : session.players[playerIndex]?.displayName, phase);
  const [path, setPath] = useState<PathCoord[]>([]);
  const [tileStates, setTileStates] = useState<TileState[][]>([]);
  const [progress, setProgress] = useState(1); // starts at 1 (start tile already known)
  const [attempts, setAttempts] = useState(0);
  const [turnAttempts, setTurnAttempts] = useState(MAX_ATTEMPTS); // for turn-based
  const [wrongTile, setWrongTile] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [results, setResults] = useState<PlayerResult[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState<number | null>(null);
  const shakeAnim = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shakeAnim.value }] }));
  const startedAt = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingTimers = useRef(new Set<ReturnType<typeof setTimeout>>());
  const finishing = useRef(false);
  const later = (callback: () => void, delay: number) => {
    const timer = setTimeout(() => { pendingTimers.current.delete(timer); callback(); }, delay);
    pendingTimers.current.add(timer);
  };
  const cancelPending = () => {
    pendingTimers.current.forEach(clearTimeout);
    pendingTimers.current.clear();
  };
  useEffect(() => () => cancelPending(), []);

  const players = session.players;
  const player = players[playerIndex];
  const stepsToFind = Math.max(0, path.length - 1);
  const stepsFound = Math.max(0, progress - 1);

  useEffect(() => {
    if (phase === 'playing') {
      startedAt.current = performance.now();
      timerRef.current = setInterval(() => setElapsed(elapsedMs(startedAt.current) / 1000), 100);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  useEffect(() => {
    if (phase === 'playing') {
      registerSkip(() => {
        if (finishing.current) return;
        finishing.current = true;
        cancelPending();
        if (timerRef.current) clearInterval(timerRef.current);
        setResults(prev => [...prev, { playerId: player.id, timeMs: 0, attempts: 0, finished: false, progress: 0 }]);
        if (playerIndex + 1 >= players.length) setPhase('results');
        else { setPlayerIndex(i => i + 1); setPhase('ready'); }
      }, player?.displayName);
    } else {
      registerSkip(null);
    }
    return () => registerSkip(null);
  }, [phase, playerIndex, player, players.length]);

  const initBoard = () => {
    const p = generatePath(GRID, GRID, pathLength);
    setPath(p);
    const states: TileState[][] = Array.from({ length: GRID }, () => Array(GRID).fill('hidden'));
    states[p[0].row][p[0].col] = 'start';
    states[p[p.length - 1].row][p[p.length - 1].col] = 'end';
    setTileStates(states);
    setProgress(1);
    setAttempts(0);
    setTurnAttempts(MAX_ATTEMPTS);
    setElapsed(0);
    setWrongTile(null);
  };

  const handleStart = () => {
    cancelPending();
    finishing.current = false;
    setIsAnimating(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); AudioManager.play('scoreUp', 0.6);
    initBoard();
    setPhase('countdown');
    later(() => setPhase('playing'), 1500);
  };

  const resetBoard = (currentPath: PathCoord[], prog: number) => {
    const states: TileState[][] = Array.from({ length: GRID }, () => Array(GRID).fill('hidden'));
    states[currentPath[0].row][currentPath[0].col] = 'start';
    states[currentPath[currentPath.length - 1].row][currentPath[currentPath.length - 1].col] = 'end';
    for (let i = 0; i < prog; i++) {
      const t = currentPath[i];
      if (i === 0) states[t.row][t.col] = 'start';
      else states[t.row][t.col] = 'correct';
    }
    setTileStates(states);
  };

  const triggerShake = () => {
    shakeAnim.value = withSequence(
      withTiming(-4, { duration: 50 }),
      withTiming(4, { duration: 50 }),
      withTiming(-4, { duration: 50 }),
      withTiming(4, { duration: 50 }),
      withTiming(0, { duration: 50 }),
    );
  };

  const handleTap = (row: number, col: number) => {
    if (phase !== 'playing' || wrongTile || isAnimating || finishing.current) return;
    const expected = path[progress];
    if (!expected) return;

    if (row === expected.row && col === expected.col) {
      // Correct
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const newProg = progress + 1;
      setProgress(newProg);
      const newStates = tileStates.map(r => [...r]);
      newStates[row][col] = newProg >= path.length ? 'end' : 'correct';
      setTileStates(newStates);

      if (newProg >= path.length) {
        finishing.current = true;
        registerSkip(null);
        const timeMs = elapsedMs(startedAt.current);
        setElapsed(timeMs / 1000);
        // Complete!
        if (timerRef.current) clearInterval(timerRef.current);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); AudioManager.play('scoreUp', 0.6);
        
        setIsAnimating(true);
        // Keep path tiles visible (correct state), blink each one-by-one
        const litStates: TileState[][] = Array.from({ length: GRID }, () => Array(GRID).fill('hidden'));
        for (let i = 0; i < path.length; i++) {
          const t = path[i];
          litStates[t.row][t.col] = i === 0 ? 'start' : i === path.length - 1 ? 'end' : 'correct';
        }
        setTileStates(litStates);

        let step = 0;
        const animateStep = () => {
          if (step < path.length) {
            setHighlightIndex(step);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            step++;
            later(animateStep, 120);
          } else {
            setHighlightIndex(null);
            later(() => {
              setIsAnimating(false);
              setResults(prev => [...prev, { playerId: player.id, timeMs, attempts: attempts + 1, finished: true, progress: newProg }]);
              if (playerIndex + 1 >= players.length) setPhase('results');
              else setPhase('playerComplete');
            }, 400);
          }
        };
        later(animateStep, 120);
      }
    } else {
      // Wrong
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error); AudioManager.play('wrong', 0.5);
      setAttempts(prev => prev + 1);
      setWrongTile(`${row},${col}`);
      const newStates = tileStates.map(r => [...r]);
      newStates[row][col] = 'wrong';
      setTileStates(newStates);
      triggerShake();

      if (gameMode === 'turnBased') {
        const remaining = turnAttempts - 1;
        setTurnAttempts(remaining);
        if (remaining <= 0) {
          finishing.current = true;
          registerSkip(null);
          const timeMs = elapsedMs(startedAt.current);
          if (timerRef.current) clearInterval(timerRef.current);
          later(() => {
            setWrongTile(null);
            if (timerRef.current) clearInterval(timerRef.current);
            setResults(prev => [...prev, { playerId: player.id, timeMs, attempts: attempts + 1, finished: false, progress: stepsFound }]);
            if (playerIndex + 1 >= players.length) setPhase('results');
            else setPhase('playerComplete');
          }, 500);
          return;
        }
      }

      later(() => {
        setWrongTile(null);
        setProgress(1);
        resetBoard(path, 1);
      }, 500);
    }
  };

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60), secs = Math.floor(s) % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const { width: sw, height: sh } = useWindowDimensions();
  const maxStageByHeight = Math.max(260, sh - 280);
  const stageWidth = Math.min(Math.min(sw, 520), maxStageByHeight);
  const spacing = 6;
  const tileSz = Math.min((stageWidth - 24 * 2 - spacing * (GRID - 1)) / GRID, 75);

  const getTileColors = (state: TileState, isWrong: boolean): [string, string] => {
    if (isWrong) return ['rgba(255,59,48,0.5)', 'rgba(255,59,48,0.3)'];
    switch (state) {
      case 'correct': return ['rgba(0,199,190,0.5)', 'rgba(0,199,190,0.25)'];
      case 'start': return ['rgba(52,199,89,0.3)', 'rgba(52,199,89,0.15)'];
      case 'end': return ['rgba(90,200,250,0.3)', 'rgba(90,200,250,0.15)'];
      default: return ['rgba(255,255,255,0.06)', 'rgba(255,255,255,0.03)'];
    }
  };

  const getTileBorder = (state: TileState, isWrong: boolean): string => {
    if (isWrong) return 'rgba(255,59,48,0.7)';
    switch (state) {
      case 'correct': return 'rgba(0,199,190,0.5)';
      case 'start': return 'rgba(52,199,89,0.5)';
      case 'end': return 'rgba(90,200,250,0.5)';
      default: return 'rgba(255,255,255,0.08)';
    }
  };

  if (phase === 'ready') {
    return (
      <PhaseTransition phaseKey={`ready-${playerIndex}`} style={{ flex: 1 }}>
        <GamePassPhoneView
          playerName={player.displayName}
          title={players.length > 1 && playerIndex > 0 ? "Pass the phone to" : "Get ready"}
          subtitle={`Memory Path: Find the hidden path from Start to End!`}
          accentColor="#00C7BE"
          onReady={handleStart}
          onSkip={() => {
            // Record a skipped/DNF result for this player
            setResults(prev => [...prev, { playerId: player.id, timeMs: 0, attempts: 0, finished: false, progress: 0 }]);
            if (playerIndex + 1 >= players.length) setPhase('results');
            else { setPlayerIndex(i => i + 1); setPhase('ready'); }
          }}
        />
      </PhaseTransition>
    );
  }

  if (phase === 'countdown') {
    return (
      <View style={s.container}>
        <View style={s.center}>
          <IconSymbol name="map.fill" size={56} color="#00C7BE" />
          <Text style={s.title}>Memory Path</Text>
          <Text style={[s.sub, { color: '#00C7BE', fontSize: 22, fontWeight: 'bold' }]}>Get Ready...</Text>
        </View>
      </View>
    );
  }

  if (phase === 'playing') {
    if (isWeb) return <WebMemoryPath size={GRID} player={players.length > 1 ? player.displayName : undefined}
      trail={path.slice(0, progress)} goal={path[path.length - 1]} total={stepsToFind}
      mistakes={attempts} tries={gameMode === 'turnBased' ? turnAttempts : undefined}
      failed={wrongTile} highlight={highlightIndex} locked={!!wrongTile || isAnimating}
      time={formatTime(elapsed)} onTap={handleTap}/>;
    return (
      <View style={s.container}>
        <View style={s.topBar}>
          <View style={{ flex: 1 }}>
            <SecondaryPlayerLabel name={player.displayName}><Text style={s.hName}>{player.displayName}</Text></SecondaryPlayerLabel>
            <Text style={s.hSub}>{stepsFound}/{stepsToFind} steps{gameMode === 'turnBased' ? ` · ${turnAttempts} tries left` : ''}</Text>
          </View>
          <View style={s.timerPill}>
            <IconSymbol name="timer" size={16} color="#00C7BE" />
            <Text style={s.timerTx}>{formatTime(elapsed)}</Text>
          </View>
        </View>
        <View style={s.progWrap}>
          <View style={s.progBg}>
            <LinearGradient colors={['#00C7BE','#5AC8FA']} start={{x:0,y:0}} end={{x:1,y:0}}
              style={[s.progFill, { width: stepsToFind > 0 ? `${(stepsFound/stepsToFind)*100}%` as any : '0%' }]} />
          </View>
          <Text style={s.progTx}>Step {stepsFound} of {stepsToFind}</Text>
        </View>
        <Animated.View style={[s.gridWrap, shakeStyle]}>
          {Array.from({ length: GRID }).map((_, r) => (
            <View key={r} style={s.gridRow}>
              {Array.from({ length: GRID }).map((_, c) => {
                const state = tileStates[r]?.[c] || 'hidden';
                const step = path.findIndex(cell => cell.row === r && cell.col === c);
                const isW = wrongTile === `${r},${c}`;
                let colors = getTileColors(state, isW);
                let border = getTileBorder(state, isW);
                
                const isHighlight = highlightIndex !== null && path[highlightIndex]?.row === r && path[highlightIndex]?.col === c;
                if (isHighlight) {
                  colors = ['rgba(255,255,255,0.9)', 'rgba(255,255,255,0.6)'];
                  border = '#fff';
                }

                return (
                  <Pressable key={c} testID={`path-tile-${r}-${c}`} accessibilityRole="button" onPress={() => handleTap(r, c)}
                  accessibilityLabel={state === 'correct' ? 'Step ' + step : state === 'hidden' ? 'Tile, row ' + (r + 1) + ', column ' + (c + 1) : state}
                    disabled={state === 'correct' || state === 'start'}
                    style={{ width: tileSz, height: tileSz }}>
                    <LinearGradient colors={colors as [string, string]} start={{x:0,y:0}} end={{x:1,y:1}}
                      style={[s.tile, { borderColor: state === 'correct' && step === progress - 1 ? '#9BF6E9' : border }]}>
                      {state === 'start' && <Text style={[s.tileLbl, { color: Colors.green }]}>Start</Text>}
                      {state === 'end' && <Text style={[s.tileLbl, { color: '#5AC8FA' }]}>End</Text>}
                    {state === 'correct' && <Text style={[s.tileLbl, {color: '#D4FBF2'}]}>{step}</Text>}
                    </LinearGradient>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Animated.View>

      </View>
    );
  }

  if (phase === 'playerComplete') {
    return (
      <GamePlayerCompleteView
        prevPlayerName={players[playerIndex]?.displayName}
        nextPlayerName={players[playerIndex + 1]?.displayName || 'Next Player'}
        prevResultLine={results[playerIndex]?.finished
          ? `Completed in ${formatTime(elapsed)}`
          : `Out of tries · ${results[playerIndex]?.progress ?? 0} correct steps`}
        onReady={() => { setPlayerIndex(i => i+1); handleStart(); }}
        accentColor="#00C7BE"
      />
    );
  }

  // Results
  const sorted = [...players]
    .map(p => {
      const r = results.find(x => x.playerId === p.id);
      const isFinished = !!r?.finished;
      return {
        player: p,
        result: r,
        isFinished,
        isSkipped: !isFinished,
      };
    })
    .sort((a, b) => {
      if (a.isFinished !== b.isFinished) return a.isFinished ? -1 : 1;
      return (a.result?.timeMs ?? 999999) - (b.result?.timeMs ?? 999999);
    });

  return (
    <View style={s.container}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <ResultsScoreboard
          entries={sorted.map(({ player, result, isSkipped, isFinished }) => ({
            id: player.id,
            name: player.displayName ?? 'Player',
            isSkipped,
            rankKey: [result?.timeMs ?? 0],
            unrankedReason: !isFinished && result?.attempts ? 'Out of tries' : undefined,
            primary: isFinished ? `${(result!.timeMs / 1000).toFixed(1)}s` : 'Skipped',
            secondary: isFinished ? `${result!.attempts} tries` : (result?.attempts ? `${result.progress} correct steps` : 'Skipped turn'),
          }))}
          title={players.length > 1 ? 'Final Rankings' : results[0]?.finished ? 'Complete!' : 'Round ended'}
          shareGameName="Memory Path"
          onPlayAgain={() => {
            setPlayerIndex(0);
            setResults([]);
            setPhase('ready');
          }}
          playAgainTitle="Play Again"
          playAgainIcon="arrow.clockwise"
        />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  iconBox: { width: 100, height: 100, borderRadius: 28, backgroundColor: 'rgba(0,199,190,0.14)', alignItems: 'center', justifyContent: 'center' },
  title: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black', marginTop: 16 },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: 15, marginTop: 8 },
  pill: { backgroundColor: 'rgba(52,199,89,0.15)', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 12, borderWidth: 1, borderColor: 'rgba(52,199,89,0.3)' },
  pillTx: { color: Colors.green, fontSize: 12, fontFamily: 'Viral-Black' },
  bubbleRow: { flexDirection: 'row', gap: 16, marginTop: 24 },
  bubble: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14 },
  bv: { color: '#fff', fontSize: 15, fontFamily: 'Viral-Black' },
  bl: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
  btn: { backgroundColor: '#007AFF', paddingVertical: 16, borderRadius: 16, width: '100%', maxWidth: 520, alignSelf: 'center', alignItems: 'center', marginTop: 32 },
  btnTx: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8, maxWidth: 520, width: '100%', alignSelf: 'center' },
  hName: { color: '#fff', fontSize: 17, fontFamily: 'Viral-Black' },
  hSub: { color: '#00C7BE', fontSize: 12, fontWeight: '600', marginTop: 2 },
  timerPill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.08)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  timerTx: { color: '#fff', fontSize: 20, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  progWrap: { paddingHorizontal: 16, marginBottom: 12, maxWidth: 520, width: '100%', alignSelf: 'center' },
  progBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden' },
  progFill: { height: 8, borderRadius: 4 },
  progTx: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '600', marginTop: 4 },
  gridWrap: { alignSelf: 'center', gap: 6, paddingHorizontal: 24, maxWidth: 520, width: '100%' },
  gridRow: { flexDirection: 'row', gap: 6 },
  tile: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1.2 },
  tileLbl: { fontSize: 10, fontFamily: 'Viral-Black' },
  rankRow: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 12, backgroundColor: 'rgba(255,255,255,0.035)', borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)', marginBottom: 10 },
  rankFirst: { backgroundColor: 'rgba(255,204,0,0.06)', borderColor: 'rgba(255,204,0,0.2)' },
  rankCircle: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)' },
  rankNum: { color: 'rgba(255,255,255,0.5)', fontSize: 17, fontWeight: 'bold' },
  rankName: { color: '#fff', fontSize: 15, fontFamily: 'Viral-Black' },
  rankDet: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 },
});
