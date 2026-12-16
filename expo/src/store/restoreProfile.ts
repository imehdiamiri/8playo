import { useSettingsStore } from './useSettingsStore';
import { useFriendsStore } from './useFriendsStore';
import { useCustomCardsStore } from './useCustomCardsStore';
import { useSavedCardsStore } from './useSavedCardsStore';
import { useGameStore } from './useGameStore';
import { selectStorageOwner, resumeStorage, takePlayerName } from './profileStorage';
import { friendNameKey } from '../utils/friendNames';

// Only the first chosen profile gets the new name. A returning account keeps
// its own saved name and local friends, even on another player's device.
export function finishOnboardingName() {
  const name = takePlayerName();
  if (name.length < 2 || useSettingsStore.getState().playerName) return;
  useSettingsStore.getState().setPlayerName(name);
  useFriendsStore.setState(state => ({
    offlineFriends: [
      { id: 'me', name, isOnline: false, status: 'Offline player', kind: 'offline' },
      ...state.offlineFriends.filter(friend => friend.id !== 'me' && friendNameKey(friend.name) !== friendNameKey(name)),
    ],
  }));
}

let pending = Promise.resolve();
export function restoreProfile(id: string) {
  // Serialize rapid sign-in/sign-out changes: no in-flight hydration from A
  // can merge into B. The root keeps personal screens unmounted until ready.
  pending = pending.catch(() => {}).then(async () => {
    selectStorageOwner(id);
    useFriendsStore.getState().clearOnline();
    useGameStore.getState().exitActiveSession();
    useSettingsStore.setState(useSettingsStore.getInitialState(), true);
    useFriendsStore.setState(useFriendsStore.getInitialState(), true);
    useCustomCardsStore.setState(useCustomCardsStore.getInitialState(), true);
    useSavedCardsStore.setState(useSavedCardsStore.getInitialState(), true);
    await Promise.all([useSettingsStore, useFriendsStore, useCustomCardsStore, useSavedCardsStore]
      .map(store => store.persist.rehydrate()));
    resumeStorage();
  });
  return pending;
}
