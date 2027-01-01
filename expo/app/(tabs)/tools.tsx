import { ProfileButton } from '@/src/components/ProfileButton';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { WebDesign } from '@/src/theme/WebDesign';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity } from 'react-native';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useRouter } from 'expo-router';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CardCategoriesList, ALL_CARDS } from '@/src/models/CardModels';
import { PartyToolsSection } from '@/src/components/tools/PartyToolsSection';

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const totalCardsCount = ALL_CARDS.length;

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      <ScrollView testID="tools-scroll" contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 6, paddingBottom: tabContentBottom(insets.bottom) }]}>
        
        {/* Header */}
        <View testID="page-toolbar" style={[styles.header, screenLayout.toolbar, styles.libraryHeader]}>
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
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <View style={styles.titleIconBadge}>
                <IconSymbol name="rectangle.fill.on.rectangle.angled.fill" size={20} color={WebDesign.success} weight="bold" />
              </View>
              <Text style={styles.sectionTitle}>Ready to Use Cards</Text>
            </View>
            <View style={{ flex: 1 }} />
            <View style={styles.totalBadge}>
              <Text style={styles.totalBadgeText}>{totalCardsCount.toLocaleString('en-US')}</Text>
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
                  <View style={styles.categoryRow}>
                    <LinearGradient colors={['rgba(255,255,255,0.04)', 'rgba(255,255,255,0.00)']} style={styles.categoryBackground}>
                      <View style={[styles.categoryIconContainer, { backgroundColor: category.accentColor + '20' }]}>
                        <IconSymbol name={category.icon as any} size={18} color={category.accentColor} />
                      </View>
                      <View style={styles.categoryTextContainer}>
                        <Text style={styles.categoryTitle}>{category.title}</Text>
                        <Text style={styles.categorySubtitle}>{category.subtitle}</Text>
                      </View>
                      <IconSymbol name="chevron.right" size={16} color={'#AAB8CD'} />
                    </LinearGradient>
                  </View>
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
  cardsSectionWrapper: {
    marginTop: 24,
    overflow: 'hidden',
    gap: 12,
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
    width: 24,
    height: 26,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    flexShrink: 1,
    fontFamily: 'Viral-Black',
    fontSize: 20,
    color: 'white',
  },
  totalBadge: {
    backgroundColor: '#163032',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  totalBadgeText: {
    fontSize: 13,
    fontWeight: '900',
    color: WebDesign.success,
    ...WebDesign.numbers,
  },
  cardsList: {
    gap: 10,
  },
  rowContainer: {
    borderRadius: 18,
    overflow: 'hidden',
    ...WebDesign.rowOutline,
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
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: WebDesign.panel.backgroundColor,
  },
  categoryBackground: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 12,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTextContainer: {
    flex: 1,
    gap: 2,
  },
  categoryTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 17,
    color: 'white',
  },
  categorySubtitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#BFC9DC',
  },
});
