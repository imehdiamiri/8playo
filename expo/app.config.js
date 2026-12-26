// No purchase SDK configuration is shipped with this release, including
// when older CI environments still provide RevenueCat values.
module.exports = ({ config }) => {
  process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_IOS = '';
  process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_ANDROID = '';
  const configured = { ...config,
    plugins: (config.plugins || []).filter(plugin =>
      process.env.EAS_BUILD_PLATFORM !== 'ios' || plugin[0] !== 'react-native-google-mobile-ads'),
    extra: { ...config.extra, adsTestMode: process.env.APP_VARIANT !== 'production' },
  };
  if (process.env.APP_VARIANT === 'expo-go') {
    return { ...configured, runtimeVersion: { policy: 'sdkVersion' } };
  }
  // Android now omits native billing. Keep older appVersion binaries isolated.
  const runtimeVersion = config.version + '-free.1';
  return {
    ...configured,
    ios: { ...config.ios, runtimeVersion },
    android: { ...config.android, runtimeVersion },
  };
};
