import { Colors } from '@/src/theme/Colors';
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Platform, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { WebDesign } from '@/src/theme/WebDesign';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useReducedMotion,
  useAnimatedStyle,
  withRepeat,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from '@/src/utils/preferredHaptics';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { WebHourglass, type TimerPhase } from '@/src/components/tools/WebHourglass';

// Native hourglass artwork is shared with the Android Tools shelf.
const HOURGLASS_IMG = require('@/assets/images/tools/hourglass-scene.webp');

const PRESETS = [
  { label: "30s", seconds: 30 },
  { label: "1min", seconds: 60 },
  { label: "2min", seconds: 120 },
  { label: "5min", seconds: 300 },
  { label: "10min", seconds: 600 }
];

// ScrollView's momentum callbacks are not delivered on web. Snap once the
// stream of scroll events settles, and sync presets without an animated race.
const web = Platform.OS === 'web';
const webLayout = Platform.OS === 'web' || Platform.OS === 'android' || Platform.OS === 'ios';
const pickerWidth = 320;
const webPrimary = {
  borderRadius: 29,
  backgroundImage: 'linear-gradient(102deg, #5020BF, #6E48ED 65%, #623BD8)',
  boxShadow: '0 5px 22px #624CCC25, inset 0 0 0 1px #AD93FF',
};
const dialSurface = web ? {
  borderRadius: 999,
  backgroundImage: 'radial-gradient(ellipse at 50% 50%, #352565, #181828 70%, #121328)',
  boxShadow: '0 0 0 1px #8F78E0, 0 0 0 9px #31275677, 0 0 76px #7B53F148',
} : { borderRadius: 999, backgroundColor: '#121328' };
const ITEM_HEIGHT = webLayout ? WebDesign.touchSize : 44;
const values = Array.from({ length: 60 }, (_, index) => index);
function WheelPicker({ title, value, onChange }: {
  title: 'MIN' | 'SEC'; value: number; onChange: (v: number) => void;
}) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const label = title === 'MIN' ? 'Minutes' : 'Seconds';
  const cancelPending = () => {
    if (pending.current !== null) clearTimeout(pending.current);
    pending.current = null;
  };
  useLayoutEffect(() => {
    ref.current?.scrollTo({ y: value * ITEM_HEIGHT, animated: false });
    return cancelPending;
  }, [value]);
  const select = (index: number) => {
    cancelPending();
    // A trailing web scroll notification can arrive after Start unmounts
    // the picker. A detached wheel must never reset the chosen duration.
    if (web && !ref.current) return;
    const next = Math.max(0, Math.min(59, index));
    ref.current?.scrollTo({ y: next * ITEM_HEIGHT, animated: false });
    if (value !== next) onChange(next);
  };
  return (
    <View style={styles.wheelContainer}>
      <Text style={styles.wheelTitle}>{title}</Text>
      <View style={styles.wheelFrame}>
        {!webLayout && <View style={styles.selectionBand} pointerEvents="none" />}
        <ScrollView
          ref={ref}
          testID={`hourglass-picker-${title}`}
          nestedScrollEnabled
          snapToInterval={ITEM_HEIGHT}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingVertical: ITEM_HEIGHT }}
          scrollEventThrottle={16}
          onScroll={event => {
            const y = event.nativeEvent.contentOffset.y;
            cancelPending();
            if (Math.abs(y - value * ITEM_HEIGHT) < 0.5) return;
            pending.current = setTimeout(() => select(Math.round(y / ITEM_HEIGHT)), 120);
          }}
        >
          {values.map(v => (
            <Pressable key={v} style={styles.wheelItem} accessibilityRole="button"
              accessibilityLabel={`${v} ${label}`} accessibilityState={{ selected: value === v }}
              onPress={() => select(v)}>
              <Text style={[styles.wheelItemText, value !== v && styles.wheelInactive]} maxFontSizeMultiplier={1.2}>
                {v.toString().padStart(2, '0')}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

function TimerDial({ size, time, ...sand }: Omit<React.ComponentProps<typeof WebHourglass>, 'height'> & {
  size: number; time: string;
}) {
  const { total, remaining, phase, reducedMotion } = sand;
  const finished = phase === 'finished';
  const frame = useRef<HTMLDivElement>(null);
  const readyBounds = useRef<DOMRect | null>(null);
  // Grow from the position used by the picker instead of jumping to the
  // center when the controls leave the layout on Start.
  useLayoutEffect(() => {
    const element = frame.current;
    if (!web || !element || reducedMotion || !element.animate) return;
    const from = readyBounds.current;
    const to = element.getBoundingClientRect();
    readyBounds.current = phase === 'setup' ? to : null;
    if (!from?.width || !to.width || phase !== 'running') return;
    const dx = from.left - to.left + (from.width - to.width) / 2;
    const dy = from.top - to.top + (from.height - to.height) / 2;
    const movement = element.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` },
      { transform: 'none' },
    ], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
    return () => movement.cancel();
  }, [phase, reducedMotion, size]);
  const color = finished ? WebDesign.error : WebDesign.success;
  const fraction = total ? remaining / total : 0;
  const circumference = Math.PI * 268;
  const tick = Math.PI * 248 / 60;
  const dial = (
      <View testID="hourglass-dial" style={[styles.dial, dialSurface, { width: size, height: size }]}
        accessibilityRole="progressbar" accessibilityLabel="Time remaining"
        aria-valuemin={0} aria-valuemax={total || 1} aria-valuenow={remaining} aria-valuetext={time}>
        <Svg width={size} height={size} viewBox="0 0 288 288" style={StyleSheet.absoluteFill}>
          {!web && <>
            <Defs>
              <RadialGradient id="timer-face" cx="50%" cy="50%" rx="50%" ry="50%">
                <Stop offset="0%" stopColor="#352565" />
                <Stop offset="70%" stopColor="#181828" />
                <Stop offset="100%" stopColor="#121328" />
              </RadialGradient>
            </Defs>
            <Circle cx={144} cy={144} r={143} fill="url(#timer-face)" stroke="#8F78E0" strokeWidth={1.5} />
          </>}
          <Circle cx={144} cy={144} r={134} stroke="#333E4A" strokeWidth={4} fill="none" />
          <Circle cx={144} cy={144} r={134} stroke="#B6A1FF" strokeWidth={4} fill="none"
            strokeDasharray={[circumference, circumference]} strokeDashoffset={circumference * (1 - fraction)}
            transform="rotate(-90 144 144)" />
          <Circle cx={144} cy={144} r={124} stroke={color} strokeWidth={6} fill="none"
            strokeDasharray={[2, tick - 2]} opacity={0.62} />
        </Svg>
        {web ? <WebHourglass {...sand} height={size * 0.43} /> : (
          <Image source={HOURGLASS_IMG} contentFit="contain" accessible={false}
            style={{ width: size * 0.35, height: size * 0.43 }} />
        )}
        <Text testID="hourglass-timer-text" numberOfLines={1} adjustsFontSizeToFit
          style={[styles.timeText, { fontSize: size * 0.17, color: '#EDE8FF' }]}>
          {time}
        </Text>
      </View>
  );
  return web ? <div ref={frame}>{dial}</div> : dial;
}

export default function HourglassToolScreen() {
  const toolAudio = useToolAudio('hourglass');
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = height < 700;
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [phase, setPhase] = useState<TimerPhase>('setup');
  const isRunning = phase === 'running';
  const isPaused = phase === 'paused';
  const isAlarming = phase === 'finished';
  const totalSet = minutes * 60 + seconds;
  const [left, setLeft] = useState(0);
  const remaining = phase === 'setup' ? totalSet : left;
  const deadline = useRef(0);
  const pausedMs = useRef(0);
  const scaleSV = useSharedValue(1);
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    scaleSV.value = isAlarming && !reducedMotion
      ? withRepeat(withSpring(1.05, { damping: 10, stiffness: 100 }), -1, true)
      : 1;
  }, [isAlarming, scaleSV, reducedMotion]);

  useEffect(() => {
    if (!isRunning) return;
    // Use a deadline rather than counting intervals: background tabs can
    // throttle timers. Never replay missed ticks when the user returns.
    let last = Math.ceil((deadline.current - Date.now()) / 1000) + 1;
    const interval = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      if (last === next) return;
      last = next;
      setLeft(next);
      if (next === 0) {
        clearInterval(interval);
        setPhase('finished');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        toolAudio.finish();
      } else if (next <= 5) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        toolAudio.tick();
      }
    }, 100);
    return () => clearInterval(interval);
  }, [isRunning, toolAudio]);

  const start = () => {
    const duration = isPaused ? pausedMs.current : totalSet * 1000;
    if (duration <= 0) return;
    deadline.current = Date.now() + duration;
    setLeft(Math.ceil(duration / 1000));
    setPhase('running');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toolAudio.begin(duration);
  };
  const pause = () => {
    pausedMs.current = Math.max(0, deadline.current - Date.now());
    if (!pausedMs.current) return;
    setLeft(Math.ceil(pausedMs.current / 1000));
    setPhase('paused');
    toolAudio.cancel();
    Haptics.selectionAsync();
  };
  const cancel = () => {
    setPhase('setup');
    toolAudio.cancel();
    Haptics.selectionAsync();
  };
  const [presetRevision, setPresetRevision] = useState(0);
  const setPreset = (secs: number) => {
    Haptics.selectionAsync();
    toolAudio.cue();
    setMinutes(Math.floor(secs / 60));
    setSeconds(secs % 60);
    // Re-selecting a preset while a picker coasts must cancel those scroll events.
    setPresetRevision(revision => revision + 1);
  };
  const timeString = `${Math.floor(remaining / 60).toString().padStart(2, '0')}:${(remaining % 60).toString().padStart(2, '0')}`;

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleSV.value }]
  }));
  const landscapeSetup = webLayout && phase === 'setup' && width >= 540 && height < 568;
  const available = height - insets.top - insets.bottom;
  const dialSize = landscapeSetup
    ? Math.max(112, Math.min(288, width - pickerWidth - 32, available - 198))
    : Math.max(140, Math.min(phase === 'setup' ? 288 : 376, width - 32, available - (phase === 'setup' ? 430 : 220)));

  return (
    <ScrollView style={[{ flex: 1 }, webLayout && { backgroundColor: '#090911' }]}
      contentContainerStyle={[styles.container, landscapeSetup && styles.landscape]} showsVerticalScrollIndicator={false}>
      {webLayout && <Animated.View testID="hourglass-stage"
        style={[styles.webStage, landscapeSetup && { paddingBottom: 90 + insets.bottom }, animatedContainerStyle]}>
        <TimerDial size={dialSize} time={timeString} total={totalSet} remaining={remaining} phase={phase}
          deadline={deadline} pausedMs={pausedMs} reducedMotion={reducedMotion} />
      </Animated.View>}
      {/* Configuration */}
      {!isRunning && !isPaused && !isAlarming && (
        <View style={[styles.configSection, landscapeSetup && { width: pickerWidth }]}>
          <View key={presetRevision} style={styles.pickersRow}>
            {webLayout && <View pointerEvents="none" style={styles.webBand} />}
            <WheelPicker title="MIN" value={minutes} onChange={setMinutes} />
            <Text style={styles.colon}>:</Text>
            <WheelPicker title="SEC" value={seconds} onChange={setSeconds} />
          </View>
          
          <View style={styles.presetsRow}>
            {PRESETS.map(preset => {
              const active = totalSet === preset.seconds;
              return (
                <Pressable
                  key={preset.label}
                  testID={`hourglass-preset-${preset.label}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setPreset(preset.seconds)}
                  style={[styles.presetBtn, active ? styles.presetBtnActive : styles.presetBtnInactive]}
                >
                  <Text style={[styles.presetText, active ? styles.presetTextActive : styles.presetTextInactive]}>
                    {webLayout ? preset.label.replace('min', ' min') : preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {!webLayout && <>
      <View style={{ flex: 1 }} />

      {/* Timer Display */}
      <Animated.View testID="hourglass-stage" style={[styles.timerDisplay, compact && { paddingVertical: 12, gap: 8 }, animatedContainerStyle]}>
        <Text testID="hourglass-timer-text" style={[styles.timeText, compact && { fontSize: 44 }, isAlarming ? { color: Colors.red } : { color: '#007AFF' }]}>
          {timeString}
        </Text>

        <View style={[styles.hourglassWrapper, compact && { width: 76, height: 96 }]}>
          <Image 
            source={HOURGLASS_IMG} 
            style={{ width: '100%', height: '100%' }} 
            contentFit="contain" 
          />
        </View>
      </Animated.View>

      <View style={{ flex: 1 }} />
      </>}

      {/* Controls */}
      <View style={[styles.controlsRow, landscapeSetup && styles.landscapeControls,
        { paddingBottom: Math.max(webLayout ? 16 : 28, insets.bottom + 12) }]}>
        {isAlarming ? (
          <ControlButton title="Stop" icon="stop.fill" colors={['#CC2E36', '#B2361C']} onPress={cancel} />
        ) : isRunning ? (
          <>
            <ControlButton title="Pause" foreground="#111522" icon="pause.fill" colors={[Colors.orange, Colors.yellow]} onPress={pause} />
            <ControlButton title="Cancel" icon="xmark" colors={['#565B70', '#414656']} onPress={cancel} />
          </>
        ) : isPaused ? (
          <>
            <ControlButton title="Resume" icon="play.fill" colors={['#1873D1', '#2156C5']} onPress={start} primary />
            <ControlButton title="Cancel" icon="xmark" colors={['#565B70', '#414656']} onPress={cancel} />
          </>
        ) : (
          <ControlButton title="Start" icon="play.fill" colors={['#1873D1', '#2156C5']} onPress={start} disabled={totalSet === 0} primary />
        )}
      </View>
    </ScrollView>
  );
}

const ControlButton = ({ title, icon, colors, onPress, disabled, foreground = 'white', primary }: {
  title: string; foreground?: string; icon: any; colors: readonly [string, string];
  onPress: () => void; disabled?: boolean; primary?: boolean;
}) => {
  const label = <>
    <IconSymbol name={icon} size={16} color={foreground} weight="heavy" />
    <Text style={[styles.controlBtnText, { color: foreground }]}>{title}</Text>
  </>;
  return (
    <Pressable
      testID={`hourglass-btn-${title.toLowerCase()}`}
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.controlBtnWrapper,
        { flex: 1 },
        web && primary && webPrimary,
        pressed && { opacity: 0.8 },
        disabled && { opacity: 0.5 }
      ]}
    >
      {web && primary
        ? <View style={[styles.controlBtn, webPrimary]}>{label}</View>
        : <LinearGradient colors={webLayout && primary ? ['#5020BF', '#6E48ED', '#623BD8'] : colors}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.controlBtn}>{label}</LinearGradient>}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 8,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  landscape: {
    flexDirection: 'row', alignItems: 'center', paddingTop: 0, minHeight: 254, maxWidth: 736,
  },
  landscapeControls: { position: 'absolute', left: 0, right: pickerWidth, bottom: 0 },
  configSection: {
    gap: webLayout ? 12 : 10,
    ...(webLayout && { paddingHorizontal: 16 }),
  },
  webStage: { flexGrow: 1, alignSelf: 'stretch', justifyContent: 'center', alignItems: 'center', paddingBottom: 16 },
  dial: { justifyContent: 'center', alignItems: 'center' },
  webBand: {
    position: 'absolute', left: 8, right: 8, bottom: 8 + ITEM_HEIGHT, height: ITEM_HEIGHT,
    backgroundColor: '#1F3B40', borderRadius: 12, borderWidth: 1, borderColor: '#367470',
  },
  pickersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    ...(webLayout && { ...WebDesign.panel, paddingVertical: 8 }),
  },
  colon: {
    fontSize: 34,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.5)',
    ...(webLayout && { color: WebDesign.success, marginTop: 18 }),
  },
  wheelContainer: {
    width: 100,
    ...(webLayout && { flex: 1 }),

    alignItems: 'center',
  },
  wheelFrame: { width: '100%', height: ITEM_HEIGHT * 3, overflow: 'hidden', borderRadius: 14 },
  selectionBand: {
    position: 'absolute', left: 0, right: 0, top: ITEM_HEIGHT, height: ITEM_HEIGHT,
    backgroundColor: '#20283A', borderRadius: 12,
  },
  wheelInactive: { color: '#969FB1', ...(webLayout && { fontSize: 22 }) },
  wheelTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 4,
    ...(webLayout && { color: '#C2CDE0', lineHeight: 14 }),
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheelItemText: {
    fontSize: 30,
    fontWeight: '900',
    color: webLayout ? WebDesign.success : 'white',
    fontVariant: ['tabular-nums'],
  },
  presetsRow: {
    paddingHorizontal: webLayout ? 0 : 12, flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center',
  },
  presetBtn: {
    minHeight: 44, minWidth: 48, flexGrow: 1, paddingHorizontal: 4, paddingVertical: 8,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    ...(webLayout && { minHeight: WebDesign.touchSize, paddingHorizontal: 2, borderRadius: 28 }),
  },
  presetBtnActive: {
    backgroundColor: webLayout ? '#191A32' : 'white',
    borderColor: webLayout ? WebDesign.success : 'white',
  },
  presetBtnInactive: {
    backgroundColor: webLayout ? '#191A32' : 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  presetText: {
    fontSize: 13,
    fontWeight: '900',
  },
  presetTextActive: {
    color: webLayout ? WebDesign.success : 'black',
  },
  presetTextInactive: {
    color: 'white',
  },
  timerDisplay: {
    paddingVertical: 24,
    alignItems: 'center',
    gap: 16,
  },
  timeText: {
    fontSize: 56,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  hourglassWrapper: {
    width: 160,
    height: 220,
  },
  hourglassShadow: {
    position: 'absolute',
    bottom: -10,
    width: 120,
    height: 20,
    borderRadius: 60,
    backgroundColor: 'rgba(50, 173, 230, 0.25)',
    alignSelf: 'center',
    shadowColor: Colors.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 5,
    zIndex: -1,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 28,
    ...(webLayout && { paddingHorizontal: 16, paddingTop: WebDesign.actionGap }),
  },
  controlBtnWrapper: {
    borderRadius: webLayout ? 16 : 999,
    shadowColor: 'black', // Handled partially by LinearGradient on iOS, but let's add simple shadow
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  controlBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 999,
    gap: 10,
    ...(webLayout && { borderRadius: 16, minHeight: 54 }),
  },
  controlBtnText: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '900',
  },
});
