import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
  Switch,
} from 'react-native';
import { useRouter, Stack } from 'expo-router';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { Colors } from '@/src/theme/Colors';
import { useAuthStore } from '@/src/store/useAuthStore';
import { useGameStore } from '@/src/store/useGameStore';
import { useEconomyStore } from '@/src/store/useEconomyStore';
import { eraseProfile } from '@/src/store/profileStorage';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { openLegalPage } from '@/src/utils/openLegalPage';
import { isWeb } from '@/src/utils/platform';
import { AdsPrivacyButton } from '@/src/components/ads/AdsPrivacyButton';
import { WebDesign } from '@/src/theme/WebDesign';
import { WebProfileAction } from '@/src/components/WebProfileAction';

// Platform-safe BlurView
let BlurViewComponent: any = null;
if (Platform.OS === 'ios') {
  try { BlurViewComponent = require('expo-blur').BlurView; } catch {}
}
const SurfaceCard = ({ children, style, testID }: { children: React.ReactNode; style?: any; testID?: string }) => {
  if (Platform.OS === 'ios' && BlurViewComponent) {
    return <BlurViewComponent tint="dark" intensity={40} style={[styles.surfaceCard, style]} testID={testID}>{children}</BlurViewComponent>;
  }
  return <View style={[styles.surfaceCard, isWeb ? WebDesign.panel : { backgroundColor: 'rgba(20,20,30,0.92)' }, style]} testID={testID}>{children}</View>;
};

const SectionHeaderView = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
  </View>
);

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  const { authAccount, currentUser, signOut } = useAuthStore();
  const safeBack = () => { if (router.canGoBack()) { router.back(); } else { router.replace('/'); } };
  const isGuest = authAccount?.provider === 'guest';
  const { activeSession, exitActiveSession } = useGameStore();
  const stars = useEconomyStore(state => state.starsBalance);
  const { isSoundEnabled, setSoundEnabled, isVibrationEnabled, setVibrationEnabled } = useSettingsStore();

  const username = authAccount?.username || 'Guest';

  const handleLogout = () => {
    const leave = () => {
      if (activeSession) exitActiveSession();
      void signOut().then(() => {
        const state = useAuthStore.getState();
        if (state.currentUser && state.errorMessage) notify('Sign out failed', state.errorMessage);
      });
    };
    if (!activeSession) return leave();
    const message = 'Leaving now will end your current game.';
    if (isWeb) {
      if (window.confirm(message)) leave();
      return;
    }
    Alert.alert('Exit active game?', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Leave and end game', style: 'destructive', onPress: leave },
    ]);
  };

  const [isDeleting, setIsDeleting] = useState(false);
  React.useEffect(() => {
    // Warm Apple's helper before the confirmation tap to retain browser popup activation.
    if (isWeb && currentUser && 'providerData' in currentUser && currentUser.providerData.some(p => p.providerId === 'apple.com')) {
      void import('@/src/services/AppleAccountDeletion').catch(() => {});
    }
  }, [currentUser]);

  const deleting = React.useRef(false);
  const notify = (title: string, message: string) => {
    if (isWeb) window.alert(title + '\n\n' + message);
    else Alert.alert(title, message);
  };

  const [verificationBusy, setVerificationBusy] = useState(false);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const verifyEmail = async () => {
    if (!currentUser || !("emailVerified" in currentUser) || verificationBusy || isDeleting) return;
    setVerificationBusy(true);
    try {
      const { reload, sendEmailVerification } = await import('firebase/auth');
      await reload(currentUser);
      if (currentUser.emailVerified) {
        setVerified(true);
        notify('Email verified', 'This address can receive account confirmations.');
      } else if (!verificationSent) {
        await sendEmailVerification(currentUser);
        setVerificationSent(true);
        notify('Check your inbox', 'Open the verification link before deleting your account if you want an email receipt. You can still delete without verifying.');
      } else {
        notify('Email not verified yet', 'Check your inbox and spam folder. You can still delete your account without verifying.');
      }
    } catch {
      notify('Could not verify email', 'Please try again later. You can still delete your account.');
    } finally {
      setVerificationBusy(false);
    }
  };

  const deleteConfirmed = async (uid: string) => {
    if (deleting.current) return;
    deleting.current = true;
    setIsDeleting(true);
    let sent = false;
    let checkingApple = false;
    try {
      const { httpsCallable } = await import('firebase/functions');
      const { functions, auth } = await import('@/src/lib/firebase');
      if (auth.currentUser?.uid !== uid) throw new Error('Account changed. Please try again.');
      checkingApple = auth.currentUser.providerData.some(provider => provider.providerId === 'apple.com');
      if (checkingApple) {
        const { revokeAppleBeforeDeletion } = await import('@/src/services/AppleAccountDeletion');
        await revokeAppleBeforeDeletion();
      }
      checkingApple = false;
      if (auth.currentUser?.uid !== uid) throw new Error('Account changed. Please try again.');
      const result = await httpsCallable<{}, { ok: boolean; receipt?: string }>(functions, 'deleteAccount')({});
      if (!result.data.ok) throw new Error('Deletion was not confirmed. Please try again.');
      sent = result.data.receipt === 'sent';
    } catch (e: any) {
      if (e?.details?.reason === 'recent-login-required' || e?.code === 'auth/requires-recent-login') {
        const explanation = 'Your account is safe. Sign in again, then return to Profile and choose Delete Account within 10 minutes.';
        if (isWeb) {
          if (window.confirm(explanation + '\n\nSign out now?')) handleLogout();
        } else {
          Alert.alert('Sign in again to delete', explanation, [
            { text: 'Cancel', style: 'cancel' }, { text: 'Sign out', onPress: handleLogout },
          ]);
        }
      } else if (!['ERR_REQUEST_CANCELED', 'auth/popup-closed-by-user'].includes(e?.code)) {
        const message = checkingApple
          ? 'Apple authorization could not be confirmed. Your account has not been deleted. Try again from the iOS app with the same Apple Account.'
          : e?.code === 'functions/resource-exhausted'
            ? 'Too many requests. Please try again later or contact support.'
            : 'We could not confirm deletion. Check your connection and sign in again. If this continues, contact support.';
        notify('Could not delete account', message);
      }
      deleting.current = false;
      setIsDeleting(false);
      return;
    }
    let message = sent ? 'A confirmation email was sent.' : 'Your 8Playo account has been permanently deleted.';
    if (activeSession) exitActiveSession();
    useEconomyStore.getState().detach();
    try {
      await eraseProfile('account:' + uid);
    } catch {
      message += ' Clear local app data before sharing this device.';
    }
    if (useAuthStore.getState().currentUser?.uid === uid) await signOut({ deleted: true });
    if (useAuthStore.getState().currentUser?.uid === uid) {
      useAuthStore.setState({ currentUser: null, authAccount: null });
    }
    notify('Account deleted', message);
  };

  const handleDeleteAccount = () => {
    const uid = authAccount?.id;
    if (!uid || isGuest || deleting.current) return;
    const warning = 'Permanently delete your 8Playo account, profile, friends, history and hosted rooms? This cannot be undone.';
    const confirm = () => void deleteConfirmed(uid);
    if (isWeb) {
      if (window.confirm(warning) && window.confirm('Delete my account permanently?')) confirm();
      return;
    }
    Alert.alert('Delete Account?', warning, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete Permanently', style: 'destructive', onPress: () =>
        Alert.alert('Are you sure?', 'There is no recovery.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes, delete my account', style: 'destructive', onPress: confirm },
        ]) },
    ]);
  };

  const handleLogin = () => {
    if (activeSession) {
      if (isWeb) {
        if (!window.confirm('Going to sign in will end the current game.')) return;
        exitActiveSession();
        router.replace('/auth');
        return;
      }
      Alert.alert(
        'Exit active game?',
        'You have an active game session. Going to login will end the game.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Go to Login & Exit Game', 
            style: 'destructive',
            onPress: () => {
              exitActiveSession();
              router.replace('/auth');
            }
          }
        ]
      );
    } else {
      router.replace('/auth');
    }
  };

  const canVerify = !isGuest && currentUser?.email && "emailVerified" in currentUser && !currentUser.emailVerified &&
    !verified && !/@partygames[.]app$/i.test(currentUser.email);

  // Compact Identity Card
  const renderIdentityCard = () => (
    <SurfaceCard testID="profile-identity-card" style={isWeb && styles.webIdentity}>
      <View style={styles.identityRow}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarText}>{username.charAt(0).toUpperCase()}</Text>
          </View>

        </View>

        <View style={styles.identityDetails}>
          <Text style={styles.identityUsername} numberOfLines={1}>
            {isGuest ? 'Guest' : `@${username}`}
          </Text>
          <View style={styles.identityStatusRow}>
            <View style={[styles.statusDot, { backgroundColor: isGuest ? Colors.orange : Colors.green }]} />
            <Text style={styles.identityStatusText}>
              {isGuest ? 'Playing on this device' : isWeb ? 'Signed in' : authAccount?.provider === 'apple' ? 'Apple account'
                : authAccount?.provider === 'google' ? 'Google account' : 'Username or email'}
            </Text>
          </View>
          {!isGuest && authAccount?.id && (
            <Text style={styles.identityIdText}>ID #{authAccount.id.substring(0, 8)}</Text>
          )}
        </View>
        {isWeb && <Ionicons name="sparkles" size={32} color={WebDesign.accent} accessible={false} />}
      </View>
      {canVerify && <TouchableOpacity accessibilityRole="button" testID="profile-verify-email"
        disabled={verificationBusy || isDeleting} onPress={verifyEmail}
        style={{ minHeight: 44, justifyContent: 'center', marginTop: 8 }}>
        <Text style={{ color: '#A6CEFF', fontWeight: '600' }}>
          {verificationBusy ? 'Checking...' : verificationSent ? 'Check verification status' : 'Verify email for account receipts'}
        </Text>
      </TouchableOpacity>}
    </SurfaceCard>
  );

  // Login Prompt Card
  const renderLoginPrompt = () => (
    <TouchableOpacity style={styles.primaryActionBtn} onPress={handleLogin} testID="profile-login-button" accessibilityRole="button">
      <Text style={styles.primaryActionText}>Login or Sign Up</Text>
    </TouchableOpacity>
  );

  // Wallet Section
  const renderWalletSection = () => (
    <SurfaceCard style={styles.walletCardRow} testID="profile-wallet-section">
      <View style={styles.walletIconContainer}>
        <Ionicons name="game-controller" size={22} color="#BBA7FF" />
      </View>
      <View style={styles.walletTextContainer}>
        <Text style={styles.walletMembershipValue}>All games and tools are free.</Text>
        <Text style={[styles.walletBalanceLabel, { marginTop: 5, lineHeight: 19 }]}>
          {isGuest ? 'Play free on this device.' : isWeb
            ? 'Play together on one device.' : `${stars.toLocaleString()} Stars · Just for fun. No purchases or cash value.`}
        </Text>
      </View>
    </SurfaceCard>
  );

  // Invite Section
  const renderInviteSection = () => (
    <SurfaceCard style={{ marginBottom: 16 }}>
      <TouchableOpacity style={styles.prefRow} onPress={() => router.push('/invite')}>
        <View style={styles.prefLeft}>
          <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: 'rgba(255, 45, 85, 0.2)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="gift" size={16} color={Colors.pink} />
          </View>
          <View>
            <Text style={styles.prefText}>Invite friends</Text>
            <Text style={{ color: Colors.secondary, fontSize: 12 }}>Earn 30 Stars when a friend redeems your code</Text>
          </View>
        </View>
        <Ionicons name="arrow-forward" size={14} color={Colors.secondary} />
      </TouchableOpacity>
    </SurfaceCard>
  );

  // Preferences Card
  const renderGameControls = () => (
    <>
      <View style={[styles.prefRow, isWeb && styles.webLine]}>
        <View style={styles.prefLeft}>
          <Ionicons name="volume-high" size={20} color={isWeb ? WebDesign.accent : Colors.white} />
          <Text style={styles.prefText}>Sound</Text>
        </View>
        <Switch 
          value={isSoundEnabled} 
          onValueChange={setSoundEnabled}
          trackColor={{ false: Colors.whiteOverlay8, true: isWeb ? WebDesign.success : Colors.green }}
          thumbColor={Colors.white}
          testID="profile-sound-switch"
          accessibilityLabel="Sound"
        />
      </View>

      <View style={styles.prefRow}>
        <View style={styles.prefLeft}>
          <Ionicons name="phone-portrait-outline" size={20} color={isWeb ? WebDesign.accent : Colors.white} />
          <Text style={styles.prefText}>Vibration</Text>
        </View>
        <Switch 
          value={isVibrationEnabled} 
          onValueChange={setVibrationEnabled}
          trackColor={{ false: Colors.whiteOverlay8, true: isWeb ? WebDesign.success : Colors.green }}
          thumbColor={Colors.white}
          testID="profile-vibration-switch"
          accessibilityLabel="Vibration"
        />
      </View>

    </>
  );

  const renderPreferences = () => isWeb ? (
    <>
      <View style={styles.sectionContainer}>
        <Text style={styles.webHeading}>Game preferences</Text>
        <SurfaceCard testID="profile-preferences-card" style={styles.webGroup}>{renderGameControls()}</SurfaceCard>
      </View>
      {!isGuest && <WebProfileAction testID="profile-invite" icon="person-add-outline" label="Invite friends" invite
        onPress={() => router.push('/invite')} />}
      <View style={styles.sectionContainer}>
        <Text style={styles.webHeading}>Privacy &amp; support</Text>
        <SurfaceCard testID="profile-support-card" style={styles.webGroup}>
          <WebProfileAction testID="profile-support" icon="help-buoy-outline" label="Help & safety"
            onPress={() => openLegalPage('support')} />
          <WebProfileAction testID="profile-privacy" icon="shield-checkmark-outline" label="Privacy policy"
            onPress={() => openLegalPage('privacyPolicy')} />
          <AdsPrivacyButton />
          <WebProfileAction testID="profile-terms" icon="document-text-outline" label="Terms of service"
            onPress={() => openLegalPage('termsOfService')} />
          {!isGuest && <WebProfileAction testID="profile-account-deletion" icon="trash-outline"
            label={isDeleting ? 'Deleting...' : 'Delete Account'} button disabled={isDeleting}
            onPress={handleDeleteAccount} last />}
        </SurfaceCard>
      </View>
    </>
  ) : (
    <SurfaceCard testID="profile-preferences-card">
      <SectionHeaderView title="Preferences" subtitle="Sound and feedback settings." />
      {renderGameControls()}
      <View style={styles.prefDivider} />

      <TouchableOpacity style={styles.prefRow} onPress={() => openLegalPage('privacyPolicy')}>
        <View style={styles.prefLeft}>
          <Ionicons name="hand-right" size={20} color={Colors.white} />
          <Text style={styles.prefText}>Privacy Policy</Text>
        </View>
        <Ionicons name="arrow-forward" size={14} color={Colors.secondary} />
      </TouchableOpacity>

      <TouchableOpacity accessibilityRole="link" style={styles.prefRow} onPress={() => openLegalPage('support')}>
        <View style={styles.prefLeft}>
          <Ionicons name="help-circle-outline" size={20} color={Colors.white} />
          <Text style={styles.prefText}>Help &amp; Safety</Text>
        </View>
        <Ionicons name="arrow-forward" size={14} color={Colors.secondary} />
      </TouchableOpacity>
      <AdsPrivacyButton />
      <TouchableOpacity style={styles.prefRow} onPress={() => openLegalPage('termsOfService')}>
        <View style={styles.prefLeft}>
          <Ionicons name="document-text" size={20} color={Colors.white} />
          <Text style={styles.prefText}>Terms of Service</Text>
        </View>
        <Ionicons name="arrow-forward" size={14} color={Colors.secondary} />
      </TouchableOpacity>
    </SurfaceCard>
  );

  // Danger Zone / Local Session
  const renderDangerZone = () => {
    if (isWeb) {
      return (
        <View style={{ gap: 8, marginTop: 4 }}>
          <TouchableOpacity accessibilityRole="button" testID="profile-sign-out"
            style={[styles.logoutBtn, WebDesign.panel, { minHeight: WebDesign.touchSize, marginBottom: 0 }]}
            disabled={isDeleting} onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color={Colors.white} />
            <Text style={styles.logoutBtnText}>Sign out</Text>
          </TouchableOpacity>
          <Text style={{ textAlign: 'center', color: '#B8BED3', fontSize: 13 }}>Signs you out on this browser.</Text>
        </View>
      );
    }

    return (
      <SurfaceCard>
        <SectionHeaderView title="Account" subtitle="Log out or permanently delete your account." />
        
        <TouchableOpacity style={styles.logoutBtn} disabled={isDeleting} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={Colors.white} />
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount} disabled={isDeleting}>
          <Ionicons name="trash" size={20} color={Colors.red} />
          <Text style={styles.deleteBtnText}>{isDeleting ? 'Deleting…' : 'Delete Account'}</Text>
        </TouchableOpacity>
      </SurfaceCard>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      
      <Stack.Screen options={{ headerShown: false }} />
      <ScreenHeader title="Profile" maxWidth={SCREEN_LAYOUT.content} rightLabel="Done"
        rightTestID="profile-done-button" onRightPress={safeBack} />

      <ScrollView 
        testID="profile-scroll-view"
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1, minHeight: 0 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40, paddingTop: Platform.OS === 'android' ? 16 : 0 }]}
      >
        {renderIdentityCard()}
        {isGuest && renderLoginPrompt()}
        {renderPreferences()}
        {!isWeb && renderWalletSection()}
        {!isWeb && !isGuest && renderInviteSection()}
        {!isGuest && renderDangerZone()}
        {isGuest && <TouchableOpacity accessibilityRole="button" disabled={isDeleting} onPress={handleLogout} style={styles.logoutBtn}><Text style={styles.logoutBtnText}>Leave local play</Text></TouchableOpacity>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: isWeb ? '#08080F' : Colors.black,
  },
  scrollContent: {
    padding: 16,
    gap: 14,
    width: '100%',
    maxWidth: SCREEN_LAYOUT.content,
    alignSelf: 'center',
  },
  surfaceCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  sectionContainer: {
    gap: 10,
  },
  webGroup: { paddingVertical: 4 },
  webHeading: { fontFamily: 'Viral-Black', color: 'white', fontSize: 19, paddingHorizontal: 4 },
  webIdentity: { backgroundColor: '#211C35' },
  webLine: { borderBottomWidth: 1, borderBottomColor: WebDesign.panel.borderColor },
  sectionHeader: {
    marginBottom: 4,
  },
  sectionTitle: {
    color: Colors.white,
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    color: Colors.secondary,
    fontSize: 13,
    marginTop: 2,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatarContainer: {
    width: 58,
    height: 58,
  },
  avatarPlaceholder: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: isWeb ? WebDesign.primary : Colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: isWeb ? WebDesign.accent : Colors.whiteOverlay8,
  },
  avatarText: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: '600',
  },
  identityDetails: {
    flex: 1,
    gap: 3,
  },
  identityUsername: {
    color: Colors.white,
    fontSize: isWeb ? 20 : 17,
    ...(isWeb && { fontFamily: 'Viral-Black' }),
    fontWeight: '600',
  },
  identityStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  identityStatusText: {
    color: Colors.secondary,
    fontSize: 12,
  },
  identityIdText: {
    color: Colors.secondary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  primaryActionBtn: {
    backgroundColor: Colors.primaryAction,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryActionText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '600',
  },
  walletCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  walletIconContainer: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,165,0,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletTextContainer: {
    flex: 1,
    gap: 1,
  },
  walletBalanceLabel: {
    color: Colors.secondary,
    fontSize: 11,
    fontWeight: '600',
  },
  walletBalanceValue: {
    color: Colors.white,
    fontSize: 22,
    fontWeight: 'bold',
  },
  walletMembershipValue: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: 'bold',
  },
  prefRow: {
    flexDirection: 'row',
    ...(isWeb && { minHeight: WebDesign.touchSize }),
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  prefText: {
    color: Colors.white,
    fontSize: 15,
    ...(isWeb && { fontWeight: '600' }),
  },
  prefDivider: {
    height: 1,
    backgroundColor: Colors.whiteOverlay8,
    marginVertical: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginBottom: 10,
  },
  logoutBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.2)',
  },
  deleteBtnText: {
    color: Colors.red,
    fontSize: 15,
    fontWeight: '600',
  },
});
