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
  return process.env.APP_VARIANT === 'expo-go'
    ? { ...configured, runtimeVersion: { policy: 'sdkVersion' } }
    : { ...configured, ios: { ...config.ios, runtimeVersion: config.version + '-free.1' } };
};
