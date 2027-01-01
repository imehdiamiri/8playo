import { Colors } from '@/src/theme/Colors';
import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  Pressable, 
  ScrollView,
  Keyboard,
  Platform,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from '@/src/utils/preferredHaptics';
import { EntryError, RemoveEntry } from '@/src/components/tools/EntryControls';
import { shuffled } from '@/src/utils/shuffle';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useToolAudio } from '@/src/hooks/useToolAudio';
import { FriendSuggestions } from '@/src/components/FriendSuggestions';
import { HorizontalStrip } from '@/src/components/HorizontalStrip';
import { WebDesign } from '@/src/theme/WebDesign';

const webLayout = Platform.OS === 'web' || Platform.OS === 'android' || Platform.OS === 'ios';

const TEAM_COLORS = [Colors.orange, Colors.cyan, '#FF2D55', Colors.green, '#AF52DE', Colors.yellow];
const TEAM_ICONS = ['flame.fill', 'bolt.fill', 'heart.fill', 'leaf.fill', 'star.fill', 'sparkles'];

export default function TeamSplitterToolScreen() {
  const toolAudio = useToolAudio('teams');
  const playButtonTap = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toolAudio.cue();
  };
  const insets = useSafeAreaInsets();
  const [names, setNames] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);
  const [isShuffling, setIsShuffling] = useState(false);

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [error, setError] = useState('');
  const addName = (value: string) => {
    const name = value.trim();
    if (!name || isShuffling) return;
    if (names.some(n => n.toLowerCase() === name.toLowerCase())) {
      setError('That name is already in the list. Try a nickname.');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setTeams([]);
    setNames([...names, name]);
    setError('');
    if (value === draft) setDraft('');
    playButtonTap();
  };

  const removeName = (name: string) => {
    if (isShuffling) return;
    setTeams([]);
    setError('');
    setNames(names.filter(n => n !== name));
    playButtonTap();
  };

  const split = () => {
    if (isShuffling || names.length < teamCount) return;
    Keyboard.dismiss();
    setIsShuffling(true);
    toolAudio.begin(500);
    const buckets: string[][] = Array.from({ length: teamCount }, () => []);
    shuffled(names).forEach((name, index) => buckets[index % teamCount].push(name));
    // Commit the result immediately. A delayed callback must never restore stale teams.
    setTeams(buckets);
    toolAudio.later(() => {
      setIsShuffling(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      toolAudio.finish();
    }, 500);
  };

  return (
    <View style={[styles.container, webLayout && { backgroundColor: '#090911' }]}>
      {Platform.OS === 'web' && <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes teamDeal { from { opacity: 0; transform: translateY(-12px) scale(.96) } }
          [data-testid^="teams-card-"] { animation: teamDeal .32s cubic-bezier(.2,.78,.35,1) both }
          [data-testid="teams-card-1"],[data-testid="teams-card-3"],[data-testid="teams-card-5"] { animation-delay: .06s }
        }
      `}</style>}
      {/* Input Row */}
      <View style={styles.inputRow}>
        <View style={styles.inputContainer}>
          <TextInput
            ref={inputRef}
            testID="teams-name-input"
            style={styles.input}
            placeholder="Add a name"
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={draft}
            editable={!isShuffling}
            accessibilityLabel="Player name"
            onChangeText={value => { setError(''); setDraft(value); }}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={() => addName(draft)}
            blurOnSubmit={false}
          />
        </View>
        <Pressable
          testID="teams-add-name-btn"
          accessibilityRole="button"
          accessibilityLabel="Add player"
          onPress={() => addName(draft)}
          disabled={!draft.trim() || isShuffling}
          style={({ pressed }) => [
            styles.addButton,
            pressed && { opacity: 0.8 },
            !draft.trim() && { opacity: 0.5 }
          ]}
        >
          <IconSymbol name="plus" size={16} color="white" weight="black" />
        </Pressable>
      </View>

      <EntryError message={error} />
      <View style={webLayout && { paddingHorizontal: 16, marginBottom: 8 }} pointerEvents={isShuffling ? 'none' : 'auto'}>
        <FriendSuggestions existingNames={names} onSelectFriend={addName} />
      </View>

      {/* Names Chips */}
      {names.length > 0 && (
        <View style={styles.chipsWrapper}>
          <HorizontalStrip id="teams-names" label="players" contentContainerStyle={styles.chipsScroll}>
            {names.map((name, i) => (
              <View key={name} testID={`teams-name-chip-${i}`} style={styles.chip}>
                <Text style={styles.chipText}>{name}</Text>
                <RemoveEntry name={name} disabled={isShuffling} onRemove={() => removeName(name)} testID={`teams-remove-${i}`} />
              </View>
            ))}
          </HorizontalStrip>
        </View>
      )}

      {/* Team Count Selector */}
      <View style={styles.teamCountContainer}>
        <Text style={styles.teamCountLabel}>TEAMS</Text>
        <View style={styles.teamCountRow}>
          {[2, 3, 4, 5, 6].map(n => {
            const isSelected = teamCount === n;
            return (
              <Pressable
                key={n}
                testID={`teams-count-btn-${n}`}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`${n} teams`}
                onPress={() => {
                  if (isShuffling || isSelected) return;
                  setTeams([]);
                  playButtonTap();
                  setTeamCount(n);
                }}
                style={[
                  styles.countBtn,
                  isSelected ? styles.countBtnSelected : styles.countBtnUnselected,
                  webLayout && { minHeight: WebDesign.touchSize, borderRadius: 14 },
                  webLayout && isSelected && { backgroundColor: '#39276A', borderColor: '#9F83EF' },
                ]}
                disabled={isShuffling}
              >
                <Text style={[
                  styles.countBtnText,
                  isSelected ? styles.countBtnTextSelected : styles.countBtnTextUnselected,
                  webLayout && isSelected && { color: 'white' },
                ]}>
                  {n}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        testID="teams-stage"
        style={styles.mainScroll}
        keyboardDismissMode="on-drag"
        contentContainerStyle={teams.length === 0 ? styles.emptyStateContainer : styles.teamsGrid}
      >
        {teams.length === 0 ? (
          <View style={styles.emptyState}>
            {webLayout ? <Image source={require('@/assets/images/tools/teams.png')} accessible={false}
              style={{ width: 108, height: 108 }} resizeMode="contain" />
              : <IconSymbol name="person.2.badge.gearshape.fill" size={44} color="rgba(255,255,255,0.4)" weight="semibold" />}
            <Text style={styles.emptyStateTitle}>Add names then tap Split</Text>
            <Text style={styles.emptyStateDesc}>Players will be randomly distributed into teams.</Text>
          </View>
        ) : (
          <View style={styles.gridContainer} accessibilityLiveRegion="polite">
            {teams.map((members, idx) => {
              const color = TEAM_COLORS[idx % TEAM_COLORS.length];
              const icon = TEAM_ICONS[idx % TEAM_ICONS.length];
              return (
                <View key={Platform.OS === 'web' ? JSON.stringify([idx, members]) : idx} style={styles.teamColumn}>
                  <View testID={`teams-card-${idx}`} style={[styles.teamCard, { backgroundColor: `${color}1A`, borderColor: `${color}4D` }]}>
                    <View style={styles.teamHeader}>
                      <IconSymbol name={icon as any} size={12} color={color} weight="bold" />
                      <Text style={styles.teamName}>Team {idx + 1}</Text>
                      <View style={{ flex: 1 }} />
                      <Text style={styles.teamSize}>{members.length}</Text>
                    </View>
                    <View style={styles.teamMembers}>
                      {members.map((name, i) => (
                        <View key={i} style={styles.memberRow}>
                          <View style={[styles.memberDot, { backgroundColor: `${color}B3` }]} />
                          <Text testID="teams-member-name" style={styles.memberName} numberOfLines={1}>{name}</Text>
                        </View>
                      ))}
                      {members.length === 0 && (
                        <Text style={styles.emptyMemberText}>—</Text>
                      )}
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Split Button */}
      <Pressable
        testID="teams-split-btn"
        accessibilityRole="button"
        onPress={split}
        disabled={names.length < teamCount || isShuffling}
        style={({ pressed }) => [
          styles.splitButtonContainer,
          { marginBottom: Math.max(24, insets.bottom + 8) },
          pressed && { opacity: 0.8 },
          (names.length < teamCount) && { opacity: 0.5 },
          isShuffling && { opacity: 0.8 }
        ]}
      >
        <LinearGradient
          colors={webLayout ? [WebDesign.primary, '#6035C6'] : [Colors.green, '#30B0C7']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.splitButton}
        >
          <IconSymbol name="shuffle" size={20} color={webLayout ? 'white' : '#08150F'} weight="heavy" />
          <Text style={styles.splitButtonText}>
            {isShuffling ? "Shuffling…" : teams.length === 0 ? "Split into Teams" : "Shuffle Again"}
          </Text>
        </LinearGradient>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 8,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 14,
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
    width: webLayout ? WebDesign.touchSize : 44,
    height: webLayout ? WebDesign.touchSize : 44,
    backgroundColor: webLayout ? WebDesign.primary : Colors.green,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsWrapper: {
    marginBottom: 14,
  },
  chipsScroll: {
    paddingHorizontal: 16,
    gap: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    paddingLeft: 14,
    borderRadius: 999,
  },
  chipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  teamCountContainer: {
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  teamCountLabel: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
    color: 'rgba(255,255,255,0.55)',
    marginBottom: 6,
  },
  teamCountRow: {
    flexDirection: 'row',
    gap: 6,
  },
  countBtn: {
    flex: 1,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  countBtnSelected: {
    backgroundColor: 'white',
    borderColor: 'white',
  },
  countBtnUnselected: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  countBtnText: {
    fontSize: 13,
    fontWeight: '900',
  },
  countBtnTextSelected: {
    color: 'black',
  },
  countBtnTextUnselected: {
    color: 'white',
  },
  mainScroll: {
    flex: 1,
  },
  emptyStateContainer: {
    flexGrow: 1,
    paddingTop: 40,
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    gap: 10,
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.55)',
  },
  emptyStateDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.4)',
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  teamsGrid: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 20,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
    rowGap: 10,
  },
  teamColumn: {
    width: '50%',
    paddingHorizontal: 5,
  },
  teamCard: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  teamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  teamName: {
    color: 'white',
    fontSize: 15,
    flexShrink: 1,
    fontWeight: '900',
  },
  teamSize: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: 'bold',
    fontVariant: ['tabular-nums'],
  },
  teamMembers: {
    gap: 4,
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  memberDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  memberName: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  emptyMemberText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
  },
  splitButtonContainer: {
    marginHorizontal: 20,
    marginBottom: 24,
    marginTop: 10,
    borderRadius: 999,
    shadowColor: Colors.green,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: webLayout ? 0 : 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  splitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: webLayout ? 16 : 999,
    minHeight: webLayout ? 54 : undefined,
    gap: 10,
  },
  splitButtonText: {
    color: webLayout ? 'white' : '#08150F',
    fontSize: 16,
    fontWeight: '900',
  },
});
