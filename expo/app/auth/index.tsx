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
  useWindowDimensions,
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
import { AccountSparkles } from '@/src/components/WebAccountArt';
import { BrandWordmark } from '@/src/components/BrandWordmark';
import { brandAssets } from '@/src/content/brandAssets';
import { WebDesign } from '@/src/theme/WebDesign';
import { isWeb } from '@/src/utils/platform';
import { GuideLinks } from '@/src/components/games/GuideLinks';

// Platform-safe BlurView (conditional require, iOS only)
let BlurView: any = null;
if (Platform.OS === 'ios') {
  try { BlurView = require('expo-blur').BlurView; } catch {} // eslint-disable-line @typescript-eslint/no-require-imports
}

export default function AuthScreen() {
  const insets = useSafeAreaInsets();
  const compact = useWindowDimensions().height < 660 && isWeb;
  const router = useRouter();
  
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const [isLogin, setIsLogin] = useState(mode !== 'signup');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [recovery, setRecovery] = useState<'entry' | 'sent' | null>(null);
  const passwordRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const formScroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const formBounds = React.useRef({ y: 0, height: 0 });

  // On edge-to-edge devices the keyboard can cover the submit button even
  // when the focused field is still visible. Bring the whole card into view.
  React.useEffect(() => {
    if (isWeb) return;
    let frame: number | undefined;
    const show = Keyboard.addListener('keyboardDidShow', ({ endCoordinates }) => {
      if (frame != null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { y, height } = formBounds.current;
        const visible = endCoordinates.screenY - insets.top;
        const offset = Math.min(y - 8, y + height + 8 - visible);
        formScroll.current?.scrollTo({ y: Math.max(0, offset), animated: true });
      });
    });
    const hide = Keyboard.addListener('keyboardDidHide', () => {
      if (frame != null) cancelAnimationFrame(frame);
      formScroll.current?.scrollTo({ y: 0, animated: true });
    });
    return () => {
      show.remove();
      hide.remove();
      if (frame != null) cancelAnimationFrame(frame);
    };
  }, [insets.top]);
  
  const {
    isBusy,
    errorMessage,
    signIn,
    signUp,
    requestPasswordReset,
    clearError,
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
    if (!trimmedUser || isBusy || recovery === 'sent') return;

    Keyboard.dismiss();
    if (recovery) {
      void requestPasswordReset(trimmedUser).then(ok => { if (ok) setRecovery('sent'); });
      return;
    }
    if (!trimmedPass) return;
    if (isLogin) {
      signIn(trimmedUser, trimmedPass).catch(() => {});
    } else {
      signUp(trimmedUser, trimmedPass).catch(() => {});
    }
  };

  const disabled = !username.trim() || (!recovery && !password) || isBusy;
  const switchMode = (reset: boolean) => {
    clearError();
    setShowPassword(false);
    setPassword('');
    setRecovery(reset ? 'entry' : null);
    setIsLogin(reset || !isLogin || !!recovery);
  };
  const forgot = isLogin && !recovery && (
    <TouchableOpacity accessibilityRole="button" disabled={isBusy} testID="auth-forgot"
      onPress={() => switchMode(true)} style={styles.forgotButton}>
      <Text style={styles.forgotText}>Forgot password?</Text>
    </TouchableOpacity>
  );
  const modeToggle = (
    <TouchableOpacity onPress={() => switchMode(false)} disabled={isBusy} testID="auth-mode" accessibilityRole="button" style={styles.toggleRow}>
      {!recovery && <Text style={styles.toggleTextLeft}>
        {isLogin ? (isWeb ? 'New to 8Playo?' : "Don't have an account?") : 'Already have an account?'}
      </Text>}
      <Text style={styles.toggleTextRight}>
        {recovery ? 'Back to sign in' : isWeb ? (isLogin ? 'Create an account' : 'Sign in') : (isLogin ? 'Sign Up' : 'Sign In')}
      </Text>
    </TouchableOpacity>
  );

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
        <View style={[styles.container, !isWeb && { paddingTop: insets.top }]}>
          <AppBackgroundView variant="simple" />

          <ScrollView
            ref={formScroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingTop: (isWeb ? insets.top : 0) + (compact ? 4 : 16), paddingBottom: insets.bottom + (compact ? 8 : 24) },
            ]}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Section */}
            <View style={[styles.heroSection, compact && { marginBottom: 12, marginTop: 0 }]}>
              {isWeb ? <>
                <View style={[styles.webLogo, compact && { height: 52 }]}>
                  <AccountSparkles />
                  <BrandWordmark height={compact ? 32 : 44} />
                </View>
                {!recovery && <Text style={[styles.webTitle, compact && { marginTop: 4, fontSize: 24 }]}>{isLogin ? 'Sign in to play' : 'Create your account'}</Text>}
              </> : <>
              <Image source={brandAssets.logo} style={{ width: 220, height: 52 }} resizeMode="contain" />
              {!recovery && <Text style={styles.appSubtitle}>
                {Platform.OS === 'ios' ? 'Sign in for online play and friends.' : 'Sign in or create a free account to play.'}
              </Text>}
              </>}
              {recovery && <>
                <Text style={styles.webTitle}>{recovery === 'sent' ? 'Check your inbox' : 'Reset your password'}</Text>
                <Text testID="auth-recovery-info" accessibilityLiveRegion="polite" style={[styles.appSubtitle, { marginTop: 12 }]}>
                  {recovery === 'sent'
                    ? 'If this email is linked to an account, a reset link will arrive shortly. Check your spam folder too.'
                    : Platform.OS === 'ios'
                      ? 'Enter your sign-up email. For Google or Apple, use the matching sign-in button.'
                      : 'Enter your sign-up email. For Google, use Continue with Google. For Apple, sign in on iOS.'}
                </Text>
              </>}
            </View>

            {!recovery && <View style={[styles.socialBlock, compact && { marginBottom: 12 }]}>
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
            </View>}
            {errorMessage && (
              <View style={styles.errorRow} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={14} color={Colors.red} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            {/* Divider */}
            {!recovery && <View style={[styles.dividerRow, compact && { marginBottom: 12 }]}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{isWeb && isLogin ? 'or sign in with email' : 'or continue with email'}</Text>
              <View style={styles.dividerLine} />
            </View>}

            {/* Form Card */}
            {recovery !== 'sent' && <View style={!isWeb && styles.formCard}
              onLayout={isWeb ? undefined : event => { formBounds.current = event.nativeEvent.layout; }}>
              {!isWeb && <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: 24, overflow: 'hidden' }]}>
                {Platform.OS === 'ios' && BlurView ? (
                  <BlurView tint="dark" intensity={40} style={StyleSheet.absoluteFill} />
                ) : (
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.surface2 }]} />
                )}
              </View>}

              {/* Inputs */}
              <View style={isWeb ? styles.webInputs : styles.inputGroup}>
                {isWeb && <Text style={styles.webLabel}>{recovery ? 'Email' : 'Username or email'}</Text>}
                <View testID={isWeb ? 'account-input-username' : undefined} style={styles.inputRow}>
                  <Ionicons name="person-outline" size={18} color={isWeb ? '#B8BED3' : 'rgba(255,255,255,0.4)'} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    testID="auth-username"
                    accessibilityLabel={recovery ? 'Email' : 'Username or email'}
                    selectionColor={Colors.blue}
                    placeholder={recovery ? 'Your email address' : isWeb ? 'Username or email address' : 'Username or email'}
                    placeholderTextColor="#BDC2D2"
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType={recovery ? 'emailAddress' : 'username'}
                    keyboardType={recovery ? 'email-address' : 'default'}
                    autoComplete={recovery ? 'email' : isWeb ? 'username' : undefined}
                    submitBehavior={isWeb || recovery ? undefined : 'submit'}
                    onSubmitEditing={recovery ? handleSubmit : () => passwordRef.current?.focus()}
                    value={username}
                    onChangeText={value => { setUsername(value); if (errorMessage) clearError(); }}
                    returnKeyType={recovery ? 'go' : 'next'}
                  />
                </View>
                {!recovery && <>
                {isWeb ? <View style={styles.passwordLabel}>
                  <Text style={styles.webLabel}>Password</Text>{forgot}
                </View> : <View style={styles.inputDivider} />}
                <View testID={isWeb ? 'account-input-password' : undefined} style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={18} color={isWeb ? '#B8BED3' : 'rgba(255,255,255,0.4)'} style={styles.inputIcon} />
                  <TextInput
                    ref={passwordRef}
                    style={styles.input}
                    testID="auth-password"
                    accessibilityLabel="Password"
                    selectionColor={Colors.blue}
                    placeholder={isWeb ? (isLogin ? 'Enter your password' : 'At least 6 characters') : 'Password'}
                    placeholderTextColor="#BDC2D2"
                    secureTextEntry={!showPassword}
                    textContentType={isLogin ? 'password' : 'newPassword'}
                    autoComplete={isWeb ? (isLogin ? 'current-password' : 'new-password') : undefined}
                    value={password}
                    onChangeText={value => { setPassword(value); if (errorMessage) clearError(); }}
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
                </>}
              </View>
              {!isWeb && forgot}
              {!isLogin && <Text style={styles.recoveryHint}>Use an email if you want to reset your password later.</Text>}

              {/* Primary Action */}
              <TouchableOpacity
                style={[styles.primaryBtn, disabled && styles.primaryBtnDisabled]}
                disabled={disabled}
                accessibilityRole="button"
                testID="auth-submit"
                onPress={handleSubmit}
                activeOpacity={0.85}
              >
                {!isWeb && <LinearGradient
                  colors={['#0A84FF', '#0066CC']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                />}
                <Text style={styles.primaryBtnText}>
                  {recovery ? 'Send reset link' : isWeb ? (isLogin ? 'Sign in' : 'Create account') : (isLogin ? 'Sign In' : 'Create Account')}
                </Text>
                {isWeb && <Ionicons name="arrow-forward" size={20} color="white" />}
              </TouchableOpacity>

              {/* Toggle */}
              {!isWeb && modeToggle}
            </View>}
            {(isWeb || recovery === 'sent') && modeToggle}

            {!recovery && Platform.OS === 'ios' && (
              <TouchableOpacity accessibilityRole="button" testID="play-as-guest"
                style={styles.guestCTA} disabled={isBusy}
                onPress={() => { Keyboard.dismiss(); setOpeningLocal(true); void signInAnonymously(); }}>
                <Ionicons name="play" size={15} color="#B6CCFF" />
                <Text style={styles.guestText}>{currentUser?.isAnonymous ? 'Back to games' : 'Play locally without an account'}</Text>
              </TouchableOpacity>
            )}

            {/* Legal */}
            <View style={styles.footerSection}>
              {isWeb && !recovery && <GuideLinks />}
              <View style={styles.legalRow}>
                <TouchableOpacity style={isWeb && styles.webLegalTarget} accessibilityRole="link" onPress={() => openLegalPage('privacyPolicy')}>
                  <Text style={styles.legalLink}>Privacy Policy</Text>
                </TouchableOpacity>
                <Text style={styles.legalDot}>•</Text>
                <TouchableOpacity style={isWeb && styles.webLegalTarget} accessibilityRole="link" onPress={() => openLegalPage('termsOfService')}>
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
                <Text style={styles.busyText}>{recovery ? 'Requesting a link…' : !isLogin ? 'Connecting…' : 'Signing in…'}</Text>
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
    backgroundColor: isWeb ? '#08080F' : Colors.black,
  },
  scrollContent: {
    paddingHorizontal: isWeb ? 16 : 24,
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
    marginTop: isWeb ? 8 : 12,
  },
  webLogo: { width: 240, height: 72, alignItems: 'center', justifyContent: 'center' },
  webTitle: { color: 'white', fontFamily: 'Viral-Black', fontSize: 28, marginTop: 16, textAlign: 'center' },
  webInputs: { gap: 8, marginBottom: WebDesign.actionGap },
  webLabel: { color: 'white', fontSize: 14, fontWeight: '600', marginHorizontal: 4 },
  passwordLabel: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', marginVertical: -4 },
  forgotButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-end', paddingHorizontal: 4, ...(!isWeb && { marginTop: -12, marginBottom: 6 }) },
  forgotText: { color: '#A0C8FF', fontSize: 14, fontWeight: '600' },
  recoveryHint: { color: '#BCC4D8', fontSize: 13, lineHeight: 18, marginBottom: 14 },
  webLegalTarget: { minHeight: WebDesign.touchSize, justifyContent: 'center' },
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
    minHeight: 48, paddingHorizontal: 12, marginTop: 8, alignSelf: 'center',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  guestText: { fontSize: 15, fontWeight: '600', flexShrink: 1, color: '#B6CCFF', textAlign: 'center' },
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
    ...(isWeb && { ...WebDesign.panel, borderRadius: 16, minHeight: 56 }),
  },
  passwordToggle: {
    width: isWeb ? WebDesign.touchSize : 44,
    height: isWeb ? WebDesign.touchSize : 44,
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
    marginBottom: isWeb ? 8 : 16,
    ...(isWeb && { ...WebDesign.action, minHeight: 56, gap: 10, flexDirection: 'row', justifyContent: 'center' }),
  },
  primaryBtnDisabled: {
    opacity: isWeb ? 0.77 : 0.45,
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
    ...(isWeb && { minHeight: WebDesign.touchSize, flexWrap: 'wrap' }),
  },
  toggleTextLeft: {
    color: '#B8BECE',
    fontSize: 14,
  },
  toggleTextRight: {
    color: isWeb ? WebDesign.accent : Colors.blue,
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
    ...(isWeb && { alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }),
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
