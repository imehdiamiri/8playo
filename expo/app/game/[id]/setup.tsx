import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { METRONOME_RHYTHMS, MetronomeRhythm } from '@/src/utils/metronomeChallenge';
import { whitneyAvailable } from '@/src/services/drumMusic';
import { Colors } from '@/src/theme/Colors';
import { DIFFICULTIES } from '@/src/constants/EyeSightDifficulty';
import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Games, GameMode } from '@/src/models/AppModels';
import { useGameStore } from '@/src/store/useGameStore';
import { useFriendsStore } from '@/src/store/useFriendsStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { IMPOSTER_CATEGORY_LABELS, imposterWords } from '@/src/content/imposterWords';

import { SetupPlayersSection, SetupRoundsSection, SetupStartButton } from '@/src/components/games/UnifiedSetupComponents';

// ─── Game-specific option types ───
type MemoryGridSize = 'tiny3x4' | 'small4x4' | 'medium4x5' | 'large5x6' | 'huge6x6';
const GRID_SIZES: { id: MemoryGridSize; title: string; subtitle: string; pairs: number }[] = [
  { id: 'tiny3x4', title: '3×4', subtitle: '6 pairs', pairs: 6 },
  { id: 'small4x4', title: '4×4', subtitle: '8 pairs', pairs: 8 },
  { id: 'medium4x5', title: '4×5', subtitle: '10 pairs', pairs: 10 },
  { id: 'large5x6', title: '5×6', subtitle: '15 pairs', pairs: 15 },
  { id: 'huge6x6', title: '6×6', subtitle: '18 pairs', pairs: 18 },
];

const MP_DIFFICULTIES = [
  { id: 'easy', gridSize: 5, color: Colors.green },
  { id: 'medium', gridSize: 6, color: Colors.orange },
  { id: 'hard', gridSize: 7, color: Colors.red },
  { id: 'expert', gridSize: 8, color: '#AF52DE' },
];

const MP_MODES = [
  { id: 'timeRace', title: 'Time Race', icon: 'timer' },
  { id: 'turnBased', title: 'Turn-Based', icon: 'arrow.trianglehead.2.clockwise.rotate.90' },
];
const MP_DEFAULTS: Record<string, number> = { easy: 6, medium: 10, hard: 14, expert: 18 };

function pathLengthFor(difficulty: string, saved?: number) {
  const size = MP_DIFFICULTIES.find(d => d.id === difficulty)?.gridSize ?? 5;
  const length = typeof saved === 'number' && Number.isInteger(saved) ? saved : MP_DEFAULTS[difficulty] ?? 6;
  return Math.min(Math.max(length, size - 1), Math.floor(size * size / 2));
}

const TIO_GRID_SIZES = [4, 5, 6, 7];
const PARTY_OPTIONS: Record<string, { key: string; title: string; unit: string; options: number[]; initial: number }> = {
  mind_sync: { key: 'partyRounds', title: 'Rounds', unit: 'rounds', options: [3, 5, 7], initial: 3 },
  wrong_answers_only: { key: 'partySeconds', title: 'Time per player', unit: 'sec', options: [15, 30, 45], initial: 30 },
  secret_mission: { key: 'partyMinutes', title: 'Mission timer', unit: 'min', options: [3, 5, 10], initial: 5 },
};
const TIO_TILE_OPTIONS: Record<number, number[]> = {
  4: [4, 6, 8, 10],
  5: [6, 8, 10, 14],
  6: [8, 10, 14, 18],
  7: [10, 14, 18, 24],
};

export function generateStaticParams(): { id: string }[] {
  return Object.values(Games).map(game => ({ id: game.id }));
}

export default function GameSetupScreen() {
  const { id, group } = useLocalSearchParams<{ id: string, mode: GameMode, group?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { startSingleDeviceSession } = useGameStore();
  const { lastGameConfigs, lastPlayerNames, saveGameConfig, playerName, lastGlobalPlayerCount, lastGlobalPlayerNames } = useSettingsStore();
  
  
  const gameKey = id ? Object.keys(Games).find(key => Games[key].id === id) : null;
  const game = gameKey ? Games[gameKey] : null;
  const minPlayers = Math.max(game?.minPlayers ?? 1, isWeb && group === '1' ? 2 : 1);

  // Default player names: Player 1 = the user's onboarding name; everyone else from global last session.
  const getDefaultPlayerNames = (count: number): string[] => {
    return Array.from({ length: count }, (_, i) => {
      if (i === 0) return playerName || '';
      // Restore from global last names if available
      if (lastGlobalPlayerNames[i]) return lastGlobalPlayerNames[i];
      return '';
    });
  };

  // Clamp global player count to this game's min/max bounds
  const clampedGlobalCount = game
    ? Math.max(minPlayers, Math.min(lastGlobalPlayerCount, game.maxPlayers))
    : 2;

  const [playerCount, setPlayerCount] = useState(clampedGlobalCount);
  const [playerNames, setPlayerNames] = useState<string[]>(
    () => getDefaultPlayerNames(clampedGlobalCount)
  );
  const [showDuplicateError, setShowDuplicateError] = useState(false);
  const [roundCount, setRoundCount] = useState(1);
  const [eyeDifficulty, setEyeDifficulty] = useState('medium');

  // Games that have rounds (not grid/special games)
  const party = isWeb && id && Object.hasOwn(PARTY_OPTIONS, id) ? PARTY_OPTIONS[id] : undefined;
  const [partySelection, setPartySelection] = useState<{ id: string; value: number }>();
  const savedOption = party ? lastGameConfigs[id]?.[party.key] : undefined;
  const selectedOption = partySelection?.id === id ? partySelection.value : savedOption;
  const partyValue = party?.options.includes(selectedOption) ? selectedOption : party?.initial;
  const needsRounds = !party && !['reverse_singing', 'memory_grid', 'memory_path', 'tap_in_order', 'ten_tangle', 'color_trap', 'spin_bottle', 'draw_rush', 'reaction_time', 'eye_sight', 'drum_challenge'].includes(id || '');

  // ─── Memory Grid state ───
  const [mgGridSize, setMgGridSize] = useState<MemoryGridSize>('tiny3x4');

  // ─── Memory Path state ───
  const [mpDifficulty, setMpDifficulty] = useState('easy');
  const [mpGameMode, setMpGameMode] = useState('timeRace');
  const [mpSteps, setMpSteps] = useState(6);

  // ─── Tap In Order state ───
  const [tioGridSize, setTioGridSize] = useState(4);
  const [tioTileCount, setTioTileCount] = useState(6);

  // ─── Spin Bottle (Truth & Dare) state ───
  const [sbDifficulty, setSbDifficulty] = useState<'mild'|'classic'|'bold'>('classic');

  // ─── Color Trap state ───
  const [ctDifficulty, setCtDifficulty] = useState<'easy'|'medium'|'hard'|'extreme'>('medium');

  // ─── Draw Rush state ───
  const [drConceptMode, setDrConceptMode] = useState<'preset'|'freeDraw'>('preset');

  // ─── Drum Challenge state ───
  const [drumMode, setDrumMode] = useState<'whitney'|'metronome'>(whitneyAvailable ? 'whitney' : 'metronome');
  const metronomeCycles = 4;
  const [metronomeRhythm, setMetronomeRhythm] = useState<MetronomeRhythm>('4/4');

  // ─── Imposter state ───
  const [imposterStyle, setImposterStyle] = useState<'discussion'|'clue'>('discussion');
  const [imposterCategory, setImposterCategory] = useState('random');

  // ─── Restore last-used configs from persistent storage ───
  useEffect(() => {
    if (!id || !game) return;
    const saved = lastGameConfigs[id];
    // Prefer game-specific saved names; fall back to global last session names
    const savedNames = lastPlayerNames[id] || (lastGlobalPlayerNames.length ? lastGlobalPlayerNames : null);
    if (savedNames?.length) {
      const clampedCount = Math.max(minPlayers, Math.min(savedNames.length, game.maxPlayers));
      setPlayerCount(clampedCount);
      const namesToRestore = Array.from({ length: clampedCount }, (_, index) => {
        if (index === 0 && playerName) return playerName;
        const name = savedNames[index] ?? '';
        if (name.trim() === `Player ${index + 1}`) return '';
        return name;
      });
      setPlayerNames(namesToRestore);
    }
    if (!saved) return;
    if (id === 'eye_sight' && DIFFICULTIES.some(d => d.id === saved.difficulty)) setEyeDifficulty(saved.difficulty);
    if (id === 'memory_grid' && saved.gridSize) setMgGridSize(saved.gridSize);
    if (id === 'memory_path' && isWeb) {
      const difficulty = MP_DIFFICULTIES.find(d => d.id === saved.gridSize)?.id ?? 'easy';
      setMpDifficulty(difficulty);
      setMpGameMode(saved.gameMode === 'turnBased' ? 'turnBased' : 'timeRace');
      setMpSteps(pathLengthFor(difficulty, saved.pathLength));
    } else if (id === 'memory_path') {
      if (saved.gameMode) setMpGameMode(saved.gameMode);
      if (saved.gridSize) setMpDifficulty(saved.gridSize);
      if (saved.pathLength) setMpSteps(saved.pathLength);
    }
    if (id === 'tap_in_order') {
      if (saved.gridSize) setTioGridSize(saved.gridSize);
      if (saved.tileCount) setTioTileCount(saved.tileCount);
    }
    if (id === 'spin_bottle' && saved.difficulty) setSbDifficulty(saved.difficulty);
    if (id === 'color_trap' && saved.difficulty) setCtDifficulty(saved.difficulty);
    if (id === 'draw_rush' && saved.conceptMode) setDrConceptMode(saved.conceptMode);
    if (id === 'drum_challenge') {
      if (saved.drumMode) setDrumMode(whitneyAvailable && saved.drumMode === 'whitney' ? 'whitney' : 'metronome');
      if (METRONOME_RHYTHMS.some(r => r.id === saved.metronomeRhythm)) setMetronomeRhythm(saved.metronomeRhythm);
    }
    if (id === 'imposter' && saved.gameStyle) setImposterStyle(saved.gameStyle);
    if (id === 'imposter' && Object.hasOwn(IMPOSTER_CATEGORY_LABELS, saved.category)) setImposterCategory(saved.category);
  }, [id, minPlayers]);

  // Clamp TIO tile count when grid changes
  useEffect(() => {
    const opts = TIO_TILE_OPTIONS[tioGridSize] || [6];
    if (!opts.includes(tioTileCount)) setTioTileCount(opts[1] || opts[0]);
  }, [tioGridSize]);

  // Web changes the size and length together, preserving a restored custom length.
  useEffect(() => {
    if (!isWeb) setMpSteps(pathLengthFor(mpDifficulty));
  }, [mpDifficulty]);

  if (!game) {
    return (
      <View style={st.container}>
        <AppBackgroundView />
        <View style={st.centerContent}>
          <Text style={st.errorText}>Game not found</Text>
          <TouchableOpacity onPress={() => { if (router.canGoBack()) { router.back(); } else { router.replace('/(tabs)'); } }} style={st.backBtn}>
            <Text style={st.backBtnTx}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const hasDuplicateNames = () => {
    const active = playerNames.slice(0, playerCount);
    const trimmed = active.map((n, i) => (n.trim() || `Player ${i + 1}`).toLowerCase());
    return new Set(trimmed).size !== trimmed.length;
  };

  const updatePlayerName = (index: number, name: string) => {
    const n = [...playerNames]; n[index] = name; setPlayerNames(n);
    if (showDuplicateError) setShowDuplicateError(false);
  };

  const handleRemovePlayer = (index: number) => {
    const nextNames = [...playerNames];
    nextNames.splice(index, 1);
    setPlayerNames(nextNames);
    setPlayerCount(nextNames.length);
  };

  const handleShufflePlayers = () => {
    const shuffled = [...playerNames];
    // Fisher-Yates shuffle algorithm on active player slots
    for (let i = playerCount - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }
    setPlayerNames(shuffled);
  };

  const handleStart = () => {
    // Default empty names to "Player N" on active player slots only
    const active = playerNames.slice(0, playerCount);
    const finalNames = active.map((n, i) => n.trim() || `Player ${i + 1}`);
    if (hasDuplicateNames()) { setShowDuplicateError(true); return; }

    // Build game-specific config
    let config: Record<string, any> = party ? { [party.key]: partyValue } : {};
    switch (id) {
      case 'eye_sight':
        config = { difficulty: eyeDifficulty }; break;
      case 'memory_grid':
        config = { gridSize: mgGridSize }; break;
      case 'memory_path':
        config = { gameMode: mpGameMode, gridSize: mpDifficulty, pathLength: mpSteps }; break;
      case 'tap_in_order':
        config = { gridSize: tioGridSize, tileCount: tioTileCount }; break;
      case 'spin_bottle':
        config = { difficulty: sbDifficulty }; break;
      case 'color_trap':
        config = { difficulty: ctDifficulty }; break;
      case 'draw_rush':
        config = { conceptMode: drConceptMode }; break;
      case 'drum_challenge':
        config = { drumMode, metronomeCycles, metronomeRhythm }; break;
      case 'imposter':
        config = { gameStyle: imposterStyle, category: imposterCategory }; break;

    }

    startSingleDeviceSession(game!, finalNames, needsRounds ? roundCount : 1, config);
    void useFriendsStore.getState().rememberGamePlayers(active, playerName).catch(() => {
      console.warn('Could not save local players to Friends');
    });
    saveGameConfig(id!, config, finalNames);
    router.replace(`/game/${id}/session` as any);
  };

  // Stored paths include Start. The player only taps the remaining tiles.
  const stepsToFind = Math.max(0, mpSteps - 1);

  // ─── Subtitle for start button ───
  const getSubtitle = () => {
    if (party) return `${playerCount} players · ${partyValue} ${party.unit}`;
    switch (id) {
      case 'memory_grid': {
        const gs = GRID_SIZES.find(g => g.id === mgGridSize);
        return `${gs?.title} · ${gs?.pairs} pairs · ${playerCount} players`;
      }
      case 'memory_path': {
        const diff = MP_DIFFICULTIES.find(d => d.id === mpDifficulty);
        if (isWeb) return `${playerCount} players · ${diff?.gridSize}×${diff?.gridSize} · ${stepsToFind} steps`;
        const mode = MP_MODES.find(m => m.id === mpGameMode);
        return `${diff?.gridSize}×${diff?.gridSize} · ${stepsToFind} steps · ${mode?.title}`;
      }
      case 'tap_in_order':
        return `Number Memory · ${tioGridSize}×${tioGridSize} · ${tioTileCount} tiles`;
      default:
        return needsRounds ? `${roundCount} rounds · ${playerCount} players` : `${playerCount} players`;
    }
  };

  if (!game) {
    return (
      <View style={st.container}>
        <AppBackgroundView />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: 'white', fontSize: 18, fontFamily: 'Viral-Black', marginBottom: 16 }}>Loading Game...</Text>
          <TouchableOpacity onPress={() => { if (router.canGoBack()) { router.back(); } else { router.replace('/(tabs)'); } }} style={{ paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12 }}>
            <Text style={{ color: 'white', fontWeight: 'bold' }}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const mpDiffObj = MP_DIFFICULTIES.find(d => d.id === mpDifficulty)!;
  const mpMinSteps = Math.max(3, (mpDiffObj?.gridSize || 5) - 1);
  const mpMaxSteps = Math.floor((mpDiffObj?.gridSize || 5) ** 2 / 2);
  const webPath = isWeb && id === 'memory_path';

  return (
    <View style={st.container}>
      <AppBackgroundView />
      
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader title={game.name} subtitle={webPath ? undefined : 'Setup'} maxWidth={SCREEN_LAYOUT.form}
        leftLabel={webPath ? undefined : 'Back'} leftIcon="chevron.left" leftTestID="setup-back-btn"
        onLeftPress={() => {
          if (Platform.OS !== 'web' && router.canGoBack()) router.back();
          else router.dismissTo(`/game/${id}` as any);
        }} />

      <ScrollView 
        testID="setup-scroll" style={st.scrollView}
        contentContainerStyle={[st.scrollContent, webPath ? { paddingTop: 4, gap: 12 } : { paddingTop: 12 }]}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        
        <SetupPlayersSection
          compact={webPath}
          playerCount={playerCount}
          playerNames={playerNames}
          minPlayers={minPlayers}
          maxPlayers={game.maxPlayers}
          onUpdateCount={(count) => {
            setPlayerCount(count);
            if (count > playerNames.length) {
              const newNames = Array.from({ length: count - playerNames.length }, () => '');
              setPlayerNames([...playerNames, ...newNames]);
            } else {
              setPlayerNames(playerNames.slice(0, count));
            }
          }}
          onUpdateName={updatePlayerName}
          onRemovePlayer={handleRemovePlayer}
          onShufflePlayers={handleShufflePlayers}
        />
        
        {party && (
          <View style={st.card}>
            <Text style={[st.cardTitle, { color: WebDesign.accent }]}>{party.title}</Text>
            <View style={st.memoryChoices} accessibilityRole="radiogroup" accessibilityLabel={party.title}>
              {party.options.map(value => (
                <TouchableOpacity key={value} testID={`party-option-${value}`}
                  accessibilityRole="radio" accessibilityState={{ checked: value === partyValue }}
                  style={[st.optionChip, st.memoryChoice, value === partyValue && { backgroundColor: WebDesign.primary }]}
                  onPress={() => setPartySelection({ id, value })}>
                  <Text style={[st.optionChipTitle, value === partyValue && { color: '#fff' }]}>
                    {value}{party.key !== 'partyRounds' ? ' ' + party.unit : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
        {needsRounds && (
          <SetupRoundsSection
            roundCount={roundCount}
            minRounds={1}
            maxRounds={10}
            onUpdateRounds={setRoundCount}
          />
        )}

        {showDuplicateError && (
          <Text style={st.errorLabel}>Two or more players have the same name.</Text>
        )}

        {/* ══════════ IMPOSTER: Game Style ══════════ */}
        {id === 'imposter' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name="theatermasks.fill" size={16} color="#AF52DE" />
              <Text style={[st.cardTitle, { color: '#AF52DE' }]}>Game Style</Text>
            </View>
            {([
              { id: 'discussion' as const, title: 'Discussion Mode', subtitle: 'Talk together and find the Imposter', icon: 'bubble.left.and.bubble.right.fill', details: 'Free discussion · Timed conversation · Then voting', color: Colors.orange },
              { id: 'clue' as const, title: 'Clue Mode', subtitle: 'Give clues one by one', icon: 'magnifyingglass.circle.fill', details: 'Turn-based clues · No discussion · Then voting', color: '#AF52DE' },
            ]).map(style => {
              const sel = imposterStyle === style.id;
              return (
                <TouchableOpacity key={style.id} onPress={() => setImposterStyle(style.id)}
                  style={[st.imposterCard, sel && { borderColor: style.color + '99', backgroundColor: style.color + '1A' }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: style.color + '33', alignItems: 'center', justifyContent: 'center' }}>
                      <IconSymbol name={style.icon as any} size={18} color={style.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: '#fff', fontSize: 15, fontWeight: 'bold' }}>{style.title}</Text>
                      <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{style.subtitle}</Text>
                    </View>
                    {sel && <IconSymbol name="checkmark.circle.fill" size={20} color={style.color} />}
                  </View>
                  <Text style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginTop: 8 }}>{style.details}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {id === 'imposter' && (
          <View style={st.card}>
            <Text style={[st.cardTitle, { color: '#AF52DE' }]}>Word topics</Text>
            <Text style={{ color: '#aaa', fontSize: 12, marginTop: 6 }}>
              {imposterWords(imposterCategory).length} words · Random picks, no repeats until this topic is used up.
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {Object.entries(IMPOSTER_CATEGORY_LABELS).map(([key, label]) => (
                <TouchableOpacity key={key} accessibilityRole="button"
                  accessibilityState={{ selected: imposterCategory === key }}
                  testID={`imposter-topic-${key}`} onPress={() => setImposterCategory(key)}
                  style={[st.optionChip, { minHeight: 44, justifyContent: 'center' },
                    imposterCategory === key && st.optionChipSelected]}>
                  <Text style={[st.optionChipTitle, imposterCategory === key && { color: '#fff' }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ══════════ MEMORY GRID: Board Size ══════════ */}
        {id === 'memory_grid' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name="square.grid.3x3.fill" size={16} color="#5AC8FA" />
              <Text style={[st.cardTitle, { color: '#5AC8FA' }]}>Board Size</Text>
            </View>
            <View style={st.memoryChoices}>
              {GRID_SIZES.map(sz => {
                const sel = mgGridSize === sz.id;
                return (
                  <TouchableOpacity key={sz.id} onPress={() => setMgGridSize(sz.id)}
                    accessibilityRole="button" accessibilityState={{ selected: sel }}
                    accessibilityLabel={`${sz.title.replace('×', ' by ')}, ${sz.subtitle}`}
                    style={[st.optionChip, st.memoryChoice, { minWidth: 84 }, sel && { borderColor: 'rgba(90,200,250,0.5)', backgroundColor: 'rgba(90,200,250,0.2)' }]}>
                    <Text style={[st.optionChipTitle, sel && { color: '#fff' }]}>{sz.title}</Text>
                    <Text style={[st.optionChipSub, sel && { color: 'rgba(255,255,255,0.7)' }]}>{sz.subtitle}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ══════════ MEMORY PATH: Game Mode ══════════ */}
        {id === 'memory_path' && (
          <>
            <View style={st.card}>
              <View style={st.cardHeader}>
                {!webPath && <IconSymbol name="gamecontroller.fill" size={16} color="#00C7BE" />}
                <Text style={[st.cardTitle, { color: webPath ? 'white' : '#00C7BE' }]}>{webPath ? 'Game mode' : 'Game Mode'}</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                {MP_MODES.map(gm => {
                  const sel = mpGameMode === gm.id;
                  return (
                    <TouchableOpacity key={gm.id} onPress={() => setMpGameMode(gm.id)}
                      testID={`memory-path-mode-${gm.id}`} accessibilityRole="button" accessibilityState={{ selected: sel }}
                      style={[st.modeChip, webPath && st.pathMode, sel && (webPath ? st.selectedPath : { borderColor: 'rgba(0,199,190,0.5)', backgroundColor: 'rgba(0,199,190,0.2)' })]}>
                      <IconSymbol name={gm.icon as any} size={webPath ? 18 : 22} color={webPath ? (sel ? '#DDD1FF' : '#C5CCDC') : (sel ? '#00C7BE' : 'rgba(255,255,255,0.4)')} />
                      <Text style={[st.modeChipTx, webPath && st.pathModeText, sel && { color: '#fff' }]}>{gm.title}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {webPath && <Text testID="memory-path-mode-hint" accessibilityLiveRegion="polite" style={[st.pathHint, { marginTop: 8 }]}>
                {mpGameMode === 'timeRace' ? 'Finish the path in the shortest time.' : 'Each player gets 3 tries to finish the path.'}
              </Text>}
            </View>

            {/* Keep the grid and its dependent step range together on web. */}
            <View style={st.card} testID="memory-path-settings">
              <View style={st.cardHeader}>
                {!webPath && <IconSymbol name="square.grid.3x3" size={16} color="#00C7BE" />}
                <Text style={[st.cardTitle, { color: webPath ? 'white' : '#00C7BE' }]}>{webPath ? 'Grid size' : 'Grid Size'}</Text>
              </View>
              <View style={st.memoryChoices}>
                {MP_DIFFICULTIES.map(diff => {
                  const sel = mpDifficulty === diff.id;
                  return (
                    <TouchableOpacity key={diff.id} testID={`memory-path-size-${diff.gridSize}`} onPress={() => {
                      if (webPath && !sel) setMpSteps(pathLengthFor(diff.id));
                      setMpDifficulty(diff.id);
                    }}
                      accessibilityRole="button" accessibilityState={{ selected: sel }}
                      accessibilityLabel={`${diff.gridSize} by ${diff.gridSize}`}
                      style={[st.optionChip, st.memoryChoice, sel && (isWeb ? st.selectedPath : { borderColor: diff.color + '80', backgroundColor: diff.color + '33' })]}>
                      <Text style={[st.optionChipTitle, sel && { color: '#fff' }]}>{diff.gridSize}×{diff.gridSize}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {isWeb && <View style={st.pathControls}>
                <View>
                  <Text style={[st.cardTitle, { color: '#F4F7FC' }]}>Path length</Text>
                  <Text style={st.pathHint}>Steps to remember</Text>
                </View>
                <View style={st.pathAdjust}>
                  <TouchableOpacity testID="memory-path-less" accessibilityRole="button" accessibilityLabel="Shorter path"
                    disabled={mpSteps <= mpMinSteps} onPress={() => setMpSteps(s => Math.max(mpMinSteps, s - 1))}
                    style={[st.stepperCircle, mpSteps <= mpMinSteps && { opacity: 0.4 }]}>
                    <IconSymbol name="minus" size={16} color="white" />
                  </TouchableOpacity>
                  <Text style={st.pathValue} accessibilityLiveRegion="polite">{stepsToFind} steps</Text>
                  <TouchableOpacity testID="memory-path-more" accessibilityRole="button" accessibilityLabel="Longer path"
                    disabled={mpSteps >= mpMaxSteps} onPress={() => setMpSteps(s => Math.min(mpMaxSteps, s + 1))}
                    style={[st.stepperCircle, mpSteps >= mpMaxSteps && { opacity: 0.4 }]}>
                    <IconSymbol name="plus" size={16} color="white" />
                  </TouchableOpacity>
                </View>
              </View>}
            </View>

            {!isWeb && <View style={st.card}>
              <View style={st.cardHeader}>
                <IconSymbol name="map.fill" size={16} color="#00C7BE" />
                <Text style={[st.cardTitle, { color: '#00C7BE' }]}>Path Length</Text>
              </View>
              <View style={st.stepperRow}>
                <TouchableOpacity style={st.stepperCircle} disabled={mpSteps <= mpMinSteps}
                  onPress={() => setMpSteps(s => Math.max(mpMinSteps, s - 1))}>
                  <IconSymbol name="minus" size={14} color={mpSteps <= mpMinSteps ? 'rgba(255,255,255,0.2)' : '#fff'} />
                </TouchableOpacity>
                <View style={{ alignItems: 'center', flex: 1 }}>
                  <Text style={st.stepperValue}>{stepsToFind}</Text>
                  <Text style={st.stepperLabel}>steps</Text>
                </View>
                <TouchableOpacity style={st.stepperCircle} disabled={mpSteps >= mpMaxSteps}
                  onPress={() => setMpSteps(s => Math.min(mpMaxSteps, s + 1))}>
                  <IconSymbol name="plus" size={14} color={mpSteps >= mpMaxSteps ? 'rgba(255,255,255,0.2)' : '#fff'} />
                </TouchableOpacity>
              </View>
            </View>}
          </>
        )}

        {/* ══════════ TAP IN ORDER: Grid Size + Tile Count ══════════ */}
        {id === 'tap_in_order' && (
          <>
            <View style={st.card}>
              <View style={st.cardHeader}>
                <IconSymbol name="square.grid.3x3.fill" size={16} color={Colors.orange} />
                <Text style={[st.cardTitle, { color: Colors.orange }]}>Grid Size</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, marginHorizontal: -4 }}>
                {TIO_GRID_SIZES.map(sz => {
                  const sel = tioGridSize === sz;
                  return (
                    <View key={sz} style={{ width: '50%', padding: 4 }}>
                      <TouchableOpacity onPress={() => setTioGridSize(sz)}
                        style={[st.optionChip, { width: '100%', minWidth: 0 }, sel && { borderColor: 'rgba(255,149,0,0.5)', backgroundColor: 'rgba(255,149,0,0.2)' }]}>
                        <Text style={[st.optionChipTitle, sel && { color: '#fff' }]} numberOfLines={1} adjustsFontSizeToFit>{sz}×{sz}</Text>
                        <Text style={[st.optionChipSub, sel && { color: 'rgba(255,255,255,0.7)' }]} numberOfLines={1} adjustsFontSizeToFit>{sz*sz} cells</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={st.card}>
              <View style={st.cardHeader}>
                <IconSymbol name="number" size={16} color={Colors.orange} />
                <Text style={[st.cardTitle, { color: Colors.orange }]}>Numbers</Text>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, marginHorizontal: -4 }}>
                {(TIO_TILE_OPTIONS[tioGridSize] || [6]).map(cnt => {
                  const sel = tioTileCount === cnt;
                  return (
                    <View key={cnt} style={{ width: '50%', padding: 4 }}>
                      <TouchableOpacity onPress={() => setTioTileCount(cnt)}
                        style={[st.optionChip, { width: '100%', minWidth: 0 }, sel && { borderColor: 'rgba(255,149,0,0.5)', backgroundColor: 'rgba(255,149,0,0.2)' }]}>
                        <Text style={[st.optionChipTitle, sel && { color: '#fff', fontSize: 20 }]} numberOfLines={1} adjustsFontSizeToFit>{cnt}</Text>
                        <Text style={[st.optionChipSub, sel && { color: 'rgba(255,255,255,0.7)' }]} numberOfLines={1} adjustsFontSizeToFit>numbers</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {/* ══════════ SPIN BOTTLE: Difficulty ══════════ */}
        {id === 'spin_bottle' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name="flame.fill" size={16} color="#FF2D55" />
              <Text style={[st.cardTitle, { color: '#FF2D55' }]}>Vibe Level</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              {([{id:'mild',title:'Mild',sub:'Safe & friendly',icon:'heart.fill',color:Colors.green},{id:'classic',title:'Classic',sub:'Balanced fun',icon:'star.fill',color:Colors.orange},{id:'bold',title:'Bold',sub:'Bold & risky',icon:'flame.fill',color:'#FF2D55'}] as const).map(d => {
                const sel = sbDifficulty === d.id;
                return (
                  <TouchableOpacity key={d.id} onPress={() => setSbDifficulty(d.id)}
                    style={[st.modeChip, sel && { borderColor: d.color + '80', backgroundColor: d.color + '33' }]}>
                    <IconSymbol name={d.icon as any} size={20} color={sel ? d.color : 'rgba(255,255,255,0.4)'} />
                    <Text style={[st.modeChipTx, sel && { color: '#fff' }]}>{d.title}</Text>
                    <Text style={{color: sel ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 2}}>{d.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {id === 'eye_sight' && <View style={st.card}>
          <Text style={[st.cardTitle, { color: '#5AC8FA' }]}>Difficulty</Text>
          <View style={{ gap: 10, marginTop: 12 }}>
            {DIFFICULTIES.map(d => <TouchableOpacity key={d.id} testID={`eyesight-diff-${d.id}`}
              accessibilityRole="button" accessibilityState={{ selected: eyeDifficulty === d.id }}
              onPress={() => setEyeDifficulty(d.id)}
              style={[st.optionChip, { width: '100%', minHeight: 64 }, eyeDifficulty === d.id && { borderColor: '#5AC8FA', backgroundColor: '#17313F' }]}>
              <Text style={st.optionChipTitle}>{d.name}</Text>
              <Text style={st.optionChipSub}>{d.description}</Text>
            </TouchableOpacity>)}
          </View>
        </View>}
        {/* ══════════ COLOR TRAP: Difficulty ══════════ */}
        {id === 'color_trap' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name="bolt.fill" size={16} color="#5AC8FA" />
              <Text style={[st.cardTitle, { color: '#5AC8FA' }]}>Difficulty</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
              {([{id:'easy',title:'Easy',sub:'Slower tiles'},{id:'medium',title:'Medium',sub:'Standard'},{id:'hard',title:'Hard',sub:'Fast & furious'},{id:'extreme',title:'Extreme',sub:'Insane speed'}] as const).map(d => {
                const sel = ctDifficulty === d.id;
                const isExtreme = d.id === 'extreme';
                return (
                  <TouchableOpacity key={d.id} onPress={() => setCtDifficulty(d.id)}
                    style={[st.optionChip, { flex: 1, minWidth: 0, paddingHorizontal: 4 }, sel && !isExtreme && { borderColor: 'rgba(90,200,250,0.5)', backgroundColor: 'rgba(90,200,250,0.2)' }, sel && isExtreme && { borderColor: 'rgba(255,59,48,0.6)', backgroundColor: 'rgba(255,59,48,0.2)' }]}>
                    <Text style={[st.optionChipTitle, sel && { color: '#fff' }, isExtreme && !sel && { color: 'rgba(255,59,48,0.7)' }]} numberOfLines={1} adjustsFontSizeToFit>{d.title}</Text>
                    <Text style={[st.optionChipSub, sel && { color: 'rgba(255,255,255,0.7)' }]} numberOfLines={1} adjustsFontSizeToFit>{d.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ══════════ DRAW RUSH: Concept Mode ══════════ */}
        {id === 'draw_rush' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name={"pencil.and.scribble" as any} size={16} color="#007AFF" />
              <Text style={[st.cardTitle, { color: '#007AFF' }]}>Concept Mode</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              {([{id:'preset',title:'Preset',sub:'Secret word given',icon:'text.book.closed.fill'},{id:'freeDraw',title:'Free Draw',sub:'Drawer picks idea',icon:'sparkles'}] as const).map(d => {
                const sel = drConceptMode === d.id;
                return (
                  <TouchableOpacity key={d.id} onPress={() => setDrConceptMode(d.id)}
                    style={[st.modeChip, sel && { borderColor: 'rgba(0,122,255,0.5)', backgroundColor: 'rgba(0,122,255,0.2)' }]}>
                    <IconSymbol name={d.icon as any} size={20} color={sel ? '#007AFF' : 'rgba(255,255,255,0.4)'} />
                    <Text style={[st.modeChipTx, sel && { color: '#fff' }]}>{d.title}</Text>
                    <Text style={{color: sel ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.3)', fontSize: 11, marginTop: 2}}>{d.sub}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* ══════════ DRUM CHALLENGE: Game Mode ══════════ */}
        {id === 'drum_challenge' && (
          <View style={st.card}>
            <View style={st.cardHeader}>
              <IconSymbol name="music.quarternote.3" size={16} color="#AF52DE" />
              <Text style={[st.cardTitle, { color: '#AF52DE' }]}>Game Mode</Text>
            </View>
            <View style={{ flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {([
                { id: 'whitney', title: 'Whitney Houston', sub: 'Catch the beat after the pause', icon: 'mic.fill', color: Colors.green },
                { id: 'metronome', title: 'Metronome', sub: 'Pure internal timing test', icon: 'metronome', color: '#AF52DE' }
              ] as const).filter(d => whitneyAvailable || d.id !== 'whitney').map(d => {
                const sel = drumMode === d.id;
                return (
                  <TouchableOpacity key={d.id} onPress={() => setDrumMode(d.id)}
                    style={[st.imposterCard, sel && { borderColor: d.color + '99', backgroundColor: d.color + '1A' }, { marginTop: 0 }]}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: d.color + '33', alignItems: 'center', justifyContent: 'center' }}>
                        <IconSymbol name={d.icon as any} size={18} color={d.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: '#fff', fontSize: 15, fontWeight: 'bold' }}>{d.title}</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12 }}>{d.sub}</Text>
                      </View>
                      {sel && <IconSymbol name="checkmark.circle.fill" size={20} color={d.color} />}
                    </View>
                  </TouchableOpacity>
                );
              })}

              {drumMode === 'metronome' && (
                <View style={{ marginTop: 16, gap: 16 }}>
                  <Text style={{ color: '#B6BDCA', lineHeight: 22 }}>4 bars aloud → 4 bars in silence → tap the next downbeat.</Text>

                  <View>
                    <Text style={{ color: 'white', fontSize: 14, fontWeight: '600', marginBottom: 8 }}>Rhythm</Text>
                    <View style={{ gap: 8 }}>
                      {METRONOME_RHYTHMS.map(r => {
                        const sel = metronomeRhythm === r.id;
                        return (
                          <TouchableOpacity key={r.id} onPress={() => setMetronomeRhythm(r.id)}
                            style={[st.optionChip, { flex: 1 }, sel && { borderColor: '#AF52DE80', backgroundColor: '#AF52DE33' }]}>
                            <Text style={[st.optionChipTitle, sel && { color: '#fff', fontSize: 14 }]} numberOfLines={1}>{r.title}</Text>
                            <Text style={[st.optionChipSub, sel && { color: 'rgba(255,255,255,0.7)' }]} numberOfLines={1}>{r.sub}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>
              )}
            </View>
          </View>
        )}

      </ScrollView>

      {/* Bottom Start Button */}
      <View style={[st.bottomBar, { paddingBottom: insets.bottom > 0 ? insets.bottom : 20 }]}>
        <View testID="setup-footer" style={st.bottomBarContent}>
          {webPath && <Text testID="memory-path-summary" accessibilityLiveRegion="polite" style={st.pathSummary}>{getSubtitle()}</Text>}
          <SetupStartButton subtitle={webPath ? undefined : getSubtitle()} onPress={handleStart} />
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'black' },
  scrollView: { flex: 1, minHeight: 0 },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: 'white', fontSize: 17, fontWeight: 'bold', marginBottom: 20 },
  backBtn: { paddingHorizontal: 20, paddingVertical: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8 },
  backBtnTx: { color: 'white', fontWeight: 'bold' },
  scrollContent: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24, gap: isWeb ? 16 : 14, maxWidth: SCREEN_LAYOUT.form, width: '100%', alignSelf: 'center' },
  errorLabel: { color: Colors.red, fontSize: 13, marginTop: 4 },

  // SurfaceCard style matching iOS
  card: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    ...(isWeb && WebDesign.panel),
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: '600', ...(isWeb && { fontFamily: 'Viral-Bold', fontSize: 17 }) },

  selectedPath: { borderColor: WebDesign.accent, backgroundColor: '#36265F' },
  pathHint: { fontSize: 13, lineHeight: 18, color: '#C7D0E2' },
  pathMode: { flexDirection: 'row', justifyContent: 'center', minHeight: WebDesign.touchSize, gap: 6, paddingHorizontal: 4 },
  pathModeText: { flexShrink: 1, textAlign: 'center', color: '#E3E4EE', fontSize: 14 },
  pathControls: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderColor: WebDesign.panel.borderColor },
  pathAdjust: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: 'auto' },
  pathValue: { ...WebDesign.numbers, color: 'white', fontWeight: '600', textAlign: 'center', minWidth: 60 },
  pathSummary: { ...WebDesign.numbers, color: '#CED0E4', fontSize: 14, lineHeight: 20, textAlign: 'center', marginBottom: 12 },
  memoryChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: isWeb ? 12 : 10 },
  memoryChoice: { flexGrow: 1, maxWidth: isWeb ? undefined : 104, minHeight: isWeb ? WebDesign.touchSize : 44, paddingHorizontal: 8, justifyContent: 'center' },
  optionChip: {
    alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10,
    ...(isWeb && { minHeight: WebDesign.touchSize, justifyContent: 'center' }),
    borderRadius: 12, minWidth: 56,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  optionChipSelected: {},
  optionChipTitle: { color: 'rgba(255,255,255,0.7)', fontSize: 15, fontWeight: 'bold' },
  optionChipSub: { color: 'rgba(255,255,255,0.4)', fontSize: 11, marginTop: 2 },

  // Mode chips (wider, with icon)
  modeChip: {
    flex: 1, alignItems: 'center', gap: 6,
    paddingVertical: 12, paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
  modeChipTx: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: 'bold' },

  // Stepper (Path Length)
  stepperRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingVertical: 6 },
  stepperCircle: {
    width: isWeb ? WebDesign.touchSize : 36, height: isWeb ? WebDesign.touchSize : 36, borderRadius: isWeb ? 16 : 18,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
  },
  stepperValue: { color: '#00C7BE', fontSize: 28, fontWeight: 'bold', fontVariant: ['tabular-nums'] },
  stepperLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '500' },

  // Bottom bar
  bottomBar: {
    flexShrink: 0,
    paddingTop: isWeb ? WebDesign.actionGap : 16,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)',
  },
  bottomBarContent: {
    maxWidth: SCREEN_LAYOUT.form, width: '100%', alignSelf: 'center', paddingHorizontal: 16,
  },
  imposterCard: {
    marginTop: 10, padding: 14, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
  },
});
