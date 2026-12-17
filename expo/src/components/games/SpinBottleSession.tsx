import { SecondaryPlayerLabel, useGameActivity, GAME_UI } from './GameActivity';
import { bottleLanding } from '@/src/utils/partyRounds';
import { Colors } from '@/src/theme/Colors';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import { AudioManager } from '@/src/services/AudioManager';
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, runOnJS } from 'react-native-reanimated';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { LinearGradient } from 'expo-linear-gradient';
import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { CurrentTurnPill, BeerBottleView } from '@/src/components/games/SharedGameComponents';
import { LiquidGlass } from '@/src/components/LiquidGlass';

interface Props { session: GameSession; }
type Phase = 'idle' | 'spinning' | 'landed' | 'choosing' | 'prompt';
type Choice = 'truth' | 'dare';
type Difficulty = 'mild' | 'classic' | 'bold';

const PLAYER_COLORS = [Colors.red,Colors.orange,Colors.yellow,Colors.green,'#00C7BE','#5AC8FA','#007AFF','#5856D6','#AF52DE','#FF2D55','#A2845E','#30B0C7'];

const TRUTHS: Record<Difficulty, string[]> = {
  mild: [
    "What did you believe as a kid that sounds silly now?",
    "Which song makes you smile instantly?",
    "What unusual food combination do you enjoy?",
    "Which everyday sound could you imitate?",
    "Which emoji describes your day?",
    "Which movie could you watch every week?",
    "What would you name a pet dragon?",
    "Which kitchen tool would you invent?",
    "What makes you laugh the fastest?",
    "Which tiny accomplishment makes you proud?",
    "What was your favorite playground game?",
    "What talent would you like to learn?",
    "Which chore would you give a robot?",
    "What would you grow in a garden?",
    "What is the best smell in the world?",
    "Where would you go for one free day?",
    "What would be your superhero name?",
    "What is your favorite rainy day activity?",
    "Which sport would you invent?",
    "What snack would you bring to the moon?",
  ],
  classic: [
    "What would be the title of a movie about your day?",
    "What is the funniest way you have misunderstood a word?",
    "What trend did you never understand?",
    "What silly rule would you add to this game?",
    "Which animal would make a terrible waiter?",
    "What fictional place would you move to?",
    "What is your most impractical talent?",
    "What makes you lose track of time?",
    "Which harmless habit do you hide from guests?",
    "When did you last laugh at your own mistake?",
    "What dish did you try to make that went wrong?",
    "What would your pet say about you?",
    "Which word do you keep forgetting?",
    "What's the funniest excuse for a late train?",
    "Which game could you teach in one minute?",
    "What would your dream job have been at age seven?",
    "What task always takes you longer than expected?",
    "If you hosted a show, who would be your first guest?",
    "What song would play when you enter a room?",
    "What is the most creative gift you have made?",
  ],
  bold: [
    "Which opinion about food would you defend in a debate?",
    "What is a challenge you once thought impossible?",
    "If you could be famous for a useless skill, what would it be?",
    "What would you perform at a talent show tomorrow?",
    "Which imaginary creature would you trust as your coach?",
    "What unexpected thing did you learn from a mistake?",
    "What fictional villain would make a great teacher?",
    "What skill do you wish you were better at than everyone else?",
    "What everyday object would you pitch to an investor?",
    "What would you change if you were mayor for a day?",
    "What advice would you give your younger self?",
    "Which movie ending would you rewrite?",
    "What harmless superstition do you still follow?",
    "When did you change your mind about something important?",
    "What would a museum of your life display first?",
    "Which tiny decision changed your day?",
    "What would you do with a surprise hour of free time today?",
    "What topic could you give a speech on without preparation?",
    "What would you put on your own flag?",
    "What would your future self thank you for?",
  ],
};

const DARES: Record<Difficulty, string[]> = {
  mild: [
    "Mime brushing your teeth in slow motion.",
    "Sing a tune using only the word banana.",
    "Speak like a friendly robot until your next turn.",
    "Clap a beat for the group to copy.",
    "Tell a joke with a serious face.",
    "Show your best royal wave.",
    "Describe an imaginary vacation photo.",
    "Pose like a statue for five seconds.",
    "Dance with just your fingers for 10 seconds.",
    "Speak only in questions for one minute.",
    "Pretend you are flying a spaceship.",
    "Give the group a cheerful compliment.",
    "Pretend to taste an invisible cake.",
    "Report the weather on Mars.",
    "Pretend to balance a stack of books.",
    "Do your best cartoon villain laugh.",
    "Make three different bird sounds.",
    "Make up a song about a nearby object.",
    "Pretend to blow a giant bubble.",
    "Give a tiny speech about a spoon.",
  ],
  classic: [
    "Act out a conversation between two socks.",
    "Invent a headline about this game.",
    "Give a weather forecast using three animal sounds.",
    "Sing a birthday song for a chair.",
    "Act out opening a mysterious gift.",
    "Tell a story in exactly five words.",
    "Pretend to read a letter from a time traveler.",
    "Create a slogan for an invisible shoe.",
    "Do a slow-motion victory celebration.",
    "Try to make someone laugh in 10 seconds.",
    "Whisper an imaginary movie trailer.",
    "Freeze like a statue on a windy day.",
    "Give a toast to a household object.",
    "Invent a new sound for a doorbell.",
    "Describe a pizza without mentioning food.",
    "Draw a star in the air with your elbow.",
    "Act like a sleepy tour guide.",
    "Pretend to play a tiny piano.",
    "Announce the next turn like a sports commentator.",
    "Explain how to use a fork to an alien.",
  ],
  bold: [
    "Perform a 15-second musical about a lost key.",
    "Narrate your own movements like a nature documentary.",
    "Sell the group a holiday on a cloud.",
    "Switch between three characters in one short scene.",
    "Act out a detective solving a missing-cookie mystery.",
    "Celebrate a tiny achievement like a world record.",
    "Give an acceptance speech entirely in questions.",
    "Improvise a radio ad for the color blue.",
    "Mime a movie scene for the others to guess.",
    "Tell a story with a surprise ending in 15 seconds.",
    "Act out a superhero whose only power is folding laundry.",
    "Invent and teach the group a five-beat rhythm.",
    "Pretend you are a chef presenting a culinary disaster.",
    "Explain gravity without using the word down.",
    "Act out a silent argument between two puppets.",
    "Perform your best impression of a broken alarm clock.",
    "Describe the room as if it were a castle.",
    "Narrate a dramatic race between two snails.",
    "Invent a song with three words chosen by the group.",
    "Host a ten-second awards ceremony for imaginary pets.",
  ],
};

export function SpinBottleSession({ session }: Props) {
  const players = session.players;
  const [phase, setPhase] = useState<Phase>('idle');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [choice, setChoice] = useState<Choice>('truth');
  const [promptText, setPromptText] = useState('');
  const [rerolls, setRerolls] = useState(2);
  const difficulty: Difficulty = (session.gameConfig?.difficulty as Difficulty) || 'classic';
  const [usedTruths, setUsedTruths] = useState<Set<string>>(new Set());
  const [usedDares, setUsedDares] = useState<Set<string>>(new Set());

  const bottleAnim = useSharedValue(0);
  const bottleAngleRef = useRef(0);
  const bottleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${bottleAnim.value}deg` }] }));

  const { width: sw, height: sh } = useWindowDimensions();
  const compactWeb = isWeb && sh < 500;
  const [availableHeight, setAvailableHeight] = useState(sh);
  const circleSize = isWeb ? Math.max(78, Math.min(sw - 76, 320, availableHeight - 12))
    : Math.min(sw - 64, 400, sh - 280);
  const radius = isWeb ? circleSize * .45 : circleSize / 2 - 30;
  const nodePitch = 2 * radius * Math.sin(Math.PI / players.length);
  const numbersOnly = players.length > 8 || circleSize < 190;
  const nodeSize = Math.min(29, Math.max(14, nodePitch - 2));

  const anglePerPlayer = 360 / players.length;

  const spin = () => {
    if (players.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setPhase('spinning');
    if (isWeb) void AudioManager.play('bottleSpin', .75);

    const target = Math.floor(Math.random() * players.length);
    const newAngle = bottleLanding(bottleAngleRef.current, target, players.length);
    bottleAngleRef.current = newAngle;

    const onSpinDone = () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setSelectedIdx(target);
      if (isWeb) void AudioManager.play('match', .65);
      setPhase(isWeb ? 'choosing' : 'landed');
    };
    bottleAnim.value = withTiming(
      newAngle,
      { duration: 4000, easing: Easing.out(Easing.cubic) },
      (done) => { if (done) runOnJS(onSpinDone)(); },
    );
  };

  const handleChoose = (c: Choice) => {
    setChoice(c);
    generatePrompt(c, true);
    if (isWeb) void AudioManager.play('cardSlide', .6);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPhase('prompt');
  };

  const generatePrompt = (c: Choice, reset: boolean) => {
    const pool = c === 'truth' ? TRUTHS[difficulty] : DARES[difficulty];
    const used = c === 'truth' ? usedTruths : usedDares;
    let remaining = pool.filter(p => !used.has(p) && p !== promptText);
    if (remaining.length === 0) {
      if (c === 'truth') setUsedTruths(new Set());
      else setUsedDares(new Set());
      remaining = pool.filter(p => p !== promptText);
    }
    const next = remaining[Math.floor(Math.random() * remaining.length)] || pool[0];
    setPromptText(next);
    if (reset) setRerolls(2);
    if (c === 'truth') {
      setUsedTruths(prev => { const s = new Set(prev); s.add(next); return s; });
    } else {
      setUsedDares(prev => { const s = new Set(prev); s.add(next); return s; });
    }
  };

  const handleReroll = () => {
    if (rerolls <= 0) return;
    Haptics.selectionAsync();
    setRerolls(r => r - 1);
    generatePrompt(choice, false);
  };

  const handleDone = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPromptText('');
    setRerolls(2);
    setPhase('idle');
  };

  const handleRestart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    bottleAngleRef.current = 0;
    bottleAnim.value = 0;
    setPhase('idle');
  };

  const selectedPlayer = players[selectedIdx];
  const choosingHere = isWeb && phase === 'choosing';
  useGameActivity(choosingHere ? undefined : selectedPlayer?.displayName, phase);
  const accentColor = PLAYER_COLORS[selectedIdx % PLAYER_COLORS.length];

  // ═══ PROMPT SCREEN ═══
  if (phase === 'prompt') {
    const promptColor = choice === 'truth' ? '#007AFF' : Colors.red;
    return (
      <ScrollView style={st.container} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={st.promptWrap}>
          <View style={[st.choicePill, { backgroundColor: promptColor }]}>
            <IconSymbol name={choice === 'truth' ? 'bubble.left.and.bubble.right.fill' as any : 'flame.fill'} size={14} color="#fff" />
            <Text style={st.choicePillTx}>{choice.toUpperCase()}</Text>
          </View>
          <SecondaryPlayerLabel name={selectedPlayer?.displayName}><Text style={st.promptPlayer}>{selectedPlayer?.displayName}</Text></SecondaryPlayerLabel>

          <LiquidGlass
            radius={28}
            specular
            tintColor={promptColor + '15'}
            style={[st.promptCard, { borderColor: promptColor + '73' }]}
          >
            <View style={st.promptCardInner}>
              <Text style={st.promptTx}>{promptText}</Text>
              {rerolls > 0 && (
                <Pressable style={st.rerollBtn} onPress={handleReroll}>
                  <IconSymbol name="arrow.clockwise" size={12} color="#fff" />
                  <Text style={st.rerollTx}>Reroll · {rerolls} left</Text>
                </Pressable>
              )}
            </View>
          </LiquidGlass>

          <Pressable testID="spin-bottle-done-btn" accessibilityRole="button" onPress={handleDone}>
            <LinearGradient colors={['rgba(52,199,89,0.9)', 'rgba(52,199,89,0.6)']}
              start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={st.doneBtn}>
              <IconSymbol name="checkmark" size={16} color="#fff" />
              <Text style={st.doneBtnTx}>Done · Next Spin</Text>
            </LinearGradient>
          </Pressable>
          <Pressable testID="spin-bottle-pass" accessibilityRole="button" onPress={handleDone} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#C5D6F3', fontWeight: '600', fontSize: 16 }}>Pass · No penalty</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  // ═══ CIRCLE SCREEN (idle/spinning/landed/choosing) ═══
  return (
    <View style={st.container}>
      {!isWeb && <AppBackgroundView />}
      {choosingHere && <View style={[st.header, { alignItems: 'center', paddingTop: 0 }]}>
        <Pressable testID="spin-bottle-spin-btn" accessibilityRole="button" onPress={spin}
          style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconSymbol name="arrow.trianglehead.2.clockwise.rotate.90" size={18} color="#CDADFF" />
          <Text style={st.webMeta}>Spin again</Text>
        </Pressable>
          <Pressable style={st.webRestart} accessibilityRole="button" accessibilityLabel="Reset bottle" onPress={handleRestart}>
            <IconSymbol name="arrow.counterclockwise" size={18} color="#D9DDF2" />
          </Pressable>
      </View>}
      {isWeb && !choosingHere && !compactWeb && (
        <View style={[st.header, { alignItems: 'center' }]}>
          <Text style={st.webMeta}>{players.length} players · {difficulty}</Text>
          <Pressable style={st.webRestart} accessibilityRole="button" accessibilityLabel="Reset bottle" onPress={handleRestart}>
            <IconSymbol name="arrow.counterclockwise" size={18} color="#D9DDF2" />
          </Pressable>
        </View>
      )}
      {!isWeb && <View style={st.header}>
        <View>
          <Text style={st.headerTitle}>
            {phase === 'idle' ? 'Truth or Dare' : phase === 'spinning' ? 'Spinning...' :
             phase === 'landed' ? 'Player selected' : 'Choose Truth or Dare'}
          </Text>
          <Text style={st.headerSub}>
            {phase === 'idle' ? 'Tap Spin to start' : phase === 'spinning' ? 'Where will it land?' :
             phase === 'landed' ? 'Get ready to choose' : isWeb ? 'Select a prompt below' : 'Pick your fate'}
          </Text>
        </View>
        <View style={st.vibePill}>
          <IconSymbol name="flame.fill" size={11} color={Colors.red} />
          <Text style={st.vibeTx}>{difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}</Text>
        </View>
      </View>}

      {/* Player banner when landed/choosing */}
      {!isWeb && <View style={{ position: 'absolute', top: 80, left: 0, right: 0, zIndex: 20 }}>
        {(phase === 'landed' || phase === 'choosing') && selectedPlayer && (
          <SecondaryPlayerLabel name={selectedPlayer.displayName}><View style={[st.banner, { borderColor: accentColor + '73' }]}>
            <View style={[st.avatar, { backgroundColor: accentColor }]}>
              <Text style={st.avatarTx}>{selectedPlayer.displayName.slice(0, 2).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={st.bannerLabel}>SELECTED PLAYER</Text>
              <Text style={st.bannerName}>{selectedPlayer.displayName}</Text>
            </View>
            <IconSymbol name="sparkles" size={16} color={accentColor} />
          </View></SecondaryPlayerLabel>
        )}
      </View>}

      {/* Circle */}
      <View style={{ flex: 1, justifyContent: 'center' }}
        onLayout={isWeb ? e => setAvailableHeight(e.nativeEvent.layout.height) : undefined}>
        {isWeb && compactWeb && !choosingHere && <Pressable style={[st.webRestart, { position: 'absolute', right: 4, top: 0 }]}
          accessibilityRole="button" accessibilityLabel="Reset bottle" onPress={handleRestart}>
          <IconSymbol name="arrow.counterclockwise" size={18} color="#D9DDF2" />
        </Pressable>}
        <View style={[st.circleWrap, { width: circleSize, height: circleSize }, isWeb && st.webRing]}>
        {/* Player ring */}
        {players.map((p, i) => {
          const angle = (anglePerPlayer * i - 90) * Math.PI / 180;
          const x = Math.cos(angle) * radius;
          const y = Math.sin(angle) * radius;
          const isSelected = (phase === 'landed' || phase === 'choosing') && i === selectedIdx;
          return (
            <View key={p.id} style={[st.playerNode, {
              transform: [{ translateX: x }, { translateY: y }],
            }, isWeb && st.webNode, isWeb && { maxWidth: Math.min(112, nodePitch, sw - 2 * Math.abs(x) - 12) },
              isWeb && numbersOnly && { width: nodeSize, height: nodeSize, paddingHorizontal: 0, paddingVertical: 0 },
              isWeb && isSelected && { backgroundColor: '#CDADFF' }]}>
              {isSelected && !isWeb ? (
                <CurrentTurnPill playerName={p.displayName} accent={Colors.green} scale={0.55} />
              ) : (
                <Text numberOfLines={isWeb ? 1 : undefined} style={[st.playerNodeTx,
                  isWeb && { maxWidth: '100%', fontSize: numbersOnly ? Math.min(13, nodeSize * .56) : 13 },
                  isWeb && isSelected && { color: '#251E34' }]}>
                  {isWeb && isSelected && !numbersOnly ? '✓ ' : ''}{isWeb && numbersOnly ? i + 1 : p.displayName}
                </Text>
              )}
            </View>
          );
        })}

        {/* Bottle */}
        <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, bottleStyle]} accessible accessibilityLabel="Spinning bottle">
          <BeerBottleView width={circleSize * (isWeb ? 0.215 : 0.20)} />
        </Animated.View>

        {/* Restart */}
        {!isWeb && <Pressable style={st.restartBtn} accessibilityRole="button" accessibilityLabel="Reset bottle" onPress={handleRestart}>
          <IconSymbol name="arrow.counterclockwise" size={15} color="#fff" />
        </Pressable>}
      </View>
      </View>

      {/* Action area */}
      <View style={[st.actionArea, isWeb && st.webActionArea, choosingHere && { ...WebDesign.panel, width: '94%', maxWidth: 490, alignSelf: 'center', marginBottom: 8,
        backgroundColor: '#1C2034', padding: 12, minHeight: 134 }, compactWeb && { minHeight: 116, paddingBottom: 4 }]}>
        {isWeb && !choosingHere && <Text style={[st.selectedName, { textAlign: 'center' }]}>
          {phase === 'spinning' ? 'Spinning…' : 'Who’s next?'}
        </Text>}
        {!isWeb && phase === 'idle' && (
          <Pressable testID="spin-bottle-spin-btn" accessibilityRole="button" onPress={spin}>
            <LinearGradient colors={isWeb ? [WebDesign.primary, WebDesign.primary] : ['rgba(255,59,48,0.9)', 'rgba(255,45,85,0.7)']}
              start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={st.spinBtn}>
              <IconSymbol name="arrow.trianglehead.2.clockwise.rotate.90" size={18} color="#fff" />
              <Text style={st.spinBtnTx}>Spin</Text>
            </LinearGradient>
          </Pressable>
        )}
        {!isWeb && phase === 'spinning' && (
          <Text style={st.spinningTx}>Spinning...</Text>
        )}
        {phase === 'landed' && (
          <Pressable testID="spin-bottle-continue-btn" accessibilityRole="button" onPress={() => setPhase('choosing')}>
            <LinearGradient colors={['rgba(0,122,255,0.9)', 'rgba(0,122,255,0.6)']}
              start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={st.spinBtn}>
              <Text style={st.spinBtnTx}>Continue</Text>
            </LinearGradient>
          </Pressable>
        )}
        {choosingHere && selectedPlayer && (
          <View style={st.webPlayer} testID="spin-bottle-selected">
            {numbersOnly && <View style={[st.playerIndex, { backgroundColor: '#CDADFF' }]}>
              <Text style={st.indexText}>{selectedIdx + 1}</Text>
            </View>}
            <Text accessibilityLiveRegion="polite" numberOfLines={1} style={st.selectedName}>{selectedPlayer.displayName}</Text>
          </View>
        )}
        {phase === 'choosing' && (
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Pressable testID="spin-bottle-truth-btn" accessibilityRole="button" style={{ flex: 1 }} onPress={() => handleChoose('truth')}>
              <LinearGradient colors={isWeb ? [WebDesign.primary, WebDesign.primary] : ['rgba(0,122,255,0.85)', 'rgba(0,122,255,0.55)']}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[st.choiceBtn, isWeb && st.webChoice]}>
                <IconSymbol name={"bubble.left.and.bubble.right.fill" as any} size={22} color="#fff" />
                <Text style={st.choiceBtnTx}>Truth</Text>
              </LinearGradient>
            </Pressable>
            <Pressable testID="spin-bottle-dare-btn" accessibilityRole="button" style={{ flex: 1 }} onPress={() => handleChoose('dare')}>
              <LinearGradient colors={isWeb ? ['#CDADFF', '#CDADFF'] : ['rgba(255,59,48,0.85)', 'rgba(255,59,48,0.55)']}
                start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[st.choiceBtn, isWeb && st.webChoice]}>
                <IconSymbol name="flame.fill" size={22} color={isWeb ? '#251E34' : '#fff'} />
                <Text style={[st.choiceBtnTx, isWeb && { color: '#251E34' }]}>Dare</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}
        {isWeb && !choosingHere && (
          <Pressable testID="spin-bottle-spin-btn" accessibilityRole="button" disabled={phase === 'spinning'}
            onPress={spin} style={[st.spinBtn, { backgroundColor: WebDesign.primary }]}>
            <IconSymbol name="arrow.trianglehead.2.clockwise.rotate.90" size={18} color="#fff" />
            <Text style={st.spinBtnTx}>Spin bottle</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: isWeb ? '#0B0E16' : '#000' },
  webRing: { borderRadius: 500, borderStyle: 'dashed', borderColor: '#666576', borderWidth: 1, backgroundColor: '#261B38' },
  webNode: { backgroundColor: '#2A2E41', borderRadius: 18, paddingHorizontal: 7, paddingVertical: 5, justifyContent: 'center' },
  webMeta: { fontFamily: 'Viral-Bold', fontSize: 16, color: '#CDADFF', textTransform: 'capitalize' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 8, maxWidth: 540, width: '100%', alignSelf: 'center' },
  headerTitle: { color: '#fff', fontSize: 15, fontFamily: 'Viral-Black' },
  headerSub: { color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 },
  vibePill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255,59,48,0.14)', borderRadius: 20 },
  vibeTx: { color: Colors.red, fontSize: 12, fontWeight: 'bold' },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, marginHorizontal: 20, marginTop: 12, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.2, maxWidth: 540, width: '100%', alignSelf: 'center' },
  bannerLabel: { color: 'rgba(255,255,255,0.45)', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  bannerName: { color: '#fff', fontSize: 15, fontFamily: 'Viral-Black' },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarTx: { color: '#fff', fontSize: 11, fontFamily: 'Viral-Black' },
  circleWrap: { alignSelf: 'center', position: 'relative', alignItems: 'center', justifyContent: 'center' },
  playerNode: { position: 'absolute', alignItems: 'center' },
  playerNodeTx: { color: 'rgba(255,255,255,0.85)', fontSize: 12, fontFamily: 'Viral-Black', maxWidth: 90 },
  restartBtn: { position: 'absolute', top: 8, right: 8, width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' },
  actionArea: { paddingHorizontal: 20, paddingBottom: 24, marginTop: 'auto', maxWidth: 540, width: '100%', alignSelf: 'center' },
  spinBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16,  minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  spinBtnTx: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  spinningTx: { color: 'rgba(255,255,255,0.7)', fontSize: 15, fontWeight: '600', textAlign: 'center', paddingVertical: 16 },
  choiceBtn: { alignItems: 'center', gap: 6, paddingVertical: 18, borderRadius: 18 },
  choiceBtnTx: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  // Reserve the same space before and after landing so the ring stays put.
  webActionArea: { minHeight: 192, paddingBottom: 16, paddingHorizontal: 16, gap: 8, justifyContent: 'center' },
  webPlayer: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  playerIndex: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  indexText: { fontWeight: '800', color: '#08080F', ...WebDesign.numbers },
  selectedName: { flexShrink: 1, fontFamily: 'Viral-Black', fontSize: 24, color: '#fff' },
  webChoice: { minHeight: 56, flexDirection: 'row', justifyContent: 'center', paddingVertical: 12, gap: 8, borderRadius: 16 },
  webRestart: { width: WebDesign.touchSize, height: WebDesign.touchSize, justifyContent: 'center', alignItems: 'center', borderRadius: 24 },
  // Prompt screen
  promptWrap: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20, gap: 16, maxWidth: 540, width: '100%', alignSelf: 'center' },
  choicePill: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 },
  choicePillTx: { color: '#fff', fontSize: 12, fontFamily: 'Viral-Black', letterSpacing: 2 },
  promptPlayer: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black' },
  promptCard: { width: '100%', borderRadius: 28, overflow: 'hidden', borderWidth: 1.5 },
  promptCardInner: { padding: 32, alignItems: 'center', gap: 20 },
  promptTx: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black', textAlign: 'center', lineHeight: 34 },
  rerollBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', ...(isWeb && { minHeight: WebDesign.touchSize }) },
  rerollTx: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  doneBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16,  width: '100%', paddingHorizontal: 40, minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  doneBtnTx: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
});
