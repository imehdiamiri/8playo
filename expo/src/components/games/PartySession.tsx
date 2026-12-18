import React, { type ReactNode, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { isWeb } from '@/src/utils/platform';
import { play, StepTrack } from './WebPlay';
import type { GameSession } from '@/src/store/useGameStore';
import { AudioManager } from '@/src/services/AudioManager';
import { WebDesign as D } from '@/src/theme/WebDesign';
import { GameDesign } from '@/src/theme/GameDesign';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { shuffled } from '@/src/utils/shuffle';
import { useActionConfirmation } from '../ActionConfirmation';
import { ResultsScoreboard } from './ResultsScoreboard';
import { FingerCountTurn } from './FingerCountTurn';
import { missions, syncPairs, syncTopics, wrongQuestions } from './partyGameContent';

type Props = { session: GameSession; replay: () => void };
type Theme = 'sync' | 'wrong' | 'secret';
const accents = { sync: '#7FE6D5', wrong: '#FFC981', secret: '#B7A4FF' };

export function PartySession({ session }: { session: GameSession }) {
  const [run, setRun] = useState(0);
  const Game = session.game.id === 'finger_count' ? FingerCount
    : session.game.id === 'mind_sync' ? MindSync
    : session.game.id === 'wrong_answers_only' ? WrongAnswers : SecretMission;
  return <Game key={session.id + ':' + run} session={session} replay={() => setRun(n => n + 1)} />;
}

// A suspended browser tab can miss ticks. Recompute from the actual deadline
// when the tab resumes, and only keep one timeout alive for the current turn.
function useClock(duration: number) {
  const [seconds, setSeconds] = useState(duration);
  const [deadline, setDeadline] = useState(0);
  useEffect(() => {
    if (!deadline) return;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      clearTimeout(timer);
      const ms = Math.max(0, deadline - Date.now());
      setSeconds(Math.ceil(ms / 1000));
      if (ms) timer = setTimeout(tick, ms % 1000 || 1000);
    }
    tick();
    if (isWeb && typeof document !== 'undefined') document.addEventListener('visibilitychange', tick);
    return () => {
      clearTimeout(timer);
      if (isWeb && typeof document !== 'undefined') document.removeEventListener('visibilitychange', tick);
    };
  }, [deadline]);
  return {
    seconds,
    expired: () => Date.now() >= deadline,
    start() { setSeconds(duration); setDeadline(Date.now() + duration * 1000); },
    stop() { setDeadline(0); setSeconds(duration); },
  };
}

function clockText(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

function points(value: number) {
  return value + (value === 1 ? ' pt' : ' pts');
}

const paths = {
  play: 'M8 5l11 7-11 7z',
  check: 'M4 13l5 5L20 6',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3 M12 14v3',
};

function Glyph({ name, color, size = 22 }: { name: keyof typeof paths; color: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d={paths[name]} stroke={color} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"/>
  </Svg>;
}

function Orb({ theme, cue, hint }: { theme: 'sync' | 'wrong'; cue: string | number; hint: string }) {
  const { height } = useWindowDimensions();
  const size = theme === 'sync' ? Math.max(108, Math.min(162, height * .2)) : height < 460 ? 116 : Math.min(232, Math.max(148, Math.round(height * .42 - 78)));
  const accent = accents[theme];
  const tint = theme === 'sync' ? '#31474F' : '#4D413F';
  return <View testID={theme + '-orb'} style={[s.orb, {
    width: size, height: size, borderColor: accent,
    ...(isWeb ? {
    backgroundImage: `radial-gradient(circle at 38% 18%, ${tint}, #101021 74%)`,
    boxShadow: `0 0 0 9px #FFFFFF08, 0 0 65px ${accent}33`,
    } : { backgroundColor: tint }),
  } as ViewStyle]}>
    <Text style={[s.digit, { color: accent, fontSize: Math.min(64, size * .33) }]}
      accessibilityLiveRegion={theme === 'sync' ? 'assertive' : 'none'}>{cue}</Text>
    <Text style={[s.orbHint, size < 160 && { fontSize: 12, maxWidth: 96 }]}>{hint}</Text>
  </View>;
}

function Button({ id, label, onPress, secondary = false, rapid = false, icon, disabled = false }: {
  id: string; label: string; onPress: () => void; secondary?: boolean; rapid?: boolean;
  icon?: 'play' | 'check'; disabled?: boolean;
}) {
  const mint = icon === 'check';
  // A tap at the same coordinates on the preceding screen can count as click 1.
  const lastPressed = useRef<string | null>(null);
  return <Pressable accessibilityRole="button" testID={id} disabled={disabled} onPress={event => {
    const native = event?.nativeEvent;
    if (disabled || (!rapid && lastPressed.current === id && native && 'detail' in native && Number(native.detail) > 1)) return;
    lastPressed.current = id;
    onPress();
  }} style={({ pressed }) => [s.button, secondary && s.secondary, mint && s.mint,
      id === 'wrong-valid' && { flexGrow: 1.65 },
    disabled && s.disabled, pressed && s.pressed]}>
    {icon && <Glyph name={icon} color={mint ? '#122926' : '#FFF'}/>}
    <Text numberOfLines={2} style={[s.buttonText, mint && { color: '#122926' }]}>{label}</Text>
  </Pressable>;
}

function Stage({ theme, name, step, stat, children, actions, progress, stacked = false }: {
  theme: Theme; name: string; step: string; stat: string; children: ReactNode;
  progress?: ReactNode; actions: ReactNode; stacked?: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const compact = height < 620;
  const horizontal = height < 460 && width >= 520;
  const accent = accents[theme];
  return <View style={[s.canvas, isWeb && {
    backgroundImage: `radial-gradient(ellipse at 50% 28%, ${accent}1A, transparent 68%)`,
  } as ViewStyle]}>
    <View style={[screenLayout.frame, s.frame, compact && { paddingVertical: 8, gap: 8 }]}>
      {theme === 'sync' && !horizontal ? <View style={play.row}>
        <Text style={s.step}>{step}</Text>
        <Text style={[play.pill, { color: accent }]}>{stat}</Text>
      </View> : (
      <View style={s.status}>
        <View style={[s.avatar, { backgroundColor: accent }]}>
          <Text style={s.initial}>{Array.from(name)[0]}</Text>
        </View>
        <Text numberOfLines={2} style={s.player}>{name}</Text>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={[s.stat, { color: accent }]}>{stat}</Text>
          <Text style={s.step}>{step}</Text>
        </View>
      </View>)}
      {progress}
      <View style={[s.body, horizontal && s.sideBySide]}>
        <ScrollView style={s.scroll} contentContainerStyle={[s.middle, (theme === 'secret' || (theme === 'sync')) && s.panel,
          compact && { gap: 10 }, horizontal && { gap: 8, paddingVertical: 6 },
          theme === 'secret' && height < 530 && { gap: 5, paddingVertical: 6 }]}>
          {children}
        </ScrollView>
        <View style={horizontal ? s.sideActions : stacked ? s.stack : s.actions}>{actions}</View>
      </View>
    </View>
  </View>;
}

function Final({ children, replay }: { children: ReactNode; replay: () => void }) {
  const { width, height } = useWindowDimensions();
  const horizontal = height < 460 && width >= 520;
  return <View style={[screenLayout.frame, s.frame, horizontal && s.sideBySide, height < 620 && { paddingVertical: 8, gap: 10 }]}>
    <ScrollView style={s.scroll} contentContainerStyle={s.middle} testID="party-results">
      {children}
    </ScrollView>
    <View style={horizontal ? s.sideActions : s.actions}><Button id="party-replay" label="Play again" onPress={replay}/></View>
  </View>;
}

function FingerCount({ session, replay }: Props) {
  const { height } = useWindowDimensions();
  const rounds = session.gameConfig?.partyRounds ?? 3;
  const count = session.players.length;
  const [{ turn, scores }, setMatch] = useState(() => ({ turn: 0, scores: session.players.map(() => 0) }));
  const caller = turn % count;
  if (turn >= rounds * count) {
    const entries = session.players.map((p, i) => ({
      id: p.id, name: p.displayName, primary: points(scores[i]), rankKey: [scores[i]],
    })).sort((a, b) => b.rankKey[0] - a.rankKey[0]);
    return <Final replay={replay}>
      <ResultsScoreboard compact={height < 720} title="Finger Count"
        subtitle={rounds === 1 ? '1 call each' : rounds + ' calls each'} entries={entries}/>
    </Final>;
  }
  function judge(correct: boolean) {
    setMatch(prev => prev.turn !== turn ? prev : {
      turn: turn + 1,
      scores: prev.scores.map((score, i) => i === caller && correct ? score + 1 : score),
    });
    AudioManager.play(correct ? 'scoreUp' : 'cardSlide', 0.5);
  }
  return <FingerCountTurn key={turn} players={count} name={session.players[caller].displayName}
    progress={`Round ${1 + Math.floor(turn / count)}/${rounds}   ·   Turn ${caller + 1}/${count}`}
    score={points(scores[caller])}>
    <View style={s.actions}>
      <Button id="finger-wrong" label="Wrong" secondary onPress={() => judge(false)}/>
      <Button id="finger-correct" label="Correct +1" icon="check" onPress={() => judge(true)}/>
    </View>
  </FingerCountTurn>;
}

function MindSync({ session, replay }: Props) {
  const { width, height } = useWindowDimensions();
  const landscape = height < 460 && width >= 520;
  const rounds = session.gameConfig?.partyRounds ?? 3;
  const [pairs] = useState(() => syncPairs(session.players.length, rounds));
  const [topics] = useState(() => shuffled(syncTopics));
  const [turn, setTurn] = useState(0);
  const [matches, setMatches] = useState(0);
  const [playing, setPlaying] = useState(false);
  const clock = useClock(3);
  useEffect(() => {
    if (playing) AudioManager.play(clock.seconds ? 'countdown' : 'countdownFinal', 0.65);
  }, [playing, clock.seconds]);
  if (turn === pairs.length) return <Final replay={replay}>
    <View style={[s.panel, height < 620 && s.compactPanel]}>
      <Text style={s.tag}>TEAM SCORE</Text>
      <Text style={s.big} testID="sync-score">{matches} / {pairs.length}</Text>
      <Text style={s.title}>{matches === pairs.length ? 'Perfect sync!' : 'Matching answers'}</Text>
      <Text style={s.note}>Across {rounds} rounds with {session.players.length} players</Text>
    </View>
  </Final>;

  const [a, b] = pairs[turn].map(i => session.players[i].displayName);
  const perRound = pairs.length / rounds;
  const ready = playing && clock.seconds === 0;
  function judge(matched: boolean) {
    AudioManager.play(matched ? 'match' : 'cardSlide', 0.7);
    if (matched) setMatches(matches + 1);
    clock.stop();
    setTurn(turn + 1);
    setPlaying(false);
  }
  const topic = <View style={[s.prompt, landscape && s.splitPrompt]}>
    <Text style={[s.tag, { color: accents.sync }]}>{playing ? 'NAME ONE' : 'GET READY'}</Text>
    <Text style={[s.hero, height < 620 && s.smallTitle]} testID={playing ? 'sync-prompt' : undefined}
      accessibilityLiveRegion="polite">{playing ? topics[turn] : 'Think alike'}</Text>
  </View>;
  const orb = <Orb theme="sync" cue={ready ? 'GO!' : clock.seconds}
    hint={ready ? 'At the same time' : 'Think of one word'}/>;
  const pair = perRound > 1 ? ` · Pair ${turn % perRound + 1}/${perRound}` : '';
  return <Stage theme="sync" name={!landscape ? 'Mind Sync' : a + ' + ' + b}
    step={`Round ${1 + Math.floor(turn / perRound)} / ${rounds}${pair}`}
    stat={matches + (matches === 1 ? ' match' : ' matches')}
    actions={ready ? <>
      <Button id="sync-different" label="Different" secondary onPress={() => judge(false)}/>
      <Button id="sync-match" label="Match" icon="check" onPress={() => judge(true)}/>
    </> : <Button id={playing ? 'sync-wait' : 'sync-start'} label={playing ? 'Get ready…' : 'Start countdown'}
      disabled={playing} icon={playing ? undefined : 'play'} onPress={() => { clock.start(); setPlaying(true); }}/>}>
      {!landscape ? <>
        {topic}
        <View style={[play.row, { gap: 6 }]}>
          {[a, b].map((name, i) => <React.Fragment key={i}>
            {i === 1 && orb}
            <Text numberOfLines={2} style={[play.pill, { flex: 1, color: accents.sync, paddingHorizontal: 4 }]}>{name}</Text>
          </React.Fragment>)}
        </View>
      </> : landscape ? <View style={s.split}>{topic}{orb}</View> : <>{topic}{orb}</>}
    <Text style={[s.note, !landscape && { minHeight: 42 }]}>
      {ready ? 'Did you say the same word?' : 'When the countdown ends, speak together.'}
    </Text>
  </Stage>;
}

function WrongAnswers({ session, replay }: Props) {
  const { height, width } = useWindowDimensions();
  const landscape = height < 460 && width >= 520;
  const seconds = session.gameConfig?.partySeconds ?? 30;
  const clock = useClock(seconds);
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState(() => session.players.map(() => 0));
  const [deck, setDeck] = useState(() => shuffled(wrongQuestions));
  const [question, setQuestion] = useState(0);
  const [started, setStarted] = useState(false);
  const lastAnswer = useRef(0);
  const player = session.players[turn];
  const finished = started && !clock.seconds;

  // Move to a fresh card even when the previous player's last prompt timed out.
  function draw() {
    if (question + 1 < deck.length) setQuestion(question + 1);
    else {
      const fresh = shuffled(wrongQuestions);
      if (fresh[0] === deck[question]) [fresh[0], fresh[1]] = [fresh[1], fresh[0]];
      setDeck(fresh);
      setQuestion(0);
    }
  }
  function judge(valid: boolean) {
    if (clock.expired() || Date.now() - lastAnswer.current < 180) return;
    lastAnswer.current = Date.now();
    if (valid) setScores(scores.map((score, i) => i === turn ? score + 1 : score));
    AudioManager.play(valid ? 'scoreUp' : 'cardSlide', 0.5);
    draw();
  }
  useEffect(() => {
    if (finished) AudioManager.play('countdownFinal', 0.75);
  }, [finished]);
  if (!player) {
    const entries = session.players.map((p, i) => ({
      id: p.id, name: p.displayName, primary: points(scores[i]), rankKey: [scores[i]],
    })).sort((a, b) => b.rankKey[0] - a.rankKey[0]);
    return <Final replay={replay}>
      <ResultsScoreboard compact={height < 720} title="Wrong Answers Only" subtitle={seconds + ' seconds per player'} entries={entries}/>
    </Final>;
  }
  const next = session.players[turn + 1];
  const prompt = <View style={[s.prompt, { margin: 8, padding: landscape ? 12 : 22, borderRadius: 24, backgroundColor: '#FFE5AF', transform: [{ rotate: '-2deg' }] }]}>
    <View style={{ minHeight: height < 620 ? 81 : 99, justifyContent: 'center' }}>
      <Text style={[s.title, height < 620 && s.smallTitle, { color: '#302037', fontFamily: 'Viral-Black' }]} accessibilityLiveRegion="polite"
        testID={started ? 'wrong-question' : undefined}>
        {started ? deck[question] : 'Answer out loud'}
      </Text>
    </View>
    <Text style={[s.note, { color: '#593D42' }]}>{started ? 'Make up a wrong answer. Fast!' : 'A friend reads and scores. Pass on true answers.'}</Text>
  </View>;
  return <Stage theme="wrong" name={player.displayName} step={`Player ${turn + 1} / ${session.players.length}`}
    stat={started ? points(scores[turn]) : seconds + ' sec'}
      progress={!finished && <View style={play.row}>
        <View style={{ flex: 1 }}><StepTrack total={15} value={Math.ceil(15 * clock.seconds / seconds)} color={accents.wrong} /></View>
        <Text style={[play.pill, { color: accents.wrong }]}>{clock.seconds}s</Text>
      </View>}
    actions={!started
      ? <Button id="wrong-start" label={'Start ' + seconds + ' seconds'} onPress={() => {
        AudioManager.play('phaseChange', 0.6); clock.start(); setStarted(true);
      }}/>
      : finished
        ? <Button id="wrong-next" label={next ? 'Next player' : 'See scores'} onPress={() => {
          clock.stop(); setStarted(false); draw(); setTurn(turn + 1);
        }}/>
        : <>
          <Button id="wrong-pass" label="Pass" secondary rapid onPress={() => judge(false)}/>
          <Button id="wrong-valid" label="Valid +1" icon="check" rapid onPress={() => judge(true)}/>
        </>}>
    {finished ? <View style={s.panel}>
      <Text style={[s.tag, { color: accents.wrong }]}>TIME’S UP</Text>
      <Text style={s.title}>{player.displayName}</Text>
      <Text style={[s.big, { color: accents.wrong }]}>{points(scores[turn])}</Text>
      {!!next && <Text style={s.note}>Up next · {next.displayName}</Text>}
    </View> : prompt}
  </Stage>;
}

function MissionHold({ reveal, hide }: { reveal: () => void; hide: () => void }) {
  if (!isWeb) return <Pressable testID="mission-show" accessibilityRole="button"
    onPressIn={reveal} onPressOut={hide} style={[s.button, s.mint]}>
    <Glyph name="eye" color="#191625"/><Text style={[s.buttonText, { color: '#191625' }]}>Hold to reveal</Text>
  </Pressable>;
  // Pointer capture keeps release/cancel events on the button even after a drag.
  return <button type="button" data-testid="mission-show"
    onPointerDown={event => {
      if (!event.isPrimary || event.button !== 0) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      reveal();
    }}
    onPointerUp={hide} onPointerCancel={hide} onLostPointerCapture={hide} onBlur={hide}
    onContextMenu={event => event.preventDefault()}
    onKeyDown={event => {
      if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      if (!event.repeat) reveal();
    }}
    onKeyUp={event => { if (event.key === ' ' || event.key === 'Enter') hide(); }}
    style={{ touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none',
      cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      background: accents.secret, color: '#191625', font: '18px Viral-Bold, sans-serif',
      borderRadius: 17, padding: '8px', border: 0, minHeight: 54 }}>
    <Glyph name="eye" color="#191625"/>Hold to reveal
  </button>;
}

// Chromium may discard the next click after a fast swipe off the reveal
// control. Only accept a fresh, stationary tap on the enabled pass button.
function MissionPass({ label, disabled, advance }: { label: string; disabled: boolean; advance: () => void }) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const fallback = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(fallback.current), [disabled]);
  const passed = useRef(false);
  function pass() {
    clearTimeout(fallback.current);
    if (passed.current || disabled) return;
    passed.current = true;
    advance();
  }
  if (!isWeb) return <Button id="mission-hide" label={label} secondary disabled={disabled} onPress={pass}/>;
  return <View onPointerDown={({ nativeEvent: e }) => {
    clearTimeout(fallback.current);
    touch.current = !disabled && e.isPrimary && e.pointerType === 'touch'
      ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
  }} onPointerCancel={() => { touch.current = null; }}
    onPointerUp={({ nativeEvent: e }) => {
      const start = touch.current;
      touch.current = null;
      // Let the browser deliver its click first. Swapping the control at
      // pointerup would let WebKit click Start timer through the last pass.
      if (start?.id === e.pointerId && Math.hypot(start.x - e.clientX, start.y - e.clientY) < 10) {
        fallback.current = setTimeout(pass, 400);
      }
    }}>
    <Button id="mission-hide" label={label} secondary disabled={disabled} onPress={pass}/>
  </View>;
}

type MissionPhase = 'handoff' | 'private' | 'ready' | 'playing' | 'review' | 'reveal' | 'results';

function SecretMission({ session, replay }: Props) {
  const { height } = useWindowDimensions();
  const minutes = session.gameConfig?.partyMinutes ?? 5;
  const clock = useClock(minutes * 60);
  const { ask, dialog } = useActionConfirmation();
  const [tasks] = useState(() => shuffled(missions).slice(0, session.players.length));
  const [turn, setTurn] = useState(0);
  const [stage, setPhase] = useState<MissionPhase>('handoff');
  const phase = stage === 'playing' && clock.seconds === 0 ? 'review' : stage;
  const [seen, setSeen] = useState(false);
  const [outcomes, setOutcomes] = useState<boolean[]>([]);
  const player = session.players[turn];
  const last = turn === tasks.length - 1;

  // Never leave a private card open when the phone switches to a different app.
  useEffect(() => {
    if (phase !== 'private') return;
    const mask = () => setPhase(p => p === 'private' ? 'handoff' : p);
    if (!isWeb) {
      const state = AppState.addEventListener('change', status => { if (status !== 'active') mask(); });
      const blur = AppState.addEventListener('blur', mask);
      return () => { state.remove(); blur.remove(); };
    }
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    window.addEventListener('blur', mask);
    window.addEventListener('pagehide', mask);
    document.addEventListener('visibilitychange', mask);
    return () => {
      window.removeEventListener('blur', mask);
      window.removeEventListener('pagehide', mask);
      document.removeEventListener('visibilitychange', mask);
    };
  }, [phase]);

  useEffect(() => {
    if (phase === 'review' && turn === 0) AudioManager.play('countdownFinal', 0.7);
  }, [phase, turn]);

  function judge(done: boolean) {
    AudioManager.play(done ? 'match' : 'cardSlide', 0.65);
    setOutcomes([...outcomes, done]);
    if (last) setPhase('results');
    else { setTurn(turn + 1); setPhase('review'); }
  }
  if (phase === 'results') return <Final replay={replay}>
    <View style={[s.panel, height < 620 && s.compactPanel]}>
      <Text style={[s.tag, { color: accents.secret }]}>MISSION REPORT</Text>
      <Text style={[s.title, height < 620 && s.smallTitle]}>{outcomes.filter(Boolean).length} / {tasks.length} completed</Text>
      {session.players.map((p, i) => <View key={p.id} style={[s.reportRow, height < 620 && { paddingTop: 6 }]}>
        <Text style={s.player}>{p.displayName}</Text>
        <Text style={[s.stat, { color: outcomes[i] ? D.success : GameDesign.muted }]}>
          {outcomes[i] ? 'Done · 1 pt' : 'Missed · 0 pts'}
        </Text>
      </View>)}
    </View>
  </Final>;

  if (phase === 'ready' || phase === 'playing') {
    const playing = phase === 'playing';
    return <>
      {dialog}
      <Stage theme="secret" name="Everyone" step={playing ? 'Time left' : 'Ready to play'} stat={tasks.length + ' missions'}
        actions={playing
          ? <Button id="mission-end" label="End early" secondary onPress={() => ask({
            title: 'End the round?', message: 'Stop the timer and review everyone’s missions now.',
            label: 'End round', run: () => { clock.stop(); setPhase('review'); },
          })}/>
          : <Button id="mission-start" label="Start timer" onPress={() => {
            AudioManager.play('phaseChange', 0.65); clock.start(); setPhase('playing');
          }}/>}>
        <Text style={[s.tag, { color: accents.secret }]}>MISSION TIME</Text>
        <Text style={[s.big, height < 440 && s.title, { color: accents.secret }]}>{clockText(clock.seconds)}</Text>
        <Text style={s.note}>{playing
          ? 'Spot a mission? Call it out before the reveal!'
          : 'Chat as a group. Complete your mission without being caught to earn a point.'}</Text>
      </Stage>
    </>;
  }

  const reviewing = phase === 'review' || phase === 'reveal';
  const visible = phase === 'private' || phase === 'reveal';
  const compact = height < 620;
  const hide = () => setPhase(p => p === 'private' ? 'handoff' : p);
  return <Stage theme="secret" name={player.displayName} stacked={!reviewing}
    stat={reviewing ? 'Group review' : 'Secret mission'} step={`${turn + 1} / ${tasks.length}`}
      progress={<StepTrack total={tasks.length} value={turn + 1} color={accents.secret}/>}
    actions={!reviewing ? <>
      <MissionHold key={turn} reveal={() => {
        AudioManager.play('tileFlip', 0.55); setSeen(true); setPhase('private');
      }} hide={hide}/>
      <MissionPass key={'pass-' + turn} disabled={!seen || visible}
        label={last ? 'Hide & finish' : 'Hide & pass to ' + session.players[turn + 1].displayName}
        advance={() => {
          AudioManager.play('cardSlide', 0.55);
          setSeen(false); setTurn(last ? 0 : turn + 1); setPhase(last ? 'ready' : 'handoff');
        }}/>
    </> : phase === 'review'
      ? <Button id="mission-reveal" label="Reveal to group" onPress={() => {
        AudioManager.play('tileFlip', 0.55); setPhase('reveal');
      }}/>
      : <>
        <Button id="mission-caught" label="Caught / missed" secondary onPress={() => judge(false)}/>
        <Button id="mission-done" label="Done +1" icon="check" onPress={() => judge(true)}/>
      </>}>
    {visible ? <>
      <Text style={s.tag}>{reviewing ? 'MISSION CHECK' : 'YOUR MISSION'}</Text>
      <Text testID="mission-text" style={[s.hero, compact && s.smallTitle, height < 530 && { fontSize: 20, lineHeight: 23 }]}>{tasks[turn]}</Text>
      <Text style={s.note}>{reviewing ? 'Did they finish without getting caught?' : 'Remember it before passing.'}</Text>
    </> : <>
      <Text style={s.tag}>{reviewing ? 'MISSION CHECK' : 'FOR ' + player.displayName.toUpperCase() + ' ONLY'}</Text>
        {!reviewing ? <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <Svg width={compact ? 116 : 194} height={compact ? 76 : 126} viewBox="0 0 200 130">
            <Path fill="#6D4ABB" stroke="#BBA3FF" strokeWidth="2" d="M4 16Q4 4 16 4H184Q196 4 196 16V114Q196 126 184 126H16Q4 126 4 114Z"/>
            <Path fill="#916AEA" stroke="#D4C5FF" strokeWidth="2" d="M5 13L100 82L195 13Q194 4 184 4H16Q6 4 5 13Z"/>
            <Path fill="none" stroke="#C6ABFF" strokeWidth="2" d="M8 119L72 63M192 119L128 63"/>
          </Svg>
          <View style={{ position: 'absolute', backgroundColor: '#302251', padding: 8, borderRadius: 30 }}>
            <Glyph name="lock" color="#E6DEFF" size={compact ? 20 : 32}/>
          </View>
        </View> : (
      <View style={!compact && { marginVertical: 16 }}>
        <Glyph name="lock" color={accents.secret} size={compact ? 44 : 72}/>
      </View>
        )}
      <Text style={[s.title, compact && s.smallTitle]}>{reviewing ? player.displayName : 'Top secret'}</Text>
      <Text style={s.note}>{reviewing ? 'Let the group guess before you reveal.' : 'Hold to read. Release to hide.'}</Text>
    </>}
  </Stage>;
}

const s = StyleSheet.create({
  canvas: { flex: 1, backgroundColor: GameDesign.background },
  frame: { flex: 1, maxWidth: SCREEN_LAYOUT.form, paddingVertical: 16, gap: 16 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 27, height: 27, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: 'Viral-Bold', fontSize: 16, color: '#15162A' },
  step: { color: '#CED3EA', fontSize: 13, ...D.numbers },
  stat: { fontFamily: 'Viral-Bold', fontSize: 15, ...D.numbers },
  body: { flex: 1, gap: D.actionGap },
  sideBySide: { flexDirection: 'row' },
  sideActions: { justifyContent: 'center', width: 156, gap: 12 },
  scroll: { flex: 1 },
  middle: { flexGrow: 1, justifyContent: 'center', gap: 20 },
  panel: {
    ...D.panel, backgroundColor: '#1B2030', borderColor: '#363E58', paddingHorizontal: 14,
    paddingVertical: 18, gap: 20, alignItems: 'center', justifyContent: 'center',
  },
  prompt: { gap: 12, alignItems: 'center', justifyContent: 'center' },
  split: { flexDirection: 'row', alignItems: 'center', gap: 20, paddingHorizontal: 10 },
  splitPrompt: { flex: 1, gap: 8 },
  orb: {
    alignSelf: 'center', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1, borderRadius: 160, backgroundColor: '#101021', marginVertical: 12,
  },
  digit: { fontFamily: 'Viral-Black', ...D.numbers },
  orbHint: { color: '#F8F9FF', fontSize: 15, textAlign: 'center' },
  hero: { fontFamily: 'Viral-Black', textAlign: 'center', fontSize: 34, lineHeight: 38, color: GameDesign.text },
  title: { fontFamily: 'Viral-Bold', textAlign: 'center', fontSize: 30, lineHeight: 33, color: GameDesign.text },
  smallTitle: { fontSize: 24, lineHeight: 27 },
  compactPanel: { gap: 8, paddingVertical: 10 },
  tag: { fontWeight: '700', textAlign: 'center', fontSize: 12, letterSpacing: 1.6, color: accents.secret },
  big: { color: accents.sync, fontFamily: 'Viral-Black', fontSize: 56, textAlign: 'center', ...D.numbers },
  note: { color: '#C6C9DC', textAlign: 'center', fontSize: 14, lineHeight: 21, maxWidth: 380, alignSelf: 'center' },
  actions: { flexDirection: 'row', gap: 10, minHeight: 54 },
  stack: { gap: 12 },
  button: {
    ...D.action, flexDirection: 'row', gap: 8, flexGrow: 1, flexBasis: 0,
    justifyContent: 'center', alignItems: 'center', borderColor: '#9273EA', borderWidth: 1,
    borderRadius: 17, padding: 8, minHeight: 54, maxHeight: 80,
  },
  buttonText: { flexShrink: 1, textAlign: 'center', fontFamily: 'Viral-Bold', color: '#FFF', fontSize: 18 },
  secondary: { backgroundColor: '#282F45', borderColor: '#414861' },
  mint: { backgroundColor: '#74E2CF', borderColor: 'transparent' },
  disabled: { opacity: .58 },
  pressed: { opacity: .8 },
  reportRow: {
    alignSelf: 'stretch', gap: 12, paddingTop: 12, borderTopWidth: 1, borderColor: GameDesign.border,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  player: { flex: 1, color: '#DCE0F1', fontSize: 15, fontWeight: '600' },
});
