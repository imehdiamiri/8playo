import { AudioManager } from '@/src/services/AudioManager';
import { SecondaryPlayerLabel, useGameActivity } from './GameActivity';
import { Colors } from '@/src/theme/Colors';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { LinearGradient } from 'expo-linear-gradient';
import { PhaseTransition } from './PhaseTransition';
import { GamePassPhoneView } from './SharedGameComponents';
import { ResultsScoreboard } from './ResultsScoreboard';

interface Props { session: GameSession; }

type Phase = 'guesserAnnounce' | 'passToPlayer' | 'showNumber' | 'scenarioReveal' | 'acting' | 'guesserGuessing' | 'roundReveal' | 'scoreboard' | 'finalResults';

const SCENARIOS = [
  "You just found out your flight is cancelled",
  "Your crush texts you back after 3 months",
  "You meet your ex at a party",
  "You win a free trip but it's tomorrow",
  "Your boss calls you at 2 AM",
  "You get unlimited free food forever",
  "Your phone dies during an important call",
  "A stranger compliments your outfit in public",
  "You realize you left the oven on at home",
  "You find $100 in your old jacket pocket",
  "Your best friend spoils the movie ending",
  "You accidentally send a text to the wrong person",
  "You get promoted but have to move cities",
  "A celebrity follows you on social media",
  "You're stuck in an elevator with your neighbor",
  "You find out your food order was completely wrong",
  "A bird lands on your shoulder in public",
  "You win the lottery but lose the ticket",
  "Your alarm didn't go off on exam day",
  "You discover your pet learned a new trick",
  "Rain starts pouring on your outdoor wedding",
  "You find a secret room in your house",
  "Your favorite song plays at the grocery store",
  "You accidentally call your teacher 'Mom'",
  "You get free VIP tickets to a sold-out concert",
  "Your WiFi goes out during a live presentation",
  "A dog runs up and steals your sandwich",
  "You open a fortune cookie and it's blank",
  "Your childhood hero DMs you on Instagram",
  "You realize you've been wearing your shirt inside out all day",
];

function numberColor(num: number, max: number): string {
  if (max <= 1) return Colors.green;
  const frac = (num - 1) / (max - 1);
  if (frac < 0.34) return Colors.red;
  if (frac < 0.67) return Colors.yellow;
  return Colors.green;
}

function numberLabel(num: number, max: number): string {
  if (num === 1) return 'Disaster 😬';
  if (num === max) return 'Perfect 😍';
  return '';
}

export function TenTangleSession({ session }: Props) {
  const players = session.players;
  const totalRounds = players.length;

  const [phase, setPhase] = useState<Phase>('guesserAnnounce');
  const [round, setRound] = useState(1);
  const [guesserIdx, setGuesserIdx] = useState(0);
  const [assignedNumbers, setAssignedNumbers] = useState<Record<string, number>>({});
  const [scenario, setScenario] = useState('');
  const [passIdx, setPassIdx] = useState(0);
  const [guesses, setGuesses] = useState<Record<string, number | null>>({});
  const [swappedRows, setSwappedRows] = useState<string[] | null>(null);
  const [dropRank, setDropRank] = useState<number | null>(null);
  useEffect(() => {
    if (!swappedRows) return;
    const timeout = setTimeout(() => setSwappedRows(null), 1100);
    return () => clearTimeout(timeout);
  }, [swappedRows]);
  const [scores, setScores] = useState<Record<string, number>>(() => {
    const s: Record<string, number> = {};
    players.forEach(p => { s[p.id] = 0; });
    return s;
  });

  const guesser = players[guesserIdx];
  const nonGuessers = players.filter((_, i) => i !== guesserIdx);
  useGameActivity(['passToPlayer', 'showNumber'].includes(phase) ? nonGuessers[passIdx]?.displayName : ['acting', 'scenarioReveal'].includes(phase) ? 'Everyone · acting' : guesser?.displayName, phase);
  const maxNumber = nonGuessers.length;

  const usedScenariosRef = useRef<Set<number>>(new Set());

  const startRound = (currentGuesserIdx: number) => {
    // Compute nonGuessers from the passed index (avoids stale closure)
    const roundNonGuessers = players.filter((_, i) => i !== currentGuesserIdx);

    // Assign numbers
    const nums = Array.from({ length: roundNonGuessers.length }, (_, i) => i + 1);
    for (let i = nums.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [nums[i], nums[j]] = [nums[j], nums[i]]; }
    const assigned: Record<string, number> = {};
    roundNonGuessers.forEach((p, i) => { assigned[p.id] = nums[i]; });
    setAssignedNumbers(assigned);

    // Pick scenario
    let idx: number;
    const used = usedScenariosRef.current;
    if (used.size >= SCENARIOS.length) used.clear();
    do { idx = Math.floor(Math.random() * SCENARIOS.length); } while (used.has(idx));
    used.add(idx);
    setScenario(SCENARIOS[idx]);

    setPassIdx(0);
    setGuesses({});
    setPhase('guesserAnnounce');
  };

  // Init first round
  React.useEffect(() => { startRound(0); }, []);

  const handleProceedToPass = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setPassIdx(0); setPhase('passToPlayer'); };
  const handleShowNumber = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setPhase('showNumber'); };
  const handleGotIt = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (passIdx + 1 >= nonGuessers.length) { setPhase('scenarioReveal'); }
    else { setPassIdx(passIdx + 1); setPhase('passToPlayer'); }
  };
  const handleStartActing = () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); setPhase('acting'); };
  const handleStartGuessing = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const g: Record<string, number | null> = {};
    // Start in roster order, independent of each actor's hidden number.
    nonGuessers.forEach((p, index) => { g[p.id] = isWeb ? index + 1 : null; });
    setGuesses(g);
    setPhase('guesserGuessing');
  };

  const selectNumber = (playerId: string, n: number) => {
    Haptics.selectionAsync();
    AudioManager.play('buttonTap', 0.5);
    const other = nonGuessers.find(actor => actor.id !== playerId && guesses[actor.id] === n);
    if (isWeb) setSwappedRows(other ? [playerId, other.id] : null);
    setGuesses(other
      ? { ...guesses, [other.id]: guesses[playerId], [playerId]: n }
      : { ...guesses, [playerId]: n });
  };

  const handleSubmitGuesses = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); AudioManager.play('match', 0.6);
    let pts = 0;
    nonGuessers.forEach(p => { if (guesses[p.id] === assignedNumbers[p.id]) pts++; });
    setScores(prev => ({ ...prev, [guesser.id]: (prev[guesser.id] || 0) + pts }));
    setPhase('roundReveal');
  };

  const handleShowScoreboard = () => { setPhase('scoreboard'); };
  const handleNextRound = () => {
    const nextGuesser = guesserIdx + 1;
    if (nextGuesser >= players.length) { setPhase('finalResults'); return; }
    setGuesserIdx(nextGuesser);
    setRound(round + 1);
    // Start with the correct new guesser index directly
    startRound(nextGuesser);
  };

  const allGuessed = Object.values(guesses).every(v => v !== null);
  const sortedScores = [...players].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  const rankEmojis = ['🥇', '🥈', '🥉'];

  // ═══ GUESSER ANNOUNCE ═══
  if (phase === 'guesserAnnounce') {
    return (
      <PhaseTransition phaseKey={phase} type="scale" style={st.container}><View style={st.center}>
        <View style={st.iconBox}><IconSymbol name="eye.fill" size={52} color={Colors.orange} /></View>
        <Text style={st.roundLabel}>Round {round} of {totalRounds}</Text>
        <SecondaryPlayerLabel name={guesser.displayName}><Text style={[st.title, { color: Colors.orange, fontSize: 34 }]}>{guesser.displayName}</Text></SecondaryPlayerLabel>
        <Text style={st.sub}>You are the Guesser this round!</Text>
        <Text style={st.hint}>{maxNumber} actors · Secret numbers 1–{maxNumber}. Watch them act and guess each number.</Text>
        <Pressable testID="ten-tangle-announce-continue" accessibilityRole="button" style={st.btn} onPress={handleProceedToPass}><Text style={st.btnTx}>Continue</Text></Pressable>
      </View></PhaseTransition>
    );
  }

  // ═══ PASS TO PLAYER ═══
  if (phase === 'passToPlayer') {
    const p = nonGuessers[passIdx];
    return (
      <GamePassPhoneView
        playerName={p?.displayName || 'Player'}
        title="Pass the phone"
        subtitle={`Tap below to see your secret number.\n${guesser.displayName} should look away!`}
        accentColor="#5AC8FA"
        buttonTitle="Show My Number"
        onReady={handleShowNumber}
        onSkip={() => {
          // Skip this player's number reveal – they get no advantage
          if (passIdx + 1 >= nonGuessers.length) {
            setPhase('scenarioReveal');
          } else {
            setPassIdx(passIdx + 1);
          }
        }}
      />
    );
  }

  // ═══ SHOW NUMBER ═══
  if (phase === 'showNumber') {
    const p = nonGuessers[passIdx];
    const num = assignedNumbers[p?.id] || 1;
    const col = numberColor(num, maxNumber);
    const lbl = numberLabel(num, maxNumber);
    return (
      <PhaseTransition phaseKey={`${phase}-${passIdx}`} type="scale" style={st.container}><View style={st.center}>
        <Text style={[st.bigNumber, { color: col }]}>{num}</Text>
        {lbl ? <Text style={[st.numLabel, { color: col }]}>{lbl}</Text> : null}
        <Text style={[st.sub, { fontSize: 22 }]}>Remember your secret number!</Text>
        <Text style={[st.hint, { marginTop: 20 }]}>1 = Disaster 😬 · {maxNumber} = Perfect 😍</Text>
        <Pressable testID="ten-tangle-got-it" accessibilityRole="button" style={st.btn} onPress={handleGotIt}><Text style={st.btnTx}>Got it!</Text></Pressable>
      </View></PhaseTransition>
    );
  }

  // ═══ SCENARIO REVEAL ═══
  if (phase === 'scenarioReveal') {
    return (
      <PhaseTransition phaseKey={phase} type="slideUp" style={st.container}><View style={st.center}>
        <IconSymbol name="theatermask.and.paintbrush.fill" size={52} color={Colors.yellow} />
        <Text style={st.roundLabel}>Scenario</Text>
        <View style={st.scenarioCard}>
          <Text style={st.scenarioText}>{scenario}</Text>
        </View>
        <Text style={st.hint}>Each player acts out this scenario at their number&apos;s intensity level.</Text>
        <Pressable testID="ten-tangle-start-acting" accessibilityRole="button" style={st.btn} onPress={handleStartActing}><Text style={st.btnTx}>Start Acting!</Text></Pressable>
      </View></PhaseTransition>
    );
  }

  // ═══ ACTING ═══
  if (phase === 'acting') {
    return (
      <PhaseTransition phaseKey={phase} type="scale" style={st.container}><View style={st.center}>
        <IconSymbol name="person.3.fill" size={52} color={Colors.green} />
        <Text style={st.title}>Acting Time!</Text>
        <View style={st.scenarioCard}><Text style={st.scenarioText}>{scenario}</Text></View>
        <Text style={[st.sub, { fontSize: 20 }]}>{guesser.displayName} — watch everyone carefully!</Text>
        <Pressable testID="ten-tangle-start-guessing" accessibilityRole="button" style={st.btn} onPress={handleStartGuessing}><Text style={st.btnTx}>{guesser.displayName}, Start Guessing</Text></Pressable>
      </View></PhaseTransition>
    );
  }

  // ═══ GUESSER GUESSING ═══
  if (isWeb && phase === 'guesserGuessing') {
    return (
      <PhaseTransition phaseKey={phase} type="slideUp" style={st.webRanking}>
        <ScrollView contentContainerStyle={st.webBody}>
          <Text style={st.webTag}>RANK THE REACTIONS</Text>
          <Text style={[st.title, { textAlign: 'center', fontSize: 25 }]}>{scenario}</Text>
          <View style={st.webPanel}>
            <View style={st.webScale}>
              <Text style={st.webEndpoint}>1 · Disaster</Text>
              <Text style={st.webEndpoint}>{maxNumber} · Perfect</Text>
            </View>
            {nonGuessers.sort((a, b) => Number(guesses[a.id]) - Number(guesses[b.id])).map((p, index) => {
              const rank = index + 1;
              const hit = (event: React.PointerEvent) => {
                const row = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-rank]');
                return row ? Number(row.getAttribute('data-rank')) : null;
              };
              return <div key={p.id} data-rank={rank} data-testid={'ten-tangle-row-' + p.id}
                style={{ display: 'flex', gap: 6, alignItems: 'center', borderRadius: 16,
                  background: dropRank === rank ? '#514389' : swappedRows?.includes(p.id) ? '#36496A' : '#252A41' }}>
                <div aria-hidden="true" data-testid={'ten-tangle-grip-' + p.id}
                  style={{ width: 48, height: 54, flexShrink: 0, display: 'grid', placeItems: 'center',
                    color: '#CCBAFE', fontSize: 24, touchAction: 'none', cursor: 'grab', userSelect: 'none' }}
                  onPointerDown={e => {
                    if (!e.isPrimary || e.button !== 0) return;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDropRank(rank);
                  }}
                  onPointerMove={e => { if (e.currentTarget.hasPointerCapture(e.pointerId)) setDropRank(hit(e)); }}
                  onPointerUp={e => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    setDropRank(null);
                    const dest = hit(e);
                    if (dest && dest !== rank) selectNumber(p.id, dest);
                  }}
                  onLostPointerCapture={() => setDropRank(null)}>⠿</div>
                <Text style={[st.webName, { color: '#CBB1FF' }]}>{rank}</Text>
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text numberOfLines={2} style={st.webName}>{p.displayName}</Text>
                    {swappedRows?.includes(p.id) && (
                      <Text testID={`ten-tangle-changed-${p.id}`} accessibilityLiveRegion="polite" style={st.changedText}>
                    Now {rank}
                  </Text>)}
                </View>
                {[-1, 1].map(delta => {
                  const n = rank + delta;
                  const disabled = n < 1 || n > maxNumber;
                  return <Pressable key={delta} testID={`ten-tangle-num-${p.id}-${n}`} accessibilityRole="button"
                    accessibilityLabel={`Move ${p.displayName} ${delta < 0 ? 'up' : 'down'}`}
                    disabled={disabled} style={[st.webNumber, disabled && { opacity: .32 }]} onPress={() => selectNumber(p.id, n)}>
                    <Text style={st.webName}>{delta < 0 ? '↑' : '↓'}</Text>
                  </Pressable>;
                })}
              </div>;
            })}
          </View>
          <Text style={st.webHint}>Drag a handle or tap the arrows to swap ranks.</Text>
        </ScrollView>
        <Pressable testID="ten-tangle-submit-guesses" accessibilityRole="button" disabled={!allGuessed}
          style={[st.btn, { marginTop: 20 }, !allGuessed && { opacity: 0.5 }]} onPress={handleSubmitGuesses}>
          <Text style={st.btnTx}>Lock ranking</Text>
        </Pressable>
      </PhaseTransition>
    );
  }
  if (phase === 'guesserGuessing') {
    return (
      <PhaseTransition phaseKey={phase} type="slideUp" style={st.container}>
        <ScrollView contentContainerStyle={st.scrollPad}>
          <Text style={[st.title, { textAlign: 'center', fontSize: 28 }]}>Your guesses</Text>
          <Text style={[st.sub, { textAlign: 'center', marginBottom: 20 }]}>Assign a number from 1 to {maxNumber} to each actor</Text>
          {nonGuessers.map(p => (
            <View key={p.id} testID={`ten-tangle-row-${p.id}`}
              style={st.guessRow}>
              <View><Text style={st.guessName}>{p.displayName}</Text></View>
              <View style={st.guessChoices}>
                {Array.from({ length: maxNumber }, (_, i) => i + 1).map(n => {
                  const sel = guesses[p.id] === n;
                  const used = !sel && Object.values(guesses).includes(n);
                  return (
                    <Pressable
                      key={n}
                      testID={`ten-tangle-num-${p.id}-${n}`}
                      accessibilityRole="button"
                      onPress={() => selectNumber(p.id, n)}
                      accessibilityLabel={`${p.displayName} · ${n}${used ? ', swap number' : ''}`}
                      accessibilityState={{ selected: sel }}
                      style={[st.numBtn, used && { opacity: 0.55 },
                        sel && { backgroundColor: Colors.orange, borderColor: Colors.orange }]}>
                      <Text style={[st.numBtnTx, sel && { color: '#fff' }]}>{n}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))}
          <Pressable testID="ten-tangle-submit-guesses" accessibilityRole="button" style={[st.btn, !allGuessed && { opacity: 0.4 }]} onPress={handleSubmitGuesses} disabled={!allGuessed}>
            <Text style={st.btnTx}>Submit Guesses</Text>
          </Pressable>
        </ScrollView>
      </PhaseTransition>
    );
  }

  // ═══ ROUND REVEAL ═══
  if (phase === 'roundReveal') {
    let correct = 0;
    return (
      <PhaseTransition phaseKey={phase} type="scale" style={st.container}>
        <ScrollView contentContainerStyle={st.scrollPad}>
          <Text style={[st.title, { textAlign: 'center' }]}>Results</Text>
          {nonGuessers.map(p => {
            const actual = assignedNumbers[p.id];
            const guess = guesses[p.id];
            const ok = guess === actual;
            if (ok) correct++;
            return (
              <View key={p.id} style={[st.revealRow, ok ? st.revealOk : st.revealWrong]}>
                <Text style={st.revealName}>{p.displayName}</Text>
                <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                  <Text style={st.revealGuess}>Guess: {guess}</Text>
                  <Text style={[st.revealActual, { color: ok ? Colors.green : Colors.red }]}>Actual: {actual}</Text>
                  {ok && <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.green} />}
                </View>
              </View>
            );
          })}
          <Text style={[st.sub, { textAlign: 'center', marginTop: 16, fontSize: 20 }]}>{correct}/{nonGuessers.length} correct!</Text>
          <Pressable testID="ten-tangle-show-scoreboard" accessibilityRole="button" style={st.btn} onPress={handleShowScoreboard}><Text style={st.btnTx}>Scoreboard</Text></Pressable>
        </ScrollView>
      </PhaseTransition>
    );
  }

  // ═══ SCOREBOARD ═══
  if (phase === 'scoreboard') {
    return (
      <PhaseTransition phaseKey={phase} type="slideUp" style={st.container}>
        <ScrollView contentContainerStyle={st.scrollPad}>
          <ResultsScoreboard
            entries={sortedScores.map(p => ({
              id: p.id,
              name: p.displayName,
              rankKey: [scores[p.id] || 0],
              primary: `${scores[p.id] || 0} pts`,
            }))}
            title="Scoreboard"
            subtitle={`Round ${round} of ${totalRounds}`}
            onPlayAgain={handleNextRound}
            playAgainTitle={round >= totalRounds ? 'Final Results' : 'Next Round'}
            playAgainIcon={round >= totalRounds ? 'checkmark.circle' : 'arrow.right'}
          />
        </ScrollView>
      </PhaseTransition>
    );
  }

  // ═══ FINAL RESULTS ═══
  const handlePlayAgain = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setRound(1);
    setGuesserIdx(0);
    setScores(() => {
      const s: Record<string, number> = {};
      players.forEach(p => { s[p.id] = 0; });
      return s;
    });
    usedScenariosRef.current.clear();
    startRound(0);
  };

  return (
    <PhaseTransition phaseKey={phase} type="scale" style={st.container}>
      <ScrollView contentContainerStyle={st.scrollPad}>
        <ResultsScoreboard
          entries={sortedScores.map(p => ({
            id: p.id,
            name: p.displayName,
            rankKey: [scores[p.id] || 0],
              primary: `${scores[p.id] || 0} pts`,
          }))}
          title="Final Results"
          subtitle="The game has ended!"
          shareGameName="Ten Tangle"
          onPlayAgain={handlePlayAgain}
          playAgainTitle="Play Again"
          playAgainIcon="arrow.clockwise"
        />
      </ScrollView>
    </PhaseTransition>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, maxWidth: 600, width: '100%', alignSelf: 'center' },
  scrollPad: { padding: 16, paddingBottom: 40, maxWidth: 600, width: '100%', alignSelf: 'center' },
  iconBox: { width: 100, height: 100, borderRadius: 28, backgroundColor: 'rgba(255,149,0,0.14)', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { color: '#fff', fontSize: 22, fontFamily: 'Viral-Black' },
  sub: { color: 'rgba(255,255,255,0.5)', fontSize: 15, marginTop: 8, textAlign: 'center' },
  hint: { color: 'rgba(255,255,255,0.35)', fontSize: 13, marginTop: 12, textAlign: 'center', paddingHorizontal: 20 },
  roundLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  btn: { backgroundColor: isWeb ? WebDesign.primary : '#007AFF', paddingVertical: 16, borderRadius: 16, width: '100%', maxWidth: 600, alignSelf: 'center', alignItems: 'center', marginTop: 32 },
  btnTx: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  bigNumber: { fontSize: 72, fontFamily: 'Viral-Black' },
  numLabel: { fontSize: 22, fontWeight: 'bold', marginTop: 4 },
  scenarioCard: { backgroundColor: 'rgba(255,204,0,0.12)', borderRadius: 20, padding: 24, marginTop: 20, borderWidth: 1, borderColor: 'rgba(255,204,0,0.3)', width: '100%', maxWidth: 600, alignSelf: 'center' },
  scenarioText: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black', textAlign: 'center', lineHeight: 28 },
  guessRow: { marginBottom: 16 },
  webRanking: { flex: 1, width: '100%', maxWidth: 720, padding: 16, alignSelf: 'center' },
  webBody: { flexGrow: 1, gap: 14, justifyContent: 'center' },
  webTag: { color: '#BEA2FF', fontSize: 12, letterSpacing: 1.6, fontWeight: '700', textAlign: 'center' },
  webPanel: { ...WebDesign.panel, backgroundColor: '#1B2030', padding: 10, gap: 12 },
  webScale: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4, paddingTop: 4 },
  webEndpoint: { color: '#F4F7FC', fontWeight: '700', fontSize: 14 },
  webName: { fontSize: 15, lineHeight: 18, color: '#FFF', fontWeight: '700' },
  changedText: { ...WebDesign.numbers, color: '#BDF8EE', fontSize: 12, fontWeight: '700' },
  webNumber: { ...WebDesign.rowOutline, borderRadius: 14, alignItems: 'center', justifyContent: 'center', width: WebDesign.touchSize, height: WebDesign.touchSize, backgroundColor: '#282F45' },
  webHint: { color: '#B9C5DA', fontSize: 15, lineHeight: 21, textAlign: 'center' },
  guessChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  guessName: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black', marginBottom: 8 },
  numBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.15)' },
  numBtnTx: { color: 'rgba(255,255,255,0.7)', fontSize: 17, fontWeight: 'bold' },
  revealRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderRadius: 14, marginBottom: 10, borderWidth: 1 },
  revealOk: { backgroundColor: 'rgba(52,199,89,0.1)', borderColor: 'rgba(52,199,89,0.3)' },
  revealWrong: { backgroundColor: 'rgba(255,59,48,0.08)', borderColor: 'rgba(255,59,48,0.2)' },
  revealName: { color: '#fff', fontSize: 18, fontFamily: 'Viral-Black' },
  revealGuess: { color: 'rgba(255,255,255,0.5)', fontSize: 16 },
  revealActual: { fontSize: 16, fontWeight: 'bold' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, marginBottom: 10, backgroundColor: 'rgba(255,255,255,0.035)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  scoreFirst: { backgroundColor: 'rgba(255,204,0,0.06)', borderColor: 'rgba(255,204,0,0.2)' },
  scoreRank: { fontSize: 24, width: 40, textAlign: 'center' },
  scoreName: { color: '#fff', fontSize: 20, fontFamily: 'Viral-Black', flex: 1, marginLeft: 10 },
  scoreVal: { color: Colors.orange, fontSize: 18, fontFamily: 'Viral-Black' },
});
