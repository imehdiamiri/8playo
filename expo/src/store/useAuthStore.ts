import { create } from 'zustand';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
} from 'firebase/auth';
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as WebBrowser from 'expo-web-browser';
import { auth, syncUserProfile, setUserOnline, setUserOffline, cancelDeletedPresence } from '../lib/firebase';
import { isWeb, isIOS } from '../utils/platform';
import { finishGoogleRedirect, googleSignInError, hasPendingGoogleRedirect, startGoogleRedirect } from '../services/webGoogleAuth';

WebBrowser.maybeCompleteAuthSession();

export type AuthProvider = 'username' | 'google' | 'apple' | 'guest';

export interface LocalAuthUser {
  uid: string;
  isAnonymous: boolean;
  displayName?: string | null;
  email?: string | null;
}

export type AuthUser = User | LocalAuthUser;

export interface AuthAccount {
  id: string;
  username: string;
  email?: string;
  provider: AuthProvider;
}

interface AuthState {
  currentUser: AuthUser | null;
  authAccount: AuthAccount | null;
  isBusy: boolean;
  isInitialized: boolean;
  errorMessage: string | null;

  initialize: () => (() => void);
  signUp: (username: string, password: string) => Promise<void>;
  signIn: (username: string, password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  clearError: () => void;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInAnonymously: () => Promise<void>;
  signOut: (options?: { deleted?: boolean }) => Promise<void>;
}

const normalizeUsername = (username: string) => {
  const trimmed = username.trim().toLowerCase();
  if (!trimmed) throw new Error('Invalid Username');
  return trimmed;
};

const getEmailForUsername = (username: string) => {
  return username.includes('@') ? username : `${username}@partygames.app`;
};

// Never display SDK error bodies (identifiers, OAuth responses, diagnostic URLs).
function credentialError(error: unknown, fallback: string) {
  switch ((error as {code?: string} | null)?.code) {
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
    case 'auth/user-disabled':
      return 'Wrong username or password.';
    case 'auth/invalid-email': return 'Check your username or email and try again.';
    case 'auth/email-already-in-use': return 'Try signing in or choose another username or email.';
    case 'auth/weak-password': return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests': return 'Too many attempts. Please wait and try again.';
    case 'auth/network-request-failed': return 'Check your connection and try again.';
    default: return fallback;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  authAccount: null,
  isBusy: false,
  isInitialized: false,
  errorMessage: null,
  clearError: () => set({ errorMessage: null }),

  initialize: () => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user && !user.isAnonymous) {
        const displayName = user.displayName ?? user.email?.split('@')[0] ?? 'Player';
        const provider: AuthProvider = user.isAnonymous
          ? 'guest'
          : user.providerData[0]?.providerId === 'google.com'
            ? 'google'
            : user.providerData[0]?.providerId === 'apple.com'
              ? 'apple'
              : 'username';

        set({
          currentUser: user,
          authAccount: {
            id: user.uid,
            username: displayName,
            email: user.email ?? undefined,
            provider,
          },
          isInitialized: true,
        });

        // Sync profile to Firebase RTDB + Firestore & set online
        syncUserProfile({
          uid: user.uid,
          username: displayName,
          email: user.email ?? undefined,
          provider,
        });
        setUserOnline(user.uid);
      } else {
        set({
          currentUser: null,
          authAccount: null,
          isInitialized: true,
        });
      }
    });

    // Only a returning Google flow needs the resolver. Ordinary email/password
    // startup must not wait for Google's helper iframe or third-party scripts.
    if (isWeb && hasPendingGoogleRedirect()) {
      set({ isBusy: true, errorMessage: null });
      finishGoogleRedirect(auth).catch(error => {
        set({ errorMessage: googleSignInError(error) });
      }).finally(() => set({ isBusy: false }));
    }

    // Return unsubscribe for cleanup if needed
    return unsubscribe;
  },

  signUp: async (username: string, password: string) => {
    if (get().isBusy) return;
    set({ isBusy: true, errorMessage: null });
    try {
      const normalized = normalizeUsername(username);
      const email = getEmailForUsername(normalized);

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      set({
        currentUser: user,
        authAccount: {
          id: user.uid,
          username: user.displayName || normalized.split('@')[0],
          email: user.email ?? undefined,
          provider: 'username',
        },
        isBusy: false,
      });
    } catch (err) {
      set({ errorMessage: credentialError(err, 'Could not create an account. Please try again.'), isBusy: false });
    }
  },

  signIn: async (username: string, password: string) => {
    if (get().isBusy) return;
    set({ isBusy: true, errorMessage: null });
    try {
      const normalized = normalizeUsername(username);
      const email = getEmailForUsername(normalized);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      set({
        currentUser: user,
        authAccount: {
          id: user.uid,
          username: user.displayName || normalized.split('@')[0],
          email: user.email ?? undefined,
          provider: 'username',
        },
        isBusy: false,
      });
    } catch (err) {
      set({ errorMessage: credentialError(err, 'Could not sign in. Please try again.'), isBusy: false });
    }
  },

  requestPasswordReset: async (input: string) => {
    if (get().isBusy) return false;
    const email = input.trim().toLowerCase();
    // Username-only identities have no delivery address. Do not send to an alias.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.endsWith('@partygames.app')) {
      set({ errorMessage: 'Enter the email you registered with. Username-only accounts have no recovery email.' });
      return false;
    }
    set({ isBusy: true, errorMessage: null });
    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (err) {
      // Use the same response with or without email enumeration protection.
      if (['auth/user-not-found', 'auth/user-disabled'].includes((err as {code?: string})?.code ?? '')) return true;
      set({ errorMessage: credentialError(err, 'Could not request a reset link. Please try again.') });
      return false;
    } finally {
      set({ isBusy: false });
    }
  },

  // No cloud identity, token, presence, or registration required to play locally.
  signInAnonymously: async () => {
    if (!isIOS) return;
    if (get().isBusy || get().currentUser && !get().currentUser?.isAnonymous) return;
    set({
      currentUser: { uid: 'guest_local', isAnonymous: true, displayName: 'Guest' },
      authAccount: { id: 'guest_local', username: 'Guest', provider: 'guest' },
      isBusy: false,
      errorMessage: null,
    });
  },

  signInWithGoogle: async () => {
    if (get().isBusy) return;
    if (isWeb) {
      set({ isBusy: true, errorMessage: null });
      try {
        await startGoogleRedirect(auth);
      } catch (error: any) {
        if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(error.code)) {
          set({ errorMessage: googleSignInError(error) });
        }
      } finally {
        set({ isBusy: false });
      }
      return;
    }

    set({ isBusy: true, errorMessage: null });
    try {
      // Detect Expo Go — native Google Sign-In module is NOT available in Expo Go
      // and will crash with TurboModuleRegistry.getEnforcing error
      const Constants = require('expo-constants').default;
      const isExpoGo = Constants.executionEnvironment === 'storeClient';

      if (isExpoGo) {
        set({
          errorMessage:
            'Google Sign-In requires a production build (EAS). Use Email/Password to sign in.',
          isBusy: false,
        });
        return;
      }

      // Safe to import outside Expo Go — native module is available
      const { GoogleSignin } = require('@react-native-google-signin/google-signin');

      // Configure Google Sign-In (idempotent — safe to call multiple times)
      GoogleSignin.configure({
        webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '',
      });

      // Check for Play Services on Android
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      // Trigger the native Google Sign-In flow
      const signInResult = await GoogleSignin.signIn();
      if (signInResult.type === 'cancelled') {
        set({ isBusy: false });
        return;
      }
      const idToken =
        signInResult.data?.idToken ?? (signInResult as any).idToken;

      if (!idToken) {
        throw new Error('No ID token returned from Google Sign-In.');
      }

      // Create Firebase credential and sign in
      const googleCredential = GoogleAuthProvider.credential(idToken);
      const userCredential = await signInWithCredential(auth, googleCredential);
      const user = userCredential.user;

      const displayName =
        user.displayName ?? user.email?.split('@')[0] ?? 'GooglePlayer';

      set({
        currentUser: user,
        authAccount: {
          id: user.uid,
          username: displayName,
          email: user.email ?? undefined,
          provider: 'google',
        },
        isBusy: false,
      });
    } catch (err: any) {
      // Handle known cancellation codes gracefully
      if (
        err.code === 'SIGN_IN_CANCELLED' ||
        err.code === '12501' ||
        err.code === 'ERR_REQUEST_CANCELED'
      ) {
        set({ isBusy: false });
        return;
      }

      // Fallback: if native module is missing (Expo Go), explain clearly
      if (
        err.message?.includes('cannot find') ||
        err.message?.includes('NativeModule') ||
        err.message?.includes('requireNativeModule')
      ) {
        console.warn(
          'Google Sign-In native module not available. Build with EAS for native support.'
        );
        set({
          errorMessage:
            'Google Sign-In requires an EAS build. Use username/password or Apple Sign-In.',
          isBusy: false,
        });
        return;
      }

      set({ errorMessage: googleSignInError(err), isBusy: false });
    }
  },

  signInWithApple: async () => {
    if (get().isBusy) return;
    if (isWeb) {
      set({
        errorMessage: 'Apple Sign-In is available on the iOS app. Use username/email and password on web.',
        isBusy: false,
      });
      return;
    }

    set({ isBusy: true, errorMessage: null });
    try {
      const nonce = Array.from(await Crypto.getRandomBytesAsync(32),
        byte => byte.toString(16).padStart(2, '0')).join('');
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        nonce
      );

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });

      if (credential.identityToken) {
        const oAuthProvider = new OAuthProvider('apple.com');
        const oAuthCredential = oAuthProvider.credential({
          idToken: credential.identityToken,
          rawNonce: nonce,
        });

        const userCredential = await signInWithCredential(auth, oAuthCredential);
        const user = userCredential.user;
        const fallbackUsername =
          credential.fullName?.givenName ??
          user.email?.split('@')[0] ??
          'ApplePlayer';

        set({
          currentUser: user,
          authAccount: {
            id: user.uid,
            username: fallbackUsername,
            email: user.email ?? undefined,
            provider: 'apple',
          },
          isBusy: false,
        });
      } else {
        throw new Error('No identityToken returned from Apple.');
      }
    } catch (err: any) {
      if (err.code !== 'ERR_REQUEST_CANCELED') {
        set({ errorMessage: 'Could not sign in with Apple. Please try again.', isBusy: false });
        return;
      }
      set({ isBusy: false });
    }
  },

  signOut: async (options) => {
    set({ isBusy: true, errorMessage: null });
    try {
      const user = get().currentUser;
      // The deletion service already removed presence. Never recreate it.
      if (user && !user.isAnonymous) {
        if (options?.deleted) cancelDeletedPresence(user.uid);
        else void setUserOffline(user.uid);
      }
      await firebaseSignOut(auth);
      set({ authAccount: null, currentUser: null });
    } catch {
      set({ errorMessage: 'Could not sign out. Please try again.' });
    } finally {
      set({ isBusy: false });
    }
  },
}));
