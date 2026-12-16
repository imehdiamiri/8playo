import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  useWindowDimensions,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Image,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  Extrapolate,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { LiquidGlass } from '@/src/components/LiquidGlass';
import { Colors } from '@/src/theme/Colors';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { stagePlayerName } from '@/src/store/profileStorage';
import { Ionicons } from '@expo/vector-icons';
import { BrandWordmark } from '@/src/components/BrandWordmark';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';

const PAGES = [0, 1, 2] as const;
type PageIndex = 0 | 1 | 2;

const ART_LOCAL = {
  bored: require('@/assets/images/onboarding/onboarding-1.png'),
  party: require('@/assets/images/onboarding/onboarding-2.png'),
  portrait: require('@/assets/images/onboarding/onboarding-3.png'),
  hero: require('@/assets/images/onboarding/onboarding-4.png'),
} as const;

export const BRAND_LOGO_URL = null; // kept for compat, logo is now text-based
export const BRAND_HERO_URL = require('@/assets/images/onboarding/onboarding-4.png');

type PageTheme = {
  accent: string;
  glow: [string, string, string];
  eyebrow: string;
  title: string;
  subtitle: string;
  art: any;
};

const THEMES: PageTheme[] = [
  {
    accent: Colors.pink,
    glow: ['rgba(255, 55, 95, 0.55)', 'rgba(175, 82, 222, 0.25)', 'rgba(0, 0, 0, 0)'],
    eyebrow: 'THE SILENCE IS REAL',
    title: 'Hangouts going\nflat already?',
    subtitle: "Phones dead. Vibes deader. We've all been there.",
    art: ART_LOCAL.bored,
  },
  {
    accent: Colors.green,
    glow: ['rgba(48, 209, 88, 0.5)', 'rgba(50, 173, 230, 0.25)', 'rgba(0, 0, 0, 0)'],
    eyebrow: 'ENTER 8PLAYO',
    title: "We came to\nblow up\nthe room",
    subtitle: 'Quick, loud party games — ready in seconds.',
    art: ART_LOCAL.party,
  },
  {
    accent: Colors.blue,
    glow: ['rgba(10, 132, 255, 0.55)', 'rgba(94, 92, 230, 0.3)', 'rgba(0, 0, 0, 0)'],
    eyebrow: "WHAT'S YOUR NAME?",
    title: 'Pick a nickname',
    subtitle: 'Use a nickname for local games or leave this blank.',
    art: ART_LOCAL.portrait,
  },

];

/** Glassy hero stage with accent glow behind the artwork. */
function ArtStage({ active, art, accent, glow }: { active: boolean; art: any; accent: string; glow: [string, string, string] }) {
  const enter = useSharedValue(0);
  const float = useSharedValue(0);

  useEffect(() => {
    if (active) {
      enter.value = withSpring(1, { damping: 14, stiffness: 120 });
      float.value = withRepeat(
        withSequence(withTiming(1, { duration: 2400 }), withTiming(0, { duration: 2400 })),
        -1,
        true,
      );
    } else {
      enter.value = withTiming(0, { duration: 180 });
      float.value = 0;
    }
  }, [active, enter, float]);

  const frameStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { scale: interpolate(enter.value, [0, 1], [0.92, 1], Extrapolate.CLAMP) },
    ],
  }));

  const artStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(float.value, [0, 1], [-6, 6], Extrapolate.CLAMP) },
    ],
  }));

  return (
    <Animated.View style={[styles.stageWrap, frameStyle]}>
      <View style={[styles.glowOrb, { shadowColor: accent }]}>
        <LinearGradient
          colors={glow}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
      <Animated.View style={[styles.artHolder, artStyle]}>
        <Image source={art} style={styles.artImage} resizeMode="contain" />
      </Animated.View>
    </Animated.View>
  );
}

function IndicatorBar({ index, scrollX, accent, width }: { index: number; scrollX: SharedValue<number>; accent: string; width: number }) {
  const animatedStyle = useAnimatedStyle(() => ({
    width: interpolate(scrollX.value, [(index - 1) * width, index * width, (index + 1) * width], [8, 28, 8], Extrapolate.CLAMP),
    opacity: interpolate(scrollX.value, [(index - 1) * width, index * width, (index + 1) * width], [0.3, 1, 0.3], Extrapolate.CLAMP),
  }));
  return <Animated.View style={[styles.indicator, { backgroundColor: accent }, animatedStyle]} />;
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { setHasCompletedOnboarding } = useSettingsStore();
  const [currentPage, setCurrentPage] = useState<PageIndex>(0);
  const [name, setName] = useState<string>('');
  const [keyboardVisible, setKeyboardVisible] = useState<boolean>(false);
  const scrollViewRef = useRef<Animated.ScrollView>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const scrollX = useSharedValue(0);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvt, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardVisible(false));
    return () => { showSub.remove(); hideSub.remove(); };
  }, []);

  // Web ScrollView emits onScroll, but not native momentum-end events.
  // Sync the settled page here too so swiping never leaves its form inactive.
  const scrollHandler = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x;
    scrollX.value = x;
    const page = Math.round(x / width);
    if (Math.abs(x - page * width) < 2) {
      setCurrentPage(Math.max(0, Math.min(PAGES.length - 1, page)) as PageIndex);
    }
  }, [scrollX, width]);

  const goToPage = useCallback((page: PageIndex) => {
    scrollViewRef.current?.scrollTo({ x: page * width, animated: true });
    setCurrentPage(page);
  }, [width]);

  useEffect(() => {
    scrollViewRef.current?.scrollTo({ x: currentPage * width, animated: false });
  }, [width]);

  const goNext = useCallback(() => {
    Keyboard.dismiss();
    if (currentPage < PAGES.length - 1) goToPage((currentPage + 1) as PageIndex);
  }, [currentPage, goToPage]);

  const goBack = useCallback(() => {
    Keyboard.dismiss();
    if (currentPage > 0) goToPage((currentPage - 1) as PageIndex);
  }, [currentPage, goToPage]);

  const complete = useCallback((skipName = false) => {
    const trimmed = skipName ? 'Player 1' : name.trim() || 'Player 1';
    if (trimmed.length < 2) { goToPage(2); return; }
    Keyboard.dismiss();
    stagePlayerName(trimmed);
    setHasCompletedOnboarding(true);
    router.replace(Platform.OS === 'ios' ? '/auth' : '/auth?mode=signup');
  }, [name, router, setHasCompletedOnboarding, goToPage]);

  const isNameValid = !name.trim() || name.trim().length >= 2;
  const onLastPage = currentPage === 2;
  const activeAccent = THEMES[currentPage].accent;
  const webNameStep = isWeb && onLastPage;

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      <View style={styles.container}>
        <Animated.ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          // RN Web also fires the drag handler on the final scroll-snap event.
          // Keep focus if the player starts typing as the name page settles.
          keyboardDismissMode={isWeb ? 'none' : 'on-drag'}
          keyboardShouldPersistTaps="always"
          onMomentumScrollEnd={(event) => setCurrentPage(Math.round(event.nativeEvent.contentOffset.x / width) as PageIndex)}
        >
          {THEMES.map((theme, i) => isWeb && i === 2 ? (
            <View key={i} style={{ width, paddingTop: insets.top + 8 }} aria-hidden={!onLastPage}>
              <WebNameStep active={onLastPage} name={name} setName={setName}
                onBack={goBack} onSkip={() => complete(true)} onSubmit={() => complete()} />
            </View>
          ) : (
            <View key={i} style={[styles.page, { width, paddingTop: insets.top + 16 }]}>
              <View style={styles.brandRow}>
                  <Image source={require('@/assets/images/8playo-logo.png')} style={styles.brandLogo} resizeMode="contain" />
                </View>

                <View style={[styles.stageContainer, i === 2 && keyboardVisible && { flex: 0, minHeight: 160 }]}>
                  {i === 2
                      ? <NameSticker active={currentPage === 2} name={name} setName={setName} inputRef={inputRef} accent={theme.accent} />
                      : <ArtStage active={currentPage === i} art={theme.art} accent={theme.accent} glow={theme.glow} />}
                </View>

                {!(i === 2 && keyboardVisible) && (
                  <CopyBlock
                    active={currentPage === i}
                    eyebrow={i === 2 && name.trim().length >= 2 ? 'READY TO PLAY' : theme.eyebrow}
                    title={i === 2 && name.trim().length >= 2 ? `Let's go,\n${name.trim()}` : theme.title}
                    subtitle={theme.subtitle}
                    accent={theme.accent}
                  />
                )}
            </View>
          ))}
        </Animated.ScrollView>

        <View style={[styles.bottomControls, isWeb && styles.webFooter, { paddingBottom: insets.bottom + (isWeb ? 16 : 24) }]}>
          {!webNameStep && <View style={styles.indicators}>
            {PAGES.map((i) => <IndicatorBar key={i} index={i} scrollX={scrollX} accent={THEMES[i].accent} width={width} />)}
          </View>}

          <View style={styles.navRow}>
            {currentPage > 0 && !webNameStep && (
              <Pressable
                accessibilityRole="button" accessibilityLabel="Back"
                onPress={goBack}
                style={({ pressed }) => [
                  styles.backBtn,
                  pressed && styles.ctaPressed,
                ]}
              >
                <View style={[styles.backBtnInner, { backgroundColor: activeAccent + '22' }]}>
                  <IconSymbol name="chevron.left" size={24} color={activeAccent} />
                </View>
              </Pressable>
            )}

            <Pressable
              accessibilityRole="button"
              disabled={currentPage === 2 && !isNameValid}
              testID="onboarding-continue"
              onPress={onLastPage ? () => complete() : goNext}
              style={({ pressed }) => [
                styles.cta,
                isWeb && WebDesign.action,
                pressed && styles.ctaPressed,
                currentPage === 2 && !isNameValid && styles.ctaDisabled,
                { flex: 1 }
              ]}
            >
              {!isWeb && <LinearGradient
                colors={[activeAccent, THEMES[Math.min(PAGES.length - 1, currentPage + 1)].accent]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />}
              <View style={styles.ctaInner}>
                <Text style={styles.ctaText}>
                  {onLastPage && !isWeb ? (isNameValid ? (name.trim() ? "Let’s play" : "Skip for now") : "Use at least 2 letters") : "Continue"}
                </Text>
                <IconSymbol name={webNameStep ? 'arrow.right' : onLastPage ? 'gamecontroller.fill' : 'chevron.right'} size={18} color="#fff" />
              </View>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function WebNameStep({ active, name, setName, onBack, onSkip, onSubmit }: {
  active: boolean; name: string; setName: (value: string) => void;
  onBack: () => void; onSkip: () => void; onSubmit: () => void;
}) {
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  const { height } = useWindowDimensions();
  const compact = height < 680;
  const label = name.trim();
  const invalid = label.length === 1;
  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.webNamePage}>
      <View style={styles.webBar}>
        <Pressable disabled={!active} accessibilityRole="button" accessibilityLabel="Back" style={styles.webBack} onPress={onBack}>
          <Ionicons name="chevron-back" size={21} color="white" />
        </Pressable>
        <BrandWordmark height={30} />
        <Pressable disabled={!active} accessibilityRole="button" accessibilityLabel="Skip nickname" testID="onboarding-skip-name"
          style={styles.webSkip} onPress={onSkip}>
          <Text style={styles.webLabel}>Skip</Text>
        </Pressable>
      </View>
      <View style={[styles.indicators, { marginVertical: compact ? 8 : 16 }]} aria-hidden>
        {PAGES.map(i => <View key={i} style={[styles.indicator, { width: i === 2 ? 28 : 8, backgroundColor: i === 2 ? WebDesign.accent : '#5F577C' }]} />)}
      </View>
      <Text style={[styles.title, { fontSize: compact ? 24 : 28, marginTop: compact ? 0 : 20 }]}>What’s your name?</Text>
      <Text style={styles.webSubtitle}>Choose a nickname for games you play on this device.</Text>
      <View style={[styles.webDeck, { marginVertical: compact ? 20 : 44, maxWidth: compact ? 180 : 256 }]} pointerEvents="none">
        <View style={[styles.webUnderCard, { backgroundColor: '#64E1D0', transform: [{ rotate: '8deg' }] }]} />
        <View style={[styles.webUnderCard, { backgroundColor: '#FF87A5', transform: [{ rotate: '-8deg' }] }]} />
        <LinearGradient colors={['#8658EB','#5432BA']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.webCard}>
          <View style={styles.webInlay}>
            <Text style={[styles.webStar, { left: 12, top: 8 }]}>✦</Text>
            <Text style={styles.webCardCaption}>PLAYER</Text>
            <Text testID="onboarding-preview" style={[styles.webCardName, { fontSize: Math.min(compact ? 34 : 46, Math.max(17, (compact ? 175 : 254) / (label.length || 8))) }]}>
              {label || 'Player 1'}
            </Text>
            <Text style={[styles.webStar, { right: 12, bottom: 8 }]}>✦</Text>
          </View>
        </LinearGradient>
      </View>
      <View style={styles.webBar}>
        <Text style={styles.webLabel}>Nickname</Text>
        <Text style={styles.webNote}>Optional</Text>
      </View>
      <View testID="account-input-name" style={[styles.webInputRow, invalid && { borderColor: WebDesign.error }]}>
        <Ionicons name="person-outline" size={18} color={WebDesign.accent} />
        <TextInput ref={input} value={name} onChangeText={setName} editable={active}
          testID="onboarding-name" accessibilityLabel="Optional nickname, 2 to 14 characters"
          placeholder="Enter a nickname" placeholderTextColor="#B8BED3" autoCorrect={false}
          autoCapitalize="words" maxLength={14} returnKeyType="done" style={styles.webField}
          onSubmitEditing={() => { if (!invalid) onSubmit(); }} />
        {name.length > 0 && <Pressable accessibilityRole="button" disabled={!active} style={styles.webSkip}
          accessibilityLabel="Clear nickname" onPress={() => { setName(''); input.current?.focus(); }}>
          <Ionicons name="close-circle-outline" size={22} color="#B8BED3" />
        </Pressable>}
      </View>
      <View style={styles.webBar}>
        <Text style={[styles.webNote, invalid && { color: '#FF98AB' }]} accessibilityLiveRegion="polite">
          {invalid ? 'Enter at least 2 characters.' : 'Use 2–14 characters.'}
        </Text>
        <Text style={[styles.webNote, WebDesign.numbers]}>{name.length} / 14</Text>
      </View>
    </ScrollView>
  );
}

function CopyBlock({ active, eyebrow, title, subtitle, accent }: { active: boolean; eyebrow: string; title: string; subtitle: string; accent: string }) {
  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = active
      ? withDelay(140, withSpring(1, { damping: 14, stiffness: 130 }))
      : withTiming(0, { duration: 160 });
  }, [active, enter]);
  const a = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: interpolate(enter.value, [0, 1], [22, 0], Extrapolate.CLAMP) }],
  }));
  return (
    <Animated.View style={[styles.copyBlock, a]}>
      <View style={[styles.eyebrowPill, { backgroundColor: accent + '22', borderColor: accent + '55' }]}>
        <View style={[styles.eyebrowDot, { backgroundColor: accent }]} />
        <Text style={[styles.eyebrowText, { color: accent }]}>{eyebrow}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Animated.View>
  );
}

function NameSticker({ active, name, setName, inputRef, accent }: { active: boolean; name: string; setName: (s: string) => void; inputRef: React.RefObject<React.ComponentRef<typeof TextInput> | null>; accent: string }) {
  return (
    <View style={styles.nameStickerWrap} pointerEvents={active ? 'auto' : 'none'}>
      <View pointerEvents="none" style={[styles.glowOrb, { shadowColor: accent }]}>
        <LinearGradient
          colors={[accent + '88', accent + '33', 'rgba(0,0,0,0)']}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0.5 }}
          end={{ x: 1, y: 1 }}
        />
      </View>
      <View style={styles.nameContentColumn}>
        <LiquidGlass variant="high" radius={16} style={styles.nameInputCard} shadow>
          <View style={styles.nameStickerHeader}>
            <View style={[styles.nameStickerHeaderDot, { backgroundColor: accent }]} />
            <Text style={styles.nameStickerHeaderText}>YOUR NAME</Text>
          </View>
          <TextInput
            ref={inputRef}
            testID="onboarding-name"
            accessibilityLabel="Optional nickname, 2 to 14 characters"
            selectionColor={Colors.blue}
            value={name}
            onChangeText={setName}
            placeholder="2–14 characters"
            placeholderTextColor="rgba(255,255,255,0.3)"
            style={styles.nameInput}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            maxLength={14}
          />
          <View style={[styles.nameUnderline, { backgroundColor: accent }]} />
        </LiquidGlass>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: isWeb ? '#08080F' : 'black' },
  page: { flex: 1, paddingHorizontal: 24, paddingBottom: 16, alignItems: 'center', justifyContent: 'flex-start' },

  brandRow: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  brandText: { fontFamily: 'Viral-Black', fontSize: 22, color: 'white', letterSpacing: -0.5 },
  brandLogo: { height: 36, width: 160 },
  skipBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  skipText: { color: 'rgba(255,255,255,0.55)', fontSize: 14, fontWeight: '600' },

  stageContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 140, width: '100%' },

  stageWrap: { width: '100%', height: '100%', maxWidth: 360, maxHeight: 360, alignItems: 'center', justifyContent: 'center' },
  glowOrb: {
    position: 'absolute',
    width: '95%',
    height: '95%',
    borderRadius: 360,
    overflow: 'hidden',
    shadowOpacity: 0.6,
    shadowRadius: 60,
    shadowOffset: { width: 0, height: 0 },
  },
  artHolder: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  artImage: { width: '94%', height: '94%' },

  heroBadgeWrap: { position: 'absolute', bottom: '14%', alignSelf: 'center' },
  heroBadgeInner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, maxWidth: 252 },
  heroBadgeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.green },
  heroBadgeText: { fontFamily: 'Viral-Black', fontSize: 15, color: '#fff', textAlign: 'center', letterSpacing: 1 },

  nameStickerWrap: { width: '100%', maxWidth: 360, alignItems: 'center', justifyContent: 'center', minHeight: 150 },
  nameContentColumn: { width: '100%', alignItems: 'center', gap: 14 },
  nameCardPreview: { width: 240, height: 160 },
  nameInputCard: { width: '100%', paddingHorizontal: 24, paddingVertical: 20, alignItems: 'center' },
  nameSticker: { width: '100%', padding: 24, alignItems: 'center' },
  nameStickerHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 },
  nameStickerHeaderDot: { width: 8, height: 8, borderRadius: 4 },
  nameStickerHeaderText: { fontFamily: 'Viral-Black', color: 'rgba(255,255,255,0.6)', fontSize: 12, letterSpacing: 2 },
  nameInput: {
    position: 'relative',
    zIndex: 1,
    minHeight: 48,
    backgroundColor: '#161923',
    borderRadius: 10,
    fontFamily: 'Viral-Black',
    fontSize: 28,
    color: '#fff',
    textAlign: 'center',
    width: '100%',
    paddingVertical: Platform.OS === 'ios' ? 6 : 2,
    includeFontPadding: false,
  },
  nameUnderline: { height: 3, width: 60, borderRadius: 2, marginTop: 12 },

  copyBlock: { width: '100%', alignItems: 'center', paddingHorizontal: 8, marginTop: 8 },
  eyebrowPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, borderWidth: 1, marginBottom: 14 },
  eyebrowDot: { width: 6, height: 6, borderRadius: 3 },
  eyebrowText: { fontFamily: 'Viral-Black', fontSize: 11, letterSpacing: 1.5 },
  title: { color: '#fff', fontFamily: 'Viral-Black', fontSize: 30, lineHeight: 36, textAlign: 'center', marginBottom: 10, letterSpacing: -0.3 },
  subtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 15, lineHeight: 22, textAlign: 'center', fontWeight: '500', paddingHorizontal: 12 },

  bottomControls: { paddingHorizontal: 24, paddingTop: 8, gap: 18 },
  webFooter: { alignSelf: 'center', width: '100%', maxWidth: 520, paddingHorizontal: 16 },
  webNamePage: { alignSelf: 'center', width: '100%', maxWidth: 520, paddingHorizontal: 16, paddingBottom: 20 },
  webBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 },
  webSkip: { height: WebDesign.touchSize, width: WebDesign.touchSize, alignItems: 'center', justifyContent: 'center' },
  webBack: { ...WebDesign.panel, height: WebDesign.touchSize, width: WebDesign.touchSize, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  webSubtitle: { color: '#D4D8EB', maxWidth: 292, fontSize: 15, lineHeight: 22, textAlign: 'center', alignSelf: 'center' },
  webDeck: { width: '86%', aspectRatio: 1.66, alignSelf: 'center' },
  webUnderCard: { position: 'absolute', left: '5%', width: '90%', top: '2%', height: '96%', borderRadius: 22 },
  webCard: { flex: 1, borderColor: '#D4C6FF', borderWidth: 2, borderRadius: 24, padding: 8 },
  webInlay: { borderWidth: 1, borderRadius: 16, borderColor: '#FFFFFF45', alignItems: 'center', justifyContent: 'center', flex: 1 },
  webStar: { position: 'absolute', color: 'white', fontSize: 16 },
  webCardCaption: { color: 'white', fontFamily: 'Viral-Bold', fontSize: 12, letterSpacing: 2 },
  webCardName: { color: 'white', fontFamily: 'Viral-Black', textAlign: 'center', maxWidth: '92%' },
  webLabel: { color: 'white', fontWeight: '600', fontSize: 15 },
  webNote: { color: '#CFD4E8', fontSize: 13 },
  webInputRow: { ...WebDesign.panel, borderRadius: 16, borderColor: WebDesign.accent, marginVertical: 8, paddingLeft: 16, gap: 12, flexDirection: 'row', alignItems: 'center' },
  webField: { minWidth: 0, flex: 1, minHeight: 56, color: 'white', fontSize: 17 },
  indicators: { flexDirection: 'row', justifyContent: 'center', gap: 6, height: 8, alignItems: 'center' },
  indicator: { height: 8, borderRadius: 999 },

  navRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  backBtn: {
    height: 60,
    width: 60,
    borderRadius: 18,
    overflow: 'hidden',
  },
  backBtnInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },

  cta: {
    height: 60,
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',

    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  ctaInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  ctaText: { color: '#fff', fontFamily: 'Viral-Black', fontSize: 17, letterSpacing: 0.5 },
  ctaPressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
  ctaDisabled: { opacity: 0.4 },
});
