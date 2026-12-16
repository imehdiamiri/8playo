import React, { useEffect, useState } from 'react';
import { loadConsentTag } from '@/src/services/webAdsConsent';

export function AdsPrivacyButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!loading) return;
    const unavailable = () => {
      setMessage(navigator.onLine === false ? 'You are offline. Reconnect and try again.'
        : 'The privacy form is unavailable here. You can try again later.');
      setLoading(false);
    };
    const script = loadConsentTag();
    const show = () => {
      const fc = (window as any).googlefc;
      if (typeof fc?.showRevocationMessage !== 'function') return;
      clearInterval(interval);
      clearTimeout(timeout);
      try { fc.showRevocationMessage(); setLoading(false); } catch { unavailable(); }
    };
    const interval = window.setInterval(show, 250);
    const timeout = window.setTimeout(unavailable, 6500);
    script.addEventListener('error', unavailable);
    show();
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
      script.removeEventListener('error', unavailable);
    };
  }, [loading]);
  return <div style={{ textAlign: 'center', color: '#BFD7F5' }}>
    <button type="button" disabled={loading} style={{ minHeight: 48, padding: 16, color: 'inherit', background: 'transparent', border: 0 }}
      onClick={() => { setMessage(''); setLoading(true); }}>
      {loading ? 'Opening privacy choices…' : 'Advertising privacy choices'}
    </button>
    {message && <div role="status">{message}</div>}
  </div>;
}
