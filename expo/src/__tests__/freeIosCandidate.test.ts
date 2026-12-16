import { AdsController } from '../services/AdsController';
import { getPlayerCountText } from '../models/AppModels';

test('iOS store build cannot link the ads or purchase SDK or consume the old runtime', () => {
  const { expo } = require('../../package.json');
  expect(expo.autolinking.ios.exclude).toEqual(expect.arrayContaining([
    'react-native-google-mobile-ads', 'react-native-purchases',
  ]));
  const resolve = require('../../app.config.js');
  const app = require('../../app.json').expo;
  const saved = { ...process.env };
  try {
    process.env.EAS_BUILD_PLATFORM = 'ios';
    process.env.APP_VARIANT = 'production';
    const candidate = resolve({ config: app });
    expect(candidate.plugins.some((p: any) => p[0] === 'react-native-google-mobile-ads')).toBe(false);
    expect(candidate.ios.runtimeVersion).toBe(app.version + '-free.1');
    process.env.APP_VARIANT = 'expo-go';
    const preview = resolve({ config: app });
    expect(preview.ios.runtimeVersion).toBeUndefined();
    expect(preview.runtimeVersion).toEqual({ policy: 'sdkVersion' });
  } finally { process.env = saved; }
});

test('privacy options survive a failed Android ads initialization', async () => {
  const controller = new AdsController({
    gather: async () => {},
    info: async () => ({ canRequestAds: true, privacyOptionsRequirementStatus: 'REQUIRED' }),
    initialize: async () => { throw new Error('offline'); },
    privacy: async () => {},
  });
  await controller.start();
  expect(controller.snapshot()).toMatchObject({ ready: false, privacyRequired: true });
});

test('single-size groups are readable in both the grid and cover', () => {
  expect(getPlayerCountText(2, 2)).toBe('2 players');
  expect(getPlayerCountText(1, 1)).toBe('1 player');
  expect(getPlayerCountText(1, 30)).toBe('1–30 players');
});
