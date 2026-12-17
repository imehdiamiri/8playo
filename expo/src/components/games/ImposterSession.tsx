import { AudioManager } from '@/src/services/AudioManager';
import { useGameActivity, GAME_UI } from './GameActivity';
import { ImposterWordTranslation } from './ImposterWordTranslation';
import { Colors } from '@/src/theme/Colors';
import { isWeb } from '@/src/utils/platform';
import { WebDesign } from '@/src/theme/WebDesign';
import { getImposterOutcome } from '@/src/utils/imposterOutcome';
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, TextInput, ActivityIndicator, useWindowDimensions } from 'react-native';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import { PhaseTransition } from './PhaseTransition';
import { GamePassPhoneView } from './SharedGameComponents';
import { ResultsScoreboard } from './ResultsScoreboard';
import { imposterWordPicker } from '@/src/services/ImposterWords';
import { LiquidGlass } from '@/src/components/LiquidGlass';

interface Props {
  session: GameSession;
}

type Phase = 'loading' | 'reveal' | 'ready' | 'discussion' | 'clueGiving' | 'voting' | 'results' | 'leaderboard' | 'finished';

const COLORS = [
  '#FF2D55', '#007AFF', Colors.green, Colors.orange, '#AF52DE', Colors.yellow, '#5AC8FA', '#5856D6'
];

function getPlayerColor(index: number) {
  return COLORS[index % COLORS.length];
}

function PrivateRole({ name, position, next, word, category, onPass }: {
  position: string; name: string; next?: string; word: string; category: string; onPass: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const [seen, setSeen] = useState(false);
  function reveal() { setHolding(true); setSeen(true); }
  function hide() { setHolding(false); }
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  const { height, width } = useWindowDimensions();
  const compact = height < 660;
  const side = height < 460 && width >= 520;
  return <View style={[styles.privacy, compact && { paddingVertical: 6, gap: 8 },
    side && { flexDirection: 'row', maxWidth: 820 }]}>
    <ScrollView style={styles.rolePanel} contentContainerStyle={[styles.privateBody, compact && { padding: 8, gap: 6 }]}>
      {holding ? <>
        <Text style={styles.privateTag}>{word ? 'SECRET WORD' : 'YOUR ROLE'}</Text>
        <Text style={styles.privateTitle} testID="imposter-role" accessibilityLiveRegion="polite">{word || 'Imposter'}</Text>
        <Text style={styles.privateHint}>{word ? 'Give one clue without saying it.' : 'Blend in. Listen for clues.'}</Text>
      </> : <>
          <Text style={styles.privateTag}>PRIVATE CARD · {position}</Text>
          <View style={{ padding: compact ? 7 : 18, borderRadius: 48, backgroundColor: '#432F39' }}>
            <svg aria-hidden="true" width={compact ? 28 : 44} height={compact ? 28 : 44} viewBox="0 0 24 24" fill="none" stroke="#FFAD9A" strokeWidth="2">
              <rect x="4" y="10" width="16" height="12" rx="4"/><path d="M7 10V7a5 5 0 0110 0v3M12 14v4"/>
            </svg>
          </View>
          <Text style={styles.privateTitle}>{name}</Text>
          {!side && <Text style={styles.privateHint}>Keep this private. Release to hide.</Text>}
      </>}
      <ImposterWordTranslation word={holding ? word : ''} category={category} concealed={!holding} />
    </ScrollView>
    <View style={[{ gap: 10 }, side && { width: '34%', justifyContent: 'center' }]}>
    <button type="button" data-testid="imposter-hold-to-reveal"
      style={{ background: '#FFAD9A', minHeight: 56, borderRadius: 17, border: 0, color: '#251B21',
        fontFamily: 'Viral-Bold', fontSize: 18, userSelect: 'none', WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'pointer' }}
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        reveal();
      }}
      onContextMenu={event => event.preventDefault()}
      onPointerCancel={hide} onPointerUp={hide} onLostPointerCapture={hide} onBlur={hide}
      onKeyDown={event => {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          if (!event.repeat) reveal();
        }
      }} onKeyUp={hide}>
      {holding ? 'Release to hide' : 'Hold to reveal'}
    </button>
    <Pressable testID="imposter-got-it-button" accessibilityRole="button" disabled={!seen || holding}
      style={[styles.privatePass, (!seen || holding) && { opacity: 0.55 }]} onPress={onPass}>
      <Text style={styles.primaryBtnText}>{next ? 'Hide & pass to ' + next : 'Hide & finish'}</Text>
    </Pressable>
    </View>
  </View>;
}

export function ImposterSession({ session }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const mounted = useRef(false);
  const loadingRound = useRef(false);
  const [roundNumber, setRoundNumber] = useState(1);
  const totalRounds = session.maxRounds ?? session.gameConfig?.rounds ?? 3;
  const gameStyle: 'discussion' | 'clue' = session.gameConfig?.gameStyle ?? 'discussion';
  const category: string = session.gameConfig?.category ?? 'random';

  const [imposterId, setImposterId] = useState('');
  const [secretWord, setSecretWord] = useState('');
  
  const [roundPlayers, setRoundPlayers] = useState([...session.players]);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [isRoleRevealed, setIsRoleRevealed] = useState(false);
  
  const [discussionTimeLeft, setDiscussionTimeLeft] = useState(120);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const [votes, setVotes] = useState<Record<string, string>>({});
  const [selectedSuspect, setSelectedSuspect] = useState<string | null>(null);

  const [scores, setScores] = useState<Record<string, number>>({});

  // Clue mode state
  const [clues, setClues] = useState<Record<string, string>>({});
  const [currentClue, setCurrentClue] = useState('');

  useEffect(() => {
    mounted.current = true;
    if (Object.keys(scores).length === 0) {
      const initialScores: Record<string, number> = {};
      session.players.forEach(p => initialScores[p.id] = 0);
      setScores(initialScores);
    }
    void startNewRound();
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning && discussionTimeLeft > 0) {
      interval = setInterval(() => {
        setDiscussionTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (isTimerRunning && discussionTimeLeft <= 0) {
      setIsTimerRunning(false);
      handleMoveToVoting();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, discussionTimeLeft]);

  const startNewRound = async () => {
    if (loadingRound.current || !session.players.length) return;
    loadingRound.current = true;
    setPhase('loading');
    setIsRoleRevealed(false);
    setSecretWord('');
    setIsTimerRunning(false);
    const randomImposter = session.players[Math.floor(Math.random() * session.players.length)];
    const randomWord = await imposterWordPicker.draw(category);
    loadingRound.current = false;
    if (!mounted.current) return;
    
    const shuffled = [...session.players];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setRoundPlayers(shuffled);

    setImposterId(randomImposter.id);
    setSecretWord(randomWord);
    
    setVotes({});
    setClues({});
    setCurrentClue('');
    setActivePlayerIndex(0);
    setIsRoleRevealed(false);
    setDiscussionTimeLeft(session.gameConfig?.discussionTime ?? 120);
    setIsTimerRunning(false);
    
    setPhase('reveal');
  };

  const handleRevealMyRole = () => {
    if (loadingRound.current || !secretWord) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRoleRevealed(true);
  };

  const handleGotIt = () => {
    Haptics.selectionAsync(); AudioManager.play('buttonTap', 0.5);
    setIsRoleRevealed(false);
    if (activePlayerIndex + 1 < roundPlayers.length) {
      setActivePlayerIndex(prev => prev + 1);
    } else {
      setPhase('ready');
    }
  };

  const handleStartDiscussion = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); AudioManager.play('match', 0.6);
    if (gameStyle === 'clue') {
      const clueOrder = [...roundPlayers];
      for (let i = clueOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [clueOrder[i], clueOrder[j]] = [clueOrder[j], clueOrder[i]];
      }
      setRoundPlayers(clueOrder);
      setActivePlayerIndex(0);
      setPhase('clueGiving');
    } else {
      setPhase('discussion');
      setIsTimerRunning(true);
    }
  };

  const handleSubmitClue = () => {
    if (!currentClue.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const playerId = roundPlayers[activePlayerIndex].id;
    const trimmed = currentClue.trim().substring(0, 30);
    setClues(prev => ({ ...prev, [playerId]: trimmed }));
    setCurrentClue('');

    if (activePlayerIndex + 1 < roundPlayers.length) {
      setActivePlayerIndex(prev => prev + 1);
    } else {
      handleMoveToVoting();
    }
  };

  const handleMoveToVoting = () => {
    setIsTimerRunning(false);
    setActivePlayerIndex(0);
    setSelectedSuspect(null);
    setPhase('voting');
  };

  const handleSubmitVote = () => {
    if (!selectedSuspect) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const currentPlayerId = roundPlayers[activePlayerIndex].id;
    const nextVotes = { ...votes, [currentPlayerId]: selectedSuspect };
    setVotes(nextVotes);
    setSelectedSuspect(null);

    if (activePlayerIndex + 1 < roundPlayers.length) {
      setActivePlayerIndex(prev => prev + 1);
    } else {
      calculateScores(nextVotes);
      setPhase('results');
    }
  };

  const calculateScores = (finalVotes: Record<string, string>) => {
    const { points } = getImposterOutcome(finalVotes, imposterId);
    setScores(prev => {
      const newScores = { ...prev };
      Object.entries(points).forEach(([id, amount]) => {
        newScores[id] = (newScores[id] || 0) + amount;
      });
      return newScores;
    });
  };

  const nextPhase = () => {
    Haptics.selectionAsync(); AudioManager.play('buttonTap', 0.5);
    if (phase === 'results') {
      setPhase('leaderboard');
    } else if (phase === 'leaderboard') {
      if (roundNumber >= totalRounds) {
        setPhase('finished');
      } else {
        setRoundNumber(prev => prev + 1);
        startNewRound();
      }
    }
  };

  const currentPlayer = roundPlayers[activePlayerIndex];
  useGameActivity(phase === 'discussion' || phase === 'ready' ? 'Everyone' : currentPlayer?.displayName, phase === 'reveal' && !isRoleRevealed ? 'ready' : phase);

  if (phase === 'loading') {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
      <ActivityIndicator color={Colors.orange} />
      <Text style={{ color: '#fff' }}>Preparing a fresh word…</Text>
    </View>;
  }

  return (
    <View style={[styles.container, phase === 'reveal' && !isRoleRevealed && { paddingHorizontal: 0 }]}>

      {phase === 'reveal' && (
        <PhaseTransition phaseKey={`reveal-${activePlayerIndex}-${isRoleRevealed}`} type="scale" style={{ flex: 1 }}>
          {!isRoleRevealed ? (
            <GamePassPhoneView
              playerName={currentPlayer?.displayName ?? ''}
              onReady={handleRevealMyRole}
              accentColor={getPlayerColor(session.players.findIndex(p => p.id === currentPlayer?.id))}
              buttonTitle="I'm Ready"
              onSkip={() => {
                // Skip this player's role reveal
                setIsRoleRevealed(false);
                if (activePlayerIndex + 1 < roundPlayers.length) {
                  setActivePlayerIndex(prev => prev + 1);
                } else {
                  setPhase('ready');
                }
              }}
            />
          ) : isWeb ? (
            <PrivateRole key={currentPlayer.id} name={currentPlayer.displayName}
            position={`${activePlayerIndex + 1} / ${roundPlayers.length}`}
              next={roundPlayers[activePlayerIndex + 1]?.displayName}
              word={currentPlayer.id === imposterId ? '' : secretWord}
              category={category} onPass={handleGotIt} />
          ) : (
            <ScrollView contentContainerStyle={styles.centerContent}>
              <LiquidGlass radius={24} style={styles.card}>
                <View style={styles.centerItems}>
                  {currentPlayer?.id === imposterId ? (
                    <>
                      <IconSymbol name="theatermasks.fill" size={64} color="#FF2D55" />
                      <Text style={[styles.roleTitle, { color: '#FF2D55' }]}>You are the Imposter!</Text>
                      <Text style={styles.roleSubtitle}>Blend in. Don&apos;t get caught.</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.roleSubtitle}>The secret word is:</Text>
                      <View style={styles.wordBadge}>
                        <Text style={styles.wordText}>{secretWord}</Text>
                      </View>
                    </>
                  )}
                  {currentPlayer?.id !== imposterId && <ImposterWordTranslation key={`${roundNumber}-${currentPlayer?.id}`} word={secretWord} category={category} />}
                  <Pressable testID="imposter-got-it-button" accessibilityRole="button" style={[styles.primaryBtn, { marginTop: 30 }]} onPress={handleGotIt}>
                    <Text style={styles.primaryBtnText}>Got it, pass the phone</Text>
                  </Pressable>
                </View>
              </LiquidGlass>
            </ScrollView>
          )}
        </PhaseTransition>
      )}

      {phase === 'ready' && (
        <PhaseTransition phaseKey="ready" type="scale" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.centerContent}>
          <IconSymbol name="person.3.fill" size={64} color="#007AFF" />
          <Text style={styles.title}>Everyone has seen their role</Text>
          <Text style={styles.subtitle}>
            {gameStyle === 'clue' ? 'Get ready to give clues!' : `Get ready for discussion!`}
          </Text>
          
          <Pressable testID="imposter-start-discussion-button" accessibilityRole="button" style={[styles.primaryBtn, { marginTop: 40, paddingHorizontal: 60 }]} onPress={handleStartDiscussion}>
            <Text style={styles.primaryBtnText}>{gameStyle === 'clue' ? 'Start Clues' : 'Start Discussion'}</Text>
          </Pressable>
        </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'discussion' && (
        <PhaseTransition phaseKey="discussion" type="slideUp" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LiquidGlass radius={24} style={styles.card}>
            <View style={styles.centerItems}>
              <Text style={[styles.timerText, discussionTimeLeft <= 10 && { color: '#FF2D55' }]}>
                {Math.floor(discussionTimeLeft / 60)}:{(discussionTimeLeft % 60).toString().padStart(2, '0')}
              </Text>
              <Text style={styles.subtitle}>seconds remaining</Text>
            </View>
          </LiquidGlass>

          <LiquidGlass radius={24} style={styles.card}>
            <Text style={styles.cardTitle}>Discuss!</Text>
            <Text style={styles.cardSubtitle}>Talk freely and figure out who the Imposter is.</Text>
            
            <View style={styles.playersList}>
              {session.players.map((p, i) => (
                <View key={p.id} style={styles.playerRow}>
                  <View style={[styles.avatarCircle, { backgroundColor: getPlayerColor(i) }]}>
                    <Text style={styles.avatarInitials}>{p.displayName.substring(0, 1).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.playerRowName}>{p.displayName}</Text>
                </View>
              ))}
            </View>
          </LiquidGlass>

          <Pressable testID="imposter-skip-to-voting-button" accessibilityRole="button" style={styles.secondaryBtn} onPress={handleMoveToVoting}>
            <Text style={styles.secondaryBtnText}>Skip to Voting</Text>
          </Pressable>
        </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'clueGiving' && (
        <PhaseTransition phaseKey={`clueGiving-${activePlayerIndex}`} type="scale" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LiquidGlass radius={24} style={styles.card}>
            <View style={styles.centerItems}>
              <IconSymbol name="magnifyingglass.circle.fill" size={48} color="#AF52DE" />
              <Text style={styles.title}>Your clue</Text>
              <Text style={styles.subtitle}>Give a one-word clue about the secret word</Text>
            </View>

            <TextInput
              style={styles.clueInput}
              value={currentClue}
              onChangeText={t => setCurrentClue(t.substring(0, 30))}
              placeholder="Type your clue..."
              placeholderTextColor="rgba(255,255,255,0.3)"
              maxLength={30}
              autoFocus
            />
            <Text style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textAlign: 'right', marginTop: 4 }}>
              {currentClue.length}/30
            </Text>

            <Pressable
              style={[styles.primaryBtn, { marginTop: 20 }, !currentClue.trim() && { opacity: 0.5 }]}
              onPress={handleSubmitClue}
              disabled={!currentClue.trim()}
            >
              <Text style={styles.primaryBtnText}>Submit Clue</Text>
            </Pressable>
          </LiquidGlass>

          {Object.keys(clues).length > 0 && (
            <LiquidGlass radius={24} style={styles.card}>
              <Text style={styles.cardTitle}>Clues Given</Text>
              <View style={{ marginTop: 10, gap: 8 }}>
                {Object.entries(clues).map(([pid, clue]) => {
                  const player = session.players.find(p => p.id === pid);
                  const idx = session.players.findIndex(p => p.id === pid);
                  return (
                    <View key={pid} style={styles.resultRow}>
                      <Text style={[styles.resultName, { color: getPlayerColor(idx) }]}>{player?.displayName}</Text>
                      <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>&quot;{clue}&quot;</Text>
                    </View>
                  );
                })}
              </View>
            </LiquidGlass>
          )}
        </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'voting' && (
        <PhaseTransition phaseKey={`voting-${activePlayerIndex}`} type="scale" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <LiquidGlass radius={24} style={styles.card}>
            <View style={styles.centerItems}>
              <IconSymbol name="hand.raised.fill" size={48} color="#FF2D55" />
              <Text style={styles.title}>Your vote</Text>
              <Text style={styles.subtitle}>Who do you think is the Imposter?</Text>
            </View>
            
            <View style={{ marginTop: 20, gap: 10 }}>
              {session.players.filter(p => p.id !== currentPlayer.id).map((p, i) => (
                <Pressable 
                  key={p.id}
                  testID={`imposter-suspect-${p.id}`}
                  accessibilityRole="button"
                  style={[styles.candidateBtn, selectedSuspect === p.id && styles.candidateBtnActive]}
                  onPress={() => setSelectedSuspect(p.id)}
                >
                  <Text style={[styles.candidateText, { color: getPlayerColor(session.players.findIndex(x => x.id === p.id)) }]}>{p.displayName}</Text>
                  {selectedSuspect === p.id && <IconSymbol name="checkmark.circle.fill" size={20} color="#007AFF" />}
                </Pressable>
              ))}
            </View>

            <Pressable 
              testID="imposter-confirm-vote-button"
              accessibilityRole="button"
              style={[styles.primaryBtn, { marginTop: 30 }, !selectedSuspect && { opacity: 0.5 }]} 
              onPress={handleSubmitVote}
              disabled={!selectedSuspect}
            >
              <Text style={styles.primaryBtnText}>Confirm Vote</Text>
            </Pressable>
          </LiquidGlass>

          {Object.keys(clues).length > 0 && (
            <LiquidGlass radius={24} style={styles.card}>
              <Text style={styles.cardTitle}>Clues Given</Text>
              <View style={{ marginTop: 10, gap: 8 }}>
                {Object.entries(clues).map(([pid, clue]) => {
                  const player = session.players.find(p => p.id === pid);
                  const idx = session.players.findIndex(p => p.id === pid);
                  return (
                    <View key={pid} style={styles.resultRow}>
                      <Text style={[styles.resultName, { color: getPlayerColor(idx) }]}>{player?.displayName}</Text>
                      <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>&quot;{clue}&quot;</Text>
                    </View>
                  );
                })}
              </View>
            </LiquidGlass>
          )}
        </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'results' && (
        <PhaseTransition phaseKey="results" type="scale" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {(() => {
            const { voteCounts, imposterCaught, tied } = getImposterOutcome(votes, imposterId);
            const imposterName = session.players.find(p => p.id === imposterId)?.displayName;

            return (
              <>
                <LiquidGlass radius={24} style={styles.card}>
                  <View style={styles.centerItems}>
                    <IconSymbol name={imposterCaught ? "checkmark.circle.fill" : "xmark.circle.fill"} size={64} color={imposterCaught ? Colors.green : "#FF2D55"} />
                    <Text style={[styles.title, { color: imposterCaught ? Colors.green : "#FF2D55" }]}>
                      {imposterCaught ? "Imposter Caught!" : tied ? "Vote tied — Imposter escapes!" : "Imposter Wins!"}
                    </Text>

                    <Text style={[styles.subtitle, { marginTop: 16 }]}>The Imposter was</Text>
                    <Text style={styles.roleTitle}>{imposterName}</Text>

                    <Text style={[styles.subtitle, { marginTop: 16 }]}>The secret word was</Text>
                    <View style={styles.wordBadge}>
                      <Text style={styles.wordText}>{secretWord}</Text>
                    </View>
                  </View>
                </LiquidGlass>

                <LiquidGlass radius={24} style={styles.card}>
                  <Text style={styles.cardTitle}>Vote Results</Text>
                  <View style={{ marginTop: 10, gap: 10 }}>
                    {session.players.map(p => {
                      const count = voteCounts[p.id] || 0;
                      return (
                        <View key={p.id} style={styles.resultRow}>
                          <Text style={[styles.resultName, { color: getPlayerColor(session.players.indexOf(p)) }]}>
                            {p.displayName} {p.id === imposterId ? '(Imposter)' : ''}
                          </Text>
                          <Text style={styles.resultCount}>{count} votes</Text>
                        </View>
                      );
                    })}
                  </View>
                </LiquidGlass>

                <Pressable testID="imposter-continue-button" accessibilityRole="button" style={styles.primaryBtn} onPress={nextPhase}>
                  <Text style={styles.primaryBtnText}>Continue</Text>
                </Pressable>
              </>
            );
          })()}
        </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'leaderboard' && (
        <PhaseTransition phaseKey="leaderboard" type="fade" style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <ResultsScoreboard
              entries={session.players
                .slice()
                .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0))
                .map(p => ({
                  id: p.id,
                  name: p.displayName,
                  rankKey: [scores[p.id] || 0],
                  primary: `${scores[p.id] || 0} pts`,
                  nameColor: getPlayerColor(session.players.findIndex(x => x.id === p.id)),
                }))}
              title={`Round ${roundNumber} Standings`}
              subtitle={`Round ${roundNumber} of ${totalRounds}`}
              onPlayAgain={nextPhase}
              playAgainTitle={roundNumber >= totalRounds ? "Finish Game" : "Next Round"}
              playAgainIcon={roundNumber >= totalRounds ? "checkmark.circle" : "arrow.right"}
            />
          </ScrollView>
        </PhaseTransition>
      )}

      {phase === 'finished' && (
        <PhaseTransition phaseKey="finished" type="fade" style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <ResultsScoreboard
              entries={session.players
                .slice()
                .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0))
                .map(p => ({
                  id: p.id,
                  name: p.displayName,
                  rankKey: [scores[p.id] || 0],
                  primary: `${scores[p.id] || 0} pts`,
                  nameColor: getPlayerColor(session.players.findIndex(x => x.id === p.id)),
                }))}
              title="Final Results"
              subtitle="The game has ended!"
              shareGameName="Who is the Imposter?"
              onPlayAgain={() => {
                setRoundNumber(1);
                setScores({});
                session.players.forEach(p => setScores(prev => ({ ...prev, [p.id]: 0 })));
                startNewRound();
              }}
              playAgainTitle="Play Again"
              playAgainIcon="arrow.clockwise"
            />
          </ScrollView>
        </PhaseTransition>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  privacy: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center', gap: 12, paddingVertical: 16 },
  rolePanel: { ...WebDesign.panel, flex: 1, backgroundColor: '#1B2030' },
  privateBody: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 14 },
  privateTag: { color: '#FFAD9A', fontWeight: '700', fontSize: 13, letterSpacing: 1.5, textAlign: 'center', textTransform: 'uppercase' },
  privateTitle: { color: '#FFF', fontFamily: 'Viral-Black', fontSize: 30, textAlign: 'center' },
  privateHint: { color: '#B9C5DA', textAlign: 'center', fontSize: 15, lineHeight: 21 },
  privatePass: { ...WebDesign.rowOutline, backgroundColor: '#282F45', minHeight: 54, borderRadius: 17, padding: 12, alignItems: 'center', justifyContent: 'center' },
  container: { flex: 1, paddingHorizontal: 16 },
  scrollContent: { paddingBottom: 40, paddingTop: 20, maxWidth: 600, width: '100%', alignSelf: 'center' },
  centerContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 40, maxWidth: 600, width: '100%', alignSelf: 'center' },
  centerItems: { alignItems: 'center', width: '100%' },
  
  title: { color: 'white', fontSize: 24, fontFamily: 'Viral-Black', textAlign: 'center', marginBottom: 8 },
  subtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 18, fontWeight: '600', textAlign: 'center' },
  playerName: { fontSize: 36, fontFamily: 'Viral-Black', marginBottom: 20 },
  
  card: { padding: 24, width: '100%', marginBottom: 16 },
  cardTitle: { color: 'white', fontSize: 18, fontFamily: 'Viral-Black', marginBottom: 4 },
  cardSubtitle: { color: 'rgba(255,255,255,0.5)', fontSize: 16, fontWeight: '600', marginBottom: 16 },
  
  primaryBtn: { backgroundColor: '#007AFF', paddingVertical: 18,  alignItems: 'center', width: '100%', minHeight: GAME_UI.primaryButton.minHeight, borderRadius: GAME_UI.primaryButton.borderRadius },
  primaryBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  secondaryBtn: { backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 18, borderRadius: 20, alignItems: 'center', width: '100%', marginTop: 10 },
  secondaryBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  
  roleTitle: { fontSize: 28, fontFamily: 'Viral-Black', marginTop: 16 },
  roleSubtitle: { fontSize: 20, fontWeight: 'bold', color: 'rgba(255,255,255,0.7)', marginTop: 8 },
  wordBadge: { backgroundColor: 'rgba(52, 199, 89, 0.2)', paddingHorizontal: 28, paddingVertical: 16, borderRadius: 16, marginTop: 16 },
  wordText: { color: 'white', fontSize: 22, fontFamily: 'Viral-Black' },
  
  timerText: { fontSize: 64, fontFamily: 'Viral-Black', color: 'white' },
  
  playersList: { gap: 12 },
  playerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { color: 'white', fontWeight: 'bold', fontSize: 18 },
  playerRowName: { color: 'white', fontSize: 16, fontFamily: 'Viral-Black' },
  
  candidateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, borderWidth: 1, borderColor: 'transparent' },
  candidateBtnActive: { borderColor: '#007AFF', backgroundColor: 'rgba(0,122,255,0.1)' },
  candidateText: { fontSize: 18, fontFamily: 'Viral-Black' },
  
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
  resultName: { fontSize: 18, fontWeight: 'bold' },
  resultCount: { color: 'rgba(255,255,255,0.5)', fontSize: 16, fontWeight: '600' },
  
  leaderboardRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  rank: { color: 'rgba(255,255,255,0.4)', fontSize: 18, fontFamily: 'Viral-Black', width: 40 },
  leaderboardName: { fontSize: 18, fontFamily: 'Viral-Black', flex: 1 },
  scoreText: { color: 'white', fontSize: 18, fontFamily: 'Viral-Black' },
  clueInput: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 20, color: 'white', fontSize: 20, fontWeight: 'bold', marginTop: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }
});
