import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return <html {...htmlAttributes} lang="en">
    <head>
      {headNodes}
      <title>8Playo – Party Games to Play with Friends on One Phone</title>
      <meta charSet="utf-8" />
      <meta name="description" content="Turn one phone into game night. Play Imposter, sing a recording backwards, or challenge friends to match a color from memory. Explore the games and rules on 8Playo." />
      <meta name="application-name" content="8Playo" />
      <meta name="theme-color" content="#08080F" />
      <meta name="color-scheme" content="dark" />
      <link rel="icon" type="image/png" href="/8playo-icon.png" />
      <link rel="apple-touch-icon" href="/8playo-icon.png" />
      <meta name="apple-mobile-web-app-title" content="8Playo" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black" />
      <link rel="manifest" href="/manifest.webmanifest" />
      <link rel="preload" href="/assets/fonts/vazir/Vazir-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <meta property="og:site_name" content="8Playo" />
      <meta property="og:title" content="8Playo — Party Games with Friends" />
      <meta name="google-adsense-account" content="ca-pub-9376144248169220" />
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <ScrollViewStyleReset />
      <style dangerouslySetInnerHTML={{ __html: `
        @font-face {
          font-family: Vazir;
          src: url('/assets/fonts/vazir/Vazir-Regular.woff2') format('woff2');
          font-weight: 400;
          font-display: swap;
        }
        @font-face {
          font-family: Vazir;
          src: url('/assets/fonts/vazir/Vazir-Bold.woff2') format('woff2');
          font-weight: 700;
          font-display: swap;
        }
        html, body, #root {
          touch-action: pan-x pan-y !important;
          background-color: #08080F;
          color-scheme: dark;
        }
        html { -webkit-text-size-adjust: 100%; }
        html, body { overscroll-behavior-y: none; }
        [data-testid="web-safe-area-shell"] {
          padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
            env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
          box-sizing: border-box;
        }
        [data-testid="library-scroll"],
        [data-testid="tools-scroll"],
        [data-testid="friends-scroll"] { overscroll-behavior-y: contain; }
        [data-testid="front-card"],
        [data-testid="previous-card"],
        [data-testid="stack-card-1"] {
          will-change: transform, opacity;
          backface-visibility: hidden;
        }
        body { font-variant-numeric: tabular-nums; }
        @media (prefers-reduced-motion: reduce) {
          [role="button"], [role="slider"], [data-testid="library-tile"] {
            transition-duration: 0s !important;
            animation-duration: 0s !important;
          }
        }
        [role="button"]:focus-visible,
        [role="slider"]:focus-visible,
        [data-testid$="-profile-btn"]:focus-visible,
        [data-testid^="friends-segment-"]:focus-visible,
        [data-testid^="tab-library-"]:focus-visible {
          outline: 2px solid #64B5FF;
          outline-offset: 3px;
        }
        [role="slider"]:focus-visible { outline-offset: -2px; border-radius: 12px; }
        [data-testid^="account-input-"]:focus-within,
        [data-testid="friends-name"]:focus-visible {
          outline: 2px solid #BCA7FF;
          outline-offset: 2px;
        }
        [data-testid^="account-input-"]:focus-within input:focus { outline: none; }
        input, textarea, select { font-size: max(16px, 1em) !important; }
      ` }} />
    </head>
    <body {...bodyAttributes}>{children}{bodyNodes}</body>
  </html>;
}
