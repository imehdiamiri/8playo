import { ProfileButton } from '@/src/components/ProfileButton';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { WebDesign } from '@/src/theme/WebDesign';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Platform } from 'react-native';

// Platform-safe BlurView
let BlurView: any = null;
if (Platform.OS === 'ios') {
  try { BlurView = require('expo-blur').BlurView; } catch {}
}
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useRouter } from 'expo-router';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CardCategoriesList, ALL_CARDS } from '@/src/models/CardModels';
import { PartyToolsSection } from '@/src/components/tools/PartyToolsSection';

const libraryLayout = Platform.OS === 'web' || Platform.OS === 'android';

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const totalCardsCount = ALL_CARDS.length;

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      <ScrollView testID="tools-scroll" contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 6, paddingBottom: tabContentBottom(insets.bottom) }]}>
        
        {/* Header */}
        <View testID="page-toolbar" style={[styles.header, screenLayout.toolbar, libraryLayout && styles.libraryHeader]}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Tools</Text>
          </View>
          <View style={{ flex: 1 }} />
          <ProfileButton testID="tools-profile-btn" onPress={() => router.push('/profile')} />
        </View>

        {/* Tools Section */}
        <PartyToolsSection showsHeader={false} />

        {/* Cards Section — distinct container */}
        <View style={styles.cardsSectionWrapper}>
          {!libraryLayout && <LinearGradient
            colors={['rgba(255,90,140,0.10)', 'rgba(120,80,255,0.06)', 'rgba(255,255,255,0.02)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />}
          {!libraryLayout && <View style={styles.cardsSectionBorder} pointerEvents="none" />}

          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.titleIconBadge}>
                <IconSymbol name="rectangle.fill.on.rectangle.angled.fill" size={libraryLayout ? 20 : 14} color={libraryLayout ? WebDesign.success : '#FF5A8C'} weight="bold" />
              </View>
              <Text style={styles.sectionTitle}>Ready to Use Cards</Text>
            </View>
            <View style={{ flex: 1 }} />
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>{libraryLayout ? totalCardsCount.toLocaleString('en-US') : totalCardsCount}</Text>
            </View>
          </View>

          <View style={styles.cardsList}>
            {/* Categories */}
            <View style={styles.categoriesContainer}>
              {CardCategoriesList.map((category) => (
                <TouchableOpacity 
                  key={category.id} 
                  testID={`cards-category-${category.id}`}
                  accessibilityRole="button"
                  style={styles.rowContainer} 
                  activeOpacity={0.8}
                  onPress={() => router.push(`/cards/${category.id}` as any)}
                >
                  {Platform.OS === 'ios' && BlurView ? (
                    <BlurView intensity={25} tint="dark" style={styles.categoryRow}>
                      <LinearGradient colors={['rgba(255,255,255,0.04)', 'rgba(255,255,255,0.00)']} style={styles.categoryBackground}>
                        <View style={[styles.categoryIconContainer, { backgroundColor: category.accentColor + '20' }]}>
                          <IconSymbol name={category.icon as any} size={18} color={category.accentColor} />
                        </View>
                        <View style={styles.categoryTextContainer}>
                          <Text style={[styles.categoryTitle, { color: category.accentColor }]}>{category.title}</Text>
                          <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                        </View>
                        <IconSymbol name="chevron.right" size={16} color="rgba(255,255,255,0.3)" />
                      </LinearGradient>
                    </BlurView>
                  ) : (
                    <View style={[styles.categoryRow, { backgroundColor: libraryLayout ? WebDesign.panel.backgroundColor : 'rgba(20,20,30,0.92)' }]}>
                      <LinearGradient colors={['rgba(255,255,255,0.04)', 'rgba(255,255,255,0.00)']} style={styles.categoryBackground}>
                        <View style={[styles.categoryIconContainer, { backgroundColor: category.accentColor + '20' }]}>
                          <IconSymbol name={category.icon as any} size={18} color={category.accentColor} />
                        </View>
                        <View style={styles.categoryTextContainer}>
                          <Text style={[styles.categoryTitle, !libraryLayout && { color: category.accentColor }]}>{category.title}</Text>
                          <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                        </View>
                        <IconSymbol name="chevron.right" size={16} color={libraryLayout ? '#AAB8CD' : 'rgba(255,255,255,0.3)'} />
                      </LinearGradient>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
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
    maxWidth: SCREEN_LAYOUT.tools,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  libraryHeader: {
    minHeight: WebDesign.touchSize,
    marginBottom: 16,
  },
  headerTextContainer: {
    gap: 2,
  },
  headerTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 28,
    color: 'white',
  },
  bookmarkButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardsSectionWrapper: {
    marginTop: 20,
    padding: 14,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.02)',
    gap: 14,
    ...(libraryLayout && { marginTop: 24, padding: 0, gap: 12, borderRadius: 0, backgroundColor: 'transparent' }),
  },
  cardsSectionBorder: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitleRow: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleIconBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,90,140,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,90,140,0.25)',
    ...(libraryLayout && { backgroundColor: 'transparent', borderWidth: 0, width: 24 }),
  },
  sectionTitle: {
    flexShrink: 1,
    fontFamily: 'Viral-Black',
    fontSize: libraryLayout ? 20 : 16,
    color: 'white',
  },
  totalBadge: {
    backgroundColor: libraryLayout ? '#163032' : 'rgba(255,255,255,0.08)',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  totalBadgeText: {
    fontSize: libraryLayout ? 13 : 11,
    fontWeight: '900',
    color: libraryLayout ? WebDesign.success : 'rgba(255,255,255,0.55)',
    ...(libraryLayout && WebDesign.numbers),
  },
  cardsList: {
    gap: 10,
  },
  rowContainer: {
    borderRadius: 18,
    overflow: 'hidden',
    ...(libraryLayout && WebDesign.rowOutline),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  categoriesContainer: {
    gap: 8,
  },
  categoryRow: {
    borderRadius: libraryLayout ? 17 : 18,
    overflow: 'hidden',
    borderWidth: libraryLayout ? 0 : 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  categoryBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
    ...(libraryLayout && { paddingVertical: 8, paddingHorizontal: 12, gap: 12 }),
  },
  categoryIconContainer: {
    width: libraryLayout ? 40 : 44,
    height: libraryLayout ? 40 : 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTextContainer: {
    flex: 1,
    gap: libraryLayout ? 2 : 4,
  },
  categoryTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 17,
    color: 'white',
  },
  categorySubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: libraryLayout ? '#BFC9DC' : 'rgba(255,255,255,0.5)',
  },
});
