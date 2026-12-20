import { TalkTopicGrid } from './TalkTopicGrid';
import { RELATIONSHIP_DISCUSSION_CARDS } from '@/src/content/cardsRelationshipDiscussion';
import React, { useState, useEffect, useLayoutEffect, useRef, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Animated, Easing, AccessibilityInfo, PanResponder, useWindowDimensions, Pressable, Platform, Modal, TextInput, KeyboardAvoidingView, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { CardCategory, CardCategoryInfo, ALL_CARDS, PartyCard, CardSubtype } from '@/src/models/CardModels';
import { useSavedCardsStore } from '@/src/store/useSavedCardsStore';
import { useCustomCardsStore } from '@/src/store/useCustomCardsStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CardDeckPicker, navigateCardIndex } from '@/src/utils/cardDeck';
import { CardLanguage, CardLanguageButtons, CardTranslationText } from './CardTranslation';
import { CardTopicStrip } from './CardTopicStrip';
import { WebDesign } from '@/src/theme/WebDesign';
import { AudioManager } from '@/src/services/AudioManager';

const deckPicker = new CardDeckPicker(AsyncStorage);
const web = Platform.OS === 'web';

// One-time index by category so we don't scan all 800+ cards on every filter change.
const CARDS_BY_CATEGORY: Record<string, PartyCard[]> = (() => {
  const out: Record<string, PartyCard[]> = {};
  for (const card of ALL_CARDS) {
    if (!out[card.category]) out[card.category] = [];
    out[card.category].push(card);
  }
  return out;
})();

const SWIPE_OUT_DURATION = 420;
// Stable fan silhouettes: clearly separate sheets without reordering them
// when a real face is promoted. Keep the spread within narrow phone gutters.
const DECK_BACK_POSES = [
  { x: -9, y: 20, angle: '-4deg', scale: 0.96 },
  { x: 9, y: 14, angle: '4deg', scale: 0.98 },
];

interface GestureConfig {
  locked: () => boolean;
  reducedMotion: boolean;
  canGoBack: boolean;
  threshold: number;
  swipe: (direction: 'left' | 'right') => void;
  reset: () => void;
}

// Keep one responder through the gesture. Only commit fresh callbacks and
// dimensions after React commits the corresponding card and its layout.
function createDeckGesture(position: Animated.ValueXY) {
  let config: GestureConfig | undefined;
  const { panHandlers } = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_event, gesture) =>
      !!config && !config.locked() && Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderGrant: () => { if (config && !config.locked()) position.stopAnimation(); },
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_event, { dx }) => {
      if (!config || config.locked() || config.reducedMotion) return;
      position.setValue({ x: config.canGoBack ? dx : Math.min(0, dx), y: 0 });
    },
    onPanResponderRelease: (_event, { dx }) => {
      if (!config || config.locked()) return;
      if (Math.abs(dx) > config.threshold) config.swipe(dx > 0 ? 'right' : 'left');
      else config.reset();
    },
    onPanResponderTerminate: () => config?.reset(),
  });
  return { panHandlers, configure(next: GestureConfig) { config = next; } };
}

interface Props {
  categoryId: CardCategory;
  renderHeader?: (onAdd?: () => void) => React.ReactNode;
}

function filterTitle(subtype: string) {
  return subtype.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^[a-z]/, letter => letter.toUpperCase());
}

export function CardsDeckRenderer({ categoryId, renderHeader }: Props) {
  const insets = useSafeAreaInsets();
  const category = CardCategoryInfo[categoryId];
  const [selectedSubtype, setSelectedSubtype] = useState<CardSubtype | null>(null);
  const [language, setLanguage] = useState<CardLanguage | null>(null);
  const [availableDeckHeight, setAvailableDeckHeight] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitionRef = useRef(false);
  const generationRef = useRef(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const localEdit = useRef(false);
  const [newCardText, setNewCardText] = useState('');

  const { savedCardIds, toggleCard, isCardSaved } = useSavedCardsStore();
  const { customCards, addCustomCard, removeCustomCard } = useCustomCardsStore();

  // Saving a card outside Favorites must not reshuffle the active deck.
  const favoriteIds = categoryId === CardCategory.Favorites ? savedCardIds : null;
  const categoryCards = useMemo(() => {
    // Combine built-in cards and custom cards for the category
    let allCategoryCards = [...(CARDS_BY_CATEGORY[categoryId] ?? [])];
    
    // Add custom cards matching the current category
    const customForCategory = customCards.filter(c => c.category === categoryId);
    allCategoryCards = [...customForCategory, ...allCategoryCards];

    if (categoryId === CardCategory.Favorites) {
      // Find all saved cards (both from ALL_CARDS and customCards)
      const savedBuiltIn = [...ALL_CARDS, ...RELATIONSHIP_DISCUSSION_CARDS].filter(c => favoriteIds?.includes(c.id));
      const savedCustom = customCards.filter(c => favoriteIds?.includes(c.id));
      return [...savedCustom, ...savedBuiltIn];
    }

    return allCategoryCards;
  }, [categoryId, customCards, favoriteIds]);

  const availableSubtypes = useMemo(
    () => {
      const topics = new Set(categoryCards.map(c => c.subtype));
      const featured = [CardSubtype.Psychology, CardSubtype.Relationships];
      return [...featured.filter(topic => topics.delete(topic)), ...topics];
    },
    [categoryCards]
  );

  const [deck, setDeck] = useState<PartyCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [fromEnd, setFromEnd] = useState(false);
  const deckLengthRef = useRef<number>(0);
  const [position] = useState(() => new Animated.ValueXY());
  const [shuffleVersion, setShuffleVersion] = useState(0);
  const activeKey = useRef('');
  const avoidRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReducedMotion(value); });
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    return () => { mounted = false; listener.remove(); position.stopAnimation(); };
  }, [position]);

  useLayoutEffect(() => {
    const generation = ++generationRef.current;
    // Synchronous edits preserve the current order. Other changes get a
    // fresh deal and invalidate any animation from the previous deck.
    if (localEdit.current) {
      localEdit.current = false;
      return;
    }
    transitionRef.current = true;
    position.stopAnimation();
    position.setValue({ x: 0, y: 0 });
    let cards = categoryCards;
    if (selectedSubtype) cards = cards.filter(c => c.subtype === selectedSubtype);
    const avoid = avoidRef.current;
    avoidRef.current = undefined;
    const key = `${categoryId}:${selectedSubtype || 'all'}`;
    deckPicker.open(key, cards, avoid).then(next => {
      if (generation !== generationRef.current) return;
      activeKey.current = key;
      setDeck(next);
      deckLengthRef.current = next.length;
      setFromEnd(false);
      setCurrentIndex(0);
      transitionRef.current = false;
      setIsTransitioning(false);
    });
    return () => { generationRef.current = generation + 1; position.stopAnimation(); };
  }, [categoryCards, categoryId, selectedSubtype, shuffleVersion, position]);

  useEffect(() => {
    const id = deck[currentIndex]?.id;
    if (id && activeKey.current) deckPicker.seen(activeKey.current, id);
  }, [deck, currentIndex]);

  // Reset only after the next card has committed, before painting. No 16ms timer
  // that can briefly apply the outgoing transform to the incoming card.
  useLayoutEffect(() => {
      position.setValue({ x: 0, y: 0 });
      transitionRef.current = false;
  }, [currentIndex, position]);

  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const baseW = windowWidth > 0 ? windowWidth : 390;
  const baseH = windowHeight > 0 ? windowHeight : 844;
  const talkGrid = categoryId === CardCategory.Talk;
  const shortScreen = talkGrid ? baseH < (web ? 610 : 700) : web && baseH < 510;
  const compactTalk = web && talkGrid && baseH < 730;
  const deckInset = compactTalk ? 32 : web ? 48 : 64;
  const maxCardHeight = Math.max(180, availableDeckHeight > 0 ? availableDeckHeight - deckInset : baseH - 364);
  // Intentional bounded portrait card with aspect ratio ~ 1 : 1.38, max width 460px on desktop
  const cardWidth = Math.min(baseW - 64, 460);
  const cardHeight = Math.min(cardWidth * 1.38, maxCardHeight);
  const swipeThreshold = Math.min(84, cardWidth * 0.22);
  const swipeOutDistance = cardWidth * 1.5;

  const [panResponder] = useState(() => createDeckGesture(position));

  const forceSwipe = (direction: 'left' | 'right') => {
    if (transitionRef.current) return;
    const nextIndex = navigateCardIndex(currentIndex, deckLengthRef.current, direction, fromEnd);
    const commit = () => {
      if (web) void AudioManager.play('deckFlick', .24);
      setFromEnd(nextIndex !== 0 && (fromEnd || (currentIndex === 0 && direction === 'right')));
      setCurrentIndex(nextIndex);
    };
    if (nextIndex === currentIndex) { resetPosition(); return; }
    if (reducedMotion || currentIndex >= deckLengthRef.current) { commit(); return; }
    transitionRef.current = true;
    setIsTransitioning(true);
    const generation = generationRef.current;
    const distance = swipeOutDistance;
    const x = direction === 'right' ? distance : -distance;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: SWIPE_OUT_DURATION,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start(({ finished }) => {
      if (generation !== generationRef.current) return;
      if (!finished) {
        position.setValue({ x: 0, y: 0 });
        transitionRef.current = false;
        setIsTransitioning(false);
        return;
      }
      setIsTransitioning(false);
      commit();
    });
  };

  const resetPosition = () => {
    if (transitionRef.current) return;
    Animated.timing(position, {
      toValue: { x: 0, y: 0 },
      duration: reducedMotion ? 0 : 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  };

  useLayoutEffect(() => {
    panResponder.configure({
      locked: () => transitionRef.current,
      canGoBack: deck.length > 1 || currentIndex > 0, reducedMotion, threshold: swipeThreshold,
      swipe: forceSwipe, reset: resetPosition,
    });
  });

  const beginDeal = () => {
    transitionRef.current = true;
    setIsTransitioning(true);
    setDeck([]);
  };
  const chooseFilter = (filter: CardSubtype | null) => {
    if (transitionRef.current || selectedSubtype === filter) return;
    beginDeal();
    setSelectedSubtype(filter);
  };

  const handleShuffle = () => {
    if (transitionRef.current) return;
    avoidRef.current = deck[currentIndex]?.id;
    beginDeal();
    setShuffleVersion(value => value + 1);
  };

  const handleAddCard = () => {
    if (!newCardText.trim() || transitionRef.current || localEdit.current) return;

    let subtype = CardSubtype.Personal;
    if (categoryId === CardCategory.Act) subtype = CardSubtype.Dare;
    else if (categoryId === CardCategory.Talk) subtype = CardSubtype.Discussion;
    else if (categoryId === CardCategory.Challenges) subtype = CardSubtype.Behavior;
    else if (categoryId === CardCategory.Penalty) subtype = CardSubtype.Penaltyfunny;
    else if (categoryId === CardCategory.Couple) subtype = CardSubtype.Playful;
    else if (categoryId === CardCategory.MostLikelyTo) subtype = CardSubtype.MLTFunny;

    const newCard: PartyCard = {
      id: `custom-${Date.now()}`,
      category: categoryId,
      subtype: selectedSubtype ?? subtype,
      text: newCardText.trim(),
      isSpicy: false,
    };

    localEdit.current = true;
    deckLengthRef.current++;
    setDeck(prev => [...prev.slice(0, currentIndex), newCard, ...prev.slice(currentIndex)]);
    addCustomCard(newCard);
    setNewCardText('');
    setIsAddModalVisible(false);
  };

  const removeFromDeck = (id: string) => {
    if (selectedSubtype && deck.length === 1) {
      chooseFilter(null);
      return;
    }
    localEdit.current = true;
    deckLengthRef.current = deck.length - 1;
    if (currentIndex === 0 || deck.length <= 2) setFromEnd(false);
    setDeck(prev => prev.filter(card => card.id !== id));
    setCurrentIndex(index => Math.max(0, Math.min(index, deck.length - 2)));
  };

  const handleSave = () => {
    if (transitionRef.current || localEdit.current || currentIndex >= deck.length) return;
    const { id } = deck[currentIndex];
    if (categoryId === CardCategory.Favorites) removeFromDeck(id);
    toggleCard(id);
  };

  const openAdd = () => {
    if (!transitionRef.current) setIsAddModalVisible(true);
  };

  const handleDelete = () => {
    setDeleteId(null);
    if (!deleteId || transitionRef.current || localEdit.current || deck[currentIndex]?.id !== deleteId) return;
    if (!customCards.some(card => card.id === deleteId)) return;
    removeFromDeck(deleteId);
    if (isCardSaved(deleteId)) toggleCard(deleteId);
    removeCustomCard(deleteId);
  };

  const previousOpacity = position.x.interpolate({
    inputRange: [0, swipeThreshold],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  const nextOpacity = position.x.interpolate({
    inputRange: [-swipeThreshold, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const renderCards = () => {
    if (!deck.length && isTransitioning) {
      return <Text style={styles.emptyText}>Shuffling cards…</Text>;
    }
    if (currentIndex >= deck.length) {
      return (
        <View style={[styles.emptyDeck, { width: cardWidth, height: cardHeight }]} testID="cards-empty-deck" {...(deck.length ? panResponder.panHandlers : {})}>
          <IconSymbol name="sparkle.magnifyingglass" size={48} color="rgba(255,255,255,0.3)" />
          <Text style={styles.emptyTextTitle}>{deck.length ? 'No more cards' : 'No saved cards yet'}</Text>
          <Text style={styles.emptyText}>{deck.length ? 'Shuffle to start over.' : 'Tap the star on a card to save it here.'}</Text>
          {deck.length > 0 && <Pressable testID="deck-previous-button" accessibilityRole="button" style={styles.shuffleAgain} onPress={() => forceSwipe('right')}>
            <Text style={styles.shuffleAgainText}>Previous card</Text>
          </Pressable>}
          {deck.length > 0 && <Pressable style={styles.shuffleAgain} accessibilityRole="button" onPress={handleShuffle}>
            <IconSymbol name="shuffle" size={16} color="black" />
            <Text style={styles.shuffleAgainText}>Shuffle deck</Text>
          </Pressable>}
        </View>
      );
    }

    // Fixed deck layers never get new offsets when the index commits. Only
    // the outgoing face and the real destination face move; no tail card is
    // inserted at a different visible position after the animation finishes.
    const prevIndex = navigateCardIndex(currentIndex, deck.length, 'right', fromEnd);
    const nextIndex = navigateCardIndex(currentIndex, deck.length, 'left', fromEnd);
    const layerCount = Math.min(DECK_BACK_POSES.length, deck.length - 1);
    const backgrounds = DECK_BACK_POSES.slice(0, layerCount).map((pose, index) => (
      <Animated.View key={`back-${index}`} testID={`deck-back-${index}`} pointerEvents="none"
        accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
        style={[styles.cardStyle, {
          width: cardWidth, height: cardHeight, zIndex: index,
          transform: [{ translateX: pose.x }, { translateY: pose.y }, { rotate: pose.angle }, { scale: pose.scale }],
          opacity: nextIndex === deck.length ? position.x.interpolate({
            inputRange: [-swipeOutDistance, 0], outputRange: [0, 1], extrapolate: 'clamp',
          }) : 1,
        }]}>
        <CardBack category={category} />
      </Animated.View>
    ));
    // Two-card decks can have the same destination in both directions.
    // Render each face once so that its text and language controls stay mounted.
    const indices = new Set([prevIndex, currentIndex, nextIndex]);
    const faces = [...indices].filter(index => index < deck.length).map(index => {
      const card = deck[index];
      const active = index === currentIndex;
      const previous = index === prevIndex;
      const next = index === nextIndex;
      const inputRange = [-swipeOutDistance, 0, swipeOutDistance];
      const top = position.x.interpolate({ inputRange, outputRange: [next ? 0 : 12, 12, previous ? 0 : 12], extrapolate: 'clamp' });
      const scale = position.x.interpolate({ inputRange, outputRange: [next ? 1 : 0.97, 0.97, previous ? 1 : 0.97], extrapolate: 'clamp' });
      const rotate = position.x.interpolate({
        inputRange: [-swipeOutDistance, 0, swipeOutDistance], outputRange: ['-8deg', '0deg', '8deg'], extrapolate: 'clamp',
      });
      const opacity = active ? position.x.interpolate({
        inputRange: [-swipeOutDistance, -swipeOutDistance * 0.7, 0, swipeOutDistance * 0.7, swipeOutDistance],
        outputRange: [0, 1, 1, 1, 0], extrapolate: 'clamp',
      }) : position.x.interpolate({
        inputRange: [-swipeOutDistance * 0.05, 0, swipeOutDistance * 0.05],
        outputRange: [next ? 1 : 0, 0, previous ? 1 : 0], extrapolate: 'clamp',
      });

      return (
        <Animated.View
          key={card.id}
          testID={active ? 'front-card' : previous ? 'previous-card' : 'stack-card-1'}
          accessibilityElementsHidden={!active}
          importantForAccessibility={active ? 'auto' : 'no-hide-descendants'}
          aria-hidden={!active}
          style={[
            styles.cardStyle,
            {
              width: cardWidth,
              height: cardHeight,
              transform: [
                { translateX: active ? position.x : 0 },
                { translateY: active ? 0 : top },
                { scale: active ? 1 : scale },
                { rotate: active ? rotate : '0deg' },
              ],
              zIndex: active ? 10 : 5,
              opacity,
            },
          ]}
          pointerEvents={active ? 'auto' : 'none'}
          {...(active ? panResponder.panHandlers : {})}
        >
          <CardFace card={card} category={category} language={language} onLanguage={setLanguage} active={active}
            saved={isCardSaved(card.id)} onSave={handleSave} locked={isTransitioning}
            compact={web && cardHeight < (language ? 520 : 340)} />
          {active && <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampLike, { opacity: nextOpacity }]}>
            <Text style={styles.stampText}>NEXT</Text>
          </Animated.View>}
          {active && deck.length > 1 && <Animated.View pointerEvents="none" style={[styles.stamp, styles.stampPrevious, { opacity: previousOpacity }]}>
            <Text style={styles.stampText}>PREV</Text>
          </Animated.View>}
        </Animated.View>
      );
    });
    return [...backgrounds, ...faces];
  };

  const renderActionBar = () => {
    if (currentIndex >= deck.length) return null;
    const currentCard = deck[currentIndex];
    const isSaved = currentCard ? isCardSaved(currentCard.id) : false;
    const total = deck.length;
    const inlineShuffle = compactTalk && !!renderHeader && !customCards.some(card => card.id === currentCard.id);
    const progress = (currentIndex + 1) / Math.max(total, 1);
    const shortcuts = (
      <View style={[styles.actionBar, isTransitioning && { opacity: 0.55 }]}>
        <Pressable testID="deck-shuffle-button" disabled={isTransitioning} accessibilityRole="button" accessibilityLabel="Shuffle deck" style={styles.actionButton} onPress={handleShuffle}>
          <IconSymbol name="shuffle" size={20} color="white" />
        </Pressable>
        {categoryId !== CardCategory.Favorites && (!web || !renderHeader) && (
          <Pressable testID="deck-add-button" accessibilityRole="button" accessibilityLabel="Add custom card"
            disabled={isTransitioning} style={styles.actionButton} onPress={openAdd}>
            <IconSymbol name="plus" size={22} color="white" />
          </Pressable>
        )}
        {!web && <Pressable testID="deck-save-button" accessibilityRole="button"
          accessibilityLabel={isSaved ? 'Remove from favorites' : 'Save to favorites'}
          accessibilityState={{ selected: isSaved }} disabled={isTransitioning}
          style={styles.actionButton} onPress={handleSave}>
          <IconSymbol name={isSaved ? 'star.fill' : 'star'} size={22} color={isSaved ? category.accentColor : 'white'} />
        </Pressable>}
        {customCards.some(card => card.id === currentCard.id) && (
          <Pressable testID="deck-delete-button" accessibilityRole="button" accessibilityLabel="Delete custom card"
            disabled={isTransitioning} style={styles.actionButton} onPress={() => setDeleteId(currentCard.id)}>
            <IconSymbol name="trash" size={20} color="#FFBDB8" />
          </Pressable>
        )}
      </View>
    );

    return (
      <View style={[styles.actionWrap, compactTalk && { gap: 6 }, { maxWidth: 460, paddingBottom: Math.max(12, insets.bottom) }]}>
        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: category.accentColor }]} />
          </View>
          <Text style={styles.progressText}>{currentIndex + 1} / {total}</Text>
          {web && !inlineShuffle && shortcuts}
        </View>

        <View style={[styles.actionBar, inlineShuffle && { gap: 6 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous card" testID="deck-previous-button"
            disabled={isTransitioning || total < 2}
            style={[styles.nextButton, web && styles.previousWeb, { flex: 1, opacity: total < 2 ? 0.3 : 1 }]}
            onPress={() => forceSwipe('right')}>
            <IconSymbol name="arrow.left" size={18} color={web ? 'white' : 'black'} />
            <Text style={styles.nextButtonText} numberOfLines={1} adjustsFontSizeToFit>Previous</Text>
          </Pressable>
          {inlineShuffle && shortcuts}
          <Pressable 
            accessibilityRole="button"
            testID="deck-next-button" accessibilityLabel="Next card"
            disabled={isTransitioning}
            style={[styles.nextButton, { flex: 1 }]}
            onPress={() => forceSwipe('left')}
          >
            <Text style={styles.nextButtonText}>Next</Text>
            <IconSymbol name="arrow.right" size={18} color={web ? 'white' : 'black'} />
          </Pressable>
        </View>
        {!web && shortcuts}
      </View>
    );
  };

  const DeckLayout = shortScreen ? ScrollView : View;
  return <>
    {renderHeader?.(web && categoryId !== CardCategory.Favorites ? openAdd : undefined)}
    <DeckLayout style={styles.container}>
      {talkGrid ? <TalkTopicGrid topics={availableSubtypes} selected={selectedSubtype}
        disabled={isTransitioning} count={deck.length} onSelect={chooseFilter} title={filterTitle} /> :
      <CardTopicStrip key={categoryId} topics={availableSubtypes} selected={selectedSubtype}
        disabled={isTransitioning} reducedMotion={reducedMotion} onSelect={chooseFilter} title={filterTitle} />}
      <View style={[styles.deckContainer, shortScreen && { minHeight: 340 }]} onLayout={e => setAvailableDeckHeight(e.nativeEvent.layout.height)}>
        {renderCards()}
      </View>
      {renderActionBar()}

      <Modal transparent visible={deleteId !== null} animationType="none" onRequestClose={() => setDeleteId(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent} accessibilityViewIsModal>
            <Text style={styles.modalTitle}>Delete this card?</Text>
            <Text style={styles.modalSubtitle}>This also removes it from Favorites. You cannot undo this.</Text>
            <View style={styles.modalButtons}>
              <Pressable accessibilityRole="button" testID="cancel-card-delete" style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteId(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable accessibilityRole="button" testID="confirm-card-delete" style={[styles.modalButton, { backgroundColor: '#C53647' }]}
                onPress={handleDelete}>
                <Text style={styles.submitButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={isAddModalVisible}
        transparent={true}
        animationType={reducedMotion ? "none" : "fade"}
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setIsAddModalVisible(false)}
        >
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <Text style={styles.modalTitle}>Add Custom Card</Text>
              <Text style={styles.modalSubtitle}>{category.title}{selectedSubtype ? ` · ${selectedSubtype}` : ''}</Text>
              
              <TextInput
                testID="custom-card-prompt" accessibilityLabel="Card prompt"
                style={styles.input}
                placeholder="Type your card prompt here..."
                placeholderTextColor="rgba(255,255,255,0.4)"
                multiline={true}
                value={newCardText}
                onChangeText={setNewCardText}
                maxLength={150}
                autoFocus={true}
              />
              
              <View style={styles.modalButtons}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.cancelButton]} 
                  onPress={() => {
                    setNewCardText('');
                    setIsAddModalVisible(false);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity testID="confirm-card-add" disabled={!newCardText.trim()} accessibilityRole="button"
                  style={[styles.modalButton, styles.submitButton, { backgroundColor: '#285CC5', opacity: newCardText.trim() ? 1 : 0.5 }]}
                  onPress={handleAddCard}
                >
                  <Text style={styles.submitButtonText}>Add Card</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>
    </DeckLayout>
  </>;
}

function CardFace({ card, category, language, onLanguage, active, saved, onSave, locked, compact }: {
  card: PartyCard; category: typeof CardCategoryInfo[CardCategory]; language: CardLanguage | null;
  onLanguage: (language: CardLanguage | null) => void; active: boolean; saved: boolean; onSave: () => void; locked: boolean; compact: boolean;
}) {
  const languages = <CardLanguageButtons selected={language} onSelect={onLanguage} active={active} />;
  const illustrated = web && !compact && card.category === CardCategory.Act && card.text.length <= 100 && !language;
  return (
    <View style={styles.cardContainer} testID={`card-face-${card.id}`}>
      <View style={[styles.cardAccent, { backgroundColor: category.accentColor }]} />
      <View style={styles.cardCorner}>
        <View style={[styles.cornerDot, { backgroundColor: category.accentColor }]} />
        <Text style={styles.cornerText} numberOfLines={web ? 1 : undefined}>{filterTitle(card.subtype).toUpperCase()}</Text>
        {web && <Pressable testID={active ? 'deck-save-button' : undefined} accessibilityRole="button"
          accessibilityLabel={saved ? 'Remove from favorites' : 'Save to favorites'}
          accessibilityState={{ selected: saved }} disabled={!active || locked} tabIndex={active ? 0 : -1} focusable={active}
          style={[styles.saveButton, saved && { backgroundColor: WebDesign.primary }]} onPress={onSave}>
          <IconSymbol name={saved ? 'star.fill' : 'star'} size={22} color={saved ? 'white' : '#5D40A4'} />
        </Pressable>}
      </View>
      <ScrollView style={{ flex: 1, zIndex: 2 }} contentContainerStyle={[styles.cardContent, compact && { paddingVertical: 4, paddingHorizontal: 12 }]} nestedScrollEnabled>
        {illustrated && <IconSymbol name={category.icon as any} size={44} color={WebDesign.primary} />}
        <Text accessibilityLiveRegion={active ? 'polite' : 'none'} testID={active ? 'card-english-text' : `card-preview-text-${card.id}`} style={[styles.cardText, illustrated && styles.actPrompt, compact && { fontSize: 17, lineHeight: 21 }]}>{card.text}</Text>
        <CardTranslationText cardId={card.id} language={language} active={active} compact={compact} />
      </ScrollView>
      {/* Keep the same content/controls mounted behind the front card: adding
          this row only on promotion would shrink the text area and snap it up. */}
      {!web && languages}
      {!(compact && language) && <View style={styles.cardFooter} pointerEvents="none">
        <View style={styles.swipeHint}>
          <IconSymbol name="chevron.left" size={13} color="#535B6B" />
          <IconSymbol name="hand.point.up.left.fill" size={18} color="#535B6B" />
          <Text style={styles.cardFooterText}>Swipe to browse</Text>
          <IconSymbol name="chevron.right" size={13} color="#535B6B" />
        </View>
      </View>}
      {web && languages}
      <View pointerEvents="none" style={styles.watermark}>
        <IconSymbol name={category.icon as any} size={140} color={category.accentColor + '0E'} />
      </View>
    </View>
  );
}

function CardBack({ category }: { category: any }) {
  return (
    <View style={[styles.cardContainer, styles.cardBack, { borderColor: category.accentColor + '30' }]}>
      <View style={[styles.backPattern, { backgroundColor: category.accentColor + '14' }]}>
        <IconSymbol name={category.icon as any} size={70} color={category.accentColor + '60'} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  deckContainer: {
    flex: 1,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  cardStyle: {
    // Allow vertical scrolling for long prompts while the deck owns horizontal drags.
    ...(Platform.OS === 'web' ? { touchAction: 'pan-y', userSelect: 'none' } as const : {}),
    position: 'absolute',
    alignSelf: 'center',
  },
  emptyDeck: {
    ...(Platform.OS === 'web' ? { touchAction: 'pan-y' } as const : {}),
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 12,
    alignSelf: 'center',
  },
  emptyTextTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 6,
  },
  emptyText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
  },
  shuffleAgain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'white',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
    marginTop: 8,
  },
  shuffleAgainText: {
    fontFamily: 'Viral-Black',
    fontSize: 14,
    color: 'black',
  },
  cardContainer: {
    flex: 1,
    backgroundColor: web ? '#FBFAFF' : '#FAFAFA',
    ...(Platform.OS === 'web' && WebDesign.deckOutline),
    borderRadius: 26,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 10,
  },
  cardBack: {
    backgroundColor: web ? '#E5D9FF' : '#E8ECF2',
    borderWidth: Platform.OS === 'web' ? WebDesign.deckOutline.borderWidth : 1.5,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backPattern: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardAccent: {
    height: web ? 0 : 6,
    width: '100%',
  },
  cardCorner: {
    marginTop: web ? 8 : 12,
    marginHorizontal: web ? 12 : 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    zIndex: 3,
  },
  cornerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  cornerText: {
    fontFamily: 'Viral-Black',
    fontSize: 11,
    letterSpacing: 1.5,
    color: 'rgba(0,0,0,0.5)',
    ...(web && { flex: 1, color: '#534482' }),
  },
  saveButton: {
    width: WebDesign.touchSize, height: WebDesign.touchSize, backgroundColor: '#FFF',
    borderRadius: 24, borderWidth: 1, borderColor: '#D9CFF7', alignItems: 'center', justifyContent: 'center',
  },
  actPrompt: { fontSize: 25, lineHeight: 30, color: '#211B40', marginTop: 12 },
  cardContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  cardText: {
    fontFamily: 'Viral-Black',
    fontSize: 20,
    color: '#111',
    textAlign: 'center',
    lineHeight: 28,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: web ? 4 : 12,
    zIndex: 3,
  },
  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#EDF0F5',
  },
  cardFooterText: {
    fontSize: 11,
    color: '#535B6B',
    letterSpacing: 0.2,
    fontWeight: '700',
  },
  watermark: {
    position: 'absolute',
    bottom: -20,
    right: -20,
    zIndex: 1,
    transform: [{ rotate: '-12deg' }],
  },
  stamp: {
    position: 'absolute',
    top: 36,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 3,
    zIndex: 5,
  },
  stampLike: {
    left: 24,
    borderColor: '#22C55E',
    transform: [{ rotate: '-14deg' }],
  },
  stampPrevious: {
    right: 24,
    borderColor: '#4776E9',
    transform: [{ rotate: '14deg' }],
  },
  stampText: {
    fontFamily: 'Viral-Black',
    fontSize: 22,
    color: '#111',
    letterSpacing: 1,
  },

  actionWrap: {
    width: '100%',
    alignSelf: 'center',
    paddingTop: 6,
    paddingBottom: 16,
    gap: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 4,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontFamily: 'Viral-Black',
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    minWidth: 50,
    textAlign: 'right',
  },
  actionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  actionButton: {
    width: web ? WebDesign.touchSize : 44,
    height: web ? WebDesign.touchSize : 44,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  nextButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 12,
    justifyContent: 'center',
    borderRadius: 28,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
    ...(web && { ...WebDesign.action, minHeight: 56 }),
  },
  previousWeb: { backgroundColor: WebDesign.panel.backgroundColor, ...WebDesign.rowOutline },
  nextButtonText: {
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '600',
    color: web ? 'white' : 'black',
    letterSpacing: 0.2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  keyboardView: {
    width: '100%',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: 'rgba(25,25,35,0.95)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 20,
    color: 'white',
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 18,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    color: 'white',
    padding: 16,
    fontSize: 16,
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  cancelButtonText: {
    fontFamily: 'Viral-Black',
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  submitButton: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  submitButtonText: {
    fontFamily: 'Viral-Black',
    fontSize: 14,
    color: 'white',
    fontWeight: 'bold',
  },
});
