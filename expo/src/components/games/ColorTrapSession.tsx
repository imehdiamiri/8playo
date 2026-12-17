import { arenaCoordinate } from '@/src/utils/mobileLayout';
import { SecondaryPlayerLabel, useGameActivity } from './GameActivity';
import { Colors, Typography } from '@/src/theme/Colors';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import { AudioManager } from '@/src/services/AudioManager';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, runOnJS } from 'react-native-reanimated';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { GamePassPhoneView, GameResultsScreen, GamePlayerCompleteView, playSharedSound } from './SharedGameComponents';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import { PhaseTransition } from './PhaseTransition';

interface Props { session: GameSession; }
type Phase = 'ready' | 'playing' | 'playerComplete' | 'results';

const PALETTE = isWeb ? ['#FF8386', '#79B8FF', '#7BE2AF', '#FFD26C', '#CAA7FF']
  : [Colors.red, '#007AFF', Colors.green, Colors.yellow, '#AF52DE'];
const PALETTE_NAMES = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];

// Shape identifies the color, never whether it is safe. Keep this mapping
// stable across the legend, the next player's warning and every moving orb.
const SHAPES = [
  { name: 'heart', path: 'M12 21 3.6 12.7C-2 6 6 0 12 6 18 0 26 6 20.4 12.7Z' },
  { name: 'diamond', path: 'M12 1 22 12 12 23 2 12Z' },
  { name: 'triangle', path: 'M12 2 23 21H1Z' },
  { name: 'star', path: 'M12 1 15.4 8 23 9 17.5 14.5 19 22 12 18.4 5 22 6.5 14.5 1 9 8.6 8Z' },
  { name: 'plus', path: 'M9 2H15V9H22V15H15V22H9V15H2V9H9Z' },
] as const;
const targetName = (index: number) => `${PALETTE_NAMES[index]} ${SHAPES[index].name}`;

function TrapShape({ index, size }: { index: number; size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <Path d={SHAPES[index].path} fill="none" stroke="#161A32" strokeWidth={2.2} strokeLinejoin="round" />
  </Svg>;
}

interface Spawn { id: number; appearAt: number; xPercent: number; yPercent: number; colorIndex: number; size: number; }
interface ActiveTile {
  id: number; spawnedAt: number; xPercent: number; yPercent: number;
  colorIndex: number; size: number; isHit: boolean;
}
interface PlayerResult {
  playerId: string; hits: number; misses: number; mistakes: number; score: number;
}

// Difficulty definitions
const DIFFICULTIES = {
  easy: { spawnInterval: 0.9, tileLifetime: 2.0, totalDuration: 20, label: 'Easy' },
  medium: { spawnInterval: 0.65, tileLifetime: 1.6, totalDuration: 30, label: 'Medium' },
  hard: { spawnInterval: 0.45, tileLifetime: 1.2, totalDuration: 45, label: 'Hard' },
  extreme: { spawnInterval: 0.3, tileLifetime: 0.85, totalDuration: 60, label: 'Extreme' },
};

type Difficulty = keyof typeof DIFFICULTIES;

function generateSpawns(diff: typeof DIFFICULTIES.medium, seed: number): Spawn[] {
  const spawns: Spawn[] = [];
  let t = 0.5; let id = 0;
  const rng = seedRng(seed);
  while (t < diff.totalDuration) {
    spawns.push({
      id: id++,
      appearAt: t,
      xPercent: 10 + rng() * 80,
      yPercent: 5 + rng() * 90,
      colorIndex: Math.floor(rng() * 5),
      size: 0.85 + rng() * 0.3,
    });
    t += diff.spawnInterval * (0.7 + rng() * 0.6);
  }
  return spawns;
}

/** Minimum centre-to-centre distance between circles (in percent of screen) */
const MIN_DIST_PCT = 22;

// The web board keeps one finger-sized target per slot. An active target
// retains its slot through a resize and cannot be obscured by a new one.
const WEB_SLOTS = Array.from({ length: 9 }, (_, i) => ({
  x: (i % 3 + .5) * 100 / 3, y: (Math.floor(i / 3) + .5) * 100 / 3,
}));

function seedRng(seed: number) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}

/* ─── Animated Circle ─────────────────────────────────── */
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function AnimatedCircle({
  tile, lifetime, tileSize, color, onTap, arena,
}: {
  tile: ActiveTile; lifetime: number; arena: { width: number; height: number };
  tileSize: number; color: string; onTap: (id: number) => void;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withTiming(1, {
      duration: lifetime * 1000,
      easing: Easing.linear,
    });
  }, [lifetime]);

  const finalSize = isWeb ? Math.max(WebDesign.touchSize, tileSize * tile.size) : tileSize * tile.size;

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.value;
    let scale = 1;
    let opacity = 1;

    if (p < 0.15) {
      // Appear: smooth spring-like ease
      const t = p / 0.15;
      scale = t * t * (3 - 2 * t);
      opacity = t;
    } else if (p > 0.75) {
      // Disappear: gentle fade + shrink
      const t = (p - 0.75) / 0.25;
      const eased = t * t;
      scale = 1 - eased * 0.4;
      opacity = 1 - eased;
    }

    return {
      opacity,
      transform: [
        { translateX: -finalSize / 2 },
        { translateY: -finalSize / 2 },
        { scale },
      ],
    };
  });

  // Animate only the artwork. A shrinking orb keeps its full touch target.
  if (isWeb) {
    return (
      <Pressable
        testID={`color-trap-tile-${tile.id}`} accessibilityRole="button"
        accessibilityLabel={targetName(tile.colorIndex)} onPress={() => onTap(tile.id)}
        style={{
          position: 'absolute', width: finalSize, height: finalSize, borderRadius: finalSize / 2,
          left: arenaCoordinate(tile.xPercent, arena.width, finalSize) - finalSize / 2,
          top: arenaCoordinate(tile.yPercent, arena.height, finalSize) - finalSize / 2,
        }}
      >
        <Animated.View pointerEvents="none" style={[st.circleTile, {
          left: finalSize / 2, top: finalSize / 2, width: finalSize, height: finalSize,
          borderRadius: finalSize / 2, backgroundColor: color,
          borderBottomColor: 'rgba(10,15,36,.16)', borderBottomWidth: 4,
        }, animatedStyle]}>
          <TrapShape index={tile.colorIndex} size={finalSize * .43} />
        </Animated.View>
      </Pressable>
    );
  }

  return (
    <AnimatedPressable
      testID={`color-trap-tile-${tile.id}`}
      accessibilityRole="button"
      onPress={() => onTap(tile.id)}
      style={[
        st.circleTile,
        {
          left: arenaCoordinate(tile.xPercent, arena.width, finalSize),
          top: arenaCoordinate(tile.yPercent, arena.height, finalSize),
          width: finalSize,
          height: finalSize,
          borderRadius: finalSize / 2,
          backgroundColor: color,
        },
        animatedStyle,
      ]}
    />
  );
}

export function ColorTrapSession({ session }: Props) {
  const registerSkip = useRegisterSkip();
  const players = session.players;
  const [phase, setPhase] = useState<Phase>('ready');
  const [playerIdx, setPlayerIdx] = useState(0);
  useGameActivity(session.players[playerIdx]?.displayName, phase);
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    const d = session.gameConfig?.difficulty;
    if (d === 'easy' || d === 'medium' || d === 'hard' || d === 'extreme') return d;
    return 'medium';
  });
  const [results, setResults] = useState<PlayerResult[]>([]);

  // Game state
  const [forbiddenIdx, setForbiddenIdx] = useState(() => Math.floor(Math.random() * 5));
  const [nextForbidden, setNextForbidden] = useState(() => Math.floor(Math.random() * PALETTE.length));
  const [spawns, setSpawns] = useState<Spawn[]>([]);
  const [activeTiles, setActiveTiles] = useState<ActiveTile[]>([]);
  const [elapsed, setElapsed] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);   // expired non-forbidden circles
  const [mistakes, setMistakes] = useState(0); // tapped forbidden circles

  const timerProgress = useSharedValue(1);
  const timerAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: `${timerProgress.value * 100}%`,
    };
  });

  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const spawnCursorRef = useRef(0);
  const elapsedRef = useRef(0);
  const activeTilesRef = useRef<ActiveTile[]>([]);
  const hitsRef = useRef(0);
  const missesRef = useRef(0);
  const mistakesRef = useRef(0);
  const gameActiveRef = useRef(false);

  const diff = DIFFICULTIES[difficulty];
  const player = players[playerIdx];

  const { width: sw, height: sh } = useWindowDimensions();
  const [arena, setArena] = useState({ width: 0, height: 0 });
  const stageWidth = Math.min(sw, 560);
  const extent = Math.min(arena.width || stageWidth, arena.height || stageWidth);
  const tileSize = isWeb ? Math.min(94, extent * .26) : extent * .20;
  const compact = sh < 520;

  const startGame = (turnIndex = playerIdx, turnForbidden = forbiddenIdx) => {
    if (gameActiveRef.current || !players[turnIndex]) return;
    setPlayerIdx(turnIndex);
    setForbiddenIdx(turnForbidden);
    setNextForbidden(Math.floor(Math.random() * PALETTE.length));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const seed = Date.now();
    const sp = generateSpawns(diff, seed);
    setSpawns(sp);
    setActiveTiles([]);
    setElapsed(0);
    setHits(0);
    setMisses(0);
    setMistakes(0);
    hitsRef.current = 0;
    missesRef.current = 0;
    mistakesRef.current = 0;
    spawnCursorRef.current = 0;
    elapsedRef.current = 0;
    activeTilesRef.current = [];
    gameActiveRef.current = true;

    // Start UI-thread timer animation
    timerProgress.value = 1;
    timerProgress.value = withTiming(0, {
      duration: diff.totalDuration * 1000,
      easing: Easing.linear,
    });

    const startedAt = performance.now();
    tickRef.current = setInterval(() => {
      if (!gameActiveRef.current) return;
      elapsedRef.current = Math.min(diff.totalDuration, (performance.now() - startedAt) / 1000);
      setElapsed(elapsedRef.current);

      // Spawn new circles with collision avoidance
      while (spawnCursorRef.current < sp.length && sp[spawnCursorRef.current].appearAt <= elapsedRef.current) {
        const s = sp[spawnCursorRef.current];
        let xP = s.xPercent;
        let yP = s.yPercent;

        if (isWeb) {
          const available = WEB_SLOTS.filter(slot => !activeTilesRef.current.some(tile =>
            !tile.isHit && tile.xPercent === slot.x && tile.yPercent === slot.y));
          const slot = available[Math.floor(s.xPercent / 100 * available.length)];
          if (slot) {
            activeTilesRef.current.push({ ...s, xPercent: slot.x, yPercent: slot.y,
              spawnedAt: elapsedRef.current, isHit: false });
            spawnCursorRef.current++;
            continue;
          }
        }
        // Try to find a non-overlapping position
        let attempts = 0;
        const localRng = seedRng(s.id * 997 + Date.now());
        while (attempts < 20) {
          let overlaps = false;
          for (const existing of activeTilesRef.current) {
            if (existing.isHit) continue;
            const dx = xP - existing.xPercent;
            const dy = yP - existing.yPercent;
            if (Math.sqrt(dx * dx + dy * dy) < MIN_DIST_PCT) {
              overlaps = true;
              break;
            }
          }
          if (!overlaps) break;
          xP = 10 + localRng() * 80;
          yP = 5 + localRng() * 90;
          attempts++;
        }

        activeTilesRef.current.push({ ...s, xPercent: xP, yPercent: yP, spawnedAt: elapsedRef.current, isHit: false });
        spawnCursorRef.current++;
      }

      // Expire circles
      const lt = diff.tileLifetime;
      const expiring = activeTilesRef.current.filter(tile =>
        !tile.isHit && (elapsedRef.current - tile.spawnedAt) >= lt
      );

      // Non-forbidden expired = miss (player failed to tap)
      for (const tile of expiring) {
        if (tile.colorIndex !== turnForbidden) {
          missesRef.current++;
          setMisses(missesRef.current);
        }
      }

      // Keep only active unhit circles within their lifetime
      activeTilesRef.current = activeTilesRef.current.filter(tile => {
        if (tile.isHit) return false;
        if ((elapsedRef.current - tile.spawnedAt) >= lt) return false;
        return true;
      });

      setActiveTiles([...activeTilesRef.current]);

      // Check game duration
      if (elapsedRef.current >= diff.totalDuration) {
        finishGame(turnIndex);
      }
    }, 100);

    setPhase('playing');
  };

  const finishGame = useCallback((turnIndex: number) => {
    if (!gameActiveRef.current || !players[turnIndex]) return;
    gameActiveRef.current = false;
    if (tickRef.current) clearInterval(tickRef.current);
    timerProgress.value = 0;
    const h = hitsRef.current;
    const mi = missesRef.current;
    const mk = mistakesRef.current;
    const score = Math.max(0, h * 10 - mi * 5 - mk * 15);
    setResults(prev => [...prev, {
      playerId: players[turnIndex].id, hits: h, misses: mi, mistakes: mk, score,
    }]);
    setPhase(turnIndex + 1 >= players.length ? 'results' : 'playerComplete');
  }, [players]);

  const handleTap = (tileId: number) => {
    if (!gameActiveRef.current) return;
    const idx = activeTilesRef.current.findIndex(t => t.id === tileId && !t.isHit);
    if (idx < 0) return;
    const tile = activeTilesRef.current[idx];

    if (tile.colorIndex === forbiddenIdx) {
      // Wrong! Tapped the forbidden color → mistake
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      mistakesRef.current++;
      AudioManager.play('wrong');
      setMistakes(mistakesRef.current);
    } else {
      // Correct!
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      hitsRef.current++;
      AudioManager.play('scoreUp', 0.6);
      setHits(hitsRef.current);
    }

    // Remove hit tile immediately from the active tiles
    activeTilesRef.current = activeTilesRef.current.filter(t => t.id !== tileId);
    setActiveTiles([...activeTilesRef.current]);
  };

  useEffect(() => {
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, []);

  useEffect(() => {
    if (phase === 'playing') {
      registerSkip(() => {
        if (!gameActiveRef.current) return;
        gameActiveRef.current = false;
        if (tickRef.current) clearInterval(tickRef.current);
        timerProgress.value = 0;
        setResults(prev => [...prev, {
          playerId: player.id, hits: 0, misses: 0, mistakes: 0, score: 0,
        }]);
        setPhase(playerIdx + 1 >= players.length ? 'results' : 'playerComplete');
      }, player?.displayName);
    } else {
      registerSkip(null);
    }
    return () => registerSkip(null);
  }, [phase, playerIdx, player, players.length]);

  // ═══ READY ═══
  if (phase === 'ready') {
    const solo = players.length === 1;
    const forbiddenColor = PALETTE[forbiddenIdx];
    const forbiddenName = PALETTE_NAMES[forbiddenIdx];
    return (
      <PhaseTransition phaseKey="ready" style={st.container}>
        <ScrollView contentContainerStyle={st.readyScreen}>
          {/* Big forbidden color display */}
          {!solo && <View style={st.readyTop}>
            <Text style={st.readyTitle}>
              {playerIdx > 0 ? 'Pass the phone to' : 'GET READY'}
            </Text>
            <SecondaryPlayerLabel name={player.displayName}><Text style={st.readyPlayerName}>{player.displayName}</Text></SecondaryPlayerLabel>
          </View>}

          <View style={st.readyCenter}>
            {/* Glowing forbidden circle */}
            <View style={[st.readyGlow, { backgroundColor: forbiddenColor + '15' }]}>
              <View style={[st.readyGlowInner, { backgroundColor: forbiddenColor + '25' }]}>
                <View testID={isWeb ? 'color-trap-ready-target' : undefined} style={[st.readyForbiddenCircle, { backgroundColor: forbiddenColor }]}>
                  {isWeb ? <TrapShape index={forbiddenIdx} size={54} /> : <IconSymbol name="xmark" size={44} color="white" weight="black" />}
                </View>
              </View>
            </View>

            <Text style={st.readyWarningLabel}>DON'T TAP</Text>
            <Text style={[st.readyColorName, { color: isWeb ? '#F4F7FC' : forbiddenColor }]}>
              {isWeb ? targetName(forbiddenIdx) : forbiddenName}
            </Text>
            <Text style={st.readyHint}>{isWeb
              ? `${diff.totalDuration}s · Tap all other symbols\nHit +10 · Miss −5 · Forbidden −15`
              : `${diff.totalDuration}s · Tap the other colors for +10. Miss −5 · Forbidden −15`}</Text>

            {/* Color palette preview */}
            <View style={st.readyPalette}>
              {PALETTE.map((color, i) => (
                <View key={i} style={st.readyPaletteItem} accessible={isWeb || undefined}
                  accessibilityLabel={isWeb ? `${targetName(i)}, ${i === forbiddenIdx ? 'avoid' : 'tap'}` : undefined}>
                  <View style={[
                    st.readyPaletteDot,
                    { backgroundColor: color },
                    i === forbiddenIdx && st.readyPaletteForbidden,
                  ]} testID={isWeb ? `color-trap-key-${i}` : undefined}>
                    {isWeb ? <TrapShape index={i} size={18} /> :
                      <IconSymbol name={i === forbiddenIdx ? 'xmark' : 'checkmark'} size={12} color="white" weight="black" />}
                  </View>
                  <Text style={[
                    st.readyPaletteName,
                    i === forbiddenIdx && { color: isWeb ? 'white' : forbiddenColor, fontWeight: '900' as any },
                  ]}>{PALETTE_NAMES[i]}</Text>
                </View>
              ))}
            </View>
          </View>

          <Pressable testID="color-trap-ready-button" style={[st.readyBtn, isWeb ? WebDesign.action : { backgroundColor: forbiddenColor }]} onPress={() => startGame()} accessibilityRole="button">
            <Text style={st.readyBtnText}>{solo ? 'Start' : "I'm Ready"}</Text>
            <IconSymbol name="arrow.right" size={18} color="white" weight="bold" />
          </Pressable>
          {!solo && <Pressable
            style={[{ alignItems: 'center', marginTop: 16, paddingVertical: 8 }, isWeb && { minHeight: WebDesign.touchSize, justifyContent: 'center' }]}
            onPress={() => {
              // Record score 0 / skipped result for this player
              setResults(prev => [...prev, {
                playerId: player.id, hits: 0, misses: 0, mistakes: 0, score: 0,
              }]);
              if (playerIdx + 1 >= players.length) {
                setPhase('results');
              } else {
                setPlayerIdx(i => i + 1);
                setForbiddenIdx(Math.floor(Math.random() * 5));
                setPhase('ready');
              }
            }}
          >
            <Text style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, fontWeight: '600' }}>Skip this player</Text>
          </Pressable>}
        </ScrollView>
      </PhaseTransition>
    );
  }

  // ═══ PLAYING ═══
  if (phase === 'playing') {
    const timeLeft = Math.max(0, diff.totalDuration - elapsed);
    const currentScore = Math.max(0, hits * 10 - misses * 5 - mistakes * 15);
    const forbiddenColor = PALETTE[forbiddenIdx];
    return (
      <PhaseTransition phaseKey="playing" style={st.container}>
        {isWeb ? <View style={[st.scorePanel, compact && st.compactPanel]}>
          <View style={st.timeStrip}>
            <Text style={st.metricLabel}>{currentScore} pts</Text>
            <View style={st.track}>
              <Animated.View style={[st.timerFill, { backgroundColor: forbiddenColor }, timerAnimatedStyle]} />
            </View>
            <Text style={st.metricLabel}>{Math.ceil(timeLeft)}s</Text>
          </View>
          <View style={[st.badge, { backgroundColor: forbiddenColor }]}>
            <View testID="color-trap-warning" style={[st.warningDot, { backgroundColor: forbiddenColor }]}>
              <TrapShape index={forbiddenIdx} size={23} />
            </View>
            <Text style={[st.forbiddenBadgeText, { color: "#151629" }]}>Avoid {targetName(forbiddenIdx)}</Text>
          </View>
        </View> : <>
        <View style={[st.header, { borderBottomWidth: 3, borderBottomColor: forbiddenColor + '40' }]}>
          <View style={st.headerLeft}>
            <View style={[st.forbiddenBadge, { backgroundColor: forbiddenColor + '20', borderColor: forbiddenColor + '50' }]}>
                <IconSymbol name="xmark" size={11} color={forbiddenColor} weight="black" />
                <View style={[st.forbiddenDot, { backgroundColor: forbiddenColor }]} />
                <Text style={[st.forbiddenBadgeText, { color: forbiddenColor }]}>{PALETTE_NAMES[forbiddenIdx]}</Text>
            </View>
          </View>
          <View style={st.headerRight}>
            <Text style={st.scoreLabel}>SCORE</Text>
            <Text style={st.scoreTx}>{currentScore}</Text>
          </View>
        </View>

        {/* Timer bar */}
        <View style={st.timerBar}>
          <Animated.View style={[st.timerFill, { backgroundColor: forbiddenColor }, timerAnimatedStyle]} />
        </View>

        {/* Stats */}
        <View style={st.statsRow}>
          <View style={[st.statPill, { backgroundColor: (isWeb ? WebDesign.success : Colors.green) + '18' }]}>
            <IconSymbol name="checkmark.circle.fill" size={14} color={isWeb ? WebDesign.success : Colors.green} />
            <Text style={[st.statValue, { color: isWeb ? WebDesign.success : Colors.green }]}>{hits}</Text>
          </View>
          <View style={st.statPill}>
            <IconSymbol name="clock.fill" size={14} color="rgba(255,255,255,0.5)" />
            <Text style={[st.statValue, { color: '#fff' }]}>{Math.ceil(timeLeft)}s</Text>
          </View>
          {mistakes > 0 && (
            <View style={[st.statPill, { backgroundColor: (isWeb ? WebDesign.error : Colors.red) + '18' }]}>
              <IconSymbol name="exclamationmark.triangle.fill" size={14} color={isWeb ? WebDesign.error : Colors.red} />
              <Text style={[st.statValue, { color: isWeb ? WebDesign.error : Colors.red }]}>{mistakes}</Text>
            </View>
          )}
          {misses > 0 && (
            <View style={[st.statPill, { backgroundColor: Colors.orange + '18' }]}>
              <IconSymbol name="xmark.circle.fill" size={14} color={Colors.orange} />
              <Text style={[st.statValue, { color: Colors.orange }]}>{misses}</Text>
            </View>
          )}
        </View>

        </>}

        {/* Arena */}
        <View style={[st.arena, { flex: 1, marginBottom: 24 }, isWeb && st.webArena]} onLayout={({ nativeEvent }) => setArena(nativeEvent.layout)}>
          {activeTiles.map(tile => (
            <AnimatedCircle
              key={tile.id}
              tile={tile}
              arena={arena}
              lifetime={diff.tileLifetime}
              tileSize={tileSize}
              color={PALETTE[tile.colorIndex]}
              onTap={handleTap}
            />
          ))}
        </View>
      {isWeb && <>
          <View style={st.metrics}>
            {([['Hits', hits], ['Traps', mistakes], ['Missed', misses]] as const).map(([label, value]) =>
              <View key={label} style={[st.metric, compact && st.compactMetric]}>
                <Text style={[st.metricValue, compact && { fontSize: 16 }]}>{value}</Text>
                <Text style={st.metricLabel}>{label}</Text>
              </View>)}
          </View>
        {!compact && <Text style={st.arenaHint}>Tap every other shape.</Text>}
      </>}
      </PhaseTransition>
    );
  }

  // ═══ PLAYER COMPLETE ═══
  if (phase === 'playerComplete') {
    const last = results[results.length - 1];
    const nextPlayer = players[playerIdx + 1];
    return (
      <GamePlayerCompleteView
        prevPlayerName={player?.displayName}
        nextPlayerName={nextPlayer?.displayName || 'Next Player'}
        prevResultLine={`${last?.score ?? 0} points\n${last?.hits ?? 0} correct hits · ${last?.misses ?? 0} missed\n${last?.mistakes ?? 0} forbidden-color taps`}
        nextHint={`Don’t tap ${isWeb ? targetName(nextForbidden) : PALETTE_NAMES[nextForbidden]} · ${diff.totalDuration}s`}
        finalTurn={!nextPlayer}
        onReady={() => nextPlayer ? startGame(playerIdx + 1, nextForbidden) : setPhase('results')}
        accentColor={Colors.blue}
      />
    );
  }

  // ═══ RESULTS ═══
  const resultsData = players.map(p => {
    const r = results.find(x => x.playerId === p.id);
    const isSkipped = !r || (r.hits === 0 && r.misses === 0 && r.mistakes === 0 && r.score === 0);
    return {
      playerId: p.id,
      score: r?.score ?? 0,
      isSkipped,
      stats: isSkipped ? [
        { label: 'Status', value: 'Skipped', color: Colors.orange }
      ] : [
        { label: 'Hits', value: r!.hits, color: Colors.green },
        { label: 'Missed', value: r!.misses, color: r!.misses > 0 ? Colors.orange : Colors.green },
        { label: 'Mistakes', value: r!.mistakes, color: r!.mistakes > 0 ? Colors.red : Colors.green },
      ]
    };
  });

  return (
    <GameResultsScreen
      players={players}
      results={resultsData}
      onPlayAgain={() => { setPlayerIdx(0); setResults([]); setForbiddenIdx(Math.floor(Math.random() * 5)); setPhase('ready'); }}
    />
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: isWeb ? '#0B0E16' : '#000' },

  scorePanel: { alignSelf: 'center', width: '100%', maxWidth: 500, alignItems: 'center', padding: 16, gap: 12 },
  compactPanel: { flexDirection: 'row', maxWidth: 720, gap: 8, paddingVertical: 6 },
  metrics: { flexDirection: 'row', gap: 8, alignSelf: 'center', width: '96%', maxWidth: 500, marginVertical: 6 },
  metric: { ...WebDesign.panel, flex: 1, backgroundColor: '#1C2132', paddingVertical: 9, justifyContent: 'center', alignItems: 'center', gap: 3 },
  compactMetric: { flexDirection: 'row', paddingVertical: 3, borderRadius: 12 },
  metricLabel: { ...WebDesign.numbers, color: '#D6DDEF', fontSize: 13, fontWeight: '600' },
  metricValue: { ...WebDesign.numbers, color: '#FFA99D', fontFamily: 'Viral-Black', fontSize: 23 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 7, justifyContent: 'center', flexGrow: 1, paddingLeft: 6, paddingRight: 13, paddingVertical: 6, borderRadius: 20 },
  timeStrip: { flexDirection: 'row', alignItems: 'center', flex: 1, minWidth: 108, width: '100%', gap: 10 },
  track: { height: 4, flex: 1, overflow: 'hidden', backgroundColor: '#393D54', borderRadius: 2 },
  webArena: { alignSelf: 'center', backgroundColor: '#14192A', maxHeight: 520, width: '96%', maxWidth: 500, marginHorizontal: 0, marginBottom: 4 },
  arenaHint: { ...WebDesign.numbers, color: '#BDC5DD', textAlign: 'center', fontSize: 14, paddingVertical: 14 },

  // ─── Ready Screen ───
  readyScreen: { flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 24, paddingBottom: 40, paddingTop: 20, maxWidth: 560, width: '100%', alignSelf: 'center',
    ...(isWeb && { paddingHorizontal: 16, paddingBottom: 16, paddingTop: 8, gap: 16, justifyContent: 'center' as const }) },
  readyTop: { alignItems: 'center', gap: 4 },
  readyTitle: { color: 'rgba(255,255,255,0.5)', fontSize: 14, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  readyPlayerName: { color: '#fff', fontSize: 32, fontFamily: 'Viral-Black' },
  readyCenter: { alignItems: 'center', gap: 12 },
  readyGlow: {
    width: isWeb ? 140 : 180, height: isWeb ? 140 : 180, borderRadius: 90,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  readyGlowInner: {
    width: isWeb ? 120 : 140, height: isWeb ? 120 : 140, borderRadius: 70,
    alignItems: 'center', justifyContent: 'center',
  },
  readyForbiddenCircle: {
    width: 100, height: 100, borderRadius: 50,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4, shadowRadius: 16, elevation: 10,
  },
  readyWarningLabel: {
    color: 'rgba(255,255,255,0.6)', fontSize: 16, fontWeight: '900',
    letterSpacing: 3, textTransform: 'uppercase',
  },
  readyColorName: { fontSize: isWeb ? 28 : 36, fontFamily: 'Viral-Black' },
  readyHint: { color: isWeb ? '#AAB8CD' : 'rgba(255,255,255,0.45)', fontSize: 14, lineHeight: isWeb ? 20 : undefined, fontWeight: '600', textAlign: 'center' },
  readyPalette: {
    flexDirection: 'row', gap: 14, marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    ...(isWeb && { gap: 8, marginTop: 4, width: '100%' as const, justifyContent: 'space-between' as const }),
  },
  readyPaletteItem: { alignItems: 'center', gap: 5 },
  readyPaletteDot: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  readyPaletteForbidden: {
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)',
  },
  readyPaletteName: { color: isWeb ? '#AAB8CD' : 'rgba(255,255,255,0.5)', fontSize: isWeb ? 12 : 10, fontWeight: '700' },
  readyBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 18, borderRadius: 28,
    maxWidth: 560, width: '100%', alignSelf: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 12, elevation: 6,
  },
  readyBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  // ─── Playing Header ───
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10,
    maxWidth: 560, width: '100%', alignSelf: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerRight: { alignItems: 'flex-end' },
  forbiddenBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1,
  },
  forbiddenBadgeText: { fontSize: 14, fontFamily: 'Viral-Black' },
  forbiddenDot: { width: 14, height: 14, borderRadius: 7 },
  warningDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  scoreLabel: { color: isWeb ? '#AAB8CD' : 'rgba(255,255,255,0.4)', fontSize: isWeb ? 12 : 10, fontWeight: '800', letterSpacing: 1.5 },
  scoreTx: { color: '#fff', fontSize: 26, fontFamily: 'Viral-Black', fontVariant: ['tabular-nums'] as any },
  timerBar: {
    height: 4, backgroundColor: 'rgba(255,255,255,0.08)',
    marginHorizontal: 16, borderRadius: 2, overflow: 'hidden',
    maxWidth: 560, width: '100%', alignSelf: 'center',
  },
  timerFill: { height: 4, borderRadius: 2 },
  statsRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: 16, paddingVertical: 8,
    maxWidth: 560, width: '100%', alignSelf: 'center',
  },
  statPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: 14,
  },
  statValue: {
    color: 'rgba(255,255,255,0.6)', fontSize: 15,
    fontFamily: 'Viral-Black', fontVariant: ['tabular-nums'] as any,
  },
  arena: {
    backgroundColor: 'transparent',
    marginHorizontal: 8, borderRadius: 16,
    position: 'relative',
    maxWidth: 560, width: '100%', alignSelf: 'center',
  },
  circleTile: {
    position: 'absolute', justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 }, elevation: 5,
  },
});
