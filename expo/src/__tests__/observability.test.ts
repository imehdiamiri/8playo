const mockSetLog = jest.fn(async (_path: unknown, _data: any) => {});
const mockViewer = { uid: 'fixture-user', isAnonymous: false };
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('../lib/firebase', () => ({ auth: { currentUser: mockViewer }, rtdb: {} }));
jest.mock('firebase/database', () => ({
  set: mockSetLog, push: (path: string) => path, ref: (_db: unknown, path: string) => path,
}));

const { Observability } = require('../services/Observability');
beforeEach(() => {
  mockSetLog.mockClear();
  mockViewer.isAnonymous = false;
  (globalThis as any).__DEV__ = false;
});
afterEach(() => { delete (globalThis as any).__DEV__; });

test('account data, credentials and recording paths do not go into crash reports', () => {
  Observability.recordError(new Error(
    'Failed https://example.org/?code=hidden file:///voice/private.wav alice@example.org Bearer secret ' +
    'oobCode=hidden {"password":"private words"} 11111111-1111-1111-1111-111111111111'
  ), { source: 'blockUser', targetUid: 'another-member', email: 'someone', context: 'free text', attempt: 4 });
  expect(mockSetLog).toHaveBeenCalledTimes(1);
  const log = mockSetLog.mock.calls[0][1];
  expect(log.tags).toEqual({ source: 'blockUser', attempt: 4 });
  expect(JSON.stringify(log)).not.toMatch(/example\.org|hidden|secret|private|another-member|someone|free text|11111111/);
  expect(log.message).toContain('Failed');
});

test('local players and anonymous accounts never send telemetry', () => {
  mockViewer.isAnonymous = true;
  Observability.recordError(new Error('fixture'));
  Observability.recordEvent('fixture');
  expect(mockSetLog).not.toHaveBeenCalled();
});
