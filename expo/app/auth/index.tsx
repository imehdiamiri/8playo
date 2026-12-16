import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as AppleAuthentication from 'expo-apple-authentication';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography } from '../../src/theme/Colors';
import { AppBackgroundView } from '../../src/components/AppBackgroundView';
import { useAuthStore } from '../../src/store/useAuthStore';
import { openLegalPage } from '@/src/utils/openLegalPage';
import { clearPendingGoogleRedirect } from '../../src/services/webGoogleAuth';

// Platform-safe BlurView (conditional require, iOS only)
let BlurView: any = null;
if (Platform.OS === 'ios') {
  try { BlurView = require('expo-blur').BlurView; } catch {} // eslint-disable-line @typescript-eslint/no-require-imports
}

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [isLogin, setIsLogin] = useState(mode !== 'signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const {
    isBusy,
    errorMessage,
    signIn,
    signUp,
    signInWithApple,
    signInWithGoogle,
    signInAnonymously,
    currentUser,
  } = useAuthStore();

  const [openingLocal, setOpeningLocal] = useState(false);
  React.useEffect(() => {
    if (openingLocal && currentUser?.uid === 'guest_local') router.replace('/');
  }, [openingLocal, currentUser?.uid, router]);

  const handleSubmit = () => {
    const trimmedUser = username.trim();
    const trimmedPass = password;
    if (!trimmedUser || !trimmedPass || isBusy) return;

    Keyboard.dismiss();
    if (isLogin) {
      signIn(trimmedUser, trimmedPass).catch(() => {});
    } else {
      signUp(trimmedUser, trimmedPass).catch(() => {});
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
        <View style={styles.container}>
          <AppBackgroundView variant="simple" />

          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 },
            ]}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Section */}
            <View style={styles.heroSection}>
              <Image source={require('@/assets/images/8playo-logo.png')} style={{ width: 220, height: 52 }} resizeMode="contain" />
              <Text style={styles.appSubtitle}>
                Free party games, all on one phone.
              </Text>
            </View>

            <TouchableOpacity accessibilityRole="button" testID="play-as-guest"
              style={styles.guestCTA} disabled={isBusy}
              onPress={() => { Keyboard.dismiss(); setOpeningLocal(true); void signInAnonymously(); }}>
              <Ionicons name="play" size={22} color="#fff" />
              <Text style={styles.guestText}>{currentUser?.isAnonymous ? 'Back to games' : 'Play without an account'}</Text>
            </TouchableOpacity>
            <Text style={styles.guestHint}>{Platform.OS === 'web'
              ? 'Play together on this device or sign in to your account.'
              : 'Sign in to play online and add friends.'}</Text>
            <View style={styles.socialBlock}>
              {Platform.OS === 'ios' && (
                <View pointerEvents={isBusy ? 'none' : 'auto'} style={isBusy && styles.primaryBtnDisabled}>
                  <AppleAuthentication.AppleAuthenticationButton
                    buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                    buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.WHITE}
                    cornerRadius={16}
                    style={{ width: '100%', height: 60 }}
                    onPress={() => { if (!isBusy) signInWithApple().catch(() => {}); }}
                  />
                </View>
              )}

              <TouchableOpacity
                style={[styles.googleBtn, isBusy && styles.primaryBtnDisabled]}
                disabled={isBusy}
                testID="auth-google"
                accessibilityRole="button"
                accessibilityLabel="Continue with Google"
                onPress={() => signInWithGoogle().catch(() => {})}
                activeOpacity={0.7}
              >
                <Image source={require('@/assets/images/google-g.png')} style={styles.googleIcon} resizeMode="contain" accessible={false} />
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </TouchableOpacity>
            </View>
            {errorMessage && (
              <View style={styles.errorRow} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={14} color={Colors.red} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>or continue with email</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Form Card */}
            <View style={styles.formCard}>
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 24, overflow: 'hidden' }]}>
                {Platform.OS === 'ios' && BlurView ? (
                  <BlurView tint="dark" intensity={40} style={StyleSheet.absoluteFill} />
                ) : (
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.surface2 }]} />
                )}
              </View>

              {/* Inputs */}
              <View style={styles.inputGroup}>
                <View style={styles.inputRow}>
                  <Ionicons name="person-outline" size={18} color="rgba(255,255,255,0.4)" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    testID="auth-username"
                    accessibilityLabel="Username or email"
                    selectionColor={Colors.blue}
                    placeholder="Username or email"
                    placeholderTextColor="#BDC2D2"
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="username"
                    value={username}
                    onChangeText={setUsername}
                    returnKeyType="next"
                  />
                </View>
                <View style={styles.inputDivider} />
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={18} color="rgba(255,255,255,0.4)" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    testID="auth-password"
                    accessibilityLabel="Password"
                    selectionColor={Colors.blue}
                    placeholder="Password"
                    placeholderTextColor="#BDC2D2"
                    secureTextEntry={!showPassword}
                    textContentType={isLogin ? 'password' : 'newPassword'}
                    value={password}
                    onChangeText={setPassword}
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit}
                  />
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                    onPress={() => setShowPassword(visible => !visible)}
                    style={styles.passwordToggle}
                  >
                    <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={Colors.secondary} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Primary Action */}
              <TouchableOpacity
                style={[styles.primaryBtn, (!username || !password || isBusy) && styles.primaryBtnDisabled]}
                disabled={!username || !password || isBusy}
                testID="auth-submit"
                onPress={handleSubmit}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#0A84FF', '#0066CC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />
                <Text style={styles.primaryBtnText}>
                  {isLogin ? 'Sign In' : 'Create Account'}
                </Text>
              </TouchableOpacity>

              {/* Toggle */}
              <TouchableOpacity onPress={() => {
                setShowPassword(false);
                setIsLogin(!isLogin);
              }} style={styles.toggleRow}>
                <Text style={styles.toggleTextLeft}>
                  {isLogin ? "Don't have an account?" : "Already have an account?"}
                </Text>
                <Text style={styles.toggleTextRight}>
                  {isLogin ? 'Sign Up' : 'Sign In'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Legal */}
            <View style={styles.footerSection}>
              <View style={styles.legalRow}>
                <TouchableOpacity onPress={() => openLegalPage('privacyPolicy')}>
                  <Text style={styles.legalLink}>Privacy Policy</Text>
                </TouchableOpacity>
                <Text style={styles.legalDot}>•</Text>
                <TouchableOpacity onPress={() => openLegalPage('termsOfService')}>
                  <Text style={styles.legalLink}>Terms of Service</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>

          {/* Busy Overlay */}
          {isBusy && (
            <View style={styles.busyOverlay}>
              {Platform.OS === 'ios' && BlurView ? (
                <BlurView intensity={40} style={StyleSheet.absoluteFill} tint="dark" />
              ) : (
                <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0, 0, 0, 0.7)' }]} />
              )}
              <View style={styles.progressContainer}>
                <ActivityIndicator size="large" color={Colors.white} />
                <Text style={styles.busyText}>Signing in…</Text>
                {Platform.OS === 'web' && (
                  <TouchableOpacity
                    testID="auth-cancel"
                    accessibilityRole="button"
                    accessibilityLabel="Back to sign in"
                    style={styles.cancelSignIn}
                    onPress={() => {
                      clearPendingGoogleRedirect();
                      // Reload aborts a pending helper/navigation; merely clearing
                      // the spinner would leave the old sign-in running behind it.
                      window.location.reload();
                    }}
                  >
                    <Text style={styles.cancelSignInText}>Back to sign in</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
  },
  scrollContent: {
    paddingHorizontal: 24,
    flexGrow: 1,
    ...(Platform.OS === 'web' ? { width: '100%' as const, maxWidth: 520, alignSelf: 'center' as const } : {}),
  },
  closeRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 8,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Hero ───
  heroSection: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 12,
  },
  appIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.15)',
  },
  appIconGradient: {
    ...StyleSheet.absoluteFill,
  },
  appTitle: {
    fontFamily: Typography.viralTitle.fontFamily,
    fontSize: 32,
    color: Colors.white,
    marginBottom: 8,
  },
  guestCTA: {
    minHeight: 60, borderRadius: 16, padding: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#285CD6',
  },
  guestText: { fontSize: 18, fontWeight: '700', flexShrink: 1, color: '#FFF', textAlign: 'center' },
  guestHint: { color: '#BCC4D8', fontSize: 14, lineHeight: 20, marginTop: 24, marginBottom: 12, textAlign: 'center' },
  appSubtitle: {
    fontSize: 15,
    color: '#BCC4D8',
    textAlign: 'center',
    lineHeight: 21,
  },

  // ─── Form Card ───
  formCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    overflow: 'hidden',
    marginBottom: 24,
  },
  inputGroup: {
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  passwordToggle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    position: 'relative',
    zIndex: 1,
    minWidth: 0,
    minHeight: 48,
    flex: 1,
    paddingVertical: 14,
    color: Colors.white,
    fontSize: 16,
  },
  inputDivider: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    marginLeft: 42,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  errorText: {
    color: Colors.red,
    fontSize: 13,
    flex: 1,
  },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 16,
  },
  primaryBtnDisabled: {
    opacity: 0.45,
  },
  primaryBtnText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  toggleTextLeft: {
    color: '#B8BECE',
    fontSize: 14,
  },
  toggleTextRight: {
    color: Colors.blue,
    fontSize: 14,
    fontWeight: '600',
  },

  // ─── Divider ───
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  dividerText: {
    color: '#B8BECE',
    fontSize: 13,
    fontWeight: '500',
    paddingHorizontal: 16,
  },

  // ─── Social ───
  socialBlock: {
    gap: 10,
    marginBottom: 20,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderColor: '#747775',
    borderWidth: 1,
    gap: 12,
  },
  googleIcon: { width: 24, height: 24 },
  googleBtnText: {
    color: '#1F1F1F',
    fontSize: 18,
    fontWeight: '600',
    flexShrink: 1,
    textAlign: 'center',
  },
  // ─── Footer ───
  footerSection: {
    alignItems: 'center',
    gap: 10,
    marginTop: 'auto',
    paddingTop: 8,
  },
  legalRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  legalLink: {
    color: '#B8BECE',
    fontSize: 12,
    fontWeight: '500',
  },
  legalDot: {
    color: 'rgba(255, 255, 255, 0.2)',
    fontSize: 12,
  },

  // ─── Busy ───
  busyOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  progressContainer: {
    padding: 28,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    gap: 12,
  },
  busyText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '500',
  },
  cancelSignIn: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  cancelSignInText: {
    color: Colors.blue,
    fontSize: 15,
    fontWeight: '600',
  },
});
