import React from 'react';
import { isWeb } from '@/src/utils/platform';

// These are real, public HTML pages. Do not send readers through the auth router.
export function GuideLinks() {
  if (!isWeb) return null;
  const link = { color: '#CBB9FF', padding: '12px 6px', fontSize: 14, lineHeight: '20px',
    textUnderlineOffset: '4px' };
  return <nav aria-label="Free game guides" style={{ display: 'flex', flexWrap: 'wrap',
    justifyContent: 'center', columnGap: 10 }}>
    <a style={link} href="/games">Game rules &amp; tips</a>
    <a style={link} href="/games/host-a-game-night">Host a game night</a>
  </nav>;
}
