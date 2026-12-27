import React from 'react';
import { Image } from 'react-native';
import type { PartyToolType } from './PartyToolsSection';
const sources = {
  dice: require('@/assets/images/tools/dice.png'),
  bottle: require('@/assets/images/tools/bottle.png'),
  hourglass: require('@/assets/images/tools/hourglass.png'),
  coin: require('@/assets/images/tools/coin.png'),
  teams: require('@/assets/images/tools/teams.png'),
  wheel: require('@/assets/images/tools/wheel.png'),
};
/** Original iOS cutouts. Android and web have platform-specific renderers. */
export function ToolIllustration({ tool }: { tool: PartyToolType }) {
  return <Image testID={`tool-illustration-${tool}`} source={sources[tool]}
    style={{ width: '100%', maxWidth: 60, height: 60, maxHeight: '52%', flexShrink: 1 }}
    resizeMode="contain" accessible={false} fadeDuration={0} />;
}
