import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import type { PartyToolType } from './PartyToolsSection';
import { pictures } from './ToolIllustration.assets';
import { arcPath, wheelFinish } from './WheelDial';

// Match the six wedges on the web shelf, starting with ivory at 12 o'clock.
const sectors = Array.from({ length: 6 }, (_, i) => ({
  d: arcPath(28, 28, 24, i * 60 - 30, i * 60 + 30),
  fill: wheelFinish(i)[0],
}));

export function ToolIllustration({ tool }: { tool: PartyToolType }) {
  const testID = 'tool-illustration-' + tool;
  if (tool === 'wheel') return (
    <View testID={testID} style={styles.wheel} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox="0 0 56 56">
        {sectors.map(({ d, fill }) => <Path key={d} d={d} fill={fill} />)}
        <Circle cx={28} cy={28} r={24} fill="none" stroke="#38211A" strokeWidth={2} />
        <Circle cx={28} cy={28} r={26.5} fill="none" stroke="#D4A466" strokeWidth={3} />
        <Circle cx={28} cy={28} r={8} fill="#141214" stroke="#E8BD86" />
        <SvgText x={28} y={32} textAnchor="middle" fontSize={12} fontWeight="bold" fill="#FFF0D6">8</SvgText>
      </Svg>
    </View>
  );
  return <Image testID={testID} source={pictures[tool]} accessible={false} contentFit="contain"
    transition={0} style={styles.picture} />;
}

const styles = StyleSheet.create({
  picture: { width: '100%', height: '54%', maxHeight: 60, flexShrink: 1 },
  wheel: { height: '52%', maxHeight: 56, aspectRatio: 1, flexShrink: 1 },
});
