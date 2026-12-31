const React = require('react');
const { act, create } = require('react-test-renderer');
const { AdsController } = require('../services/AdsController');

global.IS_REACT_ACT_ENVIRONMENT = true;
const mockPlatform = { OS: 'android' };
let mockFocused, mockConfig;
const mockSdk = {
  AdsConsent: { gatherConsent: jest.fn(), getConsentInfo: jest.fn(), showPrivacyOptionsForm: jest.fn() },
  MaxAdContentRating: { PG: 'PG' }, TestIds: { BANNER: 'test-banner' },
  BannerAd: 'NativeBanner', BannerAdSize: { ANCHORED_ADAPTIVE_BANNER: 'adaptive' },
  default: () => mockMobileAds,
};
const mockMobileAds = { initialize: jest.fn(), setRequestConfiguration: jest.fn() };
const mockLoadSdk = jest.fn(() => mockSdk);
jest.mock('expo-router', () => ({ useIsFocused: () => mockFocused }));
jest.mock('expo-constants', () => ({ default: mockConfig }));
jest.mock('react-native-google-mobile-ads', () => mockLoadSdk());
jest.mock('react-native', () => ({
  Platform: mockPlatform, StyleSheet: { create: x => x }, View: 'View', Text: 'Text',
}));

const originalDev = global.__DEV__;
beforeEach(() => {
  jest.clearAllMocks();
  global.__DEV__ = false;
  mockConfig = { executionEnvironment: 'standalone', expoConfig: { extra: { adsTestMode: false } } };
  mockPlatform.OS = 'android';
  mockFocused = false;
});
afterEach(() => {
  if (originalDev === undefined) delete global.__DEV__;
  else global.__DEV__ = originalDev;
  jest.restoreAllMocks();
});

function isolatedService() {
  let service;
  jest.isolateModules(() => { service = require('../services/nativeAds'); });
  return service;
}

test('web, iOS and Expo Go never import native advertising', () => {
  for (const os of ['web', 'ios', 'android']) {
    mockPlatform.OS = os;
    if (os === 'android') mockConfig.executionEnvironment = 'storeClient';
    expect(isolatedService().nativeAds).toBeNull();
  }
  expect(mockLoadSdk).not.toHaveBeenCalled();
});

test('only an explicit production release uses the Android banner unit', () => {
  expect(isolatedService().bannerUnitId).toBe('ca-app-pub-9376144248169220/8982231772');
  global.__DEV__ = true;
  expect(isolatedService().bannerUnitId).toBe('test-banner');
  global.__DEV__ = false;
  for (const flag of [true, undefined, 'false']) {
    mockConfig.expoConfig.extra.adsTestMode = flag;
    expect(isolatedService().bannerUnitId).toBe('test-banner');
  }
});

test('missing native module fails closed without logging SDK details', () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  mockLoadSdk.mockImplementationOnce(() => { throw Error('private data'); });
  expect(isolatedService().nativeAds).toBeNull();
  expect(warn).toHaveBeenCalledWith('[8Playo AdMob]', 'sdk-load');
});

test('consent errors are redacted and a cached decision still gates initialization', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const { nativeAds, reportBannerFailure } = isolatedService();
  mockSdk.AdsConsent.gatherConsent.mockRejectedValueOnce(Error('private data'));
  mockSdk.AdsConsent.getConsentInfo.mockResolvedValueOnce({ canRequestAds: false, privacyOptionsRequirementStatus: 'REQUIRED' });
  await nativeAds.start();
  expect(nativeAds.snapshot()).toMatchObject({ ready: false, privacyRequired: true });
  expect(mockMobileAds.initialize).not.toHaveBeenCalled();
  reportBannerFailure('private data');
  reportBannerFailure('untrusted detail');
  expect(warn.mock.calls).toEqual([['[8Playo AdMob]', 'consent-update'], ['[8Playo AdMob]', 'banner-load']]);
});

test('the focused guide alone can request a banner, retries only on re-entry and redacts errors', async () => {
  mockConfig.expoConfig.extra.adsTestMode = true;
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  const { AdBanner } = require('../components/ads/AdBanner');
  mockSdk.AdsConsent.getConsentInfo.mockResolvedValue({ canRequestAds: true, privacyOptionsRequirementStatus: 'NOT_REQUIRED' });
  let screen;
  const focus = async focused => {
    mockFocused = focused;
    await act(async () => {
      if (screen) screen.update(React.createElement(AdBanner));
      else screen = create(React.createElement(AdBanner));
    });
  };
  const banners = () => screen.root.findAllByType('NativeBanner');
  try {
    await focus(false);
    expect(mockSdk.AdsConsent.gatherConsent).not.toHaveBeenCalled();
    await focus(true);
    expect(mockMobileAds.setRequestConfiguration).toHaveBeenCalledWith({ maxAdContentRating: 'PG' });
    expect(banners()[0].props).toMatchObject({
      unitId: 'test-banner', size: 'adaptive', requestOptions: { requestNonPersonalizedAdsOnly: true },
    });
    await act(async () => banners()[0].props.onAdFailedToLoad({ reason: 'network-error', message: 'private data' }));
    await focus(true);
    expect(banners()).toHaveLength(0);
    await focus(false);
    await focus(true);
    expect(banners()).toHaveLength(1);
    await focus(false);
    expect(banners()).toHaveLength(0);
    expect(mockMobileAds.initialize).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls).toEqual([['[8Playo AdMob]', 'banner-network-error']]);
  } finally {
    if (screen) await act(async () => screen.unmount());
  }
});

test('a privacy refresh during initialization shares one SDK startup', async () => {
  let finish, started;
  const initializing = new Promise(resolve => { started = resolve; });
  const initialize = jest.fn(() => new Promise(resolve => { finish = resolve; started(); }));
  const controller = new AdsController({
    gather: async () => {}, privacy: async () => {}, initialize,
    info: async () => ({ canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }),
  });
  const startup = controller.start();
  await initializing;
  const privacy = controller.privacy();
  finish();
  await Promise.all([startup, privacy]);
  expect(initialize).toHaveBeenCalledTimes(1);
  expect(controller.snapshot().ready).toBe(true);
});
