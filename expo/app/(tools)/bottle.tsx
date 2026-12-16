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
} from 'react-native';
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

export default function BottleToolScreen() {
  const toolAudio = useToolAudio('bottle');
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const [names, setNames] = useState<string[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const spinId = useRef(0);
  const locked = useRef(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const bottleAngle = useSharedValue(0);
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
    if (locked.current) return;
    const generation = ++spinId.current;
    locked.current = true;
    setError('');
    Keyboard.dismiss();
    setIsSpinning(true);
    setSelectedIndex(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toolAudio.begin(8000);

    const hasNames = names.length > 0;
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
  }, [names.length, bottleAngle, onSpinDone, toolAudio]);

  const bottleSize = Math.min((screenWidth > 0 ? screenWidth : 390) * 0.85, 360);
  const radius = bottleSize / 2 - 44;

  const bottleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${bottleAngle.value}deg` }],
  }));

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Input Row */}
      <View style={styles.inputContainer}>
        <TextInput
          testID="bottle-name-input"
          style={styles.input}
          placeholder="Add a name"
          placeholderTextColor="rgba(255,255,255,0.3)"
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
      <View pointerEvents={isSpinning ? 'none' : 'auto'}>
        <FriendSuggestions existingNames={names} onSelectFriend={addName} />
      </View>

      {/* Name Chips */}
      {names.length > 0 && (
        <View style={styles.chipsContainer}>
          <HorizontalStrip id="bottle-names" label="players" contentContainerStyle={styles.chipsScroll}>
            {names.map((name, i) => (
              <View key={`${name}-${i}`} testID={`bottle-name-chip-${i}`} style={[
                styles.chip,
                selectedIndex === i && styles.chipSelected,
              ]}>
                <Text style={[
                  styles.chipText,
                  selectedIndex === i && styles.chipTextSelected,
                ]}>{name}</Text>
                <RemoveEntry name={name} disabled={isSpinning} onRemove={() => removeName(name)}
                  testID={`bottle-remove-${i}`} selected={selectedIndex === i} />
              </View>
            ))}
          </HorizontalStrip>
        </View>
      )}

      {/* Spin Area */}
      <View style={[styles.spinArea, { minHeight: bottleSize + 24 }]}>
        <View testID="bottle-stage" style={[styles.wheelContainer, { width: bottleSize, height: bottleSize }]}>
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
                {isSelected ? (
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
            <BeerBottleView width={bottleSize * 0.45} />
          </Animated.View>
        </View>
      </View>

      {/* Empty hint */}
      {names.length === 0 && (
        <Text style={styles.emptyText}>Add names to spin the bottle</Text>
      )}

      {/* Spin Button */}
      <View style={[styles.bottomArea, { paddingBottom: Math.max(28, insets.bottom + 12) }]}>
        <TouchableOpacity
          testID="bottle-spin-btn"
          accessibilityRole="button"
          onPress={spin}
          disabled={isSpinning}
          activeOpacity={0.8}
          style={[styles.spinButtonWrapper, isSpinning && { opacity: 0.6 }]}
        >
          <LinearGradient
            colors={['#FF2D55', '#AF52DE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.spinButton}
          >
            <IconSymbol name="arrow.triangle.2.circlepath" size={18} color="white" />
            <Text style={styles.spinButtonText}>
              {isSpinning ? 'Spinning...' : 'Spin'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
      </ScrollView>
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
    fontSize: 16,
  },
  addButton: {
    width: 48,
    height: 48,
    backgroundColor: '#FF2D55',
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
    width: 110,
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
    shadowOpacity: 0.6,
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
    shadowColor: '#FF2D55',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 8,
  },
  spinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 30,
  },
  spinButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '900',
  },
});
