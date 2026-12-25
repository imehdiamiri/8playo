import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { profileStorage } from './profileStorage';
import { auth, rtdb as database, functions } from '../lib/firebase';
import { ref, get as fbGet, set as fbSet, onValue, update as fbUpdate, query, orderByChild, equalTo, limitToFirst } from 'firebase/database';
import { publicPlayerName } from '../utils/socialNames';
import { httpsCallable } from 'firebase/functions';
import { showToast } from '../components/ToastOverlay';
import { cleanFriendName, friendNameKey, newGameFriends } from '../utils/friendNames';

/**
 * useFriendsStore — matches iOS AppViewModel+Friends + AppViewModel+Invite
 * Online friend search, friend requests, offline friends, invite codes.
 */

export interface Friend {
  id: string;
  name: string;
  isOnline: boolean;
  status: string;
  kind: 'online' | 'offline';
  publicUserID?: string;
  avatarURL?: string;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUsername: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
}

export interface FriendSearchResult {
  id: string;
  username: string;
  email?: string;
  publicUserID?: string;
  avatarURL?: string;
}

interface FriendsState {
  // Online friends
  onlineFriends: Friend[];
  friendRequests: FriendRequest[];
  outgoing: string[];
  blocked: { id: string; name: string }[];
  connected: boolean;
  onlineError: string;
  searchError: string;
  searchResults: FriendSearchResult[];
  isSearching: boolean;
  
  // Offline friends
  offlineFriends: Friend[];
  
  // Invite system
  inviteCode: string;
  isRedeemingInvite: boolean;
  
  // Actions — Online
  searchFriends: (queryText: string, currentUserId: string) => Promise<void>;
  sendFriendRequest: (fromUserId: string, toUserId: string) => Promise<void>;
  acceptRequest: (requestId: string, currentUserId: string) => Promise<void>;
  declineRequest: (requestId: string) => Promise<void>;
  connectOnline: (uid: string) => () => void;
  clearOnline: () => void;
  
  // Actions — Offline
  addOfflineFriend: (name: string) => void;
  rememberGamePlayers: (names: string[], self?: string) => Promise<void>;
  updateOfflineFriend: (id: string, name: string) => void;
  removeOfflineFriend: (id: string) => void;
  
  // Actions — Invite
  generateInviteCode: (userId: string) => Promise<void>;
  redeemInviteCode: (code: string, userId: string) => Promise<void>;
  getInviteShareMessage: () => string;
}

const emptyOnline = {
  onlineFriends: [], friendRequests: [], outgoing: [], blocked: [], searchResults: [],
  connected: false, isSearching: false, onlineError: '', searchError: '',
};
let connection = 0;
let latestSearch = 0;
let disconnect = () => {};
const active = (uid: string, session: number) =>
  session === connection && auth.currentUser?.uid === uid && !auth.currentUser?.isAnonymous;

export const useFriendsStore = create<FriendsState>()(
  persist(
    (set, get) => ({
      ...emptyOnline,
      offlineFriends: [],
      inviteCode: '',
      isRedeemingInvite: false,

      // ─── Online Friends ───

      clearOnline: () => {
        connection++;
        latestSearch++;
        disconnect();
        disconnect = () => {};
        set(emptyOnline);
      },

      connectOnline: (uid) => {
        get().clearOnline();
        const session = connection;
        if (!active(uid, session)) return () => {};
        const requests = ref(database, 'friendRequests');
        const sources = {
          incoming: query(requests, orderByChild('toUserId'), equalTo(uid), limitToFirst(100)),
          outgoing: query(requests, orderByChild('fromUserId'), equalTo(uid), limitToFirst(100)),
          friends: ref(database, 'friendships/' + uid),
          blocked: ref(database, 'blockedUsers/' + uid),
        };
        const rows: Record<string, Record<string, FriendRequest>> = {};
        const names = new Map<string, string>();
        let revision = 0;
        const fail = () => {
          revision++;
          if (active(uid, session)) set({ ...emptyOnline, onlineError: 'Could not load friends. Check your connection.' });
        };
        const refresh = async () => {
          if (!active(uid, session) || Object.keys(rows).length !== Object.keys(sources).length) return;
          const version = ++revision;
          const blocked = Object.keys(rows.blocked);
          const friends = Object.keys(rows.friends).filter(id => !blocked.includes(id));
          const visible = (id: string) => id !== uid && !blocked.includes(id) && !friends.includes(id);
          const incoming = Object.entries(rows.incoming).filter(([, r]) =>
            r.status === 'pending' && visible(r.fromUserId));
          const outgoing = Object.values(rows.outgoing).filter(r =>
            r.status === 'pending' && visible(r.toUserId)).map(r => r.toUserId);
          // Only fetch the public username, never the user's private profile.
          const ids = new Set([...friends, ...blocked, ...incoming.map(([, r]) => r.fromUserId)]);
          await Promise.all([...ids].map(async id => {
            if (names.has(id)) return;
            const snapshot = await fbGet(ref(database, 'users/' + id + '/username'));
            names.set(id, publicPlayerName(snapshot.val(), id));
          }));
          if (revision !== version || !active(uid, session)) return;
          const named = (id: string) => ({ id, name: names.get(id)! });
          set(state => ({
            blocked: blocked.map(named),
            onlineFriends: friends.map(id => ({ ...named(id), isOnline: false, kind: 'online', status: 'Friend' })),
            friendRequests: incoming.map(([id, r]) => ({ ...r, id, fromUsername: names.get(r.fromUserId)! })),
            outgoing, connected: true, onlineError: '',
            searchResults: state.searchResults.filter(result => !blocked.includes(result.id)),
          }));
        };
        const stops = Object.entries(sources).map(([key, source]) =>
          onValue(source, snap => {
            rows[key] = snap.val() || {};
            void refresh().catch(fail);
          }, fail));
        disconnect = () => stops.forEach(stop => stop());
        return () => { if (session === connection) get().clearOnline(); };
      },

      searchFriends: async (queryText, uid) => {
        const token = ++latestSearch;
        const session = connection;
        const trimmed = queryText.trim().toLowerCase();
        set({ searchResults: [], isSearching: false, searchError: '' });
        if (trimmed.length < 2 || trimmed.length > 32 || !active(uid, session) || !get().connected) return;
        set({ isSearching: true });
        try {
          const search = httpsCallable<{ query: string }, { results: FriendSearchResult[] }>(functions, 'searchUsers');
          const { data } = await search({ query: trimmed });
          if (!active(uid, session) || token !== latestSearch || !get().connected) return;
          set({
            searchResults: data.results
              .filter(r => r.id !== uid && !get().blocked.some(b => b.id === r.id))
              .map(r => ({ id: r.id, username: publicPlayerName(r.username, r.id) })),
            isSearching: false,
          });
        } catch (error) {
          if (active(uid, session) && token === latestSearch) {
            set({ isSearching: false, searchError: (error as { code?: string })?.code === 'functions/permission-denied'
              ? 'Online friends are restricted for this account. Contact support if this looks wrong.'
              : 'Search unavailable. Try again in a moment.' });
          }
        }
      },

      sendFriendRequest: async (uid, toUserId) => {
        const state = get();
        const session = connection;
        if (!active(uid, session) || !state.connected || uid === toUserId || state.outgoing.includes(toUserId)
            || state.blocked.some(b => b.id === toUserId) || state.onlineFriends.some(f => f.id === toUserId)
            || state.friendRequests.some(r => r.fromUserId === toUserId)) return;
        set({ outgoing: [...state.outgoing, toUserId] });
        try {
          // Both directions converge on one RTDB row. Rules reject overwriting a pending request.
          const requestId = [uid, toUserId].sort().join(':');
          await fbSet(ref(database, 'friendRequests/' + requestId), {
            fromUserId: uid, toUserId, status: 'pending', createdAt: Date.now(),
          });
          if (active(uid, session)) showToast.success('Friend request sent!');
        } catch {
          if (!active(uid, session)) return;
          set(s => ({ outgoing: s.outgoing.filter(id => id !== toUserId) }));
          showToast.error('Could not send this request. Check your friends list and try again.');
        }
      },

      acceptRequest: async (requestId, uid) => {
        const session = connection;
        const request = get().friendRequests.find(r => r.id === requestId);
        if (!active(uid, session) || !request || request.toUserId !== uid) return;
        const edge = { since: Date.now(), status: 'active', requestId };
        try {
          await fbUpdate(ref(database), {
            [`friendRequests/${requestId}/status`]: 'accepted',
            [`friendships/${uid}/${request.fromUserId}`]: edge,
            [`friendships/${request.fromUserId}/${uid}`]: edge,
          });
          if (active(uid, session)) showToast.success('Friend request accepted!');
        } catch {
          if (active(uid, session)) showToast.error('Could not accept this request. Try again.');
        }
      },

      declineRequest: async (requestId) => {
        const session = connection;
        const request = get().friendRequests.find(r => r.id === requestId);
        if (!request || !active(request.toUserId, session)) return;
        try {
          await fbSet(ref(database, 'friendRequests/' + requestId), null);
        } catch {
          if (active(request.toUserId, session)) showToast.error('Could not decline this request. Try again.');
        }
      },

      // ─── Offline Friends ───

      rememberGamePlayers: async (names, self = '') => {
        // Load saved friends before merging, so cold-start hydration cannot overwrite them.
        if (!useFriendsStore.persist.hasHydrated()) await useFriendsStore.persist.rehydrate();
        set(state => {
          const fresh = newGameFriends(names, state.offlineFriends.map(f => f.name), self);
          const additions: Friend[] = fresh.map(name => ({
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}-${encodeURIComponent(friendNameKey(name))}`,
            name, isOnline: false, status: 'Offline player', kind: 'offline',
          }));
          return { offlineFriends: [...state.offlineFriends, ...additions].sort((a, b) => a.name.localeCompare(b.name)) };
        });
      },

      addOfflineFriend: (name: string) => {
        const trimmed = cleanFriendName(name);
        if (!trimmed) return;
        const state = get();
        if (state.offlineFriends.some(f => friendNameKey(f.name) === friendNameKey(trimmed))) return;
        
        const newFriend: Friend = {
          id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}-${encodeURIComponent(friendNameKey(trimmed))}`,
          name: trimmed,
          isOnline: false,
          status: 'Offline player',
          kind: 'offline',
        };
        
        set(state => ({
          offlineFriends: [...state.offlineFriends, newFriend]
            .sort((a, b) => a.name.localeCompare(b.name)),
        }));
      },

      updateOfflineFriend: (id: string, name: string) => {
        const trimmed = cleanFriendName(name);
        if (!trimmed) return;
        if (get().offlineFriends.some(f => f.id !== id && friendNameKey(f.name) === friendNameKey(trimmed))) return;
        set(state => ({
          offlineFriends: state.offlineFriends
            .map(f => f.id === id ? { ...f, name: trimmed } : f)
            .sort((a, b) => a.name.localeCompare(b.name)),
        }));
      },

      removeOfflineFriend: (id: string) => {
        set(state => ({
          offlineFriends: state.offlineFriends.filter(f => f.id !== id),
        }));
      },

      // ─── Invite System ───

      // Invite code minting + redemption are server-authoritative now.
      // Direct client wallet writes are rejected by RTDB rules.
      generateInviteCode: async (_userId: string) => {
        try {
          const fn = httpsCallable<{}, { code: string }>(functions, 'ensureInviteCode');
          const res = await fn({});
          if (res.data?.code) set({ inviteCode: res.data.code });
        } catch (e: any) {
          console.warn('Invite: ensureInviteCode failed', e?.message);
        }
      },

      redeemInviteCode: async (code: string, _userId: string) => {
        const trimmed = code.trim().toUpperCase();
        if (!trimmed || get().isRedeemingInvite) return;

        set({ isRedeemingInvite: true });
        try {
          const fn = httpsCallable<{ code: string }, { credited: number }>(
            functions,
            'redeemInvite'
          );
          const res = await fn({ code: trimmed });
          showToast.success(`+${res.data?.credited ?? 10} Stars — Welcome bonus from your friend.`);
        } catch (e: any) {
          const msg = e?.message || 'Could not redeem invite code.';
          showToast.error(msg);
        } finally {
          set({ isRedeemingInvite: false });
        }
      },

      getInviteShareMessage: () => {
        const code = get().inviteCode;
        return `Join me on 8Playo 🎮 — use my invite code ${code} to get +10 ★: https://8playo.com/invite?code=${code}`;
      },
    }),
    {
      name: 'friends-storage',
      storage: createJSONStorage(() => profileStorage),
      skipHydration: true,
      partialize: (state) => ({
        offlineFriends: state.offlineFriends,
        inviteCode: state.inviteCode,
      }),
    }
  )
);
