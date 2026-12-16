import { useSettingsStore } from '../store/useSettingsStore';
import { useFriendsStore } from '../store/useFriendsStore';
import { useGameStore } from '../store/useGameStore';
import { useSavedCardsStore } from '../store/useSavedCardsStore';
import { restoreProfile, finishOnboardingName } from '../store/restoreProfile';
import { eraseProfile, stagePlayerName, storageIssue } from '../store/profileStorage';

const mockDisk = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: async (key: string) => mockDisk.get(key) ?? null,
  setItem: async (key: string, value: string) => { mockDisk.set(key, value); },
  multiRemove: async (keys: string[]) => { keys.forEach(k => mockDisk.delete(k)); },
}));
jest.mock('../lib/firebase', () => ({ auth: {}, rtdb: {}, functions: {} }));
jest.mock('../components/ToastOverlay', () => ({ showToast: jest.fn() }));

const settings = useSettingsStore.getState;
const names = () => useFriendsStore.getState().offlineFriends.map(friend => friend.name);
beforeEach(async () => {
  mockDisk.clear();
  await restoreProfile('local');
});
afterEach(async () => { await restoreProfile('local'); });

test('first login receives the chosen name once without copying the local roster', async () => {
  useFriendsStore.getState().addOfflineFriend('Local friend');
  stagePlayerName('  Alice  ');
  settings().setHasCompletedOnboarding(true);
  await restoreProfile('account:a');
  finishOnboardingName();
  expect(settings().playerName).toBe('Alice');
  expect(names()).toEqual(['Alice']);
  useSavedCardsStore.getState().toggleCard('private');
  await restoreProfile('local');
  finishOnboardingName();
  expect(settings().playerName).toBe('');
  expect(names()).toEqual(['Local friend']);
  await restoreProfile('account:b');
  expect(names()).toEqual([]);
  expect(useSavedCardsStore.getState().savedCardIds).toEqual([]);
  await restoreProfile('account:a');
  expect(settings().playerName).toBe('Alice');
  expect(useSavedCardsStore.getState().savedCardIds).toEqual(['private']);
});

test('a guest keeps the chosen name locally and returning users keep their own settings', async () => {
  stagePlayerName('Visitor');
  finishOnboardingName();
  settings().setSoundEnabled(false);
  await restoreProfile('account:a');
  expect(settings().isSoundEnabled).toBe(false);
  expect(settings().playerName).toBe('');
  await restoreProfile('local');
  expect(settings().playerName).toBe('Visitor');
  expect(names()).toEqual(['Visitor']);
});

test('after deletion, stale local onboarding flags cannot suppress a fresh start', async () => {
  settings().setHasCompletedOnboarding(true);
  await restoreProfile('account:a');
  stagePlayerName('Alice');
  finishOnboardingName();
  useGameStore.setState({ activeSession: { id: 'a' } as any });
  await eraseProfile('account:a');
  await restoreProfile('local');
  expect(useGameStore.getState().activeSession).toBeNull();
  expect(settings().hasCompletedOnboarding).toBe(false);
  expect(names()).toEqual([]);
  expect([...mockDisk.keys()].some(k => k.includes('account%3Aa'))).toBe(false);
});

test('malformed settings and rows never overwrite store actions or stall startup', async () => {
  mockDisk.set('8playo:v1:local:friends-storage', JSON.stringify({ state: { offlineFriends: [null], clearOnline: 'old' } }));
  mockDisk.set('8playo:v1:local:settings-storage', JSON.stringify({ state: { lastGameConfigs: null, lastPlayerNames: { x: [5] } } }));
  mockDisk.set('8playo:v1:local:custom-cards-storage', '{');
  await restoreProfile('local');
  expect(storageIssue()).toBe(true);
  expect(names()).toEqual([]);
  expect(typeof useFriendsStore.getState().clearOnline).toBe('function');
  expect(settings().lastGameConfigs).toEqual({});
  expect(settings().lastPlayerNames).toEqual({});
  expect(useSettingsStore.persist.hasHydrated()).toBe(true);
});
