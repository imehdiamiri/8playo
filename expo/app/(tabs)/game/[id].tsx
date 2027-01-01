import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Games, GamesDefinitions, GameMode } from '@/src/models/AppModels';
import { WebGameGuide } from '@/src/components/games/WebGameGuide';
import { AdBanner } from '@/src/components/ads/AdBanner';
import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { useAuthStore } from '@/src/store/useAuthStore';
import { useGameStore } from '@/src/store/useGameStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { isWeb } from '@/src/utils/platform';

export function generateStaticParams(): { id: string }[] {
  return GamesDefinitions.map(game => ({ id: game.id.id }));
}

export default function GameDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const gameKey = id ? Object.keys(Games).find(key => Games[key].id === id) : null;
  const game = gameKey ? Games[gameKey] : null;
  const gameDef = id ? GamesDefinitions.find(def => def.id.id === id) : undefined;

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

  const nativeRooms = !isWeb && game.supportedModes.includes(GameMode.multiDevice);
  const playSolo = () => {
    const { playerName, lastGameConfigs } = useSettingsStore.getState();
    useGameStore.getState().startSingleDeviceSession(game, [playerName.trim() || 'Player 1'], 1, lastGameConfigs[game.id]);
    router.push({ pathname: '/game/[id]/session', params: { id: game.id } });
  };

  const handleModeSelect = (mode: GameMode) => {
    if (mode === GameMode.multiDevice) {
      const user = useAuthStore.getState().currentUser;
      if (!user || user.isAnonymous) { router.push('/auth'); return; }
      router.push(`/game/${id}/lobby/create` as any);
    } else {
      router.push(`/game/${id}/setup?mode=singleDevice` as any);
    }
  };

  return <View style={styles.container}>
    <AppBackgroundView />
    <WebGameGuide key={game.id} definition={gameDef} onSolo={playSolo}
      onBack={() => nativeRooms && router.canGoBack() ? router.back() : router.replace('/(tabs)' as any)}
      onCreateRoom={nativeRooms ? () => handleModeSelect(GameMode.multiDevice) : undefined}
      banner={isWeb || Platform.OS === 'android' ? <AdBanner /> : undefined}
      onSetup={() => nativeRooms ? handleModeSelect(GameMode.singleDevice) : router.push({ pathname: '/game/[id]/setup',
        params: { id: game.id, mode: GameMode.singleDevice, group: '1' } })} />
  </View>;
}

const styles = StyleSheet.create({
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
});
