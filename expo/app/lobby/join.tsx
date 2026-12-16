import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { Redirect, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { useAuthStore } from '@/src/store/useAuthStore';
import { roomFailure, socialName } from '@/src/utils/socialNames';
import { useMultiplayerStore } from '@/src/store/useMultiplayerStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { isWeb } from '@/src/utils/platform';

export default function JoinLobbyScreen() {
  const user = useAuthStore(s => s.currentUser);
  if (isWeb) {
    return <Redirect href="/(tabs)" />;
  }

  return !user || user.isAnonymous ? <Redirect href="/auth" /> : <NativeJoinLobbyScreen />;
}

function NativeJoinLobbyScreen() {

  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { joinRoom, isBusy } = useMultiplayerStore();
  const [roomCode, setRoomCode] = useState('');
  const globalPlayerName = useSettingsStore(s => s.playerName);
  const [displayName, setDisplayName] = useState(globalPlayerName);
  
  const [failure, setFailure] = useState('');
  const name = socialName(displayName);
  const isJoinDisabled = roomCode.length !== 6 || !name || isBusy;

  const handleJoin = async () => {
    if (isJoinDisabled || !name || useMultiplayerStore.getState().isBusy) return;
    setFailure('');
    
    try {
      await joinRoom(roomCode, name);
      router.push({
        pathname: `/lobby/[roomCode]`,
        params: { roomCode: roomCode.trim() }
      });
    } catch (err) {
      setFailure(roomFailure('join', err));
    }
  };

  return (
    <View style={styles.container}>
      <AppBackgroundView variant="simple" />
      
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader title="Join Room" maxWidth={SCREEN_LAYOUT.form} leftLabel="Back" leftIcon="chevron.left"
        onLeftPress={() => { if (router.canGoBack()) router.back(); else router.replace('/'); }} />

      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          contentContainerStyle={[styles.scrollContent, { paddingTop: Platform.OS === 'android' ? 16 : 0, paddingBottom: insets.bottom + 24 }]}
          keyboardShouldPersistTaps="handled"
          contentInsetAdjustmentBehavior="automatic"
        >
          
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Room Code</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="123456"
              accessibilityLabel="Six-digit room code"
              editable={!isBusy}
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={roomCode}
              onChangeText={(text) => { setFailure(''); setRoomCode(text.replace(/[^0-9]/g, '').substring(0, 6)); }}
              keyboardType="number-pad"
              maxLength={6}
            />
            <Text style={styles.hintText}>Enter the 6-digit room code.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Your Name</Text>
            <TextInput
              style={styles.nameInput}
              placeholder="Enter your name"
              accessibilityLabel="Your public room name"
              maxLength={32}
              editable={!isBusy}
              placeholderTextColor="rgba(255,255,255,0.3)"
              value={displayName}
              onChangeText={text => { setFailure(''); setDisplayName(text); }}
              autoCapitalize="words"
              returnKeyType="go"
              onSubmitEditing={handleJoin}
            />
            <Text style={styles.hintText}>{name ? 'Everyone in the room sees this name.' : 'Use a friendly name with 2–32 characters. No links or contact details.'}</Text>
          </View>

          {!!failure && <Text accessibilityRole="alert" style={{ color: '#FFB4A8', textAlign: 'center' }}>{failure}</Text>}
          <TouchableOpacity accessibilityRole="button"
            style={[styles.joinButton, isJoinDisabled && styles.joinButtonDisabled]}
            onPress={handleJoin}
            disabled={isJoinDisabled}
          >
            <Text style={styles.joinButtonText}>{isBusy ? 'Joining…' : failure ? 'Try Again' : 'Join Room'}</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { maxWidth: SCREEN_LAYOUT.form, width: '100%', alignSelf: 'center', padding: 16, paddingBottom: 40, gap: 16 },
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
  codeInput: {
    backgroundColor: 'rgba(0, 122, 255, 0.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(0, 122, 255, 0.35)',
    borderRadius: 18,
    color: 'white',
    fontSize: 34,
    fontWeight: '900',
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    textAlign: 'center',
    paddingVertical: 22,
    letterSpacing: 8,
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
