import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { Colors } from '@/src/theme/Colors';
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack, Redirect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Games, GameMode } from '@/src/models/AppModels';
import { useAuthStore } from '@/src/store/useAuthStore';
import { roomFailure, socialName } from '@/src/utils/socialNames';
import { useMultiplayerStore } from '@/src/store/useMultiplayerStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { isWeb } from '@/src/utils/platform';

export default function CreateLobbyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore(s => s.currentUser);

  if (isWeb) {
    if (id) {
      return <Redirect href={`/game/${id}/setup?mode=singleDevice`} />;
    }
    return <Redirect href="/(tabs)" />;
  }

  return !user || user.isAnonymous ? <Redirect href="/auth" /> : <NativeCreateLobbyScreen id={id} />;
}

function NativeCreateLobbyScreen({ id }: { id: string }) {

  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const gameKey = Object.keys(Games).find(key => Games[key].id === id);
  const game = gameKey ? Games[gameKey] : null;

  const { createRoom, isBusy } = useMultiplayerStore();
  const globalPlayerName = useSettingsStore(s => s.playerName);
  const [displayName, setDisplayName] = useState(globalPlayerName);
  
  const [failure, setFailure] = useState('');
  const name = socialName(displayName);
  const isCreateDisabled = !name || isBusy;

  if (!game?.supportedModes.includes(GameMode.multiDevice)) {
    return (
      <View style={styles.container}>
        <AppBackgroundView />
        <View style={styles.centerContent}>
          <Text style={styles.errorText}>Rooms are unavailable for this game.</Text>
          <TouchableOpacity onPress={() => { if (router.canGoBack()) { router.back(); } else { router.replace('/'); } }} style={styles.joinButton}>
            <Text style={styles.joinButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleCreate = async () => {
    if (!game || !name || isCreateDisabled || useMultiplayerStore.getState().isBusy) return;
    setFailure('');
    
    try {
      const roomCode = await createRoom(game.id, name);
      router.push({
        pathname: `/lobby/[roomCode]`,
        params: { roomCode }
      });
    } catch (err) {
      setFailure(roomFailure('create', err));
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppBackgroundView />
      
      <ScreenHeader gameActions title={game.name} subtitle="Create Room" maxWidth={SCREEN_LAYOUT.form}
        leftLabel="Back" leftIcon="chevron.left" onLeftPress={() => {
          if (router.canGoBack()) router.back(); else router.replace('/');
        }} />

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 24 }]} keyboardShouldPersistTaps="handled">
          
          <View style={styles.heroSection}>
            <View style={styles.heroIcon}>
              <IconSymbol name="person.3.fill" size={32} color={Colors.green} />
            </View>
            <Text style={styles.heroTitle}>Create a Party Room</Text>
            <Text style={styles.heroSubtitle}>Share the private code with friends you want to join.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Your Name</Text>
            <TextInput
              style={styles.nameInput}
              placeholder="Display name"
              accessibilityLabel="Your public room name"
              maxLength={32}
              editable={!isBusy}
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={displayName}
              onChangeText={text => { setFailure(''); setDisplayName(text); }}
              autoCapitalize="words"
              returnKeyType="go"
              onSubmitEditing={handleCreate}
            />
            <Text style={styles.hintText}>{name ? 'Everyone in the room sees this name.' : 'Use a friendly name with 2–32 characters. No links or contact details.'}</Text>
          </View>

          {!!failure && <Text accessibilityRole="alert" style={{ color: '#FFB4A8', textAlign: 'center' }}>{failure}</Text>}
          <TouchableOpacity accessibilityRole="button"
            style={[styles.joinButton, isCreateDisabled && styles.joinButtonDisabled]}
            onPress={handleCreate}
            disabled={isCreateDisabled}
          >
            <Text style={styles.joinButtonText}>{isBusy ? 'Creating…' : failure ? 'Try Again' : 'Create Room'}</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { maxWidth: SCREEN_LAYOUT.form, width: '100%', alignSelf: 'center', padding: 16, paddingBottom: 40, gap: 16 },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 17, color: 'white', marginBottom: 20 },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: 'rgba(52, 199, 89, 0.14)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  heroSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: 12,
  },
  nameInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    color: 'white',
    fontSize: 17,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  hintText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    textAlign: 'center',
    marginTop: 12,
  },
  joinButton: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  joinButtonDisabled: {
    backgroundColor: 'rgba(0, 122, 255, 0.3)',
  },
  joinButtonText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },
});
