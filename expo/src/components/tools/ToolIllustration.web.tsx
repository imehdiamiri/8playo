import { Image } from 'react-native';
import type { PartyToolType } from './PartyToolsSection';

// Use the same bottle, coin and hourglass materials on the shelf and at play.
const pictures = {
  dice: require('@/assets/images/tools/dice.png'),
  bottle: require('@/assets/images/tools/bottle-scene.webp'),
  coin: require('@/assets/images/tools/coin-heads.webp'),
  hourglass: require('@/assets/images/tools/hourglass-scene.webp'),
  teams: require('@/assets/images/tools/teams.png'),
};

export function ToolIllustration({ tool }: { tool: PartyToolType }) {
  const testID = 'tool-illustration-' + tool;
  if (tool === 'wheel') return (
    <div data-testid={testID} aria-hidden="true" style={{
      position: 'relative', height: '52%', maxHeight: 56, aspectRatio: 1, borderRadius: '50%',
      display: 'grid', placeItems: 'center', border: '3px solid #D4A466',
      background: 'conic-gradient(from -30deg,#F9E8C9 60deg,#9C3920 60deg 120deg,#14575C 120deg 180deg,#E8B060 180deg 240deg,#473978 240deg 300deg,#ABD3C2 300deg)',
      boxShadow: 'inset 0 0 0 2px #38211A,inset 0 3px 6px #24140C77,0 4px 6px #08040C66',
    }}>
      <span style={{ borderRadius: '50%', color: '#FFF0D6', background: '#141214', border: '1px solid #E8BD86',
        font: 'bold 12px/16px system-ui', width: 16, textAlign: 'center' }}>8</span>
    </div>
  );
  return <Image testID={testID} source={pictures[tool]} accessible={false} resizeMode="contain" fadeDuration={0}
    style={{ width: '100%', height: '54%', maxHeight: 60, filter: 'drop-shadow(0px 4px 4px #07040B66)' }} />;
}
