import { publicPlayerName, roomFailure, socialName } from '../utils/socialNames';
import { useFriendsStore } from '../store/useFriendsStore';
import { auth } from '../lib/firebase';

const mockListeners = new Map<string, (data: any) => void>();
const mockSearch = jest.fn();
const mockSet = jest.fn();
jest.mock('../lib/firebase', () => ({
  rtdb: {}, functions: {}, auth: { currentUser: { uid: 'alice', isAnonymous: false } },
}));
jest.mock('../store/profileStorage', () => ({ profileStorage: { setItem: jest.fn() } }));
jest.mock('../components/ToastOverlay', () => ({ showToast: { success: jest.fn(), error: jest.fn() } }));
jest.mock('firebase/functions', () => ({ httpsCallable: () => mockSearch }));
jest.mock('firebase/database', () => ({
  ref: (_: unknown, key: string) => key,
  get: async (key: string) => ({ val: () => key.split('/')[1].toUpperCase() }),
  set: (...args: any[]) => mockSet(...args),
  orderByChild: (field: string) => field,
  query: (_: unknown, field: string) => field,
  equalTo: jest.fn(), limitToFirst: jest.fn(),
  onValue: (key: string, listener: (snap: unknown) => void) => {
    mockListeners.set(key, value => listener({ val: () => value }));
    return () => mockListeners.delete(key);
  },
}));
const state = useFriendsStore.getState;
const user = auth.currentUser as { uid: string; isAnonymous: boolean };
beforeEach(() => {
  user.isAnonymous = false;
  user.uid = 'alice';
  jest.clearAllMocks();
});
afterEach(() => { state().clearOnline(); });

async function connect() {
  state().connectOnline('alice');
  mockListeners.get('friendships/alice')!({});
  mockListeners.get('blockedUsers/alice')!({ sam: { at: 3 } });
  mockListeners.get('fromUserId')!({ sent: { fromUserId: 'alice', toUserId: 'bob', status: 'pending' } });
  mockListeners.get('toUserId')!({
    a: { fromUserId: 'carol', toUserId: 'alice', status: 'pending' },
    b: { fromUserId: 'dora', toUserId: 'alice', status: 'pending' },
    c: { fromUserId: 'sam', toUserId: 'alice', status: 'pending' },
  });
  await new Promise(resolve => setTimeout(resolve, 0));
}

test('incoming names, outgoing pending and blocked players are independent', async () => {
  await connect();
  expect(state().friendRequests.map(r => r.fromUsername)).toEqual(['CAROL', 'DORA']);
  expect(state().blocked).toEqual([{ id: 'sam', name: 'SAM' }]);
  await state().sendFriendRequest('alice', 'bob');
  await state().sendFriendRequest('alice', 'sam');
  await state().sendFriendRequest('alice', 'carol');
  expect(mockSet).not.toHaveBeenCalled();
  await Promise.all([state().sendFriendRequest('alice', 'tom'), state().sendFriendRequest('alice', 'tom')]);
  expect(mockSet).toHaveBeenCalledTimes(1);
  expect(mockSet.mock.calls[0][0]).toBe('friendRequests/alice:tom');
});

test('clearing a query and switching accounts both suppress late results', async () => {
  await connect();
  for (const scenario of ['short', 'switch']) {
    let resolve!: (value: unknown) => void;
    mockSearch.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
    const pending = state().searchFriends('abc', 'alice');
    if (scenario === 'short') await state().searchFriends('a', 'alice');
    else { user.uid = 'new'; state().clearOnline(); }
    resolve({ data: { results: [{ id: 'tom', username: 'Abc' }] } });
    await pending;
    expect(state().searchResults).toEqual([]);
    expect(state().isSearching).toBe(false);
  }
  expect(mockListeners.size).toBe(0);
});

test('local guests do not subscribe to online data, query members or send invitations', async () => {
  user.isAnonymous = true;
  state().connectOnline('alice');
  await state().searchFriends('test', 'alice');
  await state().sendFriendRequest('alice', 'sam');
  expect(mockListeners.size).toBe(0);
  expect(mockSearch).not.toHaveBeenCalled();
  expect(mockSet).not.toHaveBeenCalled();
});

test('public name checks and room errors distinguish invalid input from connectivity', () => {
  expect(socialName('  علی  رضا ')).toBe('علی رضا');
  expect(socialName('a'.repeat(33))).toBeNull();
  expect(socialName('www.example.com')).toBeNull();
  expect(publicPlayerName('FUCK', 'abc123')).toBe('Player · abc123');
  expect(roomFailure('join', new Error('Room not found'))).toContain('six digits');
  expect(roomFailure('join', new Error('Connection unavailable'))).toContain('connection');
  expect(roomFailure('create', new Error('Connection unavailable'))).toContain('connection');
});
