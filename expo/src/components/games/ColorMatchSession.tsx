import { colorTargets, colorTip } from '@/src/utils/matchTargets';
import { MatchShare, GameSlider, GameActionButton, GameControlCard, MatchPreview } from './GameControls';
import { useGameActivity, GAME_UI } from './GameActivity';
import { Colors, Typography } from '@/src/theme/Colors';
import { webSliderGestureStyle } from '@/src/theme/webGestureStyle';
import { MatchStudio } from './MatchStudio';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import { compactResult, matchFeedback } from './MatchResultStyles';
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions, TouchableOpacity, GestureResponderEvent, ScrollView, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInRight, SlideOutLeft, useSharedValue, useAnimatedStyle, withTiming, withSequence, Easing } from 'react-native-reanimated';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { AudioManager } from '@/src/services/AudioManager';
import { GamePassPhoneView, GamePlayerCompleteView } from './SharedGameComponents';
import { ResultsScoreboard, RankEntry } from './ResultsScoreboard';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import { LinearGradient } from 'expo-linear-gradient';

interface Props { session: GameSession; }
type Phase = 'ready' | 'memorize' | 'recreate' | 'roundResult' | 'results';

interface PlayerRoundResult {
  skipped?: boolean;
  playerId: string;
  roundIndex: number;
  guess: { h: number; s: number; b: number };
  target: { h: number; s: number; b: number };
  score: number;
}

import { hsvToHsl, calculateColorMatchScore } from '@/src/utils/colorMatchMath';

const calculateScore = calculateColorMatchScore;

// The web result stays still so the two swatches can be compared immediately.
function WebColorComparison({ result, compact }: { result: PlayerRoundResult; compact: boolean }) {
  const { height } = useWindowDimensions();
  const gradient = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const meterHeight = Math.min(216, Math.max(108, (height - 350) * 0.47));
  const swatchHeight = Math.min(156, Math.max(72, (height - 350) * 0.30));
  const feedback = matchFeedback(result.score);
  const arc = 'M 56 145 A 76 76 0 1 1 164 145';
  return <>
    <View style={[web.meter, {height: meterHeight}]} testID="color-match-score">
      <svg aria-hidden="true" viewBox="0 0 220 160" width="100%" height="100%">
        <defs>
          <linearGradient id={gradient} x1="0%" y1="70%" x2="100%" y2="10%">
            <stop stopColor="#8A62FC" /><stop offset="60%" stopColor="#BCA7FF" />
            <stop offset="100%" stopColor={WebDesign.success} />
          </linearGradient>
        </defs>
        <g strokeWidth="9" fill="none" strokeLinecap="round">
          <path d={arc} stroke="#2A2D43"/>
          {result.score > 0 && <path d={arc} pathLength="100" strokeDasharray={`${result.score * 10} 100`} stroke={`url(#${gradient})`}/>}
        </g>
        <path fill="#BCA7FF" d="M12 48q0 9 8 9 -8 0 -8 9 0 -9 -8 -9 8 0 8 -9" />
        <path fill={WebDesign.success} d="M208 72q0 11 10 11 -10 0 -10 11 0 -11 -10 -11 10 0 10 -11" />
      </svg>
      <View style={web.meterText}>
        <Text style={[web.score, {fontSize: meterHeight * .26}]}>{result.score.toFixed(2)}</Text>
        <Text style={web.outOf}>out of 10</Text>
        <Text style={[web.verdict, {color: feedback.color}]}>{feedback.text}</Text>
      </View>
    </View>
    <View style={[web.compare, compact && { padding: 10, gap: 8 }]} testID="color-match-comparison">
      <View style={web.pair}>
        {[result.target, result.guess].map(({h,s,b}, i) => (
          <View key={i} style={web.swatch}>
            <View testID={i ? 'color-match-result-guess' : 'color-match-result-target'}
              style={[web.sample, {height: swatchHeight, backgroundColor: hsvToHsl(h,s,b)}]} />
            <Text style={web.name}>{i ? 'Your Guess' : 'Target'}</Text>
            <Text style={web.values}>{`H ${Math.round(h)}° · S ${Math.round(s)}% · B ${Math.round(b)}%`}</Text>
          </View>
        ))}
      </View>
      <View style={web.tip}>
        <IconSymbol name="lightbulb.fill" size={16} color={WebDesign.accent} />
        <Text style={web.tipText} testID="color-match-tip">{colorTip(result.target, result.guess)}</Text>
      </View>
    </View>
  </>;
}

function WebColorMixer({ color, round, dragging, children, submit }: {
  color: string; round: string | null; dragging: boolean; children: React.ReactNode; submit: () => void;
}) {
  const [area, setArea] = useState({ width: 390, height: 600 });
  const landscape = area.width >= 560 && area.height < 420;
  const compact = area.height < 530;
  // Keep full-width drag tracks even on the smallest portrait screens.
  const reserved = compact ? 348 : 402;
  const swatch = Math.max(78, Math.min(210, area.height - reserved));
  const controls = <View style={[web.controls, compact && { gap: 6, paddingVertical: 8 }]}>
    {children}
  </View>;
  const action = <GameActionButton testID="color-match-submit-button" onPress={submit} />;
  const preview = <View testID="color-match-guess-swatch" style={[web.mixSwatch, { backgroundColor: color },
    landscape ? { flex: 1 } : { height: swatch }]} />;
  return <ScrollView scrollEnabled={!dragging} bounces={false} style={{ flex: 1, backgroundColor: '#0B0E16' }}
    onLayout={e => setArea(e.nativeEvent.layout)} contentContainerStyle={[web.mixerFrame, compact && { paddingVertical: 8 }]}>
    <View testID="color-match-studio" style={[web.mixer, landscape && { flexDirection: 'row', maxWidth: 820 }]}>
      {landscape ? <>
        <View style={{ flex: 1, gap: WebDesign.actionGap }}>{preview}{action}</View>
        <View style={{ flex: 1.6 }}>{controls}</View>
      </> : <>
        {round && !compact && <Text style={web.mixLabel}>Mix from memory · Round {round}</Text>}
        {preview}
        {controls}
        <View style={{ marginTop: WebDesign.actionGap - 12 }}>{action}</View>
      </>}
    </View>
  </ScrollView>;
}

export function ColorMatchSession({ session }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const { height: viewportHeight } = useWindowDimensions();
  const swatchHeight = Math.min(360, Math.max(160, viewportHeight - 710));
  const players = session.players;
  const registerSkip = useRegisterSkip();

  const maxRounds = session.maxRounds || 5;

  const [targetColors, setTargetColors] = useState(() => colorTargets(maxRounds));

  const [phase, setPhase] = useState<Phase>('ready');
  const [roundIdx, setRoundIdx] = useState(0);
  const [playerIdx, setPlayerIdx] = useState(0);
  
  const [currentGuess, setCurrentGuess] = useState({ h: 180, s: 50, b: 50 });
  const [guesses, setGuesses] = useState<PlayerRoundResult[]>([]);
  const [memorizeTimeLeft, setMemorizeTimeLeft] = useState(4);

  const memorizeProgress = useSharedValue(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Score feedback animations & state
  const badgeScale = useSharedValue(0);
  const badgeShake = useSharedValue(0);

  const lastResult = guesses[guesses.length - 1];

  const compact = viewportHeight < 800;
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

  const activePlayer = players[playerIdx];
  useGameActivity(activePlayer?.displayName, phase);
  const activeTargetColor = targetColors[roundIdx];

  // Memorize timer progress bar style
  const timerAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: `${memorizeProgress.value * 100}%`,
    };
  });

  // Skip logic
  useEffect(() => {
    if (phase === 'memorize' || phase === 'recreate') {
      registerSkip(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        
        // Register a 0 score for this round
        const newResult: PlayerRoundResult = {
          playerId: activePlayer.id,
          roundIndex: roundIdx,
          guess: { h: 0, s: 0, b: 0 },
          target: activeTargetColor,
          score: 0,
          skipped: true,
        };

        setGuesses(prev => [...prev, newResult]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        AudioManager.play('fail');

        // Transition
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
    return () => registerSkip(null);
  }, [phase, playerIdx, roundIdx, activePlayer, activeTargetColor]);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleStartMemorize = () => {
    setPhase('memorize');
    setMemorizeTimeLeft(4);
    memorizeProgress.value = 1;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    AudioManager.play('countdown');

    memorizeProgress.value = withTiming(0, {
      duration: 4000,
      easing: Easing.linear,
    });

    let elapsed = 4;
    timerRef.current = setInterval(() => {
      elapsed -= 1;
      setMemorizeTimeLeft(elapsed);
      if (elapsed <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setPhase('recreate');
        // Reset guess to neutral values
        setCurrentGuess({ h: 180, s: 50, b: 50 });
      } else {
        Haptics.selectionAsync();
      }
    }, 1000);
  };

  const handleSubmitGuess = () => {
    if (timerRef.current) clearInterval(timerRef.current);

    const score = calculateScore(activeTargetColor, currentGuess);
    const newResult: PlayerRoundResult = {
      playerId: activePlayer.id,
      roundIndex: roundIdx,
      guess: currentGuess,
      target: activeTargetColor,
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

  const handleContinueFromRoundResult = () => {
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

  // Compile final scoreboard rankings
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

  const soloFinal = players.length === 1 && roundIdx + 1 >= maxRounds;
  const playAgain = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTargetColors(colorTargets(maxRounds, targetColors));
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
        subtitle="Memorize the target color, then recreate it!"
        onReady={handleStartMemorize}
      />
    );
  }

  if (phase === 'memorize') {
    const targetHsl = hsvToHsl(activeTargetColor.h, activeTargetColor.s, activeTargetColor.b);
    return (
      <MatchStudio kind="color" step={0} player={activePlayer.displayName} round={`${roundIdx + 1} / ${maxRounds}`}>
        <View style={st.card}>
          {!isWeb && <Text style={st.sectionTitle}>Memorize this Color</Text>}
          <Text style={st.countdownLabel}>Closing in {memorizeTimeLeft}s...</Text>
          
          <View style={[st.colorSwatch, { height: Math.max(260, swatchHeight), backgroundColor: targetHsl, shadowColor: targetHsl }]} />
          
          <View style={st.progressTrack}>
            <Animated.View style={[st.progressBar, timerAnimatedStyle, { backgroundColor: targetHsl }]} />
          </View>
        </View>
      </MatchStudio>
    );
  }

  if (phase === 'recreate') {
    const guessHsl = hsvToHsl(currentGuess.h, currentGuess.s, currentGuess.b);

    const sliders = (
        <>
          {/* Hue Slider */}
          <GameSlider
            onDraggingChange={setIsDragging}
            label="Hue"
            icon="paintpalette.fill"
            value={currentGuess.h}
            min={0}
            max={360}
            formatValue={(v) => `${Math.round(v)}°`}
            onChange={(h) => setCurrentGuess(prev => ({ ...prev, h }))}
            testID="color-slider-hue"
            thumbColor={guessHsl}
            renderTrack={() => (
              <LinearGradient
                colors={['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={st.sliderTrack}
              />
            )}
          />

          {/* Saturation Slider */}
          <GameSlider
            onDraggingChange={setIsDragging}
            label="Saturation"
            icon="drop.fill"
            value={currentGuess.s}
            min={0}
            max={100}
            formatValue={(v) => `${Math.round(v)}%`}
            onChange={(s) => setCurrentGuess(prev => ({ ...prev, s }))}
            testID="color-slider-saturation"
            thumbColor={guessHsl}
            renderTrack={() => (
              <LinearGradient
                colors={['#ffffff', hsvToHsl(currentGuess.h, 100, currentGuess.b)]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={st.sliderTrack}
              />
            )}
          />

          {/* Brightness Slider */}
          <GameSlider
            onDraggingChange={setIsDragging}
            label="Brightness"
            icon="sun.max.fill"
            value={currentGuess.b}
            min={0}
            max={100}
            formatValue={(v) => `${Math.round(v)}%`}
            onChange={(b) => setCurrentGuess(prev => ({ ...prev, b }))}
            testID="color-slider-brightness"
            thumbColor={guessHsl}
            renderTrack={() => (
              <LinearGradient
                colors={['#000000', hsvToHsl(currentGuess.h, currentGuess.s, 100)]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={st.sliderTrack}
              />
            )}
          />
        </>
    );
    if (isWeb) return <WebColorMixer color={guessHsl} dragging={isDragging} submit={handleSubmitGuess}
      round={maxRounds > 1 ? `${roundIdx + 1} / ${maxRounds}` : null}>
      {sliders}
    </WebColorMixer>;
    return (
      <MatchStudio scrollEnabled={!isDragging} kind="color" step={1} player={activePlayer.displayName} round={`${roundIdx + 1} / ${maxRounds}`}>
        <MatchPreview color={guessHsl} />
        <GameControlCard>{sliders}</GameControlCard>
        <GameActionButton testID="color-match-submit-button" onPress={handleSubmitGuess} />
      </MatchStudio>
    );
  }

  if (phase === 'roundResult') {
    const lastResult = guesses[guesses.length - 1];
    const targetHsl = hsvToHsl(activeTargetColor.h, activeTargetColor.s, activeTargetColor.b);
    const guessHsl = hsvToHsl(lastResult.guess.h, lastResult.guess.s, lastResult.guess.b);
    const isGoodScore = lastResult.score >= 7.5;

    return (
      <MatchStudio kind="color" step={2} player={activePlayer.displayName} round={`${roundIdx + 1} / ${maxRounds}`}>
        <View style={[st.roundResultCard, compact && compactResult.card, isWeb && web.result]}>
          {players.length > 1 && <Text style={st.roundResultPlayer}>{activePlayer?.displayName} · Result</Text>}
          {isWeb ? <WebColorComparison result={lastResult} compact={compact}/> : <>
          
          <View style={[st.scoreBubbleContainer, compact && compactResult.scoreRow]}>
            <View style={[st.scoreBubble, compact && compactResult.bubble, { borderColor: isGoodScore ? Colors.green : Colors.orange }]}>
              <Text style={[st.scoreValue, compact && compactResult.value]}>{lastResult.score.toFixed(2)}</Text>
              <Text style={st.scoreMax}>/ 10</Text>
            </View>
            
            {/* Animated Feedback Badge */}
            {feedbackConfig && (
              <Animated.View style={[st.feedbackBadge, compact && compactResult.badge, animatedBadgeStyle, { backgroundColor: feedbackConfig.color + '15', borderColor: feedbackConfig.color }]}>
                <IconSymbol name={feedbackConfig.icon as any} size={15} color={feedbackConfig.color} />
                <Text style={[st.feedbackBadgeText, { color: feedbackConfig.color }]}>{feedbackConfig.text}</Text>
              </Animated.View>
            )}
          </View>

          <View style={[st.overlappingSwatchesContainer, compact && compactResult.comparison]}>
            <View style={st.overlappingSwatchesRow}>
              <View style={[st.colorSwatchMedium, compact && compactResult.swatch, { backgroundColor: targetHsl, shadowColor: targetHsl, zIndex: 1 }]} />
              <View style={[st.colorSwatchMedium, compact && compactResult.swatch, { backgroundColor: guessHsl, shadowColor: guessHsl, marginLeft: 12, zIndex: 2 }]} />
            </View>
            
            <View style={st.overlapLabelsRow}>
              <View style={st.overlapLabelCol}>
                <Text style={st.swatchLabel}>Target</Text>
                <Text style={st.colorValCode}>{`H:${Math.round(activeTargetColor.h)}° S:${Math.round(activeTargetColor.s)}% B:${Math.round(activeTargetColor.b)}%`}</Text>
              </View>
              <View style={st.overlapLabelCol}>
                <Text style={st.swatchLabel}>Your Guess</Text>
                <Text style={st.colorValCode}>{`H:${Math.round(lastResult.guess.h)}° S:${Math.round(lastResult.guess.s)}% B:${Math.round(lastResult.guess.b)}%`}</Text>
              </View>
            </View>
          </View>

          <Text style={{ color: '#DCE3F0', fontSize: 14, textAlign: 'center' }}>{colorTip(activeTargetColor, lastResult.guess)}</Text>
          </>}
          <TouchableOpacity testID="color-match-continue-button" style={[st.continueButton, compact && compactResult.action, isWeb && web.action]} onPress={soloFinal ? playAgain : handleContinueFromRoundResult} activeOpacity={0.8} accessibilityRole="button">
            <LinearGradient
              colors={isWeb ? [WebDesign.primary, '#633FC5'] : [Colors.blue, '#1D62CD']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              {isWeb && soloFinal && <IconSymbol name="arrow.counterclockwise" size={20} color="white" />}
              <Text style={isWeb ? web.actionText : st.continueButtonText}>
                {soloFinal ? 'Play Again' : playerIdx + 1 < players.length ? 'Pass to Next Player' : roundIdx + 1 < maxRounds ? 'Next Round' : 'View Final Standings'}
              </Text>
              {(!isWeb || !soloFinal) && <IconSymbol name="arrow.right" size={18} color="white" />}
            </View>
          </TouchableOpacity>
          {soloFinal && <MatchShare game="Color Match" score={lastResult.score} total={maxRounds > 1 ? scoreboardEntries[0]?.primary : undefined} />}
        </View>
      </MatchStudio>
    );
  }

  return (
    <ScrollView style={st.scrollView} contentContainerStyle={st.scrollContent}>
      <ResultsScoreboard
        entries={scoreboardEntries}
        title="Final Leaderboard"
        shareGameName="Color Match"
        onPlayAgain={playAgain}
      />
    </ScrollView>
  );
}

const web = StyleSheet.create({
  mixerFrame: { flexGrow: 1, justifyContent: 'center', padding: 16 },
  mixer: { width: '100%', maxWidth: 460, alignSelf: 'center', gap: 12 },
  mixLabel: { color: '#B9ACF9', fontFamily: 'Viral-Bold', fontSize: 16, textAlign: 'center' },
  mixSwatch: { borderRadius: 22, borderColor: '#FFFFFF36', borderWidth: 1 },
  controls: { ...WebDesign.panel, backgroundColor: '#1B2030', paddingHorizontal: 12, paddingVertical: 16, gap: 12 },
  result: { padding: 0, gap: 8 },
  meter: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  meterText: { position: 'absolute', top: '16%', bottom: 0, justifyContent: 'center', alignItems: 'center', gap: 2 },
  score: { color: '#F4F7FC', fontFamily: 'Viral-Black', ...WebDesign.numbers },
  outOf: { color: '#C0C4DF', fontSize: 12 },
  verdict: { fontWeight: '700', fontSize: 12 },
  compare: { ...WebDesign.panel, width: '100%', padding: 16, gap: 12 },
  pair: { flexDirection: 'row', gap: 10 },
  swatch: { flex: 1, gap: 6, alignItems: 'center' },
  sample: { width: '100%', borderRadius: 16, borderWidth: 1, borderColor: '#FFFFFF33' },
  name: { color: '#fff', fontSize: 14, fontWeight: '700' },
  values: { color: '#C0C4DF', fontSize: 11, ...WebDesign.numbers, textAlign: 'center' },
  tip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderTopWidth: 1, borderColor: '#393D54', paddingTop: 10 },
  tipText: { color: '#F4F7FC', fontSize: 13, textAlign: 'center', flexShrink: 1, ...WebDesign.numbers },
  action: { marginTop: WebDesign.actionGap - 8, borderRadius: 16 },
  actionText: { color: '#fff', fontFamily: 'Viral-Black', fontSize: 18 },
});

export const st = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
    paddingBottom: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: 'transparent',
    borderRadius: 28,
    borderWidth: 0,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 4,
    alignItems: 'center',
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0,
    shadowRadius: 20,
    elevation: 0,
  },
  sectionTitle: {
    fontSize: 21,
    fontFamily: 'System',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '600',
  },
  countdownLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#B1BDCF',
    marginBottom: 16,
  },
  colorSwatch: {
    width: '100%',
    height: 190,
    borderRadius: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0,
    shadowRadius: 20,
    elevation: 0,
  },
  progressTrack: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  recreateHeader: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  recreateRound: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  recreatePlayer: {
    fontSize: 24,
    fontFamily: 'Viral-Black',
    color: 'white',
  },
  swatchesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginVertical: 16,
  },
  swatchContainer: {
    alignItems: 'center',
    gap: 8,
  },
  swatchLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#BCC6D7',
  },
  colorSwatchSmall: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.15)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swatchOutline: {
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowOpacity: 0,
    elevation: 0,
  },
  colorValCode: {
    fontSize: 10,
    color: '#ADB8CA',
    fontWeight: '500',
    marginTop: 4,
  },
  slidersContainer: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    gap: 10,
    marginVertical: 0,
  },
  sliderContainer: {
    width: '100%',
  },
  sliderLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 0,
    paddingHorizontal: 4,
  },
  sliderLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  sliderValueText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.6)',
  },
  sliderTrackContainer: {
    ...webSliderGestureStyle,
    height: 44,
    width: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
  sliderTrack: {
    height: 12,
    borderRadius: 6,
    width: '100%',
    alignSelf: 'center',
  },
  defaultTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    width: '100%',
  },
  sliderThumb: {
    position: 'absolute',
    top: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#ffffff',
    marginLeft: -18, // Centered on left position
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sliderThumbInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  submitButton: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF', minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  submitButtonText: {
    color: '#121212',
    fontSize: 18,
    fontWeight: 'bold',
  },
  feedbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1.5,
    marginTop: 10,
  },
  feedbackBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  roundResultCard: {
    backgroundColor: 'transparent',
    borderRadius: 28,
    borderWidth: 0,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    padding: 4,
    alignItems: 'center',
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    gap: 16,
  },
  roundResultPlayer: {
    fontSize: 20,
    fontFamily: 'Viral-Black',
    color: '#ffffff',
    textAlign: 'center',
  },
  scoreBubbleContainer: {
    alignItems: 'center',
    gap: 6,
  },
  scoreBubble: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 24,
    borderWidth: 2.5,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  scoreValue: {
    fontSize: 40,
    fontFamily: 'System',
    color: 'white',
    fontWeight: '600',
  },
  scoreMax: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.4)',
    marginLeft: 2,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.5)',
  },
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.blue,
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    height: 54,
    marginTop: 16,
    overflow: 'hidden', minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  continueButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    zIndex: 1,
  },
  colorSwatchMedium: {
    width: 110,
    height: 110,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0,
    shadowRadius: 10,
    elevation: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSwatchLarge: {
    width: '100%',
    height: 120,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0,
    shadowRadius: 16,
    elevation: 0,
    marginBottom: 8,
  },
  singleSwatchContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    width: '100%',
  },
  overlappingSwatchesContainer: {
    alignItems: 'center',
    width: '100%',
    marginVertical: 12,
  },
  overlappingSwatchesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlapLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 0,
    marginTop: 8,
  },
  overlapLabelCol: {
    alignItems: 'center',
    width: '45%',
  },
});
