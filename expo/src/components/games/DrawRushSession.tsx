import { useGameActivity } from './GameActivity';
import { Colors } from '@/src/theme/Colors';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, PanResponder, PanResponderInstance } from 'react-native';
import { GameSession } from '@/src/store/useGameStore';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Haptics from '@/src/utils/safeHaptics';
import Svg, { Path } from 'react-native-svg';
import { AudioManager } from '@/src/services/AudioManager';
import { GamePassPhoneView, GameResultsScreen } from './SharedGameComponents';
import { useRegisterSkip } from '@/src/contexts/GameSkipContext';
import { PhaseTransition } from './PhaseTransition';
import { HorizontalStrip } from '../HorizontalStrip';

interface Props { session: GameSession; }
type Phase = 'ready' | 'reveal' | 'drawing' | 'guessing' | 'result' | 'results';

const DRAW_DURATION = 60;
const CANVAS_COLOR = isWeb ? '#FFFDF7' : '#1C1C1E';
const INK = '#2F2759';

const PRESET_CONCEPTS = [
  // English Proverbs & Idioms
  "Bite the bullet",
  "Spill the beans",
  "Don't cry over spilt milk",
  "Piece of cake",
  "Under the weather",
  "Cat got your tongue?",
  "Break a leg",
  "Once in a blue moon",
  "Barking up the wrong tree",
  "Cry wolf",
  "Kill two birds with one stone",
  "Curiosity killed the cat",
  "Burn the midnight oil",
  "Add fuel to the fire",
  "Blessing in disguise",
  "Skeleton in the closet",
  "A penny for your thoughts",
  "Let the cat out of the bag",
  "Hit the nail on the head",
  
  // Farsi Proverbs & Idioms
  "Dastet dard nakone (Thank you)",
  "Gozashteha gozashte (Let bygones be bygones)",
  "Ba yek gol bahar nemishavad (One flower doesn't make spring)",
  "Shotor didi nadidi (You saw nothing)",
  "Jaye shoma khali (Your place was empty)",
  "Del be del rah dare (Hearts have path to hearts)",
  "Abe pak rooye dast rikhtan (Pouring clean water on hand)",
  "Ba dobe shirdan bazi kardan (Playing with lion's tail)",
  "Koleh poshti ruye doush",
  "Davar-e bi tarafe bazi",
  
  // Situations & Common Phrases
  "Stuck in an elevator",
  "Singing in the shower",
  "Chased by a swarm of bees",
  "Eating a super sour lemon",
  "Stepping on a Lego block",
  "Winning a million dollar lottery",
  "Trying to catch a flight",
  "Proposing in a hot air balloon",
  "Waking up from a nightmare",
  "Walking on a tightrope",
  "Climbing a windy mountain",
  "Getting a bad haircut",
  "Sleeping during a boring lecture",
  "Fighting off a grizzly bear",
  "Cooking in a chaotic kitchen",
  "Dancing on a freezing iceberg",
  "Riding a wild mechanical bull",
  "Trapped inside a giant bubble",
  "Painting a portrait with toes",
  "Lost inside a spooky maze"
];

const BRUSH_COLORS: {name:string;hex:string}[] = [
  ...(isWeb ? [{ name: 'ink', hex: INK }] : [{ name: 'white', hex: '#fff' }]),
  {name:'red',hex:Colors.red},
  {name:'orange',hex:Colors.orange},
  {name:'yellow',hex:Colors.yellow},
  {name:'green',hex:Colors.green},
  {name:'blue',hex:'#007AFF'},
  {name:'purple',hex:'#AF52DE'},
  {name:'pink',hex:'#FF2D55'},
  {name:'black',hex:'#000'},
  ...(isWeb ? [{ name: 'eraser', hex: CANVAS_COLOR }] : [])
];

interface Stroke { color: string; width: number; points: {x:number;y:number}[]; }

function pickConcept(used: Set<string>): string {
  const avail = PRESET_CONCEPTS.filter(c => !used.has(c));
  const pool = avail.length > 0 ? avail : PRESET_CONCEPTS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function DrawRushSession({ session }: Props) {
  const players = session.players;
  const registerSkip = useRegisterSkip();
  const conceptMode = session.gameConfig?.conceptMode || 'preset';
  const isFreeMode = conceptMode !== 'preset';

  const [phase, setPhase] = useState<Phase>('ready');
  const [playerIdx, setPlayerIdx] = useState(0);
  useGameActivity(phase === 'guessing' ? 'Everyone · guessing' : players[playerIdx]?.displayName, phase);
  const [concept, setConcept] = useState('');
  const [usedConcepts, setUsedConcepts] = useState<Set<string>>(new Set());
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [clearedDrawing, setClearedDrawing] = useState<Stroke[] | null>(null);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);
  const [brushColor, setBrushColor] = useState(isWeb ? INK : '#fff');
  const [brushWidth] = useState(6);
  const [timeLeft, setTimeLeft] = useState(DRAW_DURATION);
  const [lastResult, setLastResult] = useState<'success' | 'fail' | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 300, height: 500 });
  const [round, setRound] = useState(1);

  // Score tracking per player
  const [records, setRecords] = useState<{ playerId: string; score: number; played?: boolean }[]>(() =>
    players.map(p => ({ playerId: p.id, score: 0 }))
  );

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Brush setup
  const brushColorRef = useRef(brushColor);
  useEffect(() => { brushColorRef.current = brushColor; }, [brushColor]);
  
  const brushWidthRef = useRef(brushWidth);
  useEffect(() => { brushWidthRef.current = brushWidth; }, [brushWidth]);

  const currentStrokeRef = useRef<Stroke | null>(null);

  // Only the completed strokes of this turn can be restored. A new pen
  // gesture starts a fresh drawing, so restoring can never erase newer work.
  useEffect(() => {
    if (!clearedDrawing) return;
    if (phase !== 'drawing') {
      setClearedDrawing(null);
      return;
    }
    const timeout = setTimeout(() => setClearedDrawing(null), 5000);
    return () => clearTimeout(timeout);
  }, [clearedDrawing, phase]);

  const clearCanvas = () => {
    if (isWeb && strokes.length) setClearedDrawing(strokes);
    setStrokes([]);
  };

  const panResponder = useRef<PanResponderInstance>(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        if (locationX != null && locationY != null && !isNaN(locationX) && !isNaN(locationY)) {
          if (isWeb) setClearedDrawing(null);
          const newStroke = { color: brushColorRef.current, width: brushWidthRef.current, points: [{ x: locationX, y: locationY }] };
          currentStrokeRef.current = newStroke;
          setCurrentStroke(newStroke);
        }
      },
      onPanResponderMove: (evt) => {
        const { locationX, locationY } = evt.nativeEvent;
        if (locationX != null && locationY != null && !isNaN(locationX) && !isNaN(locationY) && currentStrokeRef.current) {
          currentStrokeRef.current.points.push({ x: locationX, y: locationY });
          setCurrentStroke({ ...currentStrokeRef.current });
        }
      },
      onPanResponderRelease: () => {
        if (currentStrokeRef.current) {
          const finishedStroke = currentStrokeRef.current;
          setStrokes(prev => [...prev, finishedStroke]);
          currentStrokeRef.current = null;
          setCurrentStroke(null);
        }
      },
      onPanResponderTerminate: () => {
        if (currentStrokeRef.current) {
          currentStrokeRef.current = null;
          setCurrentStroke(null);
        }
      }
    })
  ).current;

  const setupNewTurn = () => {
    if (!isFreeMode) {
      const c = pickConcept(usedConcepts);
      setConcept(c);
      setUsedConcepts(prev => new Set(prev).add(c));
    } else {
      setConcept('');
    }
    setStrokes([]);
    setCurrentStroke(null);
    setLastResult(null);
    setPhase('ready');
  };

  useEffect(() => {
    setupNewTurn();
  }, []);

  // Register skip handler during all turn phases
  useEffect(() => {
    if (phase === 'reveal' || phase === 'drawing' || phase === 'guessing' || phase === 'result') {
      registerSkip(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        const totalTurns = players.length * 2;
        if (round >= totalTurns) {
          AudioManager.play('gameOver');
          setPhase('results');
        } else {
          setRound(r => r + 1);
          setPlayerIdx(prev => (prev + 1) % players.length);
          setupNewTurn();
        }
      }, players[playerIdx]?.displayName);
    } else {
      registerSkip(null);
    }
    return () => registerSkip(null);
  }, [phase, playerIdx, round]);

  useEffect(() => {
    if (phase === 'drawing' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 4 && t > 1) { AudioManager.play('countdown'); }
          if (t <= 1) { 
            clearInterval(timerRef.current!); 
            AudioManager.play('countdownFinal'); 
            handleDoneDrawing();
            return 0; 
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const strokeToPath = (s: Stroke): string => {
    if (s.points.length === 0) return '';
    if (s.points.length === 1) return `M${s.points[0].x},${s.points[0].y} L${s.points[0].x+0.1},${s.points[0].y+0.1}`;
    return s.points.map((p,i) => `${i===0?'M':'L'}${p.x},${p.y}`).join(' ');
  };

  const handleStartDrawing = () => { 
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium); 
    AudioManager.play('buttonTap'); 
    setTimeLeft(DRAW_DURATION); 
    setStrokes([]); 
    setPhase('drawing'); 
  };

  const handleDoneDrawing = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('guessing');
  };

  // Opponent guessed correctly
  const handleGuessCorrect = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    AudioManager.play('success');
    
    // Add point to the drawer
    const drawerId = players[playerIdx].id;
    setRecords(prev => prev.map(r => r.playerId === drawerId ? { ...r, score: r.score + 1, played: true } : r));
    
    setLastResult('success');
    setPhase('result');
  };

  // Opponent didn't guess / wrong
  const handleGuessWrong = () => {
    const drawerId = players[playerIdx].id;
    setRecords(prev => prev.map(r => r.playerId === drawerId ? { ...r, played: true } : r));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    AudioManager.play('fail');
    setLastResult('fail');
    setPhase('result');
  };

  const handleNextRound = () => {
    const totalTurns = players.length * 2;
    if (round >= totalTurns) {
      AudioManager.play('gameOver');
      setPhase('results');
    } else {
      setRound(r => r + 1);
      setPlayerIdx(prev => (prev + 1) % players.length);
      setupNewTurn();
    }
  };

  const playAgain = () => {
    AudioManager.play('buttonTap');
    setRecords(players.map(p => ({ playerId: p.id, score: 0 })));
    setPlayerIdx(0);
    setRound(1);
    setUsedConcepts(new Set());
    setupNewTurn();
  };

  // ─── READY (PASS PHONE TO DRAWER) ───
  if (phase === 'ready') {
    const currentPlayerName = players[playerIdx]?.displayName ?? 'Player';
    return (
      <PhaseTransition phaseKey={`ready-${playerIdx}-${round}`} style={{ flex: 1 }}>
        <GamePassPhoneView
          playerName={currentPlayerName}
          title="Pass the Phone to"
          subtitle="You will draw a concept. Keep the screen private!"
          accentColor={Colors.orange}
          onReady={() => setPhase('reveal')}
          onSkip={() => {
            // Score stays 0 for this player (no point added)
            const totalTurns = players.length * 2;
            if (round >= totalTurns) {
              AudioManager.play('gameOver');
              setPhase('results');
            } else {
              setRound(r => r + 1);
              setPlayerIdx(prev => (prev + 1) % players.length);
              setupNewTurn();
            }
          }}
        />
      </PhaseTransition>
    );
  }

  // ─── REVEAL (SECRET CONCEPT FOR DRAWER) ───
  if (phase === 'reveal') {
    const currentPlayerName = players[playerIdx]?.displayName ?? 'Player';
    return (
      <PhaseTransition phaseKey={`reveal-${playerIdx}`} style={{ flex: 1 }}>
        <View style={st.center}>
          <View style={st.freeReadyCenter}>
            <View style={st.freeIconWrap}>
              <IconSymbol name="pencil.and.scribble" size={56} color={Colors.orange} />
            </View>
            <Text style={st.freeTitle}>Get ready to draw</Text>
            
            {isFreeMode ? (
              <>
                <Text style={st.freeSub}>You are in Free Draw mode!{'\n'}Draw whatever you want. Opponents will guess.</Text>
              </>
            ) : (
              <>
                <Text style={st.freeSub}>Your Secret Phrase is:</Text>
                <View style={st.conceptRevealBox}>
                  <Text style={st.conceptRevealText}>{concept}</Text>
                </View>
                <Text style={st.helperRevealTx}>Do not show anyone else!</Text>
              </>
            )}

            <Pressable testID="draw-rush-start-drawing" accessibilityRole="button" style={st.btn} onPress={handleStartDrawing}>
              <Text style={st.btnTx}>Start Drawing</Text>
            </Pressable>
          </View>
        </View>
      </PhaseTransition>
    );
  }

  // ─── DRAWING ───
  if (phase === 'drawing') {
    return (
      <PhaseTransition phaseKey={phase} style={st.container}>
        <View testID="draw-rush-workspace" style={[st.drawingWorkspace, isWeb && st.webWorkspace]}>
          {isWeb ? (
            <View style={st.webHeader}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={st.drawLabel}>{isFreeMode ? 'FREE DRAW' : 'DRAW THIS'}</Text>
                <Text style={st.drawPrompt}>{isFreeMode ? 'Draw without words' : concept}</Text>
              </View>
              <Text style={[st.timerTx, { color: timeLeft <= 10 ? WebDesign.error : '#99C9FF' }]}>{timeLeft}s</Text>
            </View>
          ) : <View style={st.drawHeaderOverlay}>
            <View style={st.timerPill}>
              <IconSymbol name="timer" size={14} color={timeLeft <= 10 ? Colors.red : '#fff'} />
              <Text style={[st.timerTx, timeLeft <= 10 && {color:Colors.red}]}>{timeLeft}s</Text>
            </View>
            {!isFreeMode && (
              <View style={st.conceptPill}>
                <Text style={st.conceptPillTx}>{concept}</Text>
              </View>
            )}
          </View>}

          {/* Canvas */}
          <View style={[st.canvasContainer, isWeb && st.webCanvas]}>
            <View 
              testID="draw-rush-canvas"
              style={st.canvas}
              {...panResponder.panHandlers}
              onLayout={(e) => {
                const { width, height } = e.nativeEvent.layout;
                if (width > 0 && height > 0) setCanvasSize({ width, height });
              }}
            >
              <Svg width="100%" height="100%">
                {strokes.map((s,i) => s.points.length > 0 ? <Path key={i} d={strokeToPath(s)} stroke={s.color} strokeWidth={s.width} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null)}
                {currentStroke && currentStroke.points.length > 0 && <Path d={strokeToPath(currentStroke)} stroke={currentStroke.color} strokeWidth={currentStroke.width} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
              </Svg>
            </View>
          </View>

          {/* Tools and Colors Overlay at Bottom */}
          <View style={isWeb ? st.webTools : st.toolsWrapper}>
            <HorizontalStrip id="draw-colors" label="brush colors" contentContainerStyle={[st.colorsScroll, isWeb && { paddingBottom: 0, paddingHorizontal: 2, gap: 5 }]}>
              {BRUSH_COLORS.map(c => (
                <Pressable key={c.name} onPress={() => setBrushColor(c.hex)}
                  accessibilityRole="button" accessibilityLabel={`${c.name} brush`} accessibilityState={{ selected: brushColor === c.hex }}
                  style={isWeb ? [st.webSwatch, brushColor === c.hex && { borderColor: '#99C9FF' }]
                    : [st.colorDot,{backgroundColor:c.hex},brushColor===c.hex&&st.colorDotSel]}>
                  {isWeb && <View style={[st.webDot, { backgroundColor: c.hex }]}>
                    {c.name === 'eraser' && <IconSymbol name="xmark" size={16} color={INK} />}
                  </View>}
                </Pressable>
              ))}
            </HorizontalStrip>

            <View style={isWeb ? st.webActions : st.toolsActions}>
              {clearedDrawing ? (
                <Pressable testID="draw-rush-restore" accessibilityRole="button" style={[st.restore, isWeb && { width: '100%', minHeight: 48 }]}
                  onPress={() => { setStrokes(clearedDrawing); setClearedDrawing(null); }}>
                  <IconSymbol name="arrow.uturn.backward" size={18} color={WebDesign.success} />
                  <Text accessibilityLiveRegion="polite" style={st.restoreText}>Restore drawing</Text>
                </Pressable>
              ) : (
                <>
                  <Pressable testID="draw-rush-undo" accessibilityRole="button" accessibilityLabel="Undo last stroke"
                    style={[st.toolBtn, isWeb && st.webTool, isWeb && !strokes.length && { opacity: 0.55 }]} disabled={isWeb && !strokes.length}
                    onPress={() => setStrokes(prev => prev.slice(0,-1))}>
                    <IconSymbol name="arrow.uturn.backward" size={18} color="#fff" />
                    {isWeb && <Text style={st.webToolText}>Undo</Text>}
                  </Pressable>
                  <Pressable testID="draw-rush-clear" accessibilityRole="button" accessibilityLabel="Clear drawing"
                    style={[st.toolBtn, isWeb && st.webTool, isWeb && !strokes.length && { opacity: 0.55 }]} disabled={isWeb && !strokes.length} onPress={clearCanvas}>
                    <IconSymbol name="trash" size={18} color={isWeb ? WebDesign.error : Colors.red} />
                    {isWeb && <Text style={st.webToolText}>Clear</Text>}
                  </Pressable>
                </>
              )}
              {!isWeb && <Pressable testID="draw-rush-done-drawing" accessibilityRole="button" style={[st.actionBtn,{backgroundColor:'rgba(52,199,89,0.9)'}]} onPress={handleDoneDrawing}>
                <Text style={[st.toolTx,{color:'#fff'}]}>Done ✓</Text>
              </Pressable>}
            </View>
            {isWeb && <Pressable testID="draw-rush-done-drawing" accessibilityRole="button" style={st.webDone} onPress={handleDoneDrawing}>
              <Text style={st.webToolText}>Show drawing</Text>
            </Pressable>}
          </View>
        </View>
      </PhaseTransition>
    );
  }

  // ─── GUESSING PHASE ───
  if (phase === 'guessing') {
    const drawerName = players[playerIdx]?.displayName ?? 'Player';
    const guessers = players.filter((_, i) => i !== playerIdx);
    const guesserNames = guessers.length > 2 ? 'the group' : guessers.map(p => p.displayName).join(' & ');

    return (
      <PhaseTransition phaseKey={`guessing-${round}`} style={st.container}>
        <View style={{ flex: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
          <Text style={st.guessTitle}>Show to {guesserNames}!</Text>
          <Text style={st.guessSub}>
            {drawerName} drew this. Ask the others to guess aloud.
          </Text>

          {/* Drawing — fills available space */}
          <View style={{ flex: 1, marginVertical: 12, borderRadius: 20, overflow: 'hidden', maxHeight: '55%' }}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`} preserveAspectRatio="xMidYMid meet" style={{backgroundColor:CANVAS_COLOR, borderRadius: 20}}>
              {strokes.map((s,i) => s.points.length > 0 ? <Path key={i} d={strokeToPath(s)} stroke={s.color} strokeWidth={s.width} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null)}
            </Svg>
          </View>

          <Text style={st.guessQuestion}>Did they guess correctly?</Text>

          <View style={st.guessButtons}>
            <Pressable testID="draw-rush-guess-correct" accessibilityRole="button" style={[st.guessBtn, { backgroundColor: 'rgba(52,199,89,0.15)', borderColor: 'rgba(52,199,89,0.4)' }]} onPress={handleGuessCorrect}>
              <IconSymbol name="checkmark.circle.fill" size={28} color={Colors.green} />
              <Text style={[st.guessBtnTx, { color: Colors.green }]}>Yes!</Text>
            </Pressable>
            <Pressable testID="draw-rush-guess-wrong" accessibilityRole="button" style={[st.guessBtn, { backgroundColor: 'rgba(255,59,48,0.15)', borderColor: 'rgba(255,59,48,0.4)' }]} onPress={handleGuessWrong}>
              <IconSymbol name="xmark.circle.fill" size={28} color={Colors.red} />
              <Text style={[st.guessBtnTx, { color: Colors.red }]}>No</Text>
            </Pressable>
          </View>
        </View>
      </PhaseTransition>
    );
  }

  // ─── TURN RESULT ───
  if (phase === 'result') {
    const isSuccess = lastResult === 'success';
    const totalTurns = players.length * 2;
    const isGameFinished = round >= totalTurns;
    
    return (
      <PhaseTransition phaseKey={`result-${round}`} style={st.container}>
        <ScrollView contentContainerStyle={{ padding: 24, alignItems: 'center' }}>
          <IconSymbol name={isSuccess ? "star.fill" : "xmark.circle.fill"} size={52} color={isSuccess ? Colors.yellow : Colors.red} />
          <Text style={st.title}>{isSuccess ? 'Correct Guess!' : 'Not Guessed'}</Text>
          
          {!isFreeMode && (
            <Text style={st.sub}>The word was: <Text style={{color: Colors.yellow, fontWeight: 'bold'}}>{concept}</Text></Text>
          )}

          {/* Scoreboard block */}
          <View style={st.roundScoreboard}>
            <Text style={st.scoreboardTitle}>Current Scores</Text>
            {players.map(p => {
              const rec = records.find(r => r.playerId === p.id);
              const isCurrentDrawer = p.id === players[playerIdx].id;
              return (
                <View key={p.id} style={[st.scoreboardRow, isCurrentDrawer && { borderColor: `${Colors.orange}55`, backgroundColor: 'rgba(255,149,0,0.05)' }]}>
                  <Text style={[st.scoreboardName, isCurrentDrawer && { color: Colors.orange }]}>
                    {p.displayName} {isCurrentDrawer && '(Drawer)'}
                  </Text>
                  <Text style={st.scoreboardVal}>{rec?.score ?? 0} pts</Text>
                </View>
              );
            })}
          </View>

          {/* Show drawing snapshot */}
          <View style={[st.snapshotCanvas, { aspectRatio: canvasSize.width / canvasSize.height, maxHeight: 300 }]}>
            <Svg width="100%" height="100%" viewBox={`0 0 ${canvasSize.width} ${canvasSize.height}`} preserveAspectRatio="xMidYMid meet" style={{backgroundColor:CANVAS_COLOR, borderRadius:16}}>
              {strokes.map((s,i) => s.points.length > 0 ? <Path key={i} d={strokeToPath(s)} stroke={s.color} strokeWidth={s.width} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null)}
            </Svg>
          </View>

          <Pressable testID="draw-rush-next-round" accessibilityRole="button" style={st.btn} onPress={handleNextRound}>
            <Text style={st.btnTx}>{isGameFinished ? 'View Final Results' : 'Next Turn'}</Text>
          </Pressable>
        </ScrollView>
      </PhaseTransition>
    );
  }

  // ─── FINAL RANKINGS ───
  if (phase === 'results') {
    const resultsData = players.map(p => {
      const r = records.find(x => x.playerId === p.id);
      const score = r?.score ?? 0;
      const isSkipped = !r?.played;
      return {
        playerId: p.id,
        score,
        isSkipped,
        stats: isSkipped ? [
          { label: 'Status', value: 'Skipped', color: Colors.orange }
        ] : [
          { label: 'Drawings Guessed', value: score, color: Colors.green }
        ]
      };
    });

    return (
      <GameResultsScreen
        players={players}
        results={resultsData}
        onPlayAgain={playAgain}
        title="Draw Rush Results"
      />
    );
  }

  return null;
}

const st = StyleSheet.create({
  container:{flex:1,backgroundColor:'#000'},
  center:{flex:1,justifyContent:'center',alignItems:'center',padding:24,backgroundColor:'#000'},
  title:{color:'#fff',fontSize: 28,fontFamily:'Viral-Black', marginTop: 16, textAlign: 'center'},
  sub:{color:'rgba(255,255,255,0.5)',fontSize:16,marginTop:12,textAlign:'center',lineHeight:22},
  btn:{backgroundColor:'#007AFF',paddingVertical:18,borderRadius:20,width:'100%',maxWidth:540,alignSelf:'center',alignItems:'center',marginTop:32},
  btnTx:{color:'#fff',fontSize: 18,fontWeight:'bold'},
  
  // Free draw ready screen
  freeReadyCenter: { alignItems: 'center', width: '100%' },
  freeIconWrap: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: 'rgba(255,149,0,0.15)',
    borderWidth: 1, borderColor: 'rgba(255,149,0,0.3)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 20,
  },
  freeTitle: { color: '#fff', fontSize: 32, fontFamily: 'Viral-Black', textAlign: 'center' },
  freeSub: { color: 'rgba(255,255,255,0.6)', fontSize: 16, textAlign: 'center', marginTop: 10, lineHeight: 24, paddingHorizontal: 12 },
  conceptRevealBox: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 20,
    paddingHorizontal: 24,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.12)',
    marginVertical: 24,
    width: '90%',
    maxWidth: 540,
    alignSelf: 'center',
    alignItems: 'center',
  },
  conceptRevealText: {
    color: Colors.orange,
    fontSize: 24,
    fontFamily: 'Viral-Black',
    textAlign: 'center',
  },
  helperRevealTx: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },

  drawingWorkspace: {
    flex: 1,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  webWorkspace: { paddingHorizontal: 16, paddingVertical: 12, gap: 10, maxWidth: 640, backgroundColor: '#0B0E16' },
  webHeader: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  drawLabel: { color: '#99C9FF', fontSize: 12, letterSpacing: 1.6, fontWeight: '700' },
  drawPrompt: { color: '#F4F7FC', fontFamily: 'Viral-Bold', fontSize: 21, lineHeight: 24 },
  webCanvas: { borderRadius: 22, borderWidth: 1, borderColor: '#707B91', overflow: 'hidden' },
  webTools: { gap: 10 },
  webSwatch: { width: 48, height: 48, borderWidth: 2, borderColor: 'transparent', borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  webDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: '#AAB8CD', justifyContent: 'center', alignItems: 'center' },
  webActions: { flexDirection: 'row', gap: 10 },
  webTool: { ...WebDesign.rowOutline, flex: 1, height: 48, flexDirection: 'row', gap: 8, backgroundColor: '#282F45' },
  webToolText: { color: '#fff', fontFamily: 'Viral-Bold', fontSize: 17 },
  webDone: { ...WebDesign.action, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  canvasContainer: { flex: 1, backgroundColor: CANVAS_COLOR, width: '100%' },
  canvas: { flex: 1, ...(isWeb && { touchAction: 'none' as const }) },
  
  drawHeaderOverlay: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 10,
    pointerEvents: 'none'
  },
  timerPill:{flexDirection:'row',alignItems:'center',gap:6,backgroundColor:'rgba(0,0,0,0.6)',paddingHorizontal:16,paddingVertical:10,borderRadius:24},
  timerTx:{color:'#fff',fontSize:28,fontFamily:'Viral-Black',fontVariant:['tabular-nums']},
  conceptPill:{backgroundColor:'rgba(0,0,0,0.6)',paddingHorizontal:16,paddingVertical:10,borderRadius:24},
  conceptPillTx:{color:'#fff',fontSize:18,fontFamily:'Viral-Black'},
  
  toolsWrapper: { 
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(28,28,30,0.85)', 
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)'
  },
  colorsScroll: {paddingHorizontal:16, alignItems: 'center', gap: 12, paddingBottom: 12},
  colorDot:{width:48,height:48,borderRadius:24,borderWidth:2,borderColor:'transparent'},
  colorDotSel:{borderColor:'#fff',transform:[{scale:1.2}]},
  
  toolsActions: {flexDirection:'row',gap:12,paddingHorizontal:16,maxWidth:640,width:'100%',alignSelf:'center'},
  toolBtn:{alignItems:'center',justifyContent:'center',width:56,height:56,borderRadius:16,backgroundColor:'rgba(255,255,255,0.1)'},
  restore: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: 124, minHeight: 56, paddingHorizontal: 8, borderRadius: 16,
    backgroundColor: '#163534', borderWidth: 1, borderColor: WebDesign.success,
  },
  restoreText: { flexShrink: 1, color: WebDesign.success, fontFamily: 'Viral-Black', fontSize: 15, textAlign: 'center' },
  actionBtn:{flex:1,alignItems:'center',justifyContent:'center',height:56,borderRadius:16},
  toolTx:{fontSize:16,fontFamily:'Viral-Black'},
  
  snapshotCanvas: { width: '100%', maxWidth: 640, alignSelf: 'center', marginTop: 20, borderRadius: 24, overflow: 'hidden' },

  // Guessing phase
  guessTitle: { color: '#fff', fontSize: 26, fontFamily: 'Viral-Black', textAlign: 'center', marginBottom: 8 },
  guessSub: { color: 'rgba(255,255,255,0.5)', fontSize: 15, textAlign: 'center', lineHeight: 22, paddingHorizontal: 8 },
  guessQuestion: { color: '#fff', fontSize: 18, fontFamily: 'Viral-Black', marginTop: 20, textAlign: 'center' },
  guessButtons: { flexDirection: 'row', gap: 14, marginTop: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  guessBtn: {
    flex: 1, paddingVertical: 18, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, gap: 6,
  },
  guessBtnTx: { fontSize: 17, fontWeight: 'bold' },

  // Scoreboard inside result
  roundScoreboard: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    padding: 16,
    marginTop: 20,
    gap: 8,
  },
  scoreboardTitle: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  scoreboardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  scoreboardName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scoreboardVal: {
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Viral-Black',
  }
});
