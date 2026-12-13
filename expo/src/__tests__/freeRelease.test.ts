import fs from 'node:fs';
import path from 'node:path';

jest.mock('expo-constants', () => ({ __esModule: true, default: { executionEnvironment: 'standalone' } }));
jest.mock('../utils/platform', () => ({ isWeb: false }));
jest.mock('../store/useEconomyStore', () => ({ useEconomyStore: { getState: jest.fn() } }));
jest.mock('react-native-purchases', () => ({ configure: jest.fn(), purchasePackage: jest.fn() }));

test.each(['ios', 'android'])('release stays free on %s with a configured store key', async os => {
  const key = os === 'ios' ? 'EXPO_PUBLIC_REVENUECAT_API_KEY_IOS' : 'EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID';
  const previous = process.env[key];
  try {
    process.env[key] = os === 'ios' ? 'appl_fixture' : 'goog_fixture';
    jest.resetModules();
    jest.doMock('react-native', () => ({ Platform: { OS: os } }));
    const { usePaywallStore } = require('../store/usePaywallStore');
    const purchases = require('react-native-purchases');
    await usePaywallStore.getState().configure('free-user');
    expect(usePaywallStore.getState().isConfigured).toBe(false);
    expect(usePaywallStore.getState().getStarPackages()).toEqual([]);
    expect(await usePaywallStore.getState().purchasePackage({ identifier: 'stars_50' })).toBe(false);
    expect(purchases.configure).not.toHaveBeenCalled();
    expect(purchases.purchasePackage).not.toHaveBeenCalled();
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
});

test('old store links redirect and the app has no sales entry point', () => {
  const screen = (name: string) => fs.readFileSync(path.resolve(__dirname, '../../app', name + '.tsx'), 'utf8');
  for (const link of ['paywall', 'purchase-detail']) {
    expect(screen(link)).toContain('<Redirect href="/" />');
  }
  for (const entry of ['profile', '_layout', '(tabs)/game/[id]', 'paywall', 'purchase-detail']) {
    expect(screen(entry)).not.toMatch(/usePaywallStore|purchasePackage|Restore Purchases|Manage Subscription|Star Packs|Unlock with 8Playo/);
  }
});
