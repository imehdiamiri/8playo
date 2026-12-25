import { SCREEN_LAYOUT } from '@/src/theme/ScreenLayout';
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Platform, Share } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from '@/src/utils/preferredHaptics';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { SurfaceCard } from '@/src/components/SurfaceCard';
import { Colors } from '@/src/theme/Colors';
import { InviteService } from '@/src/services/InviteService';
import { AudioManager } from '@/src/services/AudioManager';
import { ScreenHeader } from '@/src/components/ScreenHeader';
import { useAuthStore } from '@/src/store/useAuthStore';
import { useSettingsStore } from '@/src/store/useSettingsStore';
import { inviteCode, rememberInvite } from '@/src/utils/pendingInvite';

export default function InviteScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ code?: string }>();
  const user = useAuthStore(state => state.currentUser);
  const onboarded = useSettingsStore(state => state.hasCompletedOnboarding);
  const registered = !!user && user.uid !== 'guest_local' && !user.isAnonymous;
  const incoming = inviteCode(params.code);
  useEffect(() => {
    if (registered) return;
    rememberInvite(incoming);
    router.replace(onboarded ? '/auth' : '/onboarding');
  }, [registered, incoming, onboarded, router]);
  if (!registered) return null;
  return <SignedInInvite key={user.uid} incoming={incoming} />;
}

function SignedInInvite({ incoming }: { incoming: string }) {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [notice, setNotice] = useState('');
  const [shareNotice, setShareNotice] = useState('');
  const [stats, setStats] = useState<{ totalInvites: number; starsEarned: number }>();
  const [attempt, setAttempt] = useState(0);
  const [redeemCode, setRedeemCode] = useState(incoming);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedeeming, setIsRedeeming] = useState(false);

  useEffect(() => {
    setRedeemCode(incoming);
  }, [incoming]);

  useEffect(() => {
    // Never block sharing your own code on a separate statistics read.
    let active = true;
    setIsLoading(true);
    setShareNotice('');
    const timeout = setTimeout(() => {
      if (active) setIsLoading(false);
    }, 12000);
    void InviteService.getMyInviteCode().catch(() => '').then(value => {
      if (!active) return;
      clearTimeout(timeout);
      setCode(value);
      setIsLoading(false);
    });
    void InviteService.getInviteStats().then(value => {
      if (active) setStats(value);
    }).catch(() => {});
    return () => { active = false; clearTimeout(timeout); };
  }, [attempt]);

  const copyCode = async () => {
    if (!code) return;
    try {
      await Clipboard.setStringAsync(code);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShareNotice('Invite code copied.');
    } catch { setShareNotice('Copy unavailable. Select the code above.'); }
  };

  const shareCode = async () => {
    if (!code) return;
    try {
      const message = `Join me on 8Playo! Redeem ${code} for 10 free Stars. https://8playo.com/invite?code=${encodeURIComponent(code)}`;
      if (Platform.OS !== 'web') await Share.share({ message });
      else if (navigator.share) await navigator.share({ text: message });
      else { await Clipboard.setStringAsync(message); setShareNotice('Invitation copied.'); }
    } catch (error) {
      setShareNotice('Sharing unavailable. Copy the code instead.');
    }
  };

  const handleRedeem = async () => {
    if (isRedeeming) return;
    const candidate = inviteCode(redeemCode);
    if (!candidate) return setNotice('Enter a code with 4–12 letters or numbers.');
    if (candidate === code) return setNotice('Enter a friend’s code instead of your own.');
    setNotice('');
    setIsRedeeming(true);
    try {
      await InviteService.redeemCode(candidate);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      AudioManager.play('success');
      setNotice('Redeemed! You earned 10 free Stars.');
      setRedeemCode('');
    } catch (e: any) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setNotice(e?.code === 'functions/failed-precondition' ? 'Use another player’s code. Each account can redeem once.'
        : e?.code === 'functions/not-found' ? 'We couldn’t find this code. Ask your friend to check it.'
        : e?.code === 'functions/resource-exhausted' ? 'Too many attempts. Try again later.'
        : 'Couldn’t confirm the invite. Check your connection and try again.');
    } finally {
      setIsRedeeming(false);
    }
  };

  const redeemCard = (
    <SurfaceCard style={styles.redeemCard}>
      <Text style={styles.sectionTitle}>Got an invite code?</Text>
      <Text style={styles.sectionSub}>Redeem a friend’s code to get 10 free Stars.</Text>

      <View style={styles.inputRow}>
        <TextInput
          testID="invite-code"
          accessibilityLabel="Friend’s invite code"
          maxLength={12}
          editable={!isRedeeming}
          onSubmitEditing={handleRedeem}
          style={styles.input}
          placeholder="ABC123"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="characters"
          autoCorrect={false}
          value={redeemCode}
          onChangeText={setRedeemCode}
        />
        <TouchableOpacity testID="invite-redeem" accessibilityRole="button"
          style={[styles.redeemBtn, (!redeemCode.trim() || isRedeeming) && { opacity: 0.5 }]}
          onPress={handleRedeem}
          disabled={!redeemCode.trim() || isRedeeming}
        >
          {isRedeeming ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.redeemTx}>Redeem</Text>
          )}
        </TouchableOpacity>
      </View>
      <Text style={styles.ruleNote}>Codes can only be redeemed once per account.</Text>
      {!!notice && <Text accessibilityLiveRegion="polite" style={{ color: '#E3EAFB', fontSize: 15, marginTop: 8 }}>{notice}</Text>}
    </SurfaceCard>
  );
  return (
    <View style={styles.container}>
      <AppBackgroundView />

      <ScreenHeader
        title="Invite Friends"
        leftIcon="chevron.left"
        onLeftPress={() => router.canGoBack() ? router.back() : router.replace('/')}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {!!incoming && redeemCard}
        {/* Hero Card */}
        <SurfaceCard style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.giftIconBox}>
              <Ionicons name="gift" size={24} color={Colors.pink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Invite a friend</Text>
              <Text style={styles.heroSub}>Earn 30 Stars when your friend redeems the code.</Text>
            </View>
          </View>

          <Text style={styles.codeLabel}>YOUR CODE</Text>
          <View style={styles.codeBox}>
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              code ? <Text selectable style={styles.codeText}>{code}</Text> :
              <TouchableOpacity testID="invite-retry" accessibilityRole="button" style={{ padding: 14 }} onPress={() => setAttempt(n => n + 1)}>
                <Text style={{ color: 'white' }}>Code unavailable · Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        </SurfaceCard>

        {!!shareNotice && <Text accessibilityLiveRegion="polite" style={{ color: '#E3EAFB', fontSize: 15 }}>{shareNotice}</Text>}
        {/* Share Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity disabled={!code || isLoading} style={[styles.actionBtn, { backgroundColor: Colors.blue, opacity: code ? 1 : 0.45 }]} onPress={copyCode}>
            <Ionicons name="copy" size={20} color="#fff" />
            <Text style={styles.actionTx}>Copy Code</Text>
          </TouchableOpacity>
          <TouchableOpacity disabled={!code || isLoading} style={[styles.actionBtn, { backgroundColor: Colors.purple, opacity: code ? 1 : 0.45 }]} onPress={shareCode}>
            <Ionicons name="share-outline" size={20} color="#fff" />
            <Text style={styles.actionTx}>Share Link</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Card */}
        <SurfaceCard style={styles.statsCard}>
          <View style={styles.statCell}>
            <View style={[styles.statIconBox, { backgroundColor: 'rgba(52, 199, 89, 0.16)' }]}>
              <Ionicons name="people" size={20} color={Colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.statValue}>{stats?.totalInvites ?? '—'}</Text>
              <Text style={styles.statLabel}>Friends Joined</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.statCell}>
            <View style={[styles.statIconBox, { backgroundColor: 'rgba(255, 149, 0, 0.16)' }]}>
              <Ionicons name="star" size={20} color={Colors.orange} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.statValue}>{stats?.starsEarned ?? '—'}</Text>
              <Text style={styles.statLabel}>Stars Earned</Text>
            </View>
          </View>
        </SurfaceCard>

        {!incoming && redeemCard}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 60, paddingBottom: 16 },
  closeBtn: { width: 44, height: 44, alignItems: 'flex-start', justifyContent: 'center' },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '600' },
  scrollContent: { width: '100%', maxWidth: SCREEN_LAYOUT.content, alignSelf: 'center', padding: 16, paddingBottom: 40, gap: 20 },

  heroCard: { padding: 20, borderRadius: 20 },
  heroHeader: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  giftIconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255, 45, 85, 0.16)', alignItems: 'center', justifyContent: 'center' },
  heroTitle: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
  heroSub: { color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 2 },
  codeLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '800', marginBottom: 8, letterSpacing: 1 },
  codeBox: { backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, paddingVertical: 18, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  codeText: { textAlign: "center", color: '#fff', fontSize: 34, fontWeight: '900', letterSpacing: 6 },

  actionRow: { flexDirection: 'row', gap: 10 },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, gap: 8 },
  actionTx: { color: '#fff', fontSize: 15, fontWeight: 'bold' },

  statsCard: { flexDirection: 'row', padding: 20, borderRadius: 20, alignItems: 'center' },
  statCell: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  statIconBox: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  statValue: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  statLabel: { color: 'rgba(255,255,255,0.5)', fontSize: 11 },
  divider: { width: 1, height: 40, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 14 },

  redeemCard: { padding: 20, borderRadius: 20 },
  sectionTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  sectionSub: { color: 'rgba(255,255,255,0.5)', fontSize: 15, marginTop: 4, marginBottom: 16 },
  inputRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  input: { flex: 1, minWidth: 0, minHeight: 48, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 12, paddingHorizontal: 14, color: '#fff', fontSize: 17, fontFamily: 'monospace', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  redeemBtn: { backgroundColor: Colors.blue, minHeight: 48, paddingHorizontal: 14, justifyContent: 'center', borderRadius: 12 },
  redeemTx: { color: '#fff', fontSize: 15, fontWeight: '600' },
  ruleNote: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
});
