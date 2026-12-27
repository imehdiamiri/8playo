import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

// The web tool borrows the brass cap and ivory-on-black mark from Bottle.
const finishes = [
  ['#F9E8C9', '#2F1F19'], ['#9C3920', '#FFF8E8'], ['#14575C', '#FFF8E8'],
  ['#E8B060', '#2F1F19'], ['#473978', '#FFF8E8'], ['#ABD3C2', '#142C2F'],
  ['#683145', '#FFF8E8'], ['#BFCFE3', '#152E44'],
];

export const wheelFinish = (index: number) => finishes[index % finishes.length];
export const numberedSlices = (count: number) => count > 8;

export const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
};

export const arcPath = (cx: number, cy: number, r: number, startA: number, endA: number) => {
  const start = polarToCartesian(cx, cy, r, endA);
  const end = polarToCartesian(cx, cy, r, startA);
  const largeArc = endA - startA <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
};

type DialProps = {
  size: number;
  options: string[];
  rotation: SharedValue<number>;
  winner: string | null;
  spinning: boolean;
  onSpin: () => void;
};

// Keep each caption level with the screen, even during the last slow turn.
function Caption({ index, size, options, rotation }: Pick<DialProps, 'size' | 'options' | 'rotation'> & { index: number }) {
  const upright = useAnimatedStyle(() => ({ transform: [{ rotate: `${-rotation.value}deg` }] }));
  const count = options.length;
  const numbered = numberedSlices(count);
  const distance = size * (numbered ? 0.34 : 0.29);
  const pos = polarToCartesian(size / 2, size / 2, distance, index * 360 / count);
  // Fit the caption between the two edges of its slice at any orientation.
  const width = count === 2 ? size * 0.52 : Math.min(size * 0.29, 1.75 * distance * Math.sin(Math.PI / count));
  const fontSize = numbered
    ? Math.max(9, Math.min(16, size * 1.15 / count))
    : Math.max(12, Math.min(count === 2 ? 26 : 19, size * (count === 2 ? .078 : .057)));
  return (
    <Animated.View testID={`wheel-caption-${index}`}
      style={[styles.caption, { width, left: pos.x - width / 2, top: pos.y - fontSize, height: 2 * fontSize }, upright]}>
      <Text numberOfLines={1} style={{ fontFamily: 'Viral-Bold', textAlign: 'center', color: wheelFinish(index)[1], fontSize }}>
        {numbered ? index + 1 : options[index]}
      </Text>
    </Animated.View>
  );
}

// On Android each SVG resolves its own gradients. The fixed hub and pointer
// sit outside the spinning face, so each needs a local definition.
function brass(id: string) {
  return (
    <LinearGradient id={id} x1="0%" y1="0%" x2="70%" y2="100%">
      <Stop offset="0" stopColor="#845326" />
      <Stop offset="0.2" stopColor="#FFEBBB" />
      <Stop offset="0.48" stopColor="#99612F" />
      <Stop offset="0.8" stopColor="#F7D89A" />
      <Stop offset="1" stopColor="#7B4824" />
    </LinearGradient>
  );
}

export const WheelDial = React.memo(function WheelDial({ size, options, rotation, winner, spinning, onSpin }: DialProps) {
  const rotor = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.value}deg` }] }));
  const step = 360 / options.length;
  const hub = Math.max(48, Math.round(size * 0.225));
  const pointer = Math.round(size * 0.11);
  return (
    <View testID="wheel-stage" style={[styles.stage, { width: size, height: size }]}>
      <Animated.View pointerEvents="none" testID="wheel-rotor" style={[StyleSheet.absoluteFill, rotor]}>
        <Svg width={size} height={size} viewBox="0 0 400 400">
          <Defs>
            {brass('dial-brass')}
            <RadialGradient id="dial-bevel" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#1D0A03" stopOpacity="0.52" />
              <Stop offset="0.33" stopColor="#1D0A03" stopOpacity="0" />
              <Stop offset="0.83" stopColor="#1D0A03" stopOpacity="0" />
              <Stop offset="1" stopColor="#1D0A03" stopOpacity="0.29" />
            </RadialGradient>
          </Defs>
          <Circle cx="200" cy="200" r="199" fill="url(#dial-brass)" />
          <Circle cx="200" cy="200" r="194" fill="#311C17" />
          {options.map((label, i) => (
            <Path key={label} d={arcPath(200, 200, 179, (i - .5) * step, (i + .5) * step)}
              fill={wheelFinish(i)[0]} stroke="#311C17" strokeWidth="2.5" />
          ))}
          <Circle cx="200" cy="200" r="179" fill="url(#dial-bevel)" stroke="url(#dial-brass)" strokeWidth="2" />
          {Array.from({ length: 24 }, (_, i) => {
            const p = polarToCartesian(200, 200, 187, i * 15);
            return <Circle key={i} cx={p.x} cy={p.y} r="3" fill="url(#dial-brass)" />;
          })}
        </Svg>
        {options.map((label, index) => (
          <Caption key={label} {...{ size, options, rotation, index }} />
        ))}
      </Animated.View>
      <Pressable testID="wheel-hub" accessibilityRole="button" accessibilityLabel="Spin the wheel"
        disabled={spinning} onPress={onSpin}
        style={({ pressed }) => [styles.hub, { width: hub, height: hub }, pressed && { opacity: .9 }]}>
        <Svg width={hub} height={hub} viewBox="0 0 100 100">
          <Defs>{brass('hub-brass')}</Defs>
          <Circle cx="50" cy="50" r="49" fill="url(#hub-brass)" stroke="#371F12" strokeWidth="2" />
          <Circle cx="50" cy="50" r="40" fill="#141214" stroke="#FCE4B2" strokeWidth="2" />
          <Path d="M50 49 C27 42 35 27 50 27 C65 27 73 42 50 49 C23 57 33 74 50 74 C67 74 77 57 50 49 Z"
            fill="none" stroke="#FFF0D6" strokeWidth="8" />
        </Svg>
      </Pressable>
      <View testID="wheel-pointer" pointerEvents="none"
        style={[styles.pointer, { width: pointer, height: pointer, left: (size - pointer) / 2, top: -pointer * .2 }]}>
        <Svg width={pointer} height={pointer} viewBox="0 0 48 48">
          <Defs>{brass('pointer-brass')}</Defs>
          <Path d="M5 3 H43 Q47 3 45 8 L27 43 Q24 48 21 43 L3 8 Q1 3 5 3 Z"
            fill="url(#pointer-brass)" stroke="#301C14" strokeWidth="2" />
          <Circle cx="24" cy="15" r="6" fill={winner ? '#0B7779' : '#291719'} stroke="#FFE5BA" strokeWidth="2" />
        </Svg>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  stage: { alignItems: 'center', justifyContent: 'center' },
  caption: { position: 'absolute', justifyContent: 'center' },
  hub: { borderRadius: 999, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: .42, shadowRadius: 6 },
  pointer: { position: 'absolute' },
});
