import { ProfileButton } from '@/src/components/ProfileButton';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';
import { tabContentBottom } from '@/src/utils/mobileLayout';
import { Colors } from '@/src/theme/Colors';
import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, TextInput, Share, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { GameMode, Games } from '@/src/models/AppModels';
import { moderationService } from '@/src/services/ModerationService';
import { cleanFriendName, friendNameKey } from '@/src/utils/friendNames';

import { AppBackgroundView } from '@/src/components/AppBackgroundView';
import { IconSymbol } from '@/components/ui/icon-symbol';

import { useFriendsStore } from '@/src/store/useFriendsStore';
import { useAuthStore } from '@/src/store/useAuthStore';
import { showToast } from '@/src/components/ToastOverlay';
import { ReportUserSheet } from '@/src/components/ReportUserSheet';
import { isWeb } from '@/src/utils/platform';
import { FriendsIllustration } from '@/src/components/WebAccountArt';
import { WebDesign } from '@/src/theme/WebDesign';

// Platform-safe BlurView
let BlurViewComponent: any = null;
if (Platform.OS === 'ios') {
  try { BlurViewComponent = require('expo-blur').BlurView; } catch {}
}
const SurfaceBlur = ({ style, children, intensity = 25 }: any) => {
  if (Platform.OS === 'ios' && BlurViewComponent) {
    return <BlurViewComponent intensity={intensity} tint="dark" style={style}>{children}</BlurViewComponent>;
  }
  return <View style={[style, isWeb ? WebDesign.panel : { backgroundColor: 'rgba(20,20,30,0.92)' }]}>{children}</View>;
};

type TabKey = 'offline' | 'online' | 'rooms';

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { offlineFriends, addOfflineFriend, updateOfflineFriend, removeOfflineFriend,
          onlineFriends, friendRequests: requests,
          searchResults, isSearching, searchFriends,
          sendFriendRequest, acceptRequest, declineRequest,
          blocked, outgoing, connected, connectOnline, onlineError, searchError } = useFriendsStore();
  const { currentUser } = useAuthStore();
  const currentUserId = currentUser && !currentUser.isAnonymous ? currentUser.uid : null;
  const [refresh, setRefresh] = useState(0);

  const [activeTab, setActiveTab] = useState<TabKey>('offline');

  const [draftFriendName, setDraftFriendName] = useState<string>('');
  // Onboarding also stores the local player. Only friends count toward this empty state.
  const hasLocalFriends = isWeb ? offlineFriends.some(friend => friend.id !== 'me') : offlineFriends.length > 0;
  const [editingOfflineFriendID, setEditingOfflineFriendID] = useState<string | null>(null);
  const [editingOfflineFriendName, setEditingOfflineFriendName] = useState<string>('');

  const [searchText, setSearchText] = useState<string>('');
  const [reportTarget, setReportTarget] = useState<{ uid: string; name: string } | null>(null);

  useFocusEffect(useCallback(() => {
    if (currentUserId && !isWeb) return connectOnline(currentUserId);
  }, [currentUserId, connectOnline, refresh]));

  useEffect(() => {
    setReportTarget(null);
    setSearchText('');
    setEditingOfflineFriendID(null);
    setDraftFriendName('');
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId || !connected || activeTab !== 'online') return;
    const timer = setTimeout(() => void searchFriends(searchText, currentUserId), 300);
    return () => clearTimeout(timer);
  }, [activeTab, connected, currentUserId, searchText, searchFriends]);

  const changeSearch = (text: string) => {
    setSearchText(text);
    if (currentUserId) void searchFriends('', currentUserId);
  };

  const flag = (uid: string, name: string) => (
    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Report or block ${name}`}
      style={styles.iconBtn} onPress={() => setReportTarget({ uid, name })}>
      <IconSymbol name="flag" size={17} color="#F8AC9F" />
    </TouchableOpacity>
  );

  const unblock = (uid: string, name: string) => {
    Alert.alert(`Unblock ${name}?`, 'They can send you a new friend request. Your former friendship will not be restored.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Unblock', onPress: async () => {
        if (useAuthStore.getState().currentUser?.uid !== currentUserId) return;
        try {
          await moderationService.unblockUser(uid);
          showToast.success('Player unblocked.');
        } catch { showToast.error('Could not unblock this player. Try again.'); }
      } },
    ]);
  };

  const handleAddOfflineFriend = () => {
    const trimmed = cleanFriendName(draftFriendName);
    if (!trimmed) {
      showToast.warning('Please enter a name');
      return;
    }
    if (offlineFriends.some(f => friendNameKey(f.name) === friendNameKey(trimmed))) {
      showToast.warning('This name already exists!');
      return;
    }
    addOfflineFriend(trimmed);
    // Verify it was actually added (store may reject silently)
    const updated = useFriendsStore.getState().offlineFriends;
    if (updated.some(f => f.name.toLowerCase() === trimmed.toLowerCase())) {
      setDraftFriendName('');
      showToast.success(`${trimmed} added!`);
    } else {
      showToast.error('Could not add player');
    }
  };

  const handleSaveEditOfflineFriend = () => {
    const trimmed = cleanFriendName(editingOfflineFriendName);
    if (!trimmed || !editingOfflineFriendID) return showToast.warning('Please enter a name');
    if (offlineFriends.some(f => f.id !== editingOfflineFriendID && friendNameKey(f.name) === friendNameKey(trimmed))) {
      showToast.warning('This name already exists!');
      return;
    }
    updateOfflineFriend(editingOfflineFriendID, trimmed);
    setEditingOfflineFriendID(null);
    setEditingOfflineFriendName('');
  };

  const handleShareInvite = async () => {
    try {
      await Share.share({
        message: "Let's play 8Playo together! Download: https://8playo.com",
      });
    } catch (error) {
      console.log(error);
    }
  };

  const Avatar = ({ title, isOnline = false, size = 32 }: { title: string; isOnline?: boolean; size?: number }) => (
    <View style={[styles.avatarContainer, { width: size, height: size }]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.42 }]}>
        {title.charAt(0).toUpperCase()}
      </Text>
      {isOnline && (
        <View style={[styles.onlineDot, { width: Math.max(8, size * 0.28), height: Math.max(8, size * 0.28) }]} />
      )}
    </View>
  );

  const tabs: { key: TabKey; label: string; icon: any; count?: number }[] = isWeb ? [
    { key: 'offline', label: 'Local Players', icon: 'person.crop.circle', count: offlineFriends.length },
  ] : [
    { key: 'offline', label: 'Local', icon: 'person.crop.circle', count: offlineFriends.length },
    { key: 'online', label: 'Online', icon: 'globe', count: onlineFriends.length },
    { key: 'rooms', label: 'Rooms', icon: 'person.3.fill' },
  ];

  return (
    <View style={styles.container}>
      <AppBackgroundView />
      <ScrollView testID="friends-scroll"
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 6, paddingBottom: tabContentBottom(insets.bottom) }]}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View testID="page-toolbar" style={[styles.header, screenLayout.toolbar]}>
          <Text style={styles.title}>Friends</Text>
          <View style={{ flex: 1 }} />
          {currentUserId && requests.length > 0 && !isWeb && (
            <TouchableOpacity 
              style={styles.notificationBadge}
              accessibilityRole="button" accessibilityLabel={`${requests.length} friend requests`}
              onPress={() => setActiveTab('online')}
              activeOpacity={0.8}
            >
              <IconSymbol name="bell.badge.fill" size={12} color={Colors.orange} />
              <Text style={styles.notificationText}>{requests.length}</Text>
            </TouchableOpacity>
          )}
          <ProfileButton testID="friends-profile-btn" onPress={() => router.push('/profile')} />
        </View>

        {!isWeb && <Text style={styles.intro}>{activeTab === 'offline' ? 'Save names for games you play on this device.'
          : activeTab === 'online' ? 'Find friends by username and manage requests.'
          : 'Join a private room or pick a game to host.'}</Text>}
        {!currentUserId && (
          <TouchableOpacity accessibilityRole="button" style={styles.loginCard} onPress={() => router.push('/auth')}>
            <IconSymbol name="person.crop.circle" size={22} color={Colors.blue} />
            <View style={{ flex: 1 }}>
              <Text style={styles.loginTitle}>Sign in</Text>
              <Text style={styles.loginSub}>{isWeb ? 'Access your 8Playo account' : 'Use online friends and private rooms'}</Text>
            </View>
            <IconSymbol name="arrow.right" size={16} color={Colors.blue} />
          </TouchableOpacity>
        )}

        {/* Segmented tab bar — pill style matching Games screen */}
        {!isWeb && <View style={styles.libraryTabsContainer}>
          <View style={styles.libraryTabsWrapperOuter}>
            <View style={styles.libraryTabsInner}>
              {tabs.map((t) => {
                const active = activeTab === t.key;
                return (
                  <TouchableOpacity
                    key={t.key}
                    testID={`friends-segment-${t.key}`}
                    accessibilityRole="button"
                    accessibilityLabel={t.label}
                    accessibilityState={{ selected: active }}
                    style={[styles.libraryTab, active && styles.libraryTabActive]}
                    onPress={() => setActiveTab(t.key)}
                    activeOpacity={0.85}
                  >
                    <IconSymbol name={t.icon} size={14} color={active ? 'white' : 'rgba(255,255,255,0.6)'} weight="bold" />
                    <Text style={active ? styles.libraryTabTextActive : styles.libraryTabText}>{t.label}</Text>
                    {typeof t.count === 'number' && t.count > 0 && (
                      <View style={[styles.segmentCount, active && styles.segmentCountActive]}>
                        <Text style={[styles.segmentCountText, active && styles.segmentCountTextActive]}>{t.count}</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>}

        {/* ── OFFLINE TAB ── */}
        {activeTab === 'offline' && (
          <View style={styles.tabContent}>
            <SurfaceBlur style={styles.surfaceCard}>
              {isWeb && <>
                <View style={styles.webTitleRow}>
                  <IconSymbol name="person.2.fill" size={22} color="#FF87A5" />
                  <Text style={styles.webHeading}>Local players</Text>
                </View>
                <Text style={styles.webHint}>Save names on this device to add friends to a game in one tap.</Text>
              </>}
              <View style={styles.addFriendRow}>
                <TextInput 
                  style={styles.inputField}
                  testID={isWeb ? 'friends-name' : undefined}
                  placeholder={isWeb ? 'Enter a name' : 'Add a name'}
                  accessibilityLabel="New local player name"
                  maxLength={32}
                  placeholderTextColor={isWeb ? '#B8BDD0' : 'rgba(255,255,255,0.4)'}
                  autoCapitalize="words"
                  value={draftFriendName}
                  onChangeText={setDraftFriendName}
                  onSubmitEditing={handleAddOfflineFriend}
                  returnKeyType="done"
                />
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Add local player" testID={isWeb ? 'friends-add' : undefined} style={[styles.addBtn, isWeb && styles.webAdd]} onPress={handleAddOfflineFriend}>
                  <IconSymbol name="plus" size={18} color={isWeb ? '#220D19' : 'white'} />
                  {isWeb && <Text style={styles.webAddText}>Add</Text>}
                </TouchableOpacity>
              </View>

              {!hasLocalFriends ? (
                !isWeb && <View style={styles.emptyStateContainer}>
                  <IconSymbol name="person.crop.circle.badge.plus" size={28} color="rgba(255,255,255,0.35)" />
                  <Text style={styles.emptyStateText}>No names yet</Text>
                </View>
              ) : (
                <View style={[styles.listContainer, isWeb && { marginTop: 12 }]}>
                  {offlineFriends.map((friend: any, index: number) => (
                    <View key={friend.id}>
                      {editingOfflineFriendID === friend.id ? (
                        <View style={styles.addFriendRow}>
                          <TextInput 
                            style={styles.inputField}
                            placeholderTextColor="rgba(255,255,255,0.4)"
                            autoCapitalize="words"
                            value={editingOfflineFriendName}
                            accessibilityLabel="Edit local player name"
                            maxLength={32}
                            onSubmitEditing={handleSaveEditOfflineFriend}
                            onChangeText={setEditingOfflineFriendName}
                            autoFocus
                          />
                          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Save name" style={[styles.addBtn, { backgroundColor: Colors.green }]} onPress={handleSaveEditOfflineFriend}>
                            <IconSymbol name="checkmark" size={16} color="white" />
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <View style={styles.friendRow}>
                          <Avatar title={friend.name} size={30} />
                          <Text style={styles.friendName} numberOfLines={1}>{friend.name}</Text>
                          {friend.id === 'me' && (
                            <View style={styles.meBadge}>
                              <Text style={styles.meBadgeText}>me</Text>
                            </View>
                          )}
                          {!isWeb && <View style={{ flex: 1 }} />}
                          {friend.id !== 'me' && (
                            <View style={styles.friendActions}>
                              <TouchableOpacity 
                                style={styles.iconBtn}
                                accessibilityRole="button" accessibilityLabel={`Edit ${friend.name}`}
                                onPress={() => {
                                  setEditingOfflineFriendID(friend.id);
                                  setEditingOfflineFriendName(friend.name);
                                }}
                              >
                                <IconSymbol name="pencil" size={isWeb ? 18 : 13} color="rgba(255,255,255,0.7)" />
                              </TouchableOpacity>
                              <TouchableOpacity 
                                style={styles.iconBtn}
                                accessibilityRole="button" accessibilityLabel={`Remove ${friend.name}`}
                                onPress={() => removeOfflineFriend(friend.id)}
                              >
                                <IconSymbol name="trash" size={isWeb ? 18 : 13} color={isWeb ? WebDesign.error : 'rgba(255, 69, 58, 0.85)'} />
                              </TouchableOpacity>
                            </View>
                          )}
                        </View>
                      )}
                      {index < offlineFriends.length - 1 && <View style={styles.divider} />}
                    </View>
                  ))}
                </View>
              )}
            </SurfaceBlur>
            {isWeb && !hasLocalFriends && (
              <View testID="friends-empty" style={[styles.emptyStateContainer, { paddingTop: 16, paddingBottom: 0 }]}>
                <FriendsIllustration />
                <Text style={[styles.webHeading, { fontSize: 24 }]}>Who’s playing?</Text>
                <Text style={[styles.webHint, { maxWidth: 252, textAlign: 'center', marginVertical: 0 }]}>Enter a friend’s name above to start your player list.</Text>
              </View>
            )}
          </View>
        )}

        {activeTab === 'online' && currentUserId && !connected && (
          <View style={styles.surfaceCard}>
            <Text accessibilityLiveRegion="polite" style={styles.intro}>{onlineError || 'Loading friends…'}</Text>
            {!!onlineError && <TouchableOpacity accessibilityRole="button" style={styles.invitePillButton}
              onPress={() => setRefresh(value => value + 1)}>
              <Text style={styles.invitePillButtonText}>Retry</Text>
            </TouchableOpacity>}
          </View>
        )}

        {activeTab === 'online' && currentUserId && connected && (
          <View style={{ gap: 12 }}>
            <SurfaceBlur style={styles.surfaceCard}>
              <View style={styles.searchRow}>
                <IconSymbol name="magnifyingglass" size={17} color="#A6ACBD" />
                <TextInput style={styles.searchInput} placeholder="Search by username" accessibilityLabel="Search by username"
                  placeholderTextColor="#A6ACBD" autoCapitalize="none" autoCorrect={false} value={searchText}
                  onChangeText={changeSearch} maxLength={32} returnKeyType="search" />
                {!!searchText && (
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel="Clear search" style={styles.iconBtn} onPress={() => changeSearch('')}>
                    <IconSymbol name="xmark.circle.fill" size={19} color="#A6ACBD" />
                  </TouchableOpacity>
                )}
              </View>
              {!!searchText && (
                <View style={styles.searchResultsSection}>
                  {searchText.trim().length < 2 || searchError || isSearching || !searchResults.length ? (
                    <Text accessibilityLiveRegion="polite" style={styles.noMatchesText}>
                      {searchText.trim().length < 2 ? 'Enter at least two characters.' : searchError || (isSearching ? 'Searching…' : 'No users found')}
                    </Text>
                  ) : searchResults.map(({ id, username }) => {
                    const incoming = requests.find(r => r.fromUserId === id);
                    const status = onlineFriends.some(f => f.id === id) ? 'Friends' : outgoing.includes(id) ? 'Pending' : '';
                    return (
                      <View key={id} style={styles.friendRow}>
                        <Avatar title={username} size={28} />
                        <Text style={styles.friendName} numberOfLines={2}>{username}</Text>
                        {status ? <Text style={[styles.statusTag, { color: status === 'Friends' ? Colors.green : Colors.orange }]}>{status}</Text> :
                          <TouchableOpacity accessibilityRole="button" style={styles.invitePillButton}
                            onPress={() => incoming ? acceptRequest(incoming.id, currentUserId) : sendFriendRequest(currentUserId, id)}>
                            <Text style={styles.invitePillButtonText}>{incoming ? 'Accept' : 'Add'}</Text>
                          </TouchableOpacity>}
                        {flag(id, username)}
                      </View>
                    );
                  })}
                </View>
              )}
            </SurfaceBlur>

            {requests.length > 0 && (
              <SurfaceBlur style={styles.surfaceCard}>
                <Text style={styles.cardHeaderText}>Requests · {requests.length}</Text>
                {requests.map(req => (
                  <View key={req.id}>
                    <View style={styles.friendRow}>
                      <Avatar title={req.fromUsername} size={30} />
                      <Text style={styles.friendName} numberOfLines={2}>{req.fromUsername}</Text>
                      {flag(req.fromUserId, req.fromUsername)}
                    </View>
                    <View style={styles.friendRow}>
                      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Accept ${req.fromUsername}`}
                        style={[styles.invitePillButton, { flex: 1 }]} onPress={() => acceptRequest(req.id, currentUserId)}>
                        <Text style={styles.invitePillButtonText}>Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Decline ${req.fromUsername}`}
                        style={[styles.invitePillButton, { backgroundColor: '#492831', flex: 1 }]} onPress={() => declineRequest(req.id)}>
                        <Text style={styles.invitePillButtonText}>Decline</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </SurfaceBlur>
            )}

            <SurfaceBlur style={styles.surfaceCard}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardHeaderText, { flex: 1 }]}>My Friends · {onlineFriends.length}</Text>
                <TouchableOpacity accessibilityRole="button" onPress={handleShareInvite} style={styles.shareSmallBtn}>
                  <IconSymbol name="square.and.arrow.up" size={14} color="white" />
                  <Text style={styles.shareSmallBtnText}>Share 8Playo</Text>
                </TouchableOpacity>
              </View>
              {!onlineFriends.length && <Text style={styles.emptyStateText}>No friends yet</Text>}
              {onlineFriends.map(friend => (
                <View key={friend.id} style={styles.friendRow}>
                  <Avatar title={friend.name} size={30} />
                  <Text style={styles.friendName} numberOfLines={2}>{friend.name}</Text>
                  {flag(friend.id, friend.name)}
                </View>
              ))}
            </SurfaceBlur>

            {blocked.length > 0 && (
              <SurfaceBlur style={styles.surfaceCard}>
                <Text style={styles.cardHeaderText}>Blocked players · {blocked.length}</Text>
                {blocked.map(player => (
                  <View key={player.id} style={styles.friendRow}>
                    <Text style={styles.friendName} numberOfLines={2}>{player.name}</Text>
                    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Unblock ${player.name}`}
                      style={styles.invitePillButton} onPress={() => unblock(player.id, player.name)}>
                      <Text style={styles.invitePillButtonText}>Unblock</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </SurfaceBlur>
            )}
          </View>
        )}

        {activeTab === 'rooms' && currentUserId && (
          <View>
            <TouchableOpacity accessibilityRole="button" activeOpacity={0.9} onPress={() => router.push('/lobby/join')}>
              <SurfaceBlur intensity={30} style={styles.heroCard}>
                <View style={styles.heroIcon}>
                  <IconSymbol name="number.square.fill" size={20} color={Colors.blue} />
                </View>
                <View style={styles.heroTextContainer}>
                  <Text style={styles.heroTitle}>Join with Code</Text>
                  <Text style={styles.heroSubtitle}>Enter the six digits from your host</Text>
                </View>
                <View style={styles.heroButton}>
                  <IconSymbol name="arrow.right" size={14} color="white" />
                </View>
              </SurfaceBlur>
            </TouchableOpacity>
            <SurfaceBlur style={styles.surfaceCard}>
              <Text style={styles.cardHeaderText}>Host a private game</Text>
              {Object.values(Games).filter(game => game.supportedModes.includes(GameMode.multiDevice)).map(game => (
                <TouchableOpacity key={game.id} accessibilityRole="button" accessibilityLabel={`Host ${game.name}`}
                  style={[styles.friendRow, { minHeight: 50 }]}
                  onPress={() => router.push({ pathname: '/game/[id]/lobby/create', params: { id: game.id } })}>
                  <Text style={styles.friendName}>{game.name}</Text>
                  <IconSymbol name="chevron.right" size={16} color="#A6ACBD" />
                </TouchableOpacity>
              ))}
            </SurfaceBlur>
          </View>
        )}
      </ScrollView>
      {reportTarget && (
        <ReportUserSheet
          visible
          targetUid={reportTarget.uid}
          targetName={reportTarget.name}
          onClose={() => setReportTarget(null)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#08080F',
  },
  scrollContent: {
    paddingHorizontal: SCREEN_LAYOUT.gutter,
    maxWidth: SCREEN_LAYOUT.form,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  title: {
    fontFamily: 'Viral-Black',
    fontSize: 28,
    color: 'white',
  },
  intro: { color: '#B9BED1', fontSize: 14, lineHeight: 20, marginBottom: 16 },
  notificationBadge: {
    minHeight: SCREEN_LAYOUT.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 149, 0, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  notificationText: {
    color: Colors.orange,
    fontSize: 12,
    fontWeight: 'bold',
  },

  // Hero
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.25)',
    marginBottom: 14,
    overflow: 'hidden',
    shadowColor: Colors.blue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  heroIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(10, 132, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  heroTextContainer: {
    flex: 1,
    gap: 2,
  },
  heroTitle: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
  },
  heroButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.blue,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Segmented tabs — pill style matching Games screen
  libraryTabsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  libraryTabsWrapperOuter: {
    backgroundColor: '#171923',
    borderWidth: 1,
    borderColor: '#303542',
    borderRadius: 26,
    padding: 4,
    width: '100%',
  },
  libraryTabsInner: {
    flexDirection: 'row',
  },
  libraryTab: {
    flex: 1,
    minWidth: 0,
    minHeight: SCREEN_LAYOUT.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 20,
  },
  libraryTabActive: {
    backgroundColor: '#0A84FF',
  },
  libraryTabText: {
    flexShrink: 1,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '600',
  },
  libraryTabTextActive: {
    flexShrink: 1,
    textAlign: 'center',
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  segmentCount: {
    minWidth: 18,
    paddingHorizontal: 5,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  segmentCountActive: {
    backgroundColor: Colors.blue,
  },
  segmentCountText: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    fontWeight: 'bold',
  },
  segmentCountTextActive: {
    color: 'white',
  },

  tabContent: {
    gap: 0,
  },

  // Cards
  surfaceCard: {
    borderRadius: 16,
    padding: isWeb ? 16 : 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  cardHeaderText: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  addFriendRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: isWeb ? 0 : 12,
  },
  webTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  webHeading: { fontFamily: 'Viral-Black', fontSize: 20, color: 'white' },
  webHint: { color: '#CFD4E8', fontSize: 15, lineHeight: 22, marginTop: 8, marginBottom: 16 },
  webAdd: { width: 84, flexDirection: 'row', gap: 4, backgroundColor: '#FF698A', borderRadius: 14 },
  webAddText: { color: '#220D19', fontSize: 16, fontWeight: '700' },
  inputField: {
    flex: 1,
    minWidth: 0,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: 'white',
    fontSize: 16,
    ...(isWeb && { ...WebDesign.rowOutline, minHeight: 52, borderRadius: 14, backgroundColor: '#0F111F' }),
  },
  addBtn: {
    width: SCREEN_LAYOUT.touchTarget,
    height: isWeb ? 52 : 44,
    backgroundColor: Colors.blue,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    color: 'white',
    fontSize: 16,
    paddingVertical: 4,
  },

  searchResultsSection: {
    marginTop: 10,
  },

  listContainer: {
    flexDirection: 'column',
  },
  friendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    gap: 10,
  },
  friendName: {
    flex: 1,
    minWidth: 0,
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  meBadge: {
    backgroundColor: 'rgba(10, 132, 255, 0.18)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10,
  },
  meBadgeText: {
    color: Colors.blue,
    fontSize: 10,
    fontWeight: 'bold',
  },
  friendActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: SCREEN_LAYOUT.touchTarget,
    height: SCREEN_LAYOUT.touchTarget,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    marginVertical: 2,
  },
  avatarContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.green,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.7)',
  },

  emptyStateContainer: {
    alignItems: 'center',
    paddingVertical: 22,
    gap: 6,
  },
  emptyStateText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyStateSubText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 11,
    textAlign: 'center',
  },

  invitePillButton: {
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.blue,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  invitePillButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  statusTag: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  noMatchesText: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 12,
    paddingVertical: 4,
  },

  shareSmallBtn: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.blue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  shareSmallBtnText: {
    color: 'white',
    fontSize: 11,
    fontWeight: 'bold',
  },

  loginCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(10, 132, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(10, 132, 255, 0.25)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  loginIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(10, 132, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loginSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 11,
  },
});
