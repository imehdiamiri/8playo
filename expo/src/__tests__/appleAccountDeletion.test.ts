const mockUser = { uid: 'owner', providerData: [{ providerId: 'apple.com' }], getIdToken: jest.fn(async () => 'firebase-token') };
const mockAuth = { currentUser: mockUser, app: { options: { apiKey: 'public-key' } }, tenantId: null };
jest.mock('../lib/firebase', () => ({ auth: mockAuth }));
jest.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
jest.mock('expo-crypto', () => ({ getRandomBytesAsync: async () => new Uint8Array(32), digestStringAsync: async () => 'hash', CryptoDigestAlgorithm: { SHA256: 'sha256' } }));
jest.mock('expo-apple-authentication', () => ({ signInAsync: jest.fn(async () => ({ identityToken: 'identity', authorizationCode: 'code' })) }));
jest.mock('firebase/auth', () => ({
  OAuthProvider: class {
    credential(value: unknown) { return value; }
    static credentialFromResult(result: unknown) { return result; }
  },
  reauthenticateWithCredential: jest.fn(async () => ({})),
  browserPopupRedirectResolver: 'web-resolver',
  reauthenticateWithPopup: jest.fn(async () => ({ accessToken: 'test-access' })),
  revokeAccessToken: jest.fn(),
}));
import { revokeAppleBeforeDeletion } from '../services/AppleAccountDeletion';
import { reauthenticateWithCredential, reauthenticateWithPopup, revokeAccessToken } from 'firebase/auth';
import { Platform } from 'react-native';
import { signInAsync } from 'expo-apple-authentication';

beforeEach(() => {
  jest.clearAllMocks();
  mockUser.providerData = [{ providerId: 'apple.com' }];
  global.fetch = jest.fn(async () => ({ ok: true })) as any;
});
test('native authorization code is sent only after same-account reauthentication', async () => {
  await revokeAppleBeforeDeletion();
  expect(reauthenticateWithCredential).toHaveBeenCalledWith(mockUser, { idToken: 'identity', rawNonce: '00'.repeat(32) });
  const body = JSON.parse((global.fetch as jest.Mock).mock.calls[0][1].body);
  expect(body).toMatchObject({ tokenType: 'CODE', providerId: 'apple.com', token: 'code', idToken: 'firebase-token' });
});
test('wrong account stops before token revocation', async () => {
  (reauthenticateWithCredential as jest.Mock).mockRejectedValueOnce(new Error('user-mismatch'));
  await expect(revokeAppleBeforeDeletion()).rejects.toThrow('user-mismatch');
  expect(fetch).not.toHaveBeenCalled();
});
test('revocation error blocks subsequent deletion', async () => {
  (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: false });
  await expect(revokeAppleBeforeDeletion()).rejects.toThrow('has not been deleted');
});
test('non-Apple account needs no Apple prompt', async () => {
  mockUser.providerData = [{ providerId: 'password' }];
  await revokeAppleBeforeDeletion();
  expect(signInAsync).not.toHaveBeenCalled();
  expect(fetch).not.toHaveBeenCalled();
});
test('web Apple reauthentication supplies the deferred popup resolver and revokes only with a confirmed token', async () => {
  const platform = Platform as { OS: string };
  const original = platform.OS;
  try {
    platform.OS = 'web';
    (reauthenticateWithPopup as jest.Mock).mockResolvedValueOnce({});
    await expect(revokeAppleBeforeDeletion()).rejects.toThrow('verification failed');
    expect(revokeAccessToken).not.toHaveBeenCalled();
    await revokeAppleBeforeDeletion();
    expect(reauthenticateWithPopup).toHaveBeenCalledWith(mockUser, expect.anything(), 'web-resolver');
    expect(revokeAccessToken).toHaveBeenCalledWith(mockAuth, 'test-access');
    expect(fetch).not.toHaveBeenCalled();
  } finally { platform.OS = original; }
});
