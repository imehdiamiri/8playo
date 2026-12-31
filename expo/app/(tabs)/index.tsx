import { ProfileButton } from '@/src/components/ProfileButton';
import { BrandWordmark } from '@/src/components/BrandWordmark';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TouchableOpacity, Platform, LayoutChangeEvent, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { LiquidGlass } from '@/src/components/LiquidGlass';
import { Colors, gamesGradient } from '@/src/theme/Colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuthStore } from '@/src/store/useAuthStore';
import { getPlayerCountText, GamesDefinitions, GameMode, GameModeDetails } from '@/src/models/AppModels';
import { GameCardView } from '@/components/ui/GameCardView';
import { AudioManager } from '@/src/services/AudioManager';
import { nativeAds } from '@/src/services/nativeAds';
import { GameLibraryWebStyles } from '@/src/components/GameLibraryWebStyles';
import { OtherFunListView } from '@/src/components/games/OtherFunListView';

const libraryTabs = [
  { name: 'Games', icon: 'gamecontroller.fill', colors: gamesGradient, base: '#4219A8' },
  { name: 'Ideas', icon: 'shippingbox.fill', colors: ['#318BFD', '#116CDF', '#064DAB'], base: '#073B81' },
] as const;

export default function GamesScreen() {
  const router = useRouter();
  // Resolve UMP and prepare the SDK in the Android library. A quick tap on
  // Play should not race the first consent check. Only guides request banners.
  useEffect(() => {
    if (Platform.OS === 'android') void nativeAds?.start();
  }, []);
  const params = useLocalSearchParams<{ defaultTab?: string; resetAt?: string }>();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();

  // Constrain by maxWidth 1200 and paddingHorizontal 16 (32 total)
  const maxInnerWidth = Math.min(windowWidth, SCREEN_LAYOUT.library) - SCREEN_LAYOUT.gutter * 2;
  const [measuredWidth, setMeasuredWidth] = useState<number>(0);
  const [selectedLibraryTab, setSelectedLibraryTab] = useState<'Games' | 'Ideas'>('Games');
  const [selectedModeFilter, setSelectedModeFilter] = useState<GameMode | null>(null);
  const scrollViewRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (params.defaultTab === 'Games') {
      setSelectedLibraryTab('Games');
    }
    if (params.resetAt) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, [params.defaultTab, params.resetAt]);

  const filteredGames = GamesDefinitions.filter(game =>
    (Platform.OS !== 'web' && selectedModeFilter) ? game.id.supportedModes.includes(selectedModeFilter) : true
  );

  const effectiveWidth = measuredWidth > 0 ? measuredWidth : (maxInnerWidth > 0 ? maxInnerWidth : 358);
  let numCols = 2;
  let gridGap = 12;
  if (effectiveWidth >= 960) {
    numCols = 4;
    gridGap = 16;
  } else if (effectiveWidth >= 580) {
    numCols = 3;
    gridGap = 14;
  } else {
    numCols = 2;
    gridGap = 12;
  }
  const columnWidth = Math.max(1, Math.floor((effectiveWidth - (numCols - 1) * gridGap - 0.5) / numCols));

  return (
    <View style={styles.container}>
      <GameLibraryWebStyles />
      <AppBackgroundView />
      <ScrollView
        testID="library-scroll"
        ref={scrollViewRef}
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 6, paddingBottom: tabContentBottom(insets.bottom) }]}
      >
        <View testID="page-toolbar" style={[styles.header, screenLayout.toolbar]}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <BrandWordmark testID="home-logo-img" />
          </View>
          <View style={{ flex: 1 }} />
          {Platform.OS !== 'web' && (
            <TouchableOpacity onPress={() => router.push(useAuthStore.getState().currentUser?.isAnonymous ? '/auth' : '/lobby/join')} activeOpacity={0.85}>
              <LiquidGlass variant="high" radius={20} style={styles.joinButton} shadow={false}>
                <IconSymbol name="number" size={13} color="#fff" />
                <Text style={styles.joinText}>Join</Text>
              </LiquidGlass>
            </TouchableOpacity>
          )}
          <ProfileButton testID="home-profile-btn" onPress={() => router.push('/profile')} />
        </View>

        {/* Library Tabs (Games | Ideas) */}
        <View style={styles.libraryTabsContainer}>
          <View style={styles.libraryTabsWrapperOuter}>
            <View style={styles.libraryTabsInner}>
              {libraryTabs.map(({ name, icon, colors, base }) => {
                const active = selectedLibraryTab === name;
                return (
                  <Pressable key={name} testID={`tab-library-${name.toLowerCase()}`}
                    accessibilityRole="button" accessibilityLabel={name} accessibilityState={{ selected: active }}
                    style={styles.libraryTab} onPress={() => setSelectedLibraryTab(name)}>
                    {({ pressed }) => (
                      <>
                        {active && <View pointerEvents="none" style={[styles.selectorBase, { backgroundColor: base }]} />}
                        <View pointerEvents="none" style={[styles.selectorFace, pressed && styles.selectorPressed]}>
                          {active && <LinearGradient colors={colors} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }}
                            style={styles.selectorFill} />}
                          <IconSymbol name={icon} size={active ? 18 : 16} color={active ? '#FFF' : '#ABAFC4'} weight="bold" />
                          <Text style={[styles.libraryTabText, active && styles.libraryTabTextActive]}>{name}</Text>
                        </View>
                      </>
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {selectedLibraryTab === 'Games' ? (
          <>
            {/* Mode Filters - hidden on web since web is local 1-Phone only */}
            {Platform.OS !== 'web' && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modeFilterContainer}>
                <TouchableOpacity
                  style={[styles.modeFilterChip, selectedModeFilter === null && styles.modeFilterChipActive]}
                  onPress={() => setSelectedModeFilter(null)}
                  activeOpacity={0.7}
                >
                  <IconSymbol
                    name="square.grid.2x2.fill"
                    size={11}
                    color={selectedModeFilter === null ? Colors.blue : 'rgba(255,255,255,0.55)'}
                  />
                  <Text style={[styles.modeFilterText, selectedModeFilter === null && styles.modeFilterTextActive]}>All</Text>
                </TouchableOpacity>
                {Object.values(GameMode).map(mode => {
                  const isActive = selectedModeFilter === mode;
                  return (
                    <TouchableOpacity
                      key={mode}
                      style={[styles.modeFilterChip, isActive && styles.modeFilterChipActive]}
                      onPress={() => setSelectedModeFilter(mode)}
                      activeOpacity={0.7}
                    >
                      <IconSymbol
                        name={GameModeDetails[mode].icon as any}
                        size={11}
                        color={isActive ? Colors.blue : 'rgba(255,255,255,0.55)'}
                      />
                      <Text style={[styles.modeFilterText, isActive && styles.modeFilterTextActive]}>
                        {GameModeDetails[mode].title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}

            {/* Game Grid */}
            <View
              style={[styles.gamesGrid, Platform.OS !== 'web' && { gap: gridGap }]}
              testID="games-grid"
              onLayout={(e: LayoutChangeEvent) => {
                if (Platform.OS === 'web') return;
                const w = e.nativeEvent.layout.width;
                if (w > 0 && Math.abs(w - measuredWidth) > 1) {
                  setMeasuredWidth(w);
                }
              }}
            >
              {filteredGames.map((game) => (
                <View key={game.id.id} style={Platform.OS === 'web' ? undefined : { width: columnWidth }} testID={`game-card-${game.id.id}`}>
                  <Pressable
                    style={styles.gameButton}
                    accessibilityLabel={`Open ${game.id.name}, ${getPlayerCountText(game.id.minPlayers, game.id.maxPlayers)}`}
                    onPress={() => {
                      if (Platform.OS === 'web') void AudioManager.play('buttonTap', .6);
                      router.push(`/game/${game.id.id}` as any);
                    }}
                    testID={`game-card-touch-${game.id.id}`}
                    accessibilityRole="button"
                  >
                    {({ pressed }) => <GameCardView game={game} pressed={pressed} />}
                  </Pressable>
                </View>
              ))}
            </View>

            {/* Empty State */}
            {filteredGames.length === 0 && (
              <View style={styles.emptyStateContainer}>
                <IconSymbol name="gamecontroller" size={48} color="rgba(255,255,255,0.3)" />
                <Text style={styles.emptyStateTitle}>No Games</Text>
                <Text style={styles.emptyStateDesc}>
                  {selectedModeFilter === null
                    ? "Games will appear here as they are added."
                    : "No games support this mode yet."}
                </Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.ideasContainer}>
            <OtherFunListView />
          </View>
        )}
        {Platform.OS === 'web' && <a href="/games" style={{ color: '#c3b0ff', textAlign: 'center', padding: 16 }}>Browse all party games and rules</a>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080F',
  },
  scrollContent: {
    paddingHorizontal: SCREEN_LAYOUT.gutter,
    maxWidth: SCREEN_LAYOUT.library,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  title: {
    fontFamily: 'Viral-Black',
    fontSize: 25,
    color: 'white',
  },
  logo: {
    width: 150,
    height: 36,
  },
  logoImage: {
    height: 30,
    width: 140,
  },
  joinButton: {
    minHeight: SCREEN_LAYOUT.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  joinText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '800',
  },
  libraryTabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  libraryTabsWrapperOuter: {
    backgroundColor: '#20212C',
    boxShadow: 'inset 0px 2px 4px rgba(0,0,0,0.42), 0px 4px 10px rgba(0,0,0,0.25)',
    borderRadius: 27,
    padding: 5,
    maxWidth: 260,
    width: '100%',
  },
  libraryTabsInner: {
    flexDirection: 'row',
  },
  libraryTab: {
    minHeight: 44,
    flex: 1,
    borderRadius: 22,
  },
  selectorBase: {
    ...StyleSheet.absoluteFill, borderRadius: 22,
    boxShadow: '0px 3px 5px rgba(0,0,0,0.4)',
  },
  selectorFace: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 3,
  },
  selectorPressed: { transform: [{ translateY: 2 }] },
  selectorFill: {
    ...StyleSheet.absoluteFill, borderRadius: 22,
    boxShadow: 'inset 0px 2px 3px rgba(255,255,255,0.28), inset 0px -2px 3px rgba(22,10,64,0.2)',
  },
  libraryTabText: {
    color: '#ABAFC4',
    fontSize: 13,
    fontWeight: '600',
  },
  libraryTabTextActive: {
    color: 'white',
    fontWeight: '700',
  },
  modeFilterContainer: {
    flexDirection: 'row',
    gap: 6,
    paddingBottom: 20,
  },
  modeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: Platform.OS === 'android' ? Colors.surface2 : 'rgba(255,255,255,0.05)',
  },
  modeFilterChipActive: {
    borderColor: 'rgba(10, 132, 255, 0.45)',
    backgroundColor: 'rgba(10, 132, 255, 0.10)',
  },
  modeFilterText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '500',
    includeFontPadding: false,
  },
  modeFilterTextActive: {
    color: Colors.blue,
    fontWeight: '600',
  },
  gamesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  gameButton: {
    borderRadius: 18,
    boxShadow: '0px 6px 8px -2px rgba(0,0,0,0.58)',
  },
  ideasContainer: {
    paddingVertical: 10,
  },
  ideasPlaceholderText: {
    color: 'rgba(255,255,255,0.5)',
    fontFamily: 'Viral-Regular',
    fontSize: 16,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    gap: 8,
  },
  emptyStateTitle: {
    color: 'white',
    fontSize: 17,
    fontFamily: 'Viral-Black',
    marginTop: 8,
  },
  emptyStateDesc: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    textAlign: 'center',
  },
});
