import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '@/src/theme/Colors';
import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  Keyboard,
  useWindowDimensions,
  Platform,
} from 'react-native';
import Svg, { Path, G, Circle, Text as SvgText, Defs, RadialGradient, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/src/utils/preferredHaptics';
import { EntryError, RemoveEntry } from '@/src/components/tools/EntryControls';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
  cancelAnimation,
  useAnimatedReaction,
  useReducedMotion,
} from 'react-native-reanimated';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { useFocusEffect } from 'expo-router';
import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { WebDesign } from '@/src/theme/WebDesign';
import { HorizontalStrip } from '@/src/components/HorizontalStrip';
import { WheelDial, arcPath, polarToCartesian, wheelFinish, numberedSlices } from '@/src/components/tools/WheelDial';
import { randomIndex } from '@/src/utils/toss';

const SLICE_COLORS = [
  '#8064E8',
  '#249A9D',
  '#FF2D55',
  Colors.green,
  '#AF52DE',
  Colors.yellow,
  Colors.blue,
  '#FF6B35',
  '#34C759',
  '#5AC8FA',
  '#FF9500',
  '#BF5AF2',
];

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 24;
const MAX_LABEL_LEN = 24;

const webLayout = Platform.OS === 'web' || Platform.OS === 'android' || Platform.OS === 'ios';

const fitLabel = (label: string, sliceCount: number) => {
  const max = sliceCount > 16 ? 6 : sliceCount > 10 ? 9 : sliceCount > 6 ? 14 : MAX_LABEL_LEN;
  if (label.length <= max) return label;
  return label.slice(0, Math.max(1, max - 1)) + '…';
};

export default function WheelToolScreen() {
  const toolAudio = useToolAudio('wheel');
  const insets = useSafeAreaInsets();
  const { width: screenW, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const wheelSize = Math.min((screenW > 0 ? screenW : 390) - 40, 360);
  const radius = wheelSize / 2;

  const [error, setError] = useState('');
  const [options, setOptions] = useState<string[]>(['Truth', 'Dare']);
  const [draft, setDraft] = useState<string>('');
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [lastDraw, setLastDraw] = useState<string[]>([]);
  const [removeAfterSpin, setRemoveAfterSpin] = useState<boolean>(false);

  const rotation = useSharedValue<number>(0);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const spinGeneration = useRef(0);
  const spinningRef = useRef(false);
  useFocusEffect(useCallback(() => () => {
    spinGeneration.current++;
    spinningRef.current = false;
    cancelAnimation(rotation);
    setIsSpinning(false);
  }, [rotation]));

  const sliceAngle = options.length > 0 ? 360 / options.length : 360;

  const slices = useMemo(() => {
    return options.map((label, i) => {
      const startA = i * sliceAngle;
      const endA = (i + 1) * sliceAngle;
      const midA = (startA + endA) / 2;
      const color = SLICE_COLORS[i % SLICE_COLORS.length];
      return { label, startA, endA, midA, color, index: i };
    });
  }, [options, sliceAngle]);

  const addOption = () => {
    if (spinningRef.current) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed.length > MAX_LABEL_LEN) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(`Use at most ${MAX_LABEL_LEN} characters.`);
      return;
    }
    if (options.length >= MAX_OPTIONS) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError(`You can have up to ${MAX_OPTIONS} options.`);
      return;
    }
    if (options.some((o) => o.toLowerCase() === trimmed.toLowerCase())) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError('That option is already on the wheel.');
      return;
    }
    setError('');
    setOptions([...options, trimmed]);
    setDraft('');
    setWinner(null);
    if (webLayout) rotation.set(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const removeOption = (name: string) => {
    if (spinningRef.current || options.length <= MIN_OPTIONS) return;
    setError('');
    setOptions(prev => prev.length > MIN_OPTIONS ? prev.filter(option => option !== name) : prev);
    setWinner(null);
    if (webLayout) rotation.set(0);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const onSpinComplete = (finalRotation: number, generation: number) => {
    if (generation !== spinGeneration.current || !spinningRef.current) return;
    spinningRef.current = false;
    setIsSpinning(false);
    const normalized = ((finalRotation % 360) + 360) % 360;
    // The shared dial centers its first sector at 12. The fallback wheel starts with an edge there.
    const pointerAngle = (360 - normalized) % 360;
    const winnerIndex = (webLayout ? Math.round(pointerAngle / sliceAngle) : Math.floor(pointerAngle / sliceAngle)) % options.length;
    const result = options[winnerIndex] ?? options[0];
    if (webLayout) setLastDraw(options);
    setWinner(result);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toolAudio.finish();
    if (removeAfterSpin) {
      // Labels are unique and immutable, so they are stable identities. Commit
      // the result and the next roster together, before another tap or edit.
      setOptions(prev => prev.length > MIN_OPTIONS ? prev.filter(option => option !== result) : prev);
    }
  };

  const onPointerTick = () => {
    if (!spinningRef.current) return;
    toolAudio.tick();
  };

  const spin = () => {
    if (spinningRef.current || options.length < MIN_OPTIONS) return;
    spinningRef.current = true;
    const generation = ++spinGeneration.current;
    setError('');
    Keyboard.dismiss();
    setWinner(null);
    setIsSpinning(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const totalDuration = webLayout ? 5000 : 13000;
    toolAudio.begin(totalDuration);
    cancelAnimation(rotation);

    // The shared dial lands at the center of a uniformly selected sector.
    const finalTarget = webLayout
      ? (Math.floor(rotation.value / 360) + 7) * 360 - randomIndex(options.length) * sliceAngle
      : rotation.value + (8 + Math.random() * 3) * 360 + Math.random() * 360;
    if (webLayout && reducedMotion) {
      rotation.set(finalTarget);
      onSpinComplete(finalTarget, generation);
      return;
    }

    rotation.set(withTiming(
      finalTarget,
      {
        duration: totalDuration,
        easing: Easing.out(Easing.poly(4)),
      },
      (finished) => {
        if (finished) {
          runOnJS(onSpinComplete)(finalTarget, generation);
        }
      },
    ));
  };

  const wheelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  // 24 fixed rim detents give a natural ratchet even with only two options.
  useAnimatedReaction(
    () => Math.floor(rotation.value / 15),
    (detent, previous) => { if (previous !== null && detent !== previous) runOnJS(onPointerTick)(); },
    [],
  );

  const fontSize = options.length > 16 ? 9 : options.length > 10 ? 11 : options.length > 6 ? 12 : 14;
  const labelRadius = radius * 0.62;

  const spinAction = (
    <Pressable
      testID="wheel-spin-btn"
      accessibilityRole="button"
      onPress={spin}
      disabled={isSpinning || options.length < MIN_OPTIONS}
      style={({ pressed }) => [
        webLayout ? webStyles.actionWrap : styles.spinBtnWrap,
        pressed && { opacity: 0.85 },
        (isSpinning || options.length < MIN_OPTIONS) && { opacity: 0.55 },
      ]}
    >
      <LinearGradient
        colors={webLayout ? [WebDesign.primary, '#6035C6'] : ['#8064E8', '#5258C8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.spinBtn, webLayout && webStyles.action]}
      >
        <IconSymbol name="arrow.triangle.2.circlepath" size={18} color="white" weight="heavy" />
        <Text style={[styles.spinBtnText, webLayout && { fontSize: 17 }]}>{isSpinning ? 'Spinning…' : 'Spin the wheel'}</Text>
      </LinearGradient>
    </Pressable>
  );

  const toggle = (
    <Pressable
      testID="wheel-remove-winner"
      accessibilityRole="switch"
      accessibilityState={{ checked: removeAfterSpin }}
      onPress={() => {
        if (spinningRef.current) return;
        setRemoveAfterSpin((v) => !v);
        Haptics.selectionAsync();
      }}
      disabled={isSpinning}
      style={({ pressed }) => [styles.toggleRow, webLayout && webStyles.toggle, pressed && { opacity: 0.8 }]}
    >
      {webLayout ? (
        <View style={[webStyles.track, removeAfterSpin && { backgroundColor: WebDesign.primary, alignItems: 'flex-end' }]}>
          <View style={webStyles.knob} />
        </View>
      ) : <View style={[styles.toggleBox, removeAfterSpin && styles.toggleBoxOn]}>
        {removeAfterSpin ? (
          <IconSymbol name="checkmark" size={12} color="white" weight="black" />
        ) : null}
      </View>}
      <View style={styles.toggleTextWrap}>
        <Text style={[styles.toggleTitle, webLayout && { fontSize: 15 }]}>Remove winner after spin</Text>
        <Text style={[styles.toggleSub, webLayout && webStyles.helper]}>
          {webLayout ? 'The last two options stay.' : 'The last two options stay on the wheel.'}
        </Text>
      </View>
    </Pressable>
  );

  const editor = (
    <>
      <View style={[styles.inputRow, webLayout && { paddingHorizontal: 0 }]}>
        <View style={[styles.inputContainer, webLayout && webStyles.input]}>
          <TextInput
            ref={inputRef}
            testID="wheel-option-input"
            style={styles.input}
            placeholder="Add an option"
            placeholderTextColor={webLayout ? '#AAB8CD' : 'rgba(255,255,255,0.4)'}
            value={draft}
            onChangeText={value => { setDraft(value); setError(''); }}
            accessibilityLabel="Wheel option"
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={addOption}
            blurOnSubmit={false}
            maxLength={MAX_LABEL_LEN}
            editable={!isSpinning}
          />
        </View>
        <Pressable
          testID="wheel-add-option-btn"
          accessibilityLabel="Add wheel option"
          accessibilityRole="button"
          onPress={addOption}
          disabled={!draft.trim() || isSpinning}
          style={({ pressed }) => [
            styles.addButton, webLayout && webStyles.add,
            pressed && { opacity: 0.8 },
            (!draft.trim() || isSpinning) && { opacity: 0.5 },
          ]}
        >
          <IconSymbol name="plus" size={webLayout ? 20 : 16} color="white" weight="black" />
        </Pressable>
      </View>

      <EntryError message={error} />
    </>
  );

  // A removed winner stays on the displayed dial until the next spin or edit.
  // The editable roster already reflects the removal, and keeps its dial numbers.
  const face = webLayout && winner ? lastDraw : options;
  const chips = options.map((opt, i) => {
    const position = face.indexOf(opt);
    const color = webLayout ? wheelFinish(position)[0] : SLICE_COLORS[i % SLICE_COLORS.length];
    return (
      <View
        key={opt}
        testID={`wheel-option-item-${i}`}
        style={[styles.chip, webLayout ? webStyles.chip : { borderColor: `${color}66`, backgroundColor: `${color}1F` }]}
      >
        <View style={[styles.chipDot, webLayout && webStyles.dot, { backgroundColor: color }]} />
        <Text style={[styles.chipText, webLayout && webStyles.chipText]} numberOfLines={1}>
          {webLayout && numberedSlices(face.length) ? `${position + 1} · ${opt}` : opt}
        </Text>
        <RemoveEntry testID={`wheel-remove-option-${i}`} name={opt}
          disabled={isSpinning || options.length <= MIN_OPTIONS} onRemove={() => removeOption(opt)} />
      </View>
    );
  });

  if (webLayout) {
    const wide = screenW >= 540 && height < 590;
    const compact = height < 690;
    const bottom = Math.max(compact ? 8 : 28, insets.bottom + 8);
    const width = screenW || 390;
    const dialSize = Math.floor(wide
      ? Math.min(360, (width - 52) * .46, Math.max(156, height - 152 - insets.top - bottom))
      : Math.min(410, width - 32, Math.max(176, height - (compact ? 360 : 396) - insets.top - bottom)));
    const entries = (
      <>
        {editor}
        <HorizontalStrip id="wheel-options" label="options" style={webStyles.strip} contentContainerStyle={webStyles.chips}>
          {chips}
        </HorizontalStrip>
      </>
    );
    return (
      <ScrollView style={webStyles.screen} contentContainerStyle={[webStyles.content, { paddingBottom: bottom }, wide && webStyles.wide]}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {!wide && entries}
        <View style={[webStyles.play, wide && { flexGrow: 0, flexShrink: 0, width: dialSize }]}>
          <WheelDial options={face} size={dialSize} rotation={rotation} spinning={isSpinning} winner={winner} onSpin={spin} />
          <View style={webStyles.outcome} testID={winner ? `wheel-selected-${face.indexOf(winner)}` : undefined}>
            {winner && <IconSymbol name="checkmark.circle.fill" size={20} color={WebDesign.success} />}
            <Text accessibilityLiveRegion="polite" testID="wheel-result-value"
              style={[webStyles.status, winner && webStyles.winner]}>{winner ?? (isSpinning ? 'Spinning…' : `${options.length} options`)}</Text>
          </View>
        </View>
        <View style={wide && webStyles.column}>
          {wide && entries}
          {toggle}
          {spinAction}
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1 }}>
    <AppBackgroundView />
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={[styles.container, { paddingBottom: Math.max(32, insets.bottom + 16) }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.intro}>
        <Text style={styles.eyebrow}>THE DECISION WHEEL</Text>
        <Text style={styles.introTitle}>Leave it to chance.</Text>
        <Text style={styles.introHint}>Add your options. Give it a spin.</Text>
      </View>
      {/* Wheel */}
      <View style={styles.wheelArea}>
        <View testID="wheel-stage" style={[styles.wheelWrap, { width: wheelSize, height: wheelSize }]}>
          <Animated.View style={[{ width: wheelSize, height: wheelSize }, wheelAnimatedStyle]}>
            <Svg width={wheelSize} height={wheelSize} viewBox={`0 0 ${wheelSize} ${wheelSize}`}>
              <Defs>
                <RadialGradient id="sheen" cx="50%" cy="50%" r="55%">
                  <Stop offset="0%" stopColor="white" stopOpacity={0.22} />
                  <Stop offset="55%" stopColor="white" stopOpacity={0.04} />
                  <Stop offset="100%" stopColor="black" stopOpacity={0.18} />
                </RadialGradient>
                <RadialGradient id="rim" cx="50%" cy="50%" r="50%">
                  <Stop offset="88%" stopColor="#1B1D24" stopOpacity={1} />
                  <Stop offset="100%" stopColor="#0A0B0F" stopOpacity={1} />
                </RadialGradient>
              </Defs>
              <G>
                {/* outer dark rim */}
                <Circle cx={radius} cy={radius} r={radius - 1} fill="url(#rim)" />
                {slices.map((s) => (
                  <Path
                    key={s.index}
                    d={arcPath(radius, radius, radius - 14, s.startA, s.endA)}
                    fill={s.color}
                    stroke="rgba(0,0,0,0.35)"
                    strokeWidth={1.2}
                  />
                ))}
                {/* sheen overlay over slices */}
                <Circle cx={radius} cy={radius} r={radius - 14} fill="url(#sheen)" />
                {/* labels */}
                {slices.map((s) => {
                  const pos = polarToCartesian(radius, radius, labelRadius, s.midA);
                  return (
                    <SvgText
                      key={`l-${s.index}`}
                      x={pos.x}
                      y={pos.y}
                      fill="white"
                      fontSize={fontSize}
                      fontWeight="600"
                      fontFamily="Viral-Bold"
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      transform={`rotate(${s.midA > 180 ? s.midA - 270 : s.midA - 90} ${pos.x} ${pos.y})`}
                    >
                      {fitLabel(s.label, options.length)}
                    </SvgText>
                  );
                })}
                {/* inner divider ring between slices and rim */}
                <Circle
                  cx={radius}
                  cy={radius}
                  r={radius - 13}
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth={1.5}
                  fill="none"
                />
                {/* pegs around the rim — one per slice boundary, gives the wheel its real-world look */}
                {Array.from({ length: 24 }, (_, index) => {
                  const peg = polarToCartesian(radius, radius, radius - 7, index * 15);
                  return (
                    <Circle
                      key={`peg-${index}`}
                      cx={peg.x}
                      cy={peg.y}
                      r={1.5}
                      fill="rgba(255,255,255,0.65)"
                      stroke="rgba(0,0,0,0.45)"
                      strokeWidth={0.6}
                    />
                  );
                })}
                {/* outer highlight ring */}
                <Circle
                  cx={radius}
                  cy={radius}
                  r={radius - 1.5}
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth={1}
                  fill="none"
                />
              </G>
            </Svg>
          </Animated.View>

          {/* Center hub — fixed axle, doesn't rotate with the wheel */}
          <View style={[styles.hubOuter, { left: radius - 32, top: radius - 32 }]} pointerEvents="none">
            <LinearGradient
              colors={['#2A2D36', '#0F1014']}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.hubInner}>
              <LinearGradient
                colors={['#393052', '#181422']}
                start={{ x: 0.2, y: 0 }}
                end={{ x: 0.8, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
            </View>
          </View>

          {/* Pointer — marker pin: rounded body up top, sharp triangle tip pointing down into the wheel */}
          <View testID="wheel-pointer" style={[styles.pointerWrap, { left: radius - 20 }]} pointerEvents="none">
            <View style={styles.pointerTip} />
          </View>
        </View>

        {/* Result */}
        <View style={styles.resultArea}>
          <Text style={styles.resultLabel}>{isSpinning ? 'SPINNING…' : winner ? 'THE WHEEL CHOSE' : 'READY WHEN YOU ARE'}</Text>
          <Text accessibilityLiveRegion="polite" testID="wheel-result-value" style={[styles.resultValue, isSpinning && { opacity: 0.4 }]} numberOfLines={1}>
            {winner ?? (isSpinning ? 'Finding your pick…' : `${options.length} possibilities`)}
          </Text>
          <Text style={styles.hintText}>The pointer makes the final call.</Text>
        </View>
      </View>

      {spinAction}
      {toggle}
      {editor}
      {/* Counter */}
      <View style={styles.counterRow}>
        <Text style={styles.counterText}>
          {options.length} option{options.length === 1 ? '' : 's'}
        </Text>
        {options.length >= MAX_OPTIONS ? (
          <Text style={styles.counterMax}>Max</Text>
        ) : null}
      </View>

      <View style={styles.chipsWrap}>{chips}</View>
    </ScrollView>
    </View>
  );
}

const webStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#090911' },
  content: {
    flexGrow: 1, width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 16, paddingTop: 8,
  },
  wide: { maxWidth: 880, flexDirection: 'row', alignItems: 'center', gap: 20 },
  column: { flex: 1, minWidth: 0 },
  input: { height: WebDesign.touchSize, borderRadius: 14, minWidth: 0 },
  add: { width: WebDesign.touchSize, height: WebDesign.touchSize, backgroundColor: WebDesign.primary, borderRadius: 14 },
  strip: { marginTop: 8 },
  chips: { gap: 8 },
  chip: { borderColor: '#393D54', backgroundColor: '#171927', borderRadius: 22, paddingLeft: 14, gap: 6 },
  dot: { width: 12, height: 12, borderWidth: 1, borderColor: '#FFFFFF55' },
  chipText: { fontSize: 14, maxWidth: 140 },
  play: { flexGrow: 1, paddingTop: 16, alignItems: 'center', justifyContent: 'center' },
  outcome: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  status: { ...WebDesign.numbers, color: '#C2CDE0', textAlign: 'center', fontSize: 16, fontWeight: '600', flexShrink: 1 },
  winner: { color: WebDesign.success, fontSize: 20, fontFamily: 'Viral-Bold' },
  toggle: {
    minHeight: WebDesign.touchSize, flexDirection: 'row-reverse', paddingHorizontal: 4, marginBottom: WebDesign.actionGap,
  },
  track: { width: 48, height: 28, padding: 3, borderRadius: 14, backgroundColor: '#50536D' },
  knob: { width: 22, height: 22, borderRadius: 11, backgroundColor: 'white' },
  helper: { fontSize: 13, color: '#AAB8CD', marginTop: 2 },
  actionWrap: { width: '100%', borderRadius: 16, overflow: 'hidden' },
  action: { height: 54, paddingVertical: 0, borderRadius: 16 },
});

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  container: {
    paddingTop: 20,
    paddingBottom: 32,
    alignItems: 'center',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },
  intro: { width: '100%', paddingHorizontal: 24, marginBottom: 24 },
  eyebrow: { color: '#B6A4EF', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  introTitle: { color: '#FFFFFF', fontFamily: 'Viral-Bold', fontSize: 26, marginTop: 6 },
  introHint: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 6 },
  wheelArea: {
    alignItems: 'center',
    width: '100%',
  },
  wheelWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.45,
        shadowRadius: 20,
      },
      android: { elevation: 14 },
      default: {},
    }),
  },
  hubOuter: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.6)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.55,
        shadowRadius: 8,
      },
      android: { elevation: 12 },
      default: {},
    }),
  },
  hubInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  pointerWrap: {
    position: 'absolute',
    top: -5,
    width: 40,
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.55,
        shadowRadius: 8,
      },
      android: { elevation: 14 },
      default: {},
    }),
  },
  pointerTip: {
    marginTop: -2,
    width: 0,
    height: 0,
    borderLeftWidth: 20,
    borderRightWidth: 20,
    borderTopWidth: 36,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: 'white',
  },
  resultArea: {
    marginTop: 18,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  resultLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2.2,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 4,
  },
  hintText: {
    marginTop: 10,
    fontSize: 11,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.45)',
    textAlign: 'center',
    letterSpacing: 0.3,
    maxWidth: 320,
    paddingHorizontal: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    width: '100%',
    marginBottom: 14,
  },
  toggleBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBoxOn: {
    backgroundColor: Colors.blue,
    borderColor: Colors.blue,
  },
  toggleTextWrap: {
    flex: 1,
  },
  toggleTitle: {
    color: 'white',
    fontSize: 13,
    fontWeight: '800',
  },
  toggleSub: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  resultValue: {
    fontSize: 24,
    fontFamily: 'Viral-Bold',
    fontWeight: '600',
    color: '#E5DDFF',
    textShadowColor: 'rgba(90, 200, 250, 0.5)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 16,
    maxWidth: 320,
    textAlign: 'center',
  },
  spinBtnWrap: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 18,
    marginBottom: 18,
  },
  spinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 30,
    gap: 10,
  },
  spinBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '900',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    width: '100%',
  },
  inputContainer: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
  },
  input: {
    color: 'white',
    fontSize: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  addButton: {
    width: 44,
    height: 44,
    backgroundColor: Colors.blue,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  counterRow: {
    width: '100%',
    paddingHorizontal: 18,
    marginTop: 12,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  counterText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  counterMax: {
    color: Colors.orange,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 16,
    width: '100%',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 12,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '100%',
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
    maxWidth: 160,
  },
});
