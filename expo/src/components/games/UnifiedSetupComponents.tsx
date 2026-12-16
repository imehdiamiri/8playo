import { getWebAudioContext } from '@/src/utils/browserMediaAdapter';
import { Colors } from '@/src/theme/Colors';
import { WebDesign } from '@/src/theme/WebDesign';
import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { isWeb } from '@/src/utils/platform';
import React from 'react';
import { View, Text, StyleSheet, Pressable, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { GamePlayerColor } from './SharedGameComponents';
import { GameType } from '@/src/models/AppModels';
import { FriendSuggestions } from '@/src/components/FriendSuggestions';

interface SetupPlayersSectionProps {
  compact?: boolean;
  playerCount: number;
  playerNames: string[];
  minPlayers: number;
  maxPlayers: number;
  onUpdateCount: (count: number) => void;
  onUpdateName: (index: number, name: string) => void;
  onRemovePlayer?: (index: number) => void;
  onShufflePlayers?: () => void;
}

export function SetupPlayersSection({
  compact = false,
  playerCount,
  playerNames,
  minPlayers,
  maxPlayers,
  onUpdateCount,
  onUpdateName,
  onRemovePlayer,
  onShufflePlayers
}: SetupPlayersSectionProps) {
  const tint = compact ? '#F4F7FC' : Colors.green;
  const control = compact ? styles.compactStepper : { backgroundColor: 'rgba(52, 199, 89, 0.12)' };
  return (
    <View testID="setup-players-card" style={[styles.card, compact && { paddingVertical: 12 }]}>
      <View style={[styles.headerRow, compact && { gap: 4 }]}>
        <View style={styles.titleContainer}>
          {!compact && <IconSymbol name="person.2.fill" size={16} color={tint} />}
          <Text style={[styles.title, { color: tint }]}>Players</Text>
        </View>
        
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: compact ? 4 : 12 }}>
          {onShufflePlayers && playerCount >= 2 && (
            <TouchableOpacity 
              style={[styles.stepperButton, !compact && control]}
              accessibilityRole="button" accessibilityLabel="Shuffle players"
              onPress={onShufflePlayers}
              activeOpacity={0.7}
            >
              <IconSymbol name="shuffle" size={compact ? 19 : 14} color={tint} />
            </TouchableOpacity>
          )}
          
          <View style={[styles.stepperContainer, compact && { gap: 4 }]}>
            <Pressable 
              style={[styles.stepperButton, control, { opacity: playerCount <= minPlayers ? 0.3 : 1 }]}
              testID="setup-player-minus" accessibilityRole="button" accessibilityLabel="Remove a player"
              onPress={() => onUpdateCount(Math.max(minPlayers, playerCount - 1))}
              disabled={playerCount <= minPlayers}
            >
              <IconSymbol name="minus" size={compact ? 19 : 14} color={tint} />
            </Pressable>
            
            <Text style={[styles.stepperValue, { color: tint }]}>{playerCount}</Text>
            
            <Pressable 
              style={[styles.stepperButton, control, { opacity: playerCount >= maxPlayers ? 0.3 : 1 }]}
              testID="setup-player-plus" accessibilityRole="button" accessibilityLabel="Add a player"
              onPress={() => onUpdateCount(Math.min(maxPlayers, playerCount + 1))}
              disabled={playerCount >= maxPlayers}
            >
              <IconSymbol name="plus" size={compact ? 19 : 14} color={tint} />
            </Pressable>
          </View>
        </View>
      </View>
 
      <View style={[styles.playersList, compact && { marginTop: 8 }]}>
        {Array.from({ length: playerCount }).map((_, index) => (
          <View key={index} style={[styles.playerInputRow, compact && styles.compactRow]}>
            <View style={[styles.playerBadge, { backgroundColor: compact ? '#30264D' : GamePlayerColor.color(index) + '22' }]}>
              <Text style={[styles.playerBadgeText, { color: compact ? '#DDCCFF' : GamePlayerColor.color(index) }]}>
                {index + 1}
              </Text>
            </View>
            <TextInput
              style={[styles.playerInput, compact && { minHeight: WebDesign.touchSize }]}
              accessibilityLabel={`Player ${index + 1} name`}
              value={playerNames[index] || ''}
              onChangeText={(text) => onUpdateName(index, text)}
              placeholder={`Player ${index + 1}`}
              placeholderTextColor={compact ? '#AAB8CD' : 'rgba(255,255,255,0.3)'}
            />
            <TouchableOpacity
              style={styles.clearPlayerBtn}
              accessibilityRole="button"
              accessibilityLabel={`${playerCount > minPlayers ? 'Remove' : 'Clear'} player ${index + 1}`}
              onPress={() => {
                if (playerCount > minPlayers) {
                  if (onRemovePlayer) {
                    onRemovePlayer(index);
                  } else {
                    // Remove this player: shift names up and decrease count
                    const newNames = [...playerNames];
                    newNames.splice(index, 1);
                    newNames.forEach((n, i) => onUpdateName(i, n));
                    onUpdateName(newNames.length, '');
                    onUpdateCount(playerCount - 1);
                  }
                } else {
                  // At minimum — just clear the field text
                  onUpdateName(index, '');
                }
              }}
            >
              <View style={styles.clearPlayerIcon}><IconSymbol name="xmark" size={10} color="rgba(255,255,255,0.5)" /></View>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      {/* Friend Suggestions – quick-add offline friends */}
      <FriendSuggestions
        existingNames={playerNames.filter(Boolean)}
        onSelectFriend={(name) => {
          // First try to fill an empty slot
          const emptyIndex = playerNames.findIndex((n, i) => i < playerCount && !n.trim());
          if (emptyIndex !== -1) {
            onUpdateName(emptyIndex, name);
          } else if (playerCount < maxPlayers) {
            // All slots filled — add a new field
            onUpdateCount(playerCount + 1);
            setTimeout(() => onUpdateName(playerCount, name), 50);
          }
        }}
      />
    </View>
  );
}

interface SetupRoundsSectionProps {
  roundCount: number;
  minRounds?: number;
  maxRounds?: number;
  onUpdateRounds: (count: number) => void;
}

export function SetupRoundsSection({
  roundCount,
  minRounds = 1,
  maxRounds = 10,
  onUpdateRounds
}: SetupRoundsSectionProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleContainer}>
          <IconSymbol name="repeat" size={16} color={Colors.orange} />
          <Text style={[styles.title, { color: Colors.orange }]}>Rounds</Text>
        </View>
        
        <View style={styles.stepperContainer}>
          <Pressable 
            style={[styles.stepperButton, { backgroundColor: 'rgba(255, 149, 0, 0.12)' }]}
            onPress={() => onUpdateRounds(Math.max(minRounds, roundCount - 1))}
            disabled={roundCount <= minRounds}
          >
            <IconSymbol name="minus" size={14} color={Colors.orange} />
          </Pressable>
          
          <Text style={[styles.stepperValue, { color: Colors.orange }]}>{roundCount}</Text>
          
          <Pressable 
            style={[styles.stepperButton, { backgroundColor: 'rgba(255, 149, 0, 0.12)' }]}
            onPress={() => onUpdateRounds(Math.min(maxRounds, roundCount + 1))}
            disabled={roundCount >= maxRounds}
          >
            <IconSymbol name="plus" size={14} color={Colors.orange} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

interface SetupStartButtonProps {
  title?: string;
  subtitle?: string;
  icon?: string;
  tint?: string;
  disabled?: boolean;
  onPress: () => void;
}

export function SetupStartButton({
  title = "Start Game",
  subtitle,
  icon = "play.fill",
  tint = isWeb ? WebDesign.primary : "#007AFF",
  disabled = false,
  onPress
}: SetupStartButtonProps) {
  return (
    <Pressable 
      accessibilityRole="button"
      testID="setup-start-button"
      style={({ pressed }) => [styles.startButton, { backgroundColor: tint, opacity: disabled ? 0.5 : isWeb && pressed ? 0.84 : 1 }]}
      onPress={() => { getWebAudioContext(); onPress(); }}
      disabled={disabled}
    >
      <IconSymbol name={icon as any} size={20} color="white" />
      <View style={styles.startTextContainer}>
        <Text style={styles.startButtonText}>{title}</Text>
        {subtitle && <Text style={styles.startButtonSubtitle}>{subtitle}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compactStepper: { borderRadius: 14, backgroundColor: '#262739', borderWidth: 1, borderColor: WebDesign.panel.borderColor },
  compactRow: { backgroundColor: '#10111D', paddingVertical: 0, paddingRight: 0 },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: isWeb ? 0 : 14,
    ...(isWeb && WebDesign.panel),
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    ...(isWeb && { fontFamily: 'Viral-Bold' }),
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperButton: {
    width: SCREEN_LAYOUT.touchTarget,
    height: SCREEN_LAYOUT.touchTarget,
    borderRadius: SCREEN_LAYOUT.touchTarget / 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperValue: {
    ...(isWeb && WebDesign.numbers),
    fontSize: 20,
    fontWeight: 'bold',
    minWidth: 28,
    textAlign: 'center',
  },
  playersList: {
    marginTop: 16,
    gap: 8,
  },
  playerInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: isWeb ? 8 : 10,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: isWeb ? 4 : 8,
    borderRadius: 12,
  },
  playerBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playerBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  playerInput: {
    flex: 1,
    minWidth: 0,
    color: 'white',
    fontSize: 15,
    fontWeight: '500',
  },
  clearPlayerBtn: {
    flexShrink: 0,
    width: SCREEN_LAYOUT.touchTarget,
    height: SCREEN_LAYOUT.touchTarget,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearPlayerIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: isWeb ? 8 : 10,
    marginTop: isWeb ? 0 : 10,
    minHeight: isWeb ? 56 : undefined,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  startTextContainer: {
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: 'bold',
  },
  startButtonSubtitle: {
    ...(isWeb && WebDesign.numbers),
    color: isWeb ? '#F4F1FF' : 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 2,
  }
});
