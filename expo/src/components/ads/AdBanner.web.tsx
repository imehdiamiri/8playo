import React, { useEffect, useRef, useState } from 'react';
import { useIsFocused } from 'expo-router';
import { canRequestWebAds, TCFData, loadConsentTag, client } from '@/src/services/webAdsConsent';


// A genuine AdSense web slot is required; native AdMob IDs are not interchangeable.
const slot = '1116184196';
type AdWindow = Window & {
  adsbygoogle?: Record<string, unknown>[];
  __tcfapi?: (command: string, version: number, callback: (data: TCFData, success: boolean) => void, id?: number) => void;
};
export function AdBanner() {
  const focused = useIsFocused();
  // A retained screen in a navigation stack isn't an active placement.
  if (!focused || typeof window === 'undefined' || window.location.hostname !== '8playo.com') return null;
  return <GuideBanner />;
}

function GuideBanner() {
  const element = useRef<HTMLModElement>(null);
  const requested = useRef<HTMLModElement | null>(null);
  const [allowed, setAllowed] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const win = window as AdWindow;
    let active = true; let listener: number | undefined; let registered = false;
    // AdSense delivers the published Google CMP through its official tag.
    // Auto ads are disabled in the account; no placement is queued before consent.
    const script = loadConsentTag();
    const onError = () => { if (active) setFailed(true); };
    script.addEventListener('error', onError);
    const register = () => {
      if (!win.__tcfapi || registered) return;
      registered = true;
      win.__tcfapi('addEventListener', 2, (data, success) => {
        listener = data?.listenerId ?? listener;
        if (active) setAllowed(canRequestWebAds(data ?? {}, success));
        else if (listener !== undefined) win.__tcfapi?.('removeEventListener', 2, () => {}, listener);
      });
    };
    const interval = window.setInterval(() => {
      register();
      if (registered) window.clearInterval(interval);
    }, 500);
    register();
    script.addEventListener('load', register);
    const timeout = window.setTimeout(() => window.clearInterval(interval), 15000);
    return () => {
      active = false; window.clearInterval(interval); window.clearTimeout(timeout);
      script.removeEventListener('error', onError);
      script.removeEventListener('load', register);
      if (listener !== undefined) win.__tcfapi?.('removeEventListener', 2, () => {}, listener);
    };
  }, []);
  useEffect(() => {
    if (!allowed || failed || !element.current) return;
    const target = element.current;
    const observer = new MutationObserver(() => {
      if (target.dataset.adStatus === 'unfilled') setFailed(true);
    });
    observer.observe(target, { attributes: true, attributeFilter: ['data-ad-status'] });
    let active = true;
    queueMicrotask(() => {
      if (!active || requested.current === target || target.dataset.adsbygoogleStatus) return;
      requested.current = target;
      try { ((window as AdWindow).adsbygoogle ??= []).push({}); } catch { setFailed(true); }
    });
    const timeout = window.setTimeout(() => {
      if (target.dataset.adStatus !== 'filled') setFailed(true);
    }, 20000);
    return () => { active = false; window.clearTimeout(timeout); observer.disconnect(); };
  }, [allowed, failed]);
  if (!allowed || failed) return null;
  return <div style={{ width: '100%', maxWidth: 880, margin: '28px auto', minHeight: 110, textAlign: 'center' }} data-testid="ad-banner">
    <div style={{ color: '#9DA8B8', fontSize: 11, marginBottom: 8 }}>Advertisement</div>
    <ins ref={element} className="adsbygoogle" style={{ display: 'block', width: '100%', height: 90 }}
      data-ad-client={client} data-ad-slot={slot} data-ad-format="horizontal" data-full-width-responsive="true" />
  </div>;
}
