import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { webGameGuides } from '@/src/constants/WebGameGuides';
import { type GameDefinition, getPlayerCountText } from '@/src/models/AppModels';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { WebDesign as D } from '@/src/theme/WebDesign';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { ScreenHeader } from '../ScreenHeader';

type Props = {
  definition: GameDefinition;
  onBack: () => void;
  onSolo: () => void;
  onSetup: () => void;
};

const ratio = 378 / 250;

export function WebGameGuide({ definition, onBack, onSolo, onSetup }: Props) {
  const game = definition.id;
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [friends, setFriends] = useState(false);
  const canPlaySolo = game.minPlayers === 1;
  const solo = canPlaySolo && !friends;
  const bottom = tabContentBottom(insets.bottom);
  const heightLeft = height - bottom - insets.top - 66;
  const split = width >= 680 || (width >= 520 && width > height);
  const landscape = split && heightLeft < 400;
  const compact = landscape || (!split && heightLeft < 590);
  // Reserve the tab bar plus enough space to keep all three steps and the
  // single action visible on phones. Long text can still scroll at high zoom.
  const maxArtHeight = split
    ? heightLeft - (landscape ? 78 : 12)
    : heightLeft - (canPlaySolo ? 128 : 76) - (compact ? 183 : width < 360 ? 305 : 281);
  const artWidth = Math.max(landscape && heightLeft < 190 ? 122 : 144, Math.floor(maxArtHeight * ratio));
  // Keep the clue visible when the player label would cover most of a small image.
  const caption = Math.min(artWidth, width - 32) < 280 &&
    ['finger_count', 'mind_sync', 'wrong_answers_only', 'secret_mission'].includes(game.id);
  const tight = landscape ? heightLeft < 190 : caption && heightLeft < 355;
  const widthLimit = split ? 880 : 460;
  const steps = webGameGuides[game.id];

  const instructions = (
    <View testID="game-detail-instructions" style={{ gap: tight ? 4 : compact ? 7 : 14 }}>
      {!landscape && !tight && <Text accessibilityRole="header" style={styles.heading}>How to play</Text>}
      {steps.map(([title, detail], i) => (
        <View key={title} testID={`instruction-step-${i + 1}`} style={styles.step}>
          <View style={[styles.badge, compact && styles.smallBadge, tight && styles.tinyBadge]}>
            <Text style={styles.number}>{i + 1}</Text>
          </View>
          {compact ? (
            <Text style={[styles.detail, styles.inline]}>
              {!tight && <Text style={styles.inlineTitle}>{title}  </Text>}{detail}
            </Text>
          ) : (
            <View style={styles.copy}>
              <Text style={styles.label}>{title}</Text>
              <Text style={styles.detail}>{detail}</Text>
            </View>
          )}
        </View>
      ))}
    </View>
  );

  const controls = (
    <View style={[styles.controls, landscape && styles.horizontal, tight && { marginTop: 8 }]}>
      {canPlaySolo && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Players"
          style={[styles.segment, landscape && styles.flex]}>
          {['Solo', 'With friends'].map((label, i) => {
            const checked = friends === (i === 1);
            return <Pressable key={label} testID={i ? 'game-guide-friends' : 'game-guide-solo'}
              accessibilityRole="radio" accessibilityState={{ checked }}
              style={[styles.choice, checked && styles.selected]} onPress={() => setFriends(i === 1)}>
              <Text style={[styles.choiceText, checked && styles.white]}>{label}</Text>
            </Pressable>;
          })}
        </View>
      )}
      <Pressable testID={solo ? 'game-detail-play-solo' : 'game-detail-mode-singleDevice'}
        accessibilityRole="button" accessibilityLabel={solo ? 'Play solo' : 'Set up game'}
        onPress={solo ? onSolo : onSetup}
        style={({ pressed }) => [styles.primary, compact && { minHeight: D.touchSize },
          landscape && styles.flex, pressed && { opacity: 0.8 }]}>
        {solo && <IconSymbol name="play.fill" size={18} color="white" />}
        <Text style={styles.primaryText}>{solo ? 'Play solo' : 'Set up game'}</Text>
        {!solo && <IconSymbol name="arrow.right" size={20} color="white" />}
      </Pressable>
    </View>
  );

  return <>
    <ScreenHeader gameActions title={game.name} leftIcon="chevron.left" maxWidth={widthLimit}
      leftTestID="game-detail-back-btn" onLeftPress={onBack} />
    <ScrollView testID="game-detail-scroll" contentContainerStyle={[screenLayout.frame,
      { paddingBottom: bottom, maxWidth: widthLimit, paddingTop: compact ? 0 : 8 },
      split && !landscape && { flexGrow: 1, justifyContent: 'center' }]}>
      <View style={[{ gap: compact ? 10 : 16 }, split && styles.columns]}>
        <View testID="game-detail-hero"
          style={[styles.art, split && styles.flex, { maxWidth: artWidth }]}>
          <View style={{ width: '100%', aspectRatio: ratio }}>
            <Image testID="game-detail-hero-img" source={definition.cover} defaultSource={definition.cover}
              resizeMode="cover" style={{ width: '100%', height: '100%' }} />
          </View>
          <View style={[styles.meta, (caption || artWidth < 160) && styles.shortMeta, caption && styles.caption]}>
            <Text style={[styles.metaText, artWidth < 160 && { fontSize: 11 }]}>{getPlayerCountText(game.minPlayers, game.maxPlayers)} · 1 phone</Text>
          </View>
        </View>
        <View style={[{ gap: compact ? 10 : D.actionGap }, split && styles.flex]}>
          {instructions}
          {!landscape && controls}
        </View>
      </View>
      {landscape && controls}
    </ScrollView>
  </>;
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  columns: { flexDirection: 'row', gap: SCREEN_LAYOUT.gutter, alignItems: 'center' },
  art: { width: '100%', alignSelf: 'center', borderRadius: 16, overflow: 'hidden', ...D.tileOutline },
  meta: { position: 'absolute', bottom: 8, left: 8, paddingHorizontal: 9, paddingVertical: 5,
    borderRadius: 16, backgroundColor: 'rgba(9,11,25,0.91)' },
  metaText: { ...D.numbers, color: 'white', fontWeight: '600', fontSize: 12 },
  shortMeta: { bottom: 0, left: 0, right: 0, alignItems: 'center', paddingHorizontal: 0, borderRadius: 0 },
  caption: { position: 'relative', backgroundColor: '#1B2030', paddingVertical: 4 },
  heading: { color: 'white', fontFamily: 'Viral-Black', fontSize: 20, lineHeight: 24 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { backgroundColor: '#292047', width: 34, height: 34, borderRadius: 11,
    flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  smallBadge: { width: 28, height: 28, borderRadius: 9 },
  tinyBadge: { width: 22, height: 22, borderRadius: 7 },
  number: { color: '#C7AFFF', fontFamily: 'Viral-Bold', fontSize: 17, ...D.numbers },
  copy: { flex: 1, gap: 2 },
  label: { color: 'white', fontFamily: 'Viral-Bold', fontSize: 17, lineHeight: 21 },
  detail: { color: '#C2C6DB', fontSize: 15, lineHeight: 20 },
  inline: { flex: 1, fontSize: 14, lineHeight: 18 },
  inlineTitle: { fontFamily: 'Viral-Bold', color: 'white', fontSize: 15 },
  controls: { gap: D.actionGap },
  horizontal: { flexDirection: 'row', marginTop: 12, alignItems: 'stretch' },
  segment: { flexDirection: 'row', padding: 4, backgroundColor: '#191B2B', borderRadius: 17 },
  choice: { flex: 1, minHeight: D.touchSize, justifyContent: 'center', alignItems: 'center', borderRadius: 13 },
  choiceText: { color: '#BCC1D8', textAlign: 'center', fontWeight: '600', fontSize: 15 },
  selected: { backgroundColor: '#3B3558' },
  white: { color: 'white' },
  primary: { ...D.action, minHeight: 54, flexDirection: 'row', gap: 8,
    justifyContent: 'center', alignItems: 'center' },
  primaryText: { color: 'white', fontSize: 19, fontFamily: 'Viral-Black' },
});
