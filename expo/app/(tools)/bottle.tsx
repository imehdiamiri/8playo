import { Colors } from '@/src/theme/Colors';
import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  useWindowDimensions,
  Keyboard,
  Platform,
  Pressable,
} from 'react-native';
import { WebDesign } from '@/src/theme/WebDesign';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/src/utils/preferredHaptics';
import { EntryError, RemoveEntry } from '@/src/components/tools/EntryControls';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  runOnJS,
  useAnimatedReaction,
  cancelAnimation,
} from 'react-native-reanimated';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { CurrentTurnPill, BeerBottleView } from '@/src/components/games/SharedGameComponents';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { useFocusEffect } from 'expo-router';
import { FriendSuggestions } from '@/src/components/FriendSuggestions';
import { HorizontalStrip } from '@/src/components/HorizontalStrip';

const webLayout = Platform.OS === 'web' || Platform.OS === 'android' || Platform.OS === 'ios';

// Fit the full rotating bottle (including its corners) inside the name ring.
// The chord between neighbors must also clear the diagonal of a label.
function bottleRing(size: number, count: number) {
  const sin = Math.sin(Math.PI / Math.max(2, count));
  const numbered = (size - 72) * sin < 84;
  const dots = numbered && (size - 32) * sin < 48;
  const width = dots ? 10 : numbered ? 32 : Math.min(96, Math.floor(size * 0.24));
  const height = dots ? 10 : 32;
  const radius = (size - width) / 2;
  const clearRadius = radius - Math.hypot(width, height) / 2 - 8;
  // BeerBottleView's aspect ratio is 1:2.4.
  const bottleWidth = Math.min(size * 0.23, 2 * clearRadius / Math.hypot(1, 2.4));
  return { numbered, dots, width, height, radius, bottleWidth };
}

export default function BottleToolScreen() {
  const toolAudio = useToolAudio('bottle');
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height } = useWindowDimensions();
  const compact = webLayout && height < 800;
  const [noNames, setNoNames] = useState(false);
  const [freeSize, setFreeSize] = useState(0);
  const [names, setNames] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const spinId = useRef(0);
  const locked = useRef(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const bottleAngle = useSharedValue(0);
  const needsNames = webLayout && !noNames && names.length < 2;
  const chooseMode = (next: boolean) => {
    if (locked.current || next === noNames) return;
    Keyboard.dismiss();
    setError('');
    setSelectedIndex(null);
    bottleAngle.set(0);
    setNoNames(next);
    Haptics.selectionAsync();
  };
  const onRotationTick = () => toolAudio.tick();
  useAnimatedReaction(() => Math.floor(bottleAngle.value / 90), (value, previous) => {
    if (previous !== null && value !== previous) runOnJS(onRotationTick)();
  }, []);
  useFocusEffect(useCallback(() => () => {
    spinId.current++;
    locked.current = false;
    cancelAnimation(bottleAngle);
    setIsSpinning(false);
  }, [bottleAngle]));

  const addName = (value: string) => {
    const name = value.trim();
    if (!name || locked.current) return;
    if (names.some(existing => existing.toLowerCase() === name.toLowerCase())) {
      setError('That name is already in the list. Try a nickname.');
      return;
    }
    setSelectedIndex(null);
    setError('');
    setNames([...names, name]);
    if (value === draft) setDraft('');
    Haptics.selectionAsync();
    Keyboard.dismiss();
  };

  const removeName = (name: string) => {
    if (locked.current) return;
    setNames(prev => prev.filter(n => n !== name));
    setSelectedIndex(null);
    setError('');
  };

  const onSpinDone = useCallback((target: number, hasNames: boolean, generation: number) => {
    if (generation !== spinId.current || !locked.current) return;
    locked.current = false;
    if (hasNames) setSelectedIndex(target);
    setIsSpinning(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toolAudio.finish();
  }, [toolAudio]);

  const spin = useCallback(() => {
    if (locked.current || needsNames) return;
    const generation = ++spinId.current;
    locked.current = true;
    setError('');
    Keyboard.dismiss();
    setIsSpinning(true);
    setSelectedIndex(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toolAudio.begin(8000);

    const hasNames = !noNames && names.length > 0;
    const target = hasNames ? Math.floor(Math.random() * names.length) : 0;
    const perSlice = hasNames ? 360 / names.length : 0;
    const baseRotations = (Math.floor(Math.random() * 5) + 10) * 360;
    const targetAngle = perSlice * target;
    const jitter = hasNames
      ? Math.random() * perSlice * 0.5 - perSlice * 0.25
      : Math.random() * 360;

    const normalized = bottleAngle.value % 360;
    const nextAngle = bottleAngle.value - normalized + baseRotations + targetAngle + jitter;

    bottleAngle.set(withTiming(nextAngle, {
      duration: 8000,
      easing: Easing.bezier(0.15, 0.45, 0.2, 1.0),
    }, finished => { if (finished) runOnJS(onSpinDone)(target, hasNames, generation); }));
  }, [noNames, needsNames, names.length, bottleAngle, onSpinDone, toolAudio]);

  const viewport = screenWidth > 0 ? screenWidth : 390;
  const bottleSize = webLayout
    ? Math.min(viewport - 16, 448, Math.max(208, height - (compact ? 344 : 464) - insets.bottom - insets.top))
    : Math.min(viewport * 0.85, 360);
  const ring = bottleRing(bottleSize, names.length);
  const radius = webLayout ? ring.radius : bottleSize / 2 - 44;

  const bottleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${bottleAngle.value}deg` }],
  }));
  const suggestions = (
    <View style={webLayout && { paddingHorizontal: 16 }} pointerEvents={isSpinning ? 'none' : 'auto'}>
      <FriendSuggestions existingNames={names} onSelectFriend={addName} />
    </View>
  );

  const spinButton = (
    <View style={[styles.bottomArea, { paddingBottom: compact ? insets.bottom + 8 : Math.max(28, insets.bottom + 12) }]}>
      <TouchableOpacity
        testID="bottle-spin-btn"
        accessibilityRole="button"
        onPress={spin}
        disabled={isSpinning || needsNames}
        activeOpacity={0.8}
        style={[styles.spinButtonWrapper, (isSpinning || needsNames) && { opacity: 0.6 }]}
      >
        <LinearGradient
          colors={webLayout ? [WebDesign.primary, '#6035C6'] : ['#FF2D55', '#AF52DE']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.spinButton}
        >
          <IconSymbol name="arrow.triangle.2.circlepath" size={18} color="white" />
          <Text style={styles.spinButtonText}>{isSpinning ? 'Spinning...' : 'Spin'}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      {webLayout && (
        <View style={styles.modeBar}>
          {[false, true].map(free => (
            <TouchableOpacity key={String(free)} accessibilityRole="button" disabled={isSpinning}
              testID={free ? 'bottle-no-names' : 'bottle-with-names'}
              accessibilityState={{ selected: free === noNames, disabled: isSpinning }}
              onPress={() => chooseMode(free)} style={[styles.mode, free === noNames && styles.activeMode]}>
              <IconSymbol name={free ? 'scope' : 'person.2.fill'} size={19} color={free === noNames ? '#FFFFFF' : '#AAB8CD'} />
              <Text style={[styles.modeText, free === noNames && { color: '#FFFFFF' }]}>{free ? 'No names' : 'With names'}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {noNames ? (
        <View style={[styles.content, { flex: 1 }]}>
          <View style={styles.spinArea} onLayout={({ nativeEvent: { layout } }) =>
            setFreeSize(Math.max(0, Math.min(layout.width, layout.height) - 16))}>
            {freeSize > 0 && (
              <Pressable testID="bottle-free-area" accessibilityRole="button" accessibilityLabel="Spin the bottle"
                onPress={spin} disabled={isSpinning}
                style={[styles.wheelContainer, { width: freeSize, height: freeSize }]}>
                <View pointerEvents="none" style={[styles.webRing, { width: freeSize, height: freeSize }]} />
                <Animated.View pointerEvents="none" testID="bottle-free-rotor" style={[styles.bottleWrapper, bottleAnimatedStyle]}>
                  {/* The diagonal of a 1:2.4 bottle is 2.6 times its width. */}
                  <BeerBottleView width={freeSize / 2.6} />
                </Animated.View>
              </Pressable>
            )}
          </View>
          {spinButton}
        </View>
      ) : (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Input Row */}
      <View style={[styles.inputContainer, compact && { paddingTop: 8 }]}>
        <TextInput
          testID="bottle-name-input"
          style={styles.input}
          placeholder="Add a name"
          placeholderTextColor={webLayout ? '#AAB8CD' : 'rgba(255,255,255,0.3)'}
          value={draft}
          editable={!isSpinning}
          accessibilityLabel="Player name"
          onChangeText={value => { setError(''); setDraft(value); }}
          onSubmitEditing={() => addName(draft)}
          returnKeyType="done"
          autoCapitalize="words"
        />
        <TouchableOpacity
          testID="bottle-add-name-btn"
          accessibilityRole="button"
          style={[styles.addButton, !draft.trim() && { opacity: 0.4 }]}
          accessibilityLabel="Add player"
          onPress={() => addName(draft)}
          disabled={!draft.trim() || isSpinning}
          activeOpacity={0.7}
        >
          <IconSymbol name="plus" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <EntryError message={error} />
      {!compact && suggestions}

      {/* Name Chips */}
      {names.length > 0 && (
        <View style={[styles.chipsContainer, compact && { marginTop: 8 }]}>
          <HorizontalStrip id="bottle-names" label="players" contentContainerStyle={styles.chipsScroll}>
            {names.map((name, i) => (
              <View key={`${name}-${i}`} testID={`bottle-name-chip-${i}`} style={[
                styles.chip,
                selectedIndex === i && styles.chipSelected,
              ]}>
                <Text style={[
                  styles.chipText,
                  selectedIndex === i && styles.chipTextSelected,
                ]}>{webLayout && ring.numbered ? `${i + 1} · ${name}` : name}</Text>
                <RemoveEntry name={name} disabled={isSpinning} onRemove={() => removeName(name)}
                  testID={`bottle-remove-${i}`} selected={selectedIndex === i} />
              </View>
            ))}
          </HorizontalStrip>
        </View>
      )}

      {/* Spin Area */}
      <View style={[styles.spinArea, { minHeight: bottleSize + (compact ? 12 : 24) }]}>
        <View testID="bottle-stage" style={[styles.wheelContainer, { width: bottleSize, height: bottleSize }]}>
          {webLayout && names.length > 0 && <View pointerEvents="none" style={[styles.webRing, { width: radius * 2, height: radius * 2 }]} />}
          {/* Name Ring */}
          {names.length > 0 && names.map((name, index) => {
            const angle = (360 / names.length) * index - 90;
            const radians = (angle * Math.PI) / 180;
            const x = Math.cos(radians) * radius;
            const y = Math.sin(radians) * radius;
            const isSelected = selectedIndex === index;

            return (
              <Animated.View
                key={`ring-${index}`}
                style={[
                  styles.namePositioner,
                  { transform: [{ translateX: x }, { translateY: y }] },
                ]}
              >
                {webLayout ? (
                  <View testID={`bottle-label-${index}`} accessibilityLabel={name}
                    style={[styles.webLabel, { width: ring.width, height: ring.height }, isSelected && styles.webSelected]}>
                    {!ring.dots && <Text numberOfLines={1} style={[styles.webName, isSelected && styles.chipTextSelected]}>
                      {ring.numbered ? index + 1 : name}
                    </Text>}
                  </View>
                ) : isSelected ? (
                  <View testID="bottle-selected-pill">
                    <CurrentTurnPill playerName={name} accent={Colors.green} />
                  </View>
                ) : (
                  <Text style={styles.nameText} numberOfLines={1}>{name}</Text>
                )}
              </Animated.View>
            );
          })}

          {/* Bottle */}
          <Animated.View style={[styles.bottleWrapper, bottleAnimatedStyle]}>
            <BeerBottleView width={!webLayout ? bottleSize * 0.45 : names.length ? ring.bottleWidth : bottleSize * 0.35} />
          </Animated.View>
        </View>
      </View>

      {/* Empty hint */}
      {(names.length === 0 || needsNames) && (
        <Text style={[styles.emptyText, webLayout && { color: '#AAB8CD' }]}>{webLayout
          ? names.length ? 'Add one more name' : 'Add at least two names'
          : 'Add names to spin the bottle'}</Text>
      )}
      {webLayout && !needsNames && (!compact || selectedIndex !== null) && (
        <Text testID={selectedIndex === null ? 'bottle-player-count' : 'bottle-selected-pill'} accessibilityLiveRegion="polite"
          style={[styles.playerCount, selectedIndex !== null && { color: WebDesign.success }]}>
          {selectedIndex === null ? `${names.length} ${names.length === 1 ? 'player' : 'players'}` : `Selected · ${names[selectedIndex]}`}
        </Text>
      )}

      {spinButton}
      {compact && suggestions}
      </ScrollView>
      )}
    </View>
  );
}

// ─── Styles ───

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  content: {
    flexGrow: 1,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  modeBar: {
    width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 16, gap: 6, flexDirection: 'row',
  },
  mode: {
    minHeight: WebDesign.touchSize, flex: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 7, backgroundColor: '#171927', borderWidth: 1, borderColor: '#393D54',
  },
  activeMode: { borderColor: '#9F83EF', backgroundColor: '#39276A' },
  modeText: { fontSize: 14, color: '#AAB8CD', fontWeight: '700' },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    color: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    ...(webLayout && { height: WebDesign.touchSize, paddingVertical: 10 }),
    fontSize: 16,
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: webLayout ? WebDesign.primary : '#FF2D55',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipsContainer: {
    marginTop: 12,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingLeft: 14,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: Colors.green,
    borderColor: Colors.green,
  },
  chipText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 13,
    fontWeight: '700',
  },
  chipTextSelected: {
    color: '#08150F',
  },
  spinArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  webRing: {
    position: 'absolute', backgroundColor: '#18122D', borderColor: '#7050AC',
    borderWidth: 1, borderStyle: 'dashed', borderRadius: 999,
  },
  webLabel: {
    ...WebDesign.rowOutline, alignItems: 'center', justifyContent: 'center', borderRadius: 18,
    backgroundColor: '#232537', paddingHorizontal: 4, overflow: 'hidden',
  },
  webName: { fontSize: 13, fontWeight: '700', color: 'white', maxWidth: '100%' },
  webSelected: { backgroundColor: WebDesign.success, borderColor: WebDesign.success },
  playerCount: { textAlign: 'center', color: '#C2CDE0', fontSize: 16, fontWeight: '600', paddingHorizontal: 16, marginBottom: 16 },
  glow: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(175,82,222,0.08)',
    shadowColor: '#FF2D55',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 60,
  },
  namePositioner: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    width: webLayout ? undefined : 110,
  },
  nameText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  bottleWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: webLayout ? 0 : 0.6,
    shadowRadius: 16,
    elevation: 12,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.45)',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
  },
  bottomArea: {
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  spinButtonWrapper: {
    width: '100%',
    ...(webLayout && { borderRadius: 16 }),
    shadowColor: webLayout ? WebDesign.primary : '#FF2D55',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: webLayout ? 0 : 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  spinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: webLayout ? 16 : 30,
  },
  spinButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '900',
  },
});
