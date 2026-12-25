import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack, useRouter } from 'expo-router';
import { consumeInvite } from '@/src/utils/pendingInvite';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useRef } from 'react';
import { AppState, View, ActivityIndicator, Text, Pressable } from 'react-native';
import { restoreProfile, finishOnboardingName } from '@/src/store/restoreProfile';
import { onStorageIssue, storageIssue } from '@/src/store/profileStorage';
import 'react-native-reanimated';
import { Audio } from '@/src/services/GameAudio';
import {
  useFonts,
  Fredoka_400Regular,
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka';

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useAuthStore } from '@/src/store/useAuthStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { useGameStore } from '@/src/store/useGameStore';
import { useEconomyStore } from '@/src/store/useEconomyStore';
import { useAudioPreload } from '@/src/hooks/useAudioPreload';
import { ToastOverlay } from '@/src/components/ToastOverlay';
import { RootErrorBoundary } from '@/src/components/ErrorBoundary';
import { setUserOnline, setUserOffline } from '@/src/lib/firebase';
import { Observability } from '@/src/services/Observability';
import { useMultiplayerStore } from '@/src/store/useMultiplayerStore';
import { isWeb, isIOS } from '@/src/utils/platform';
import { ResponsiveWebContainer } from '@/src/components/ResponsiveWebContainer';
import { WebInstallGate } from '@/src/components/WebInstallGate';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

function ResumeInvite() {
  const router = useRouter();
  useEffect(() => {
    const code = consumeInvite();
    if (code) router.push({ pathname: '/invite', params: { code } });
  }, [router]);
  return null;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { initialize, currentUser, isInitialized } = useAuthStore();
  const { hasCompletedOnboarding } = useSettingsStore();
  const registered = !!currentUser && !currentUser.isAnonymous && currentUser.uid !== 'guest_local';
  const owner = registered ? 'account:' + currentUser.uid : 'local';
  const [loadedOwner, setLoadedOwner] = useState('');
  const [retry, setRetry] = useState(0);
  const [storageWarning, setStorageWarning] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const settingsReady = isInitialized && loadedOwner === owner;
  const playing = useGameStore(state => !!state.activeSession);
  const inRoom = useMultiplayerStore(state => !!state.roomCode || state.isBusy);
  useEffect(() => onStorageIssue(() => setStorageWarning(true)), []);
  useEffect(() => {
    if (isInitialized) useMultiplayerStore.getState().resetForProfileChange();
  }, [owner, isInitialized]);
  useEffect(() => {
    if (!isInitialized) return;
    let active = true;
    setLoadedOwner('');
    setLoadError(false);
    restoreProfile(owner).then(() => {
      if (!active) return;
      setStorageWarning(storageIssue());
      setLoadedOwner(owner);
    }).catch(() => { if (active) setLoadError(true); });
    return () => { active = false; };
  }, [isInitialized, owner, retry]);
  useEffect(() => {
    if (!settingsReady) return;
    if (currentUser) finishOnboardingName();
    // Signing out of local play keeps the same storage owner, so the restore
    // effect does not run. Do not leave the old game active behind sign-in.
    else useGameStore.getState().exitActiveSession();
  }, [currentUser?.uid, settingsReady]);

  const appState = useRef(AppState.currentState ?? 'unknown');

  // Load unified rounded display font; aliased to legacy 'Viral-*' names so all
  // existing screens render the same chunky rounded face on iOS and Android.
  const [fontsLoaded, fontError] = useFonts({
    'Viral-Black': Fredoka_700Bold,
    'Viral-Bold': Fredoka_600SemiBold,
    'Viral-Regular': Fredoka_500Medium,
    'Fredoka_400Regular': Fredoka_400Regular,
    'Fredoka_500Medium': Fredoka_500Medium,
    'Fredoka_600SemiBold': Fredoka_600SemiBold,
    'Fredoka_700Bold': Fredoka_700Bold,
    ...MaterialIcons.font,
  });

  // Preload sound effects
  useAudioPreload();

  useEffect(() => {
    if (!isWeb) {
      Observability.install();
    }
    const unsubscribe = initialize();

    if (!isWeb) {
      Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: false,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      }).catch(() => {});
    }
    return unsubscribe;
  }, [initialize]);

  useEffect(() => {
    const store = useEconomyStore.getState();
    if (registered && !isWeb) store.attach(currentUser.uid);
    else store.detach();
    return () => store.detach();
  }, [currentUser?.uid, registered]);

  // Track app foreground/background for presence + room lifecycle (Native only).
  //
  // CRITICAL: do NOT instantly leaveRoom() on background. A user briefly
  // checking notifications, opening the share sheet, or being interrupted by
  // a phone call should stay in the room. We only treat the session as dead
  // after a 45s grace window so the natural multiplayer reconnect flow
  // (heartbeat + onDisconnect) gets a chance to recover the session.
  const backgroundTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (isWeb || !registered) return;

    const BACKGROUND_GRACE_MS = 45_000;
    const subscription = AppState.addEventListener('change', (nextState) => {
      const uid = currentUser?.uid;
      if (!uid) return;

      const wasBackgrounded = appState.current.match(/inactive|background/);
      const goingBackground = nextState.match(/inactive|background/);

      if (wasBackgrounded && nextState === 'active') {
        // Foreground: cancel pending leave, refresh presence.
        if (backgroundTimer.current) {
          clearTimeout(backgroundTimer.current);
          backgroundTimer.current = null;
        }
        setUserOnline(uid);
      } else if (goingBackground) {
        setUserOffline(uid);
        // Schedule a deferred leave after the grace window. If the user
        // returns before then we cancel it above. If they don't, we tear
        // the session down so we don't leak heartbeats + listeners.
        if (backgroundTimer.current) clearTimeout(backgroundTimer.current);
        backgroundTimer.current = setTimeout(() => {
          backgroundTimer.current = null;
          const mp = useMultiplayerStore.getState();
          if (mp.roomCode) mp.leaveRoom().catch(() => {});
        }, BACKGROUND_GRACE_MS);
      }
      appState.current = nextState;
    });
    return () => {
      subscription.remove();
      if (backgroundTimer.current) {
        clearTimeout(backgroundTimer.current);
        backgroundTimer.current = null;
      }
    };
  }, [currentUser?.uid, registered]);


  return (
    <RootErrorBoundary>
      {isWeb && <Head><title>8Playo — Party Games with Friends</title></Head>}
      <WebInstallGate onboardingComplete={hasCompletedOnboarding} settingsReady={settingsReady}>
      {!isInitialized || !settingsReady || (!fontsLoaded && !fontError && !isWeb) ? (
        <View style={{ flex: 1, backgroundColor: '#08080F', alignItems: 'center', justifyContent: 'center' }}>
          {loadError ? <Pressable accessibilityRole="button" onPress={() => setRetry(v => v + 1)} style={{ padding: 18 }}>
            <Text style={{ color: 'white' }}>Couldn’t load this profile. Tap to retry.</Text>
          </Pressable> : <ActivityIndicator color="#A990FF" accessibilityLabel="Opening 8Playo" />}
        </View>
      ) : (
        <ResponsiveWebContainer key={owner}>
          {storageWarning && <View role="alert" style={{ paddingTop: 52, paddingBottom: 8, paddingHorizontal: 16, backgroundColor: '#322841', flexDirection: 'row', alignItems: 'center' }}>
            <Text style={{ flex: 1, color: 'white' }}>Some local data is unavailable. You can keep playing.</Text>
            {!playing && !inRoom && <Pressable accessibilityRole="button" style={{ padding: 14 }} onPress={() => setRetry(v => v + 1)}><Text style={{ color: 'white' }}>Retry</Text></Pressable>}
            <Pressable accessibilityRole="button" style={{ padding: 14 }} onPress={() => setStorageWarning(false)}><Text style={{ color: 'white' }}>Close</Text></Pressable>
          </View>}
          <ThemeProvider value={isWeb || colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            <Stack screenOptions={{ headerShown: false, statusBarStyle: 'light', gestureEnabled: false, fullScreenGestureEnabled: false,
              contentStyle: { backgroundColor: '#08080F' },
              scrollEdgeEffects: { top: 'hidden', bottom: 'hidden', left: 'hidden', right: 'hidden' },
            }}>
              <Stack.Protected guard={!registered && !hasCompletedOnboarding}>
                <Stack.Screen name="onboarding" options={{ headerShown: false }} />
              </Stack.Protected>
              <Stack.Protected guard={!registered && hasCompletedOnboarding}>
              <Stack.Screen name="auth" options={{ headerShown: false, animation: 'fade' }} />
              </Stack.Protected>
              <Stack.Protected guard={registered || (isIOS && currentUser?.uid === 'guest_local')}>
              <Stack.Screen name="(tabs)" options={{ headerShown: false, animation: 'fade' }} />
              <Stack.Screen name="(tools)" options={{ headerShown: false, presentation: 'modal' }} />
              <Stack.Screen name="profile" options={{ presentation: 'modal' }} />
              <Stack.Screen name="purchase-detail" options={{ presentation: 'modal', headerShown: false }} />
              <Stack.Screen name="paywall" options={{ presentation: 'modal', headerShown: false }} />
              <Stack.Screen name="team-setup" options={{ headerShown: false }} />
              <Stack.Screen name="game/[id]/setup" />
              <Stack.Screen name="game/[id]/session" />
              <Stack.Screen name="cards/[categoryId]" />
              <Stack.Protected guard={registered}>
                <Stack.Screen name="game/[id]/lobby/create" />
                <Stack.Screen name="lobby/join" />
                <Stack.Screen name="lobby/[roomCode]" />
              </Stack.Protected>
              <Stack.Screen name="play" />
              <Stack.Screen name="+not-found" />
              </Stack.Protected>
              {/* Invite itself gates wallet access, saving a code across first sign-in. */}
              <Stack.Screen name="invite" />
            </Stack>
            {registered && <ResumeInvite />}
            <StatusBar style="light" />
            <ToastOverlay />
          </ThemeProvider>
        </ResponsiveWebContainer>
      )}
      </WebInstallGate>
    </RootErrorBoundary>
  );
}
