import { Colors } from '@/src/theme/Colors';
import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, useWindowDimensions } from 'react-native';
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

// Using the same single static hourglass image as the iOS version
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
const ITEM_HEIGHT = 44;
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
    const next = Math.max(0, Math.min(59, index));
    ref.current?.scrollTo({ y: next * ITEM_HEIGHT, animated: false });
    if (value !== next) onChange(next);
  };
  return (
    <View style={styles.wheelContainer}>
      <Text style={styles.wheelTitle}>{title}</Text>
      <View style={styles.wheelFrame}>
        <View style={styles.selectionBand} pointerEvents="none" />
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

export default function HourglassToolScreen() {
  const toolAudio = useToolAudio('hourglass');
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const compact = height < 700;
  const [minutes, setMinutes] = useState(1);
  const [seconds, setSeconds] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'running' | 'paused' | 'finished'>('setup');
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

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Configuration */}
      {!isRunning && !isPaused && !isAlarming && (
        <View style={styles.configSection}>
          <View key={presetRevision} style={styles.pickersRow}>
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
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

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

      {/* Controls */}
      <View style={[styles.controlsRow, { paddingBottom: Math.max(28, insets.bottom + 12) }]}>
        {isAlarming ? (
          <ControlButton title="Stop" icon="stop.fill" colors={['#CC2E36', '#B2361C']} onPress={cancel} />
        ) : isRunning ? (
          <>
            <ControlButton title="Pause" foreground="#111522" icon="pause.fill" colors={[Colors.orange, Colors.yellow]} onPress={pause} />
            <ControlButton title="Cancel" icon="xmark" colors={['#565B70', '#414656']} onPress={cancel} />
          </>
        ) : isPaused ? (
          <>
            <ControlButton title="Resume" icon="play.fill" colors={['#1873D1', '#2156C5']} onPress={start} />
            <ControlButton title="Cancel" icon="xmark" colors={['#565B70', '#414656']} onPress={cancel} />
          </>
        ) : (
          <ControlButton title="Start" icon="play.fill" colors={['#1873D1', '#2156C5']} onPress={start} disabled={totalSet === 0} />
        )}
      </View>
    </ScrollView>
  );
}

const ControlButton = ({ title, icon, colors, onPress, disabled, foreground = 'white' }: { title: string, foreground?: string, icon: any, colors: readonly [string, string], onPress: () => void, disabled?: boolean }) => (
  <Pressable
    testID={`hourglass-btn-${title.toLowerCase()}`}
    accessibilityRole="button"
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.controlBtnWrapper,
      { flex: 1 },
      pressed && { opacity: 0.8 },
      disabled && { opacity: 0.5 }
    ]}
  >
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.controlBtn}>
      <IconSymbol name={icon} size={16} color={foreground} weight="heavy" />
      <Text style={[styles.controlBtnText, { color: foreground }]}>{title}</Text>
    </LinearGradient>
  </Pressable>
);

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingTop: 8,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  configSection: {
    gap: 10,
  },
  pickersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  colon: {
    fontSize: 34,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.5)',
  },
  wheelContainer: {
    width: 100,

    alignItems: 'center',
  },
  wheelFrame: { width: '100%', height: ITEM_HEIGHT * 3, overflow: 'hidden', borderRadius: 14 },
  selectionBand: {
    position: 'absolute', left: 0, right: 0, top: ITEM_HEIGHT, height: ITEM_HEIGHT,
    backgroundColor: '#20283A', borderRadius: 12,
  },
  wheelInactive: { color: '#969FB1' },
  wheelTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 4,
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wheelItemText: {
    fontSize: 30,
    fontWeight: '900',
    color: 'white',
    fontVariant: ['tabular-nums'],
  },
  presetsRow: {
    paddingHorizontal: 12, flexDirection: 'row', gap: 6, flexWrap: 'wrap', justifyContent: 'center',
  },
  presetBtn: {
    minHeight: 44, minWidth: 48, flexGrow: 1, paddingHorizontal: 4, paddingVertical: 8,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
  },
  presetBtnActive: {
    backgroundColor: 'white',
    borderColor: 'white',
  },
  presetBtnInactive: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  presetText: {
    fontSize: 13,
    fontWeight: '900',
  },
  presetTextActive: {
    color: 'black',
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
  },
  controlBtnWrapper: {
    borderRadius: 999,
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
  },
  controlBtnText: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '900',
  },
});
