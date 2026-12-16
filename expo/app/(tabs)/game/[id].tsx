import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { WebDesign } from '@/src/theme/WebDesign';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { Colors } from '@/src/theme/Colors';
import { AdBanner } from '@/src/components/ads/AdBanner';
import { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Platform, ActivityIndicator, Dimensions, useWindowDimensions } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChartNoAxesColumn, Eye, SlidersHorizontal } from 'lucide-react-native';


import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuthStore } from '@/src/store/useAuthStore';
import { getPlayerCountText, Games, GamesDefinitions, GameMode, GameModeDetails } from '@/src/models/AppModels';
import { getGameInstructions } from '@/src/constants/GameLocalization';
import { useGameStore } from '@/src/store/useGameStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { isWeb } from '@/src/utils/platform';
import { showToast } from '@/src/components/ToastOverlay';

// Reserve the exact library crop before the browser downloads or decodes it.
const WEB_COVER_RATIO = 378 / 250;
const colorSteps = [
  { label: 'Look', icon: Eye, color: WebDesign.accent },
  { label: 'Mix', icon: SlidersHorizontal, color: '#71CFFF' },
  { label: 'Compare', icon: ChartNoAxesColumn, color: WebDesign.success },
];

export function generateStaticParams(): { id: string }[] {
  return GamesDefinitions.map(game => ({ id: game.id.id }));
}

export default function GameDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  
  const gameKey = id ? Object.keys(Games).find(key => Games[key].id === id) : null;
  const game = gameKey ? Games[gameKey] : null;
  const gameDef = id ? GamesDefinitions.find(def => def.id.id === id) : undefined;

  const [heroLoaded, setHeroLoaded] = useState(false);
  const [heroAspectRatio, setHeroAspectRatio] = useState(1672 / 941);

  const onHeroLoad = useCallback(() => setHeroLoaded(true), []);

  // Only the native hero set needs runtime measurements.
  useEffect(() => {
    if (isWeb || !game) return;

    if (game.heroImageLocal) {
      // For local assets, use resolveAssetSource if available
      try {
        if (typeof Image.resolveAssetSource === 'function') {
          const resolved = Image.resolveAssetSource(game.heroImageLocal);
          if (resolved?.width && resolved?.height) {
            setHeroAspectRatio(resolved.width / resolved.height);
          }
        }
      } catch {
        setHeroAspectRatio(1672 / 941);
      }
    } else if (game.heroImageURL) {
      try {
        if (typeof Image.getSize === 'function') {
          Image.getSize(
            game.heroImageURL,
            (w, h) => { if (w && h) setHeroAspectRatio(w / h); },
            () => { setHeroAspectRatio(1672 / 941); }
          );
        }
      } catch {
        setHeroAspectRatio(1672 / 941);
      }
    }
  }, [game?.id]);

  if (!game || !gameDef) {
    return (
      <View style={styles.container}>
        <AppBackgroundView />
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>Game not found</Text>
          <TouchableOpacity onPress={() => { if (router.canGoBack()) { router.back(); } else { router.replace('/'); } }} style={styles.backButton}>
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Helper to get gradient colors for hero section
  const getGradientColors = (accentName: string): [string, string, string] => {
    switch (accentName) {
      case 'pink': return ['rgba(255, 105, 180, 0.95)', 'rgba(255, 59, 48, 0.65)', 'rgba(175, 82, 222, 0.5)'];
      case 'cyan': return ['rgba(50, 173, 230, 0.95)', 'rgba(0, 199, 190, 0.7)', 'rgba(0, 122, 255, 0.5)'];
      case 'teal': return ['rgba(48, 176, 199, 0.95)', 'rgba(52, 199, 89, 0.7)', 'rgba(0, 199, 190, 0.45)'];
      case 'orange': return ['rgba(255, 149, 0, 0.96)', 'rgba(255, 59, 48, 0.72)', 'rgba(255, 204, 0, 0.4)'];
      case 'red': return ['rgba(255, 59, 48, 0.95)', 'rgba(255, 105, 180, 0.7)', 'rgba(255, 149, 0, 0.45)'];
      case 'yellow': return ['rgba(255, 204, 0, 0.96)', 'rgba(255, 149, 0, 0.72)', 'rgba(255, 59, 48, 0.4)'];
      case 'purple': return ['rgba(175, 82, 222, 0.95)', 'rgba(88, 86, 214, 0.8)', 'rgba(255, 105, 180, 0.45)'];
      default: return ['rgba(0, 122, 255, 0.95)', 'rgba(88, 86, 214, 0.75)', 'rgba(175, 82, 222, 0.45)'];
    }
  };

  const getAccentColor = (accentName: string): string => {
    // Keep six-digit hex: the instruction badge appends an alpha byte below.
    switch (accentName) {
      case 'pink': return '#FF69B4';
      case 'cyan': return '#32ADE6';
      case 'teal': return '#30B0C7';
      case 'orange': return '#FF9500';
      case 'red': return '#FF3B30';
      case 'yellow': return '#FFCC00';
      case 'purple': return '#AF52DE';
      default: return '#007AFF';
    }
  };

  const supportsSolo = game.minPlayers === 1 && game.supportedModes.includes(GameMode.singleDevice);
  const accentColor = getAccentColor(gameDef.accentName);
  const heroSource = isWeb ? gameDef.cover : game.heroImageLocal || (game.heroImageURL ? { uri: game.heroImageURL } : null);
  const showHero = isWeb || heroLoaded;
  const colorIntro = isWeb && game.id === 'color_match';
  const splitIntro = colorIntro && (width >= 680 || (width >= 540 && width > height));
  const available = height - insets.top - tabContentBottom(insets.bottom) - 74;
  // Reserve the action area before deciding how much width the artwork gets.
  const shortIntro = colorIntro && available < (splitIntro ? 330 : 404 + (width - 34) / WEB_COVER_RATIO);
  const sideBadges = shortIntro && !splitIntro && available < 326 + (width - 34) / WEB_COVER_RATIO;
  const landscape = splitIntro && available < 288;

  const playSolo = () => {
    const { playerName, lastGameConfigs } = useSettingsStore.getState();
    useGameStore.getState().startSingleDeviceSession(game, [playerName.trim() || 'Player 1'], 1, lastGameConfigs[game.id]);
    router.push({ pathname: '/game/[id]/session', params: { id: game.id } });
  };

  const handleModeSelect = (mode: GameMode) => {
    if (mode === GameMode.multiDevice) {
      if (isWeb) {
        showToast.info('Multiplayer modes are supported in the mobile apps. Play 1-Phone mode on web!');
        return;
      }
      if (useAuthStore.getState().currentUser?.isAnonymous) { router.push('/auth'); return; }
      router.push(`/game/${id}/lobby/create` as any);
    } else {
      router.push(`/game/${id}/setup?mode=singleDevice` as any);
    }
  };

  const artwork = (
    <View testID="game-detail-hero" style={[styles.heroCard, isWeb && WebDesign.tileOutline, sideBadges && styles.introArt]}>
      <View style={[styles.heroContainer, { aspectRatio: isWeb ? WEB_COVER_RATIO : heroAspectRatio }]}>
        {heroSource ? (
          <>
            {!showHero && (
              <View style={styles.heroLoadingContainer}>
                <ActivityIndicator size="large" color="rgba(255,255,255,0.5)" />
              </View>
            )}
            <Image
              key={game.id}
              testID="game-detail-hero-img"
              source={heroSource}
              defaultSource={isWeb ? gameDef.cover : undefined}
              style={[
                { width: '100%', height: '100%' },
                !showHero && { opacity: 0 },
              ]}
              resizeMode="cover"
              onLoad={isWeb ? undefined : onHeroLoad}
            />
            {showHero && !colorIntro && (
              <>
                <LinearGradient
                  colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.55)']}
                  start={{ x: 0.5, y: 0.5 }}
                  end={{ x: 0.5, y: 1 }}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
                <View style={styles.heroBadge}>
                  <IconSymbol name="iphone" size={16} color="white" />
                  <Text style={styles.heroBadgeText} numberOfLines={1}>{getPlayerCountText(game.minPlayers, game.maxPlayers)} · 1 phone</Text>
                </View>
              </>
            )}
          </>
        ) : (
          <IconSymbol name={game.symbolName as any} size={72} color="white" />
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      
      <ScreenHeader title={game.name} leftLabel={colorIntro ? undefined : 'Back'} leftIcon="chevron.left"
        leftTestID="game-detail-back-btn" onLeftPress={() => {
          if (Platform.OS !== 'web' && router.canGoBack()) router.back();
          else router.replace('/(tabs)' as any);
        }} />

      <ScrollView
        testID="game-detail-scroll"
        contentContainerStyle={[styles.scrollContent, isWeb && { paddingBottom: tabContentBottom(insets.bottom) },
          colorIntro && { gap: shortIntro ? 8 : 12 }]}
        contentInsetAdjustmentBehavior="automatic"
      >
        
        {colorIntro ? (
          <View style={splitIntro && styles.introColumns}>
            <View style={[splitIntro && styles.introArt, sideBadges && styles.shortArt,
              landscape && { maxWidth: Math.max(144, (available - 36) * WEB_COVER_RATIO) }]}>
              {artwork}
              <View style={[styles.badges, sideBadges && styles.shortBadges, landscape && { gap: 4, marginTop: 4 }]}>
                <View style={[styles.badge, landscape && { paddingHorizontal: 4 }]}>
                  {!landscape && <IconSymbol name="person.2.fill" size={15} color="white" />}
                  <Text style={styles.badgeText}>{getPlayerCountText(game.minPlayers, game.maxPlayers)}</Text>
                </View>
                <View style={[styles.badge, landscape && { paddingHorizontal: 4 }]}>
                  {!landscape && <IconSymbol name="iphone" size={15} color="white" />}
                  <Text style={styles.badgeText}>1 phone</Text>
                </View>
              </View>
            </View>
            <View style={[styles.introPanel, splitIntro && { flex: 1, marginTop: 0 }, shortIntro && { gap: 8 }]}>
              <View testID="game-detail-instructions" style={{ gap: 4 }}>
                {!landscape && <Text style={styles.introHeading}>How close can you get?</Text>}
                {landscape
                  ? available >= 196 && <Text style={styles.introBody}>Recreate the color from memory.</Text>
                  : <Text style={styles.introBody}>Memorize the color. Mix it from memory, then see how close you came.</Text>}
              </View>
              <View testID="color-intro-steps" style={styles.stepsRow}>
                {colorSteps.map(({ label, icon: Icon, color }, index) => (
                  <View key={label} testID={`instruction-step-${index + 1}`}
                    style={[styles.colorStep, shortIntro && { minHeight: 56, gap: 4 }]}>
                    <Icon color={color} size={shortIntro ? 18 : 22} />
                    <Text style={styles.stepLabel}>{index + 1} · {label}</Text>
                  </View>
                ))}
              </View>
              <View style={[{ gap: 12, marginTop: 8 }, shortIntro && { gap: 8, marginTop: 12 }, landscape && { flexDirection: 'row' }]}>
                <TouchableOpacity testID="game-detail-play-solo" accessibilityRole="button" onPress={playSolo}
                  style={[styles.colorSolo, shortIntro && { minHeight: 48 }, landscape && { flex: 1 }]}>
                  <IconSymbol name="play.fill" size={24} color="white" />
                  <Text style={[styles.soloLabel, landscape && { fontSize: 17 }]}>Play Solo</Text>
                </TouchableOpacity>
                <TouchableOpacity testID="game-detail-mode-singleDevice" accessibilityRole="button"
                  onPress={() => handleModeSelect(GameMode.singleDevice)}
                  style={[styles.colorGroup, shortIntro && { minHeight: 56 }, landscape && styles.sideBySide]}>
                  <IconSymbol name="person.2.fill" size={22} color="white" />
                  <View style={landscape ? { flexShrink: 1 } : { flex: 1 }}>
                    <Text style={styles.groupLabel}>Play together</Text>
                    {!landscape && <Text style={styles.groupHint}>Choose players and settings</Text>}
                  </View>
                  {!landscape && <IconSymbol name="chevron.right" size={20} color="white" />}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : <>
          {artwork}
          <View style={styles.section}>
            {!supportsSolo && <Text style={styles.sectionTitle}>{isWeb ? 'Ready to play?' : 'Choose a Mode'}</Text>}

            <View style={styles.modesContainer}>
              {supportsSolo && (
                <TouchableOpacity testID="game-detail-play-solo" accessibilityRole="button"
                  style={[styles.modeCard, styles.soloCard]} activeOpacity={0.7} onPress={playSolo}>
                  <View style={styles.modeTextContainer}>
                    <Text style={[styles.modeTitle, styles.soloTitle]}>Play Solo</Text>
                  </View>
                  <IconSymbol name="play.fill" size={28} color="white" />
                </TouchableOpacity>
              )}
              {(isWeb ? [GameMode.singleDevice] : game.supportedModes).map(mode => {
                const modeDetails = GameModeDetails[mode];
                const modeAccent = modeDetails.accentColor;
                const isSoloSetup = supportsSolo && mode === GameMode.singleDevice;

                return (
                  <TouchableOpacity
                    key={mode}
                    testID={`game-detail-mode-${mode}`}
                    accessibilityRole="button"
                    style={[styles.modeCard, isWeb && !isSoloSetup && { minHeight: 104, backgroundColor: WebDesign.primary, borderRadius: 20 }]}
                    activeOpacity={0.7}
                    onPress={() => handleModeSelect(mode)}
                  >
                    <View style={[styles.modeCardBg, { backgroundColor: `${modeAccent}12` }]} />

                    <View style={[styles.modeIconContainer, { backgroundColor: modeAccent }]}>
                      {mode === GameMode.multiDevice ? (
                        <View style={styles.multiPhoneContainer}>
                          <IconSymbol name="iphone" size={18} color="rgba(255,255,255,0.9)" />
                        </View>
                      ) : (
                        <IconSymbol name={modeDetails.icon as any} size={22} color="white" />
                      )}
                    </View>

                    <View style={styles.modeTextContainer}>
                      <Text style={[styles.modeTitle, isWeb && !isSoloSetup && styles.soloTitle]}>
                        {isSoloSetup ? 'Game Setup' : isWeb ? 'Play Now' : modeDetails.title}
                      </Text>
                      <Text style={[styles.modeSubtitle, isWeb && !isSoloSetup && { color: '#EAF1FF' }]} numberOfLines={2}>
                        {isSoloSetup ? 'Choose players and settings' : isWeb ? 'Play together on one device' : modeDetails.subtitle}
                      </Text>
                    </View>

                    <View style={isSoloSetup ? { padding: 8 } : styles.modePlayIcon}>
                      <IconSymbol name={isSoloSetup ? 'chevron.right' : 'play.fill'} size={isSoloSetup ? 20 : 28} color={isSoloSetup ? '#C3CDE0' : 'white'} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View testID="game-detail-instructions" style={styles.card}>
            <Text style={styles.sectionHeaderTitle}>How it works</Text>
            <View style={styles.instructionsContainer}>
              {getGameInstructions(id!).map((step, i) => (
                <View key={i} style={styles.instructionRow}>
                  <View testID={`instruction-step-${i + 1}`} style={[styles.stepBadge, { backgroundColor: accentColor + '22' }]}>
                    <Text style={styles.stepBadgeText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.instructionText}>{step}</Text>
                </View>
              ))}
            </View>
          </View>
        </>}
        {/* Keep ads with the game's instructions, away from navigation/results. */}
        <AdBanner />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  introColumns: { flexDirection: 'row', gap: 24, alignItems: 'center', justifyContent: 'center' },
  introArt: { flex: 1, minWidth: 0 },
  shortArt: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  shortBadges: { flexDirection: 'column', alignItems: 'flex-start', marginTop: 0 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1E1F30', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 16 },
  badgeText: { ...WebDesign.numbers, fontSize: 12, fontWeight: '600', color: '#F4F7FC' },
  introPanel: { marginTop: 12, gap: 12, minWidth: 0 },
  introHeading: { fontFamily: 'Viral-Black', color: 'white', fontSize: 22, lineHeight: 28 },
  introBody: { fontSize: 15, lineHeight: 21, color: '#C7D0E2' },
  stepsRow: { flexDirection: 'row', gap: 8 },
  colorStep: { flex: 1, borderRadius: 16, gap: 8, minHeight: 76, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: WebDesign.panel.backgroundColor },
  stepLabel: { color: 'white', textAlign: 'center', fontSize: 14, fontFamily: 'Viral-Bold' },
  colorSolo: { ...WebDesign.action, minHeight: 56, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  sideBySide: { flex: 1, minHeight: 48, gap: 8, paddingHorizontal: 4, justifyContent: 'center' },
  soloLabel: { color: 'white', fontFamily: 'Viral-Black', fontSize: 20 },
  colorGroup: { ...WebDesign.panel, borderRadius: 16, minHeight: 68, flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 16 },
  groupLabel: { fontFamily: 'Viral-Bold', fontSize: 17, color: 'white' },
  groupHint: { color: '#C7D0E2', fontSize: 13, lineHeight: 18 },
  soloCard: { minHeight: 80, backgroundColor: isWeb ? WebDesign.primary : '#2465DC', borderRadius: 20 },
  soloTitle: { fontSize: 22, fontWeight: '700' },
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'white',
    fontSize: 17,
    fontFamily: 'Viral-Black',
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 8,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
    maxWidth: SCREEN_LAYOUT.content,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: 'rgba(28, 28, 30, 0.85)',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 16,
  },
  heroContainer: {
    width: '100%',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(28, 28, 30, 0.85)',
  },
  heroLoadingContainer: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  heroBadge: {
    position: 'absolute',
    left: 14,
    bottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    maxWidth: '80%',
  },
  heroBadgeText: {
    color: 'white',
    fontFamily: 'Viral-Black',
    fontSize: 14,
    letterSpacing: 0.3,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    fontWeight: '600',
    paddingLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modesContainer: {
    gap: 8,
  },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    gap: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(28, 28, 30, 0.85)',
  },
  modeCardBg: {
    ...StyleSheet.absoluteFill,
  },
  modeIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  multiPhoneContainer: {
    flexDirection: 'row',
  },
  modeTextContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 3,
  },
  modeTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modeSubtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
  },
  modePlayIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: isWeb ? WebDesign.primary : '#2465DC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionHeaderTitle: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 14,
  },
  instructionsContainer: {
    gap: 12,
  },
  instructionRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepBadge: {
    width: 26,
    height: 26,
    flexShrink: 0,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepBadgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
    fontVariant: ['tabular-nums'],
  },
  instructionText: {
    flex: 1,
    minWidth: 0,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    lineHeight: 20,
  },
});
