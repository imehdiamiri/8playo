import AsyncStorage from '@react-native-async-storage/async-storage';

// Only the device preferences survive a change of player. Old, unowned
// rosters/decks must never be assigned to whoever happens to sign in next.
const preferences = '8playo:device:v1';
const firstNameKey = '8playo:onboarding-name';
let firstName = '';

// Onboarding happens before the player chooses a local or signed-in profile.
// Carry just this input across the browser sign-in redirect in the same tab.
export function stagePlayerName(value: string) {
  firstName = value.trim().slice(0, 14);
  try {
    if (typeof window !== 'undefined') window.sessionStorage?.setItem(firstNameKey, firstName);
  } catch { /* A restricted browser can still use the in-memory value. */ }
}
export function takePlayerName() {
  let value = firstName;
  firstName = '';
  try {
    if (typeof window !== 'undefined') {
      value ||= window.sessionStorage?.getItem(firstNameKey) || '';
      window.sessionStorage?.removeItem(firstNameKey);
    }
  } catch { /* Session storage is optional. */ }
  return value.trim().slice(0, 14);
}
const legacy = ['settings-storage', 'friends-storage', 'custom-cards-storage', 'saved-cards-storage'];
const key = (id: string, name: string) => '8playo:v1:' + encodeURIComponent(id) + ':' + name;
let owner: string | null = null;
let writesEnabled = false;
let issue = false;
let writes = Promise.resolve();
const readers = new Set<() => void>();
const failed = () => { issue = true; readers.forEach(notify => notify()); };
export const onStorageIssue = (notify: () => void) => {
  readers.add(notify);
  return () => { readers.delete(notify); };
};
export const storageIssue = () => issue;
export function selectStorageOwner(id: string) {
  owner = id;
  writesEnabled = false;
  issue = false;
}
export function resumeStorage() { writesEnabled = true; }
function readJSON(raw: string | null) {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { failed(); return null; }
}
function sharedOnly(state: Record<string, unknown>) {
  return Object.fromEntries(['isSoundEnabled','isVibrationEnabled','hasCompletedOnboarding']
    .filter(k => typeof state[k] === 'boolean').map(k => [k, state[k]]));
}
const record = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const stringList = (value: unknown) => Array.isArray(value) && value.every(item => typeof item === 'string');

// A syntactically valid JSON object may still contain incomplete data. Allow
// only known data fields into Zustand so a stale key cannot replace an action.
function restoreFields(name: string, source: Record<string, unknown>) {
  const state: Record<string, unknown> = {};
  const allow = (key: string, valid: (value: unknown) => boolean) => {
    if (!(key in source)) return;
    if (valid(source[key])) state[key] = source[key];
    else failed();
  };
  if (name === 'settings-storage') {
    allow('playerName', value => typeof value === 'string');
    allow('lastGlobalPlayerNames', stringList);
    allow('lastGlobalPlayerCount', n => typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= 30);
    allow('lastPlayerNames', value => record(value) && Object.values(value).every(stringList));
    allow('lastGameConfigs', value => record(value) && Object.values(value).every(record));
  } else if (name === 'friends-storage') {
    allow('offlineFriends', value => Array.isArray(value) && value.every(f =>
      record(f) && typeof f.id === 'string' && typeof f.name === 'string'));
    allow('inviteCode', value => typeof value === 'string');
  } else if (name === 'custom-cards-storage') {
    allow('customCards', value => Array.isArray(value) && value.every(c =>
      record(c) && typeof c.id === 'string' && typeof c.text === 'string' && typeof c.category === 'string'));
  } else if (name === 'saved-cards-storage') {
    allow('savedCardIds', stringList);
  }
  return state;
}
export const profileStorage = {
  async getItem(name: string) {
    const id = owner;
    if (id === null) return null;
    try {
      await writes;
      const value = readJSON(await AsyncStorage.getItem(key(id, name)));
      if (value !== null && !record(value?.state)) failed();
      const state = restoreFields(name, record(value?.state) ? value.state : {});
      if (name === 'settings-storage') {
        const prefs = readJSON(await AsyncStorage.getItem(preferences))
          ?? readJSON(await AsyncStorage.getItem(name))?.state ?? {};
        // Never restore onboarding flags from an old local roster after deletion.
        Object.assign(state, sharedOnly(prefs));
      }
      return JSON.stringify({ state, version: 0 });
    } catch { failed(); return null; }
  },
  setItem(name: string, value: string) {
    const id = owner;
    if (id === null || !writesEnabled) return Promise.resolve();
    writes = writes.then(async () => {
      await AsyncStorage.setItem(key(id, name), value);
      if (name === 'settings-storage') {
        await AsyncStorage.setItem(preferences, JSON.stringify(sharedOnly(JSON.parse(value).state)));
      }
    }).catch(failed);
    return writes;
  },
  async removeItem(name: string) {
    if (owner !== null) await AsyncStorage.removeItem(key(owner, name));
  },
};
export async function eraseProfile(id: string) {
  if (owner === id) writesEnabled = false;
  takePlayerName();
  await writes;
  // Delete unscoped keys too, since they may contain this user's pre-upgrade data.
  await AsyncStorage.multiRemove([...legacy.map(name => key(id, name)), ...legacy, preferences]);
}
