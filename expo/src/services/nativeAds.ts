import { Platform } from 'react-native';
import { AdsController } from './AdsController';

type AdsModule = typeof import('react-native-google-mobile-ads');
// Local diagnostics only. Do not log SDK messages, response IDs or consent data.
const reported = new Set<string>();
function reportOnce(stage: string) {
  if (reported.has(stage)) return;
  reported.add(stage);
  console.warn('[8Playo AdMob]', stage);
}
export function reportBannerFailure(reason?: string) {
  const known = ['no-fill', 'mediation-no-fill', 'network-error', 'timeout', 'invalid-request',
    'app-id-missing', 'internal-error', 'server-error'];
  reportOnce(reason && known.includes(reason) ? 'banner-' + reason : 'banner-load');
}

export let adsSdk: AdsModule | null = null;
let Constants: typeof import('expo-constants').default | null = null;
if (Platform.OS === 'android') {
  try { Constants = require('expo-constants').default; } catch { reportOnce('runtime-config'); }
}
// Expo Go has no GMA module. Never evaluate that package there (or on web).
if (Platform.OS === 'android' && Constants && Constants.appOwnership !== 'expo' &&
    Constants.executionEnvironment !== 'storeClient') {
  try { adsSdk = require('react-native-google-mobile-ads'); } catch { reportOnce('sdk-load'); }
}
export const nativeAds = adsSdk ? new AdsController({
  onFailure: reportOnce,
  gather: () => adsSdk!.AdsConsent.gatherConsent(),
  info: () => adsSdk!.AdsConsent.getConsentInfo(),
  privacy: () => adsSdk!.AdsConsent.showPrivacyOptionsForm(),
  initialize: async () => {
    await adsSdk!.default().setRequestConfiguration({ maxAdContentRating: adsSdk!.MaxAdContentRating.PG });
    await adsSdk!.default().initialize();
  },
}) : null;

// Only an explicitly configured release build can use real inventory.
const production = typeof __DEV__ !== 'undefined' && !__DEV__ && Constants?.expoConfig?.extra?.adsTestMode === false;
export const bannerUnitId = !adsSdk ? undefined : production
  ? 'ca-app-pub-9376144248169220/8982231772'
  : adsSdk.TestIds.BANNER;
