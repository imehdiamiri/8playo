import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, AppState, Easing, StyleSheet, Text, View,
  type GestureResponderEvent, type ViewStyle,
} from 'react-native';
import { AudioManager } from '@/src/services/AudioManager';
import { GameDesign as D } from '@/src/theme/GameDesign';
import { WebDesign } from '@/src/theme/WebDesign';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { isWeb } from '@/src/utils/platform';
import { emptyTurn, updateTurn, type FingerEvent, type FingerTurn } from './fingerCount';

const palette = ['#76F5DF', '#FFC76B', '#FF87BD', '#80C9FF', '#BEA4FF',
  '#BBF780', '#FF996E', '#81A6FF', '#FFEB92', '#FF778C'];
const now = () => performance.now();
const beats = ['fingerOne', 'fingerTwo', 'fingerThree'] as const;

type Props = {
  name: string; players: number; progress: string; score: string; children: React.ReactNode;
};

export function FingerCountTurn({ name, players, progress, score, children }: Props) {
  const [turn, send] = useReducer((state: FingerTurn, event: FingerEvent) =>
    updateTurn(state, event, players), emptyTurn);
  const { contacts, phase, deadline, seconds, remaining, retry } = turn;
  const [height, setHeight] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const lift = useRef(new Animated.Value(0)).current;
  const result = phase === 'result';
  const go = phase === 'go';
  const waiting = phase === 'waiting';
  const compact = height < 400;
  const keyboard = isWeb && typeof navigator !== 'undefined' && navigator.maxTouchPoints === 0;

  useEffect(() => {
    if (phase !== 'countdown' && phase !== 'go') return;
    const wake = deadline - Math.max(0, seconds - 1) * 1000;
    let timer: ReturnType<typeof setTimeout>;
    function tick() {
      const delay = wake - now();
      if (delay > 0) timer = setTimeout(tick, Math.ceil(delay));
      else send({ type: 'tick', now: now() });
    }
    tick();
    return () => clearTimeout(timer);
  }, [deadline, seconds, phase]);

  // Use the accepted contact count so a move, duplicate or lift never retriggers a pop.
  const previousCount = useRef(0);
  useLayoutEffect(() => {
    if ((waiting || phase === 'countdown') && contacts.length > previousCount.current && contacts.length <= players) {
      void AudioManager.play('fingerDown', 0.62);
    }
    previousCount.current = contacts.length;
  }, [contacts.length, phase, players, waiting]);

  useLayoutEffect(() => {
    if (phase === 'countdown') void AudioManager.play(beats[seconds - 1], 0.86);
    if (phase === 'go') void AudioManager.play('fingerGo', 0.78);
  }, [phase, seconds]);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduced(value); });
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    const cancel = () => send({ type: 'cancel', now: now() });
    const subscription = AppState.addEventListener('change', state => { if (state !== 'active') cancel(); });
    function key(event: KeyboardEvent) {
      if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || !/^[0-9]$/.test(event.key)) return;
      const number = Number(event.key) || 10;
      if (number > players) return;
      send({ type: event.type === 'keydown' ? 'down' : 'up', now: now(), changes: [{ id: -number, x: 0, y: 0 }] });
    }
    if (isWeb) {
      window.addEventListener('blur', cancel);
      window.addEventListener('keydown', key);
      window.addEventListener('keyup', key);
    }
    return () => {
      mounted = false;
      motion.remove();
      subscription.remove();
      if (isWeb) {
        window.removeEventListener('blur', cancel);
        window.removeEventListener('keydown', key);
        window.removeEventListener('keyup', key);
      }
    };
  }, [players]);

  useEffect(() => {
    if (!result) return;
    if (reduced) {
      lift.setValue(1);
      setReady(true);
      return;
    }
    const animation = Animated.timing(lift, {
      toValue: 1, delay: 670, duration: 430, easing: Easing.inOut(Easing.cubic), useNativeDriver: !isWeb,
    });
    animation.start(({ finished }) => { if (finished) setReady(true); });
    return () => animation.stop();
  }, [lift, result, reduced]);

  function touch(event: GestureResponderEvent, type: 'down' | 'up' | 'move') {
    // Only contacts that started inside the play surface belong to this round.
    // Web TouchList coordinates are viewport-relative, native locations are local.
    const box = isWeb ? (event.currentTarget as unknown as HTMLElement).getBoundingClientRect() : null;
    const changes = Array.from(event.nativeEvent.changedTouches, t => ({
      id: t.identifier,
      x: box ? (t as unknown as Touch).clientX - box.left : t.locationX,
      y: box ? (t as unknown as Touch).clientY - box.top : t.locationY,
    }));
    send({ type, changes, now: now() });
  }

  const accent = result ? palette[0] : go ? palette[1] : WebDesign.accent;
  const size = Math.min(202, Math.max(82, height * 0.33));
  const held = contacts.length;
  const label = result ? (remaining === 1 ? 'finger stayed' : 'fingers stayed')
    : go ? 'Lift or hold!' : waiting ? 'ready' : 'Hold still';
  const hint = keyboard ? 'Hold keys 1–' + (players === 10 ? '9 and 0' : players)
    : held > players ? 'Too many fingers. One per player.' : retry ? 'Try again. Hold until GO.'
      : 'One finger each, including the caller.';

  return <View style={[s.page, screenLayout.frame]}>
    <View style={s.row}>
      <Text style={s.status}>{progress}</Text>
      <Text style={[s.status, { color: accent }]}>{score}</Text>
    </View>
    <View testID="finger-pad" onLayout={e => setHeight(e.nativeEvent.layout.height)}
      style={[s.pad, { borderColor: accent + '66', backgroundColor: go ? '#53361F' : result ? '#102D32' : '#18172C' },
        isWeb && { touchAction: 'none', userSelect: 'none', WebkitTouchCallout: 'none',
          backgroundImage: `radial-gradient(ellipse at center, ${accent}20, transparent 72%)` } as ViewStyle]}>
      <View style={StyleSheet.absoluteFill} testID="finger-surface"
        onTouchStart={e => touch(e, 'down')} onTouchEnd={e => touch(e, 'up')}
        onTouchMove={e => touch(e, 'move')}
        onTouchCancel={() => send({ type: 'cancel', now: now() })}/>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View style={[s.center, { transform: [
          { translateY: lift.interpolate({ inputRange: [0, 1], outputRange: [0, -height * 0.21] }) },
          { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 0.76] }) },
        ] }]}>
          <Text testID="finger-name" numberOfLines={1} adjustsFontSizeToFit
            style={[s.name, compact && { fontSize: 22, marginBottom: 6 }]}>{name}</Text>
          <View style={[s.orb, { width: size, height: size, borderRadius: size / 2, borderColor: accent }]}>
            <Text style={[s.digit, { color: accent, fontSize: size * (waiting ? 0.27 : go ? 0.35 : 0.48) }]}
              testID="finger-count" accessibilityLiveRegion="assertive">
              {result ? remaining : go ? 'GO!' : waiting ? held + '/' + players : seconds}
            </Text>
            <Text style={[s.label, { fontSize: Math.min(17, size * 0.116) }]}>{label}</Text>
          </View>
          {result && !compact && <Text style={s.hint}>
            {players - (remaining ?? 0)} lifted  ·  {players} total
          </Text>}
          {!result && <Text style={[s.hint, compact && { marginTop: 6, fontSize: 14 }]}>
            {waiting ? hint : go ? 'Call your number!' : 'On GO, say how many will stay.'}
          </Text>}
        </Animated.View>
        {contacts.map(({ id, x, y }) => {
          const color = palette[Math.abs(id) % palette.length];
          return id >= 0 && <View key={id} testID="finger-ring" style={[s.touch, {
            borderColor: color, backgroundColor: color + '24',
            transform: [{ translateX: x - 40 }, { translateY: y - 40 }],
            boxShadow: `0 0 20px ${color}99, inset 0 0 12px ${color}66`,
          }]}><View style={[s.core, { borderColor: color }]}/></View>;
        })}
      </View>
      {ready && <View style={[s.judge, compact && { bottom: 8, gap: 6 }]}>
        <Text style={s.question} numberOfLines={1} adjustsFontSizeToFit>
          {held ? 'Lift all fingers to score' : 'Was the call correct?'}
        </Text>
        {!held && children}
      </View>}
    </View>
  </View>;
}

const s = StyleSheet.create({
  page: { flex: 1, maxWidth: SCREEN_LAYOUT.content, paddingBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  status: { fontFamily: 'Viral-Bold', fontSize: 15, color: D.muted, ...WebDesign.numbers },
  pad: { flex: 1, overflow: 'hidden', borderRadius: 26, borderWidth: 1 },
  touch: { position: 'absolute', top: 0, left: 0, width: 80, height: 80, borderRadius: 40, borderWidth: 3,
    alignItems: 'center', justifyContent: 'center' },
  core: { width: 58, height: 58, borderRadius: 29, borderWidth: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  name: { maxWidth: '96%', color: D.text, fontFamily: 'Viral-Black', fontSize: 34, marginBottom: 18 },
  orb: { borderWidth: 3, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F1023' },
  digit: { fontFamily: 'Viral-Black', ...WebDesign.numbers, includeFontPadding: false },
  label: { color: D.text, fontFamily: 'Viral-Bold' },
  hint: { color: D.text, fontFamily: 'Viral-Regular', textAlign: 'center', fontSize: 17, marginTop: 20 },
  judge: { position: 'absolute', bottom: '12%', left: 12, right: 12, gap: 18 },
  question: { color: D.text, fontFamily: 'Viral-Bold', fontSize: 20, textAlign: 'center' },
});
