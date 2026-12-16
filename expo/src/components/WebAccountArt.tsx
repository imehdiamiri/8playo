import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

/** Decorative only. The enclosing control or heading supplies the accessible name. */
export function AccountSparkles() {
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox="0 0 240 72">
        <Path d="M16 6Q17 15 24 16Q17 17 16 26Q15 17 8 16Q15 15 16 6Z" fill="#BAA0FF" />
        <Path d="M222 38Q223 46 230 47Q223 48 222 56Q221 48 214 47Q221 46 222 38Z" fill="#67E3CA" />
        <Circle cx={28} cy={52} r={2.5} fill="#FF7CA4" />
        <Circle cx={211} cy={11} r={2.5} fill="#FF7CA4" />
      </Svg>
    </View>
  );
}

export function FriendsIllustration() {
  const { height } = useWindowDimensions();
  const maxWidth = Math.min(280, Math.max(0, (height - 470) * 1.4));
  if (maxWidth < 100) return null;
  return (
    <View pointerEvents="none" aria-hidden style={{ width: '100%', maxWidth, aspectRatio: 1.4 }}>
      <Svg width="100%" height="100%" viewBox="0 0 280 200">
        <Ellipse cx={140} cy={183} rx={92} ry={7} fill="#02020A" />
        <Circle cx={140} cy={102} r={96} stroke="#393250" strokeDasharray="4 9" fill="none" />
        {['#AD93FF', '#FF87A5'].map((fill, i) => (
          <G key={fill} transform={i ? 'translate(184 90) rotate(13)' : 'translate(96 102) rotate(-14)'}>
            <Rect x={-52} y={-56} width={104} height={128} rx={20} fill={i ? '#A83966' : '#6344BC'} />
            <Rect x={-52} y={-63} width={104} height={128} rx={20} fill={fill} stroke="#FFFFFF99" strokeWidth={2} />
            <Rect x={-44} y={-55} width={88} height={112} rx={14} fill="none" stroke="#FFFFFF66" />
            <Path d={i ? 'M-18 -8V0 M12 -2Q18 -12 24 -2 M-10 10Q0 23 12 10' : 'M-18 -8V0 M18 -8V0 M-10 10Q0 23 12 10'}
              stroke="#281D44" strokeLinecap="round" strokeWidth={5} fill="none" />
            <Ellipse cx={-29} cy={10} rx={6} ry={3} fill="#FFFFFF80" />
            <Ellipse cx={29} cy={10} rx={6} ry={3} fill="#FFFFFF80" />
          </G>
        ))}
        <Path d="M63 16Q64 26 73 27Q64 28 63 38Q62 28 53 27Q62 26 63 16Z" fill="#67E3CA" />
        <Path d="M250 121Q251 134 261 135Q251 136 250 149Q249 136 239 135Q249 134 250 121Z" fill="#BAA0FF" />
        <Path d="M19 134L29 131M25 150L31 143M157 12L154 3M170 12L175 4" stroke="#FFBA64" strokeWidth={4} strokeLinecap="round" />
        <Circle cx={19} cy={77} r={3} fill="#FF7CA4" />
      </Svg>
    </View>
  );
}
