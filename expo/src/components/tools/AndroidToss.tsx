import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient as Paint, Rect, Stop } from 'react-native-svg';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from 'expo-router';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { WebDesign } from '@/src/theme/WebDesign';
import * as Haptics from '@/src/utils/preferredHaptics';
import {
  dieFaces,
  landing,
  projectCoin,
  projectDie,
  randomIndex,
  tossFlight,
  type TossKind,
} from '@/src/utils/toss';

const coinFaces = [
  require('@/assets/images/tools/coin-heads.webp'),
  require('@/assets/images/tools/coin-tails.webp'),
];
const gold = ['#945318', '#FFE29B', '#B67319', '#FFD46D', '#8F4405'] as const;

// Reuse web's orthographic bases instead of Android's flattened 3-D view layers.
const surfaces = dieFaces.map(({ pips }, i) => (
  <G key={i}>
    <Rect x={-50} y={-50} width={100} height={100} fill="url(#ivory)" stroke="#CCBCD7" rx={10} />
    {pips.map((p) => (
      <Circle key={p} cx={27 * ((p % 3) - 1)} cy={27 * (Math.floor(p / 3) - 1)} r={9} fill="#402479" />
    ))}
  </G>
));

function Die({ x, y }: { x: number; y: number }) {
  return (
    <Svg width="100%" height="100%" viewBox="-90 -90 180 180">
      <Defs>
        <Paint id="ivory" x1="0%" y1="0%" x2="60%" y2="100%">
          <Stop stopColor="#FFF" offset="0%" />
          <Stop stopColor="#DCD6FF" offset="100%" />
        </Paint>
      </Defs>
      {projectDie(x, y).map(
        ([u, v, n], i) =>
          n[2] > 0.0001 && (
            <G key={i} transform={[u[0], u[1], v[0], v[1], n[0] * 50, n[1] * 50]}>
              {surfaces[i]}
            </G>
          ),
      )}
    </Svg>
  );
}

function Coin({ x, size }: { x: number; size: number }) {
  const { face, offset, scale, band } = projectCoin(x);
  const dy = (offset * size) / 100;
  const rim = { borderRadius: size / 2, ...StyleSheet.absoluteFill };
  return (
    <>
      <LinearGradient
        colors={gold}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[rim, { transform: [{ translateY: -dy }, { scaleY: scale }] }]}
      />
      <LinearGradient
        colors={gold}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[StyleSheet.absoluteFill, { transform: [{ scaleY: band / 100 }] }]}
      />
      {coinFaces.map((source, i) => (
        <Image
          key={i}
          source={source}
          contentFit="contain"
          transition={0}
          style={[rim, { opacity: i + 1 === face ? 1 : 0, transform: [{ translateY: dy }, { scaleY: scale }] }]}
        />
      ))}
    </>
  );
}

type Frame = ReturnType<ReturnType<typeof tossFlight>>;
function rest(kind: TossKind, face: number): Frame {
  return { ...landing(kind, face), shift: 0, lift: 0, z: 0 };
}

export default function AndroidToss({ kind }: { kind: TossKind }) {
  const coin = kind === 'coin';
  const { bottom } = useSafeAreaInsets();
  const audio = useToolAudio(kind);
  const reduced = useReducedMotion();
  const [area, setArea] = useState({ width: 300, height: 320 });
  const [faces, setFaces] = useState([1]);
  const [stats, setStats] = useState([0, 0]);
  const [hasResult, setHasResult] = useState(false);
  const [frame, setFrame] = useState<Frame[] | null>(null);
  const active = useRef<number | null>(null);
  const count = faces.length;
  const rolling = frame !== null;
  const action = coin ? (count === 1 ? 'Flip Coin' : 'Flip Coins') : 'Roll';
  const busy = coin ? 'Flipping…' : 'Rolling…';
  const size = coin
    ? Math.min(area.width * (count === 1 ? 0.66 : 0.42), area.height * 0.48, 245)
    : Math.min(area.width * (count === 1 ? 0.54 : 0.27), area.height * (count > 2 ? 0.23 : 0.4), 144);
  const gap = size * (coin ? 0.16 : 0.82);
  useFocusEffect(
    useCallback(
      () => () => {
        if (active.current !== null) cancelAnimationFrame(active.current);
        active.current = null;
        setFrame(null);
      },
      [],
    ),
  );

  function toss() {
    if (active.current !== null) return;
    const next = faces.map(() => randomIndex(coin ? 2 : 6) + 1);
    const duration = coin ? 1800 : 1400;
    audio.begin(reduced ? 1 : duration);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    function finish() {
      active.current = null;
      setFaces(next);
      if (coin) {
        const heads = next.filter((n) => n === 1).length;
        setStats(([h, t]) => [h + heads, t + count - heads]);
      }
      setFrame(null);
      setHasResult(true);
      audio.finish();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    if (reduced) return finish();
    const sample = faces.map((from, i) => tossFlight(kind, from, next[i], i));
    const start = performance.now();
    function tick() {
      const ms = performance.now() - start;
      if (ms >= duration) return finish();
      setFrame(sample.map((pose, i) => pose(Math.max(0, ms - 35 * i) / (duration - 35 * i))));
      active.current = requestAnimationFrame(tick);
    }
    tick();
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={[s.body, { paddingBottom: Math.max(bottom + 12, 28) }]}>
      {coin && (
        <View style={s.row}>
          {['Heads', 'Tails'].map((label, i) => (
            <View key={label} style={[s.stat, { flex: 1 }]}>
              <Text style={s.caption}>{label}</Text>
              <Text style={s.label} testID={i ? 'coin-tails-count' : 'coin-heads-count'}>
                {stats[i]}
              </Text>
            </View>
          ))}
          <Pressable
            testID="coin-reset-stats-btn"
            accessibilityRole="button"
            accessibilityLabel="Reset flip counts"
            disabled={rolling || !stats.some(Boolean)}
            onPress={() => {
              setStats([0, 0]);
              audio.cue();
            }}
            style={s.stat}
          >
            <IconSymbol name="arrow.counterclockwise" size={18} color="white" />
          </Pressable>
        </View>
      )}
      <View style={s.row}>
        {(coin ? [1, 2] : [1, 2, 3, 4]).map((n) => (
          <Pressable
            key={n}
            testID={kind + '-count-btn-' + n}
            accessibilityRole="button"
            accessibilityState={{ selected: count === n }}
            disabled={rolling}
            style={[s.option, coin && { borderRadius: 16 }, count === n && s.chosen]}
            onPress={() => {
              if (active.current !== null || n === count) return;
              setFaces((old) => Array.from({ length: n }, (_, i) => old[i] ?? 1));
              setHasResult(false);
              audio.cue();
            }}
          >
            <Text numberOfLines={1} adjustsFontSizeToFit style={s.label}>
              {n} {coin ? (n === 1 ? 'Coin' : 'Coins') : n === 1 ? 'Die' : 'Dice'}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        testID={kind + '-stage'}
        accessibilityRole="button"
        accessibilityLabel={action}
        disabled={rolling}
        onPress={toss}
        style={[s.stage, !coin && s.dial]}
        onLayout={(e) => setArea(e.nativeEvent.layout)}
      >
        {!coin && (
          <>
            <View style={[s.ring, { borderStyle: 'dashed' }]} />
            <View style={[s.ring, { inset: 28, borderColor: '#8147E855' }]} />
          </>
        )}
        <View
          pointerEvents="none"
          style={[
            s.group,
            // Leave room for the lift while keeping all four landed dice inside the dial.
            { width: count === 1 ? size : size * 2 + gap + 2, gap, paddingTop: size * (coin ? 0.82 : count > 2 ? 0.08 : 0.35) },
          ]}
        >
          {faces.map((face, i) => {
            const { x, y, z, lift, shift } = frame?.[i] ?? rest(kind, face);
            const extent = coin ? size : size * 1.8;
            return (
              <View
                key={i}
                style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
              >
                <View style={[s.floor, { opacity: 0.7 - lift * 0.007 }]} />
                <View
                  style={{
                    width: extent,
                    height: extent,
                    flexShrink: 0,
                    transform: [
                      { translateX: (shift * size) / 100 },
                      { translateY: (-lift * size) / 100 },
                      { rotate: (z + 'deg') as `${number}deg` },
                    ],
                  }}
                >
                  {coin ? <Coin size={size} x={x} /> : <Die x={x} y={y} />}
                </View>
              </View>
            );
          })}
        </View>
      </Pressable>
      <View style={[s.result, !coin && s.score]}>
        {!coin && <Text style={s.caption}>{count === 1 ? 'VALUE' : 'TOTAL'}</Text>}
        <Text
          testID={coin ? 'coin-result-text' : 'dice-total-value'}
          accessibilityLiveRegion="polite"
          style={[s.value, coin && { fontSize: 26, color: '#FFF2CD' }]}
        >
          {rolling
            ? coin
              ? busy
              : '—'
            : coin
              ? hasResult
                ? faces.map((n) => (n === 1 ? 'Heads' : 'Tails')).join(' · ')
                : 'Tap to flip'
              : faces.reduce((a, b) => a + b, 0)}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        testID={coin ? 'coin-flip-btn' : 'dice-roll-btn'}
        disabled={rolling}
        onPress={toss}
        style={{ opacity: rolling ? 0.65 : 1 }}
      >
        <LinearGradient
          colors={coin ? [WebDesign.primary, '#6035C6'] : ['#5020BF', '#6E48ED', '#623BD8']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0.2 }}
          style={[s.action, coin && { borderRadius: 16 }]}
        >
          <IconSymbol name={coin ? 'arrow.triangle.2.circlepath' : 'dice.fill'} size={19} color="white" />
          <Text style={[s.label, { fontSize: 17 }]}>{rolling ? busy : action}</Text>
        </LinearGradient>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#090911' },
  body: { flexGrow: 1, paddingHorizontal: 16, width: '100%', maxWidth: 600, alignSelf: 'center', gap: 12 },
  row: { flexDirection: 'row', gap: 6 },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    minWidth: 48,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: '#1D1F2C',
  },
  label: { color: '#EDE8FF', fontSize: 14, fontWeight: '700' },
  caption: { color: '#B6C1D6', fontSize: 13, letterSpacing: 1 },
  option: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
    backgroundColor: '#191A32',
    borderColor: '#302253',
    borderWidth: 1,
  },
  chosen: { borderColor: '#B6A1FF', backgroundColor: '#302253' },
  stage: {
    flex: 1,
    alignSelf: 'center',
    width: '100%',
    minHeight: 190,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dial: {
    maxWidth: 358,
    maxHeight: 350,
    borderRadius: 210,
    backgroundColor: '#211A39',
    borderColor: '#57477A',
    borderWidth: 1,
    marginVertical: 'auto',
  },
  ring: { position: 'absolute', inset: 10, borderRadius: 210, borderWidth: 1, borderColor: '#B39BF877' },
  group: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' },
  floor: {
    position: 'absolute',
    bottom: '-6%',
    width: '94%',
    height: '14%',
    backgroundColor: '#0B0918',
    borderRadius: 100,
  },
  result: {
    alignSelf: 'center',
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  score: {
    backgroundColor: '#191A32',
    borderRadius: 36,
    borderWidth: 1,
    borderColor: '#B6A1FF66',
    paddingHorizontal: 24,
  },
  value: { fontSize: 42, color: '#EDE8FF', fontFamily: 'Viral-Black', ...WebDesign.numbers },
  action: {
    borderRadius: 29,
    minHeight: 54,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1,
    borderColor: '#AD93FF',
  },
});
