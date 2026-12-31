import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useIsFocused } from 'expo-router';
import { adsSdk, nativeAds, bannerUnitId, reportBannerFailure } from '@/src/services/nativeAds';
import type { AdsController } from '@/src/services/AdsController';

/** Banners live in document flow; no overlays, timers, rewards or forced breaks. */
export function AdBanner() {
  // Navigating to setup/play can leave the guide mounted. Release its native
  // view on blur and give a failed placement a fresh attempt on real re-entry.
  const focused = useIsFocused();
  return focused && nativeAds ? <ActiveBanner controller={nativeAds} /> : null;
}

function ActiveBanner({ controller }: { controller: AdsController }) {
  const state = useSyncExternalStore(controller.subscribe, controller.snapshot);
  const [failedRevision, setFailedRevision] = useState<number | null>(null);
  useEffect(() => { void controller.start(); }, [controller]);
  if (!adsSdk || !bannerUnitId || !state.ready || failedRevision === state.revision) return null;
  const Banner = adsSdk.BannerAd;
  return <View style={styles.slot} testID="ad-banner">
    <Text style={styles.label}>Advertisement</Text>
    <Banner key={state.revision} unitId={bannerUnitId}
      size={adsSdk.BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      requestOptions={{ requestNonPersonalizedAdsOnly: true }}
      onAdFailedToLoad={error => {
        reportBannerFailure(error.reason);
        setFailedRevision(state.revision);
      }} />
  </View>;
}
const styles = StyleSheet.create({
  slot: { width: '100%', alignItems: 'center', marginTop: 24, marginBottom: 36,
    paddingTop: 12, borderTopWidth: 1, borderTopColor: '#262837', gap: 8, minHeight: 86 },
  label: { color: '#9DA8B8', fontSize: 11 },
});
