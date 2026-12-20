import React, { createElement } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconSymbol } from '@/components/ui/icon-symbol';
import Svg, { Path } from 'react-native-svg';
import { SCREEN_LAYOUT, screenLayout } from '@/src/theme/ScreenLayout';

interface ScreenHeaderProps {
  gameActions?: boolean;
  title: string;
  subtitle?: string;
  leftLabel?: string;
  leftIcon?: string;
  onLeftPress?: () => void;
  rightLabel?: string;
  rightIcon?: string;
  onRightPress?: () => void;
  rightColor?: string;
  leftColor?: string;
  maxWidth?: number;
  leftTestID?: string;
  rightTestID?: string;
  rightAccessibilityLabel?: string;
  includeTopInset?: boolean;
}

export function ScreenHeader({
  gameActions = false,
  title,
  subtitle,
  leftLabel,
  leftIcon,
  onLeftPress,
  rightLabel,
  rightIcon,
  onRightPress,
  rightColor = 'white',
  leftColor = '#007AFF',
  maxWidth = SCREEN_LAYOUT.content,
  leftTestID,
  rightTestID,
  rightAccessibilityLabel,
  includeTopInset = true,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const narrowNative = Platform.OS !== 'web' && width < 400;
  const slotWidth = narrowNative ? 64 : SCREEN_LAYOUT.headerSlot;
  const roundBack = leftIcon === 'chevron.left' && (gameActions || (Platform.OS === 'web' && !leftLabel));
  const exit = gameActions && leftIcon === 'xmark';
  const skip = gameActions && rightIcon === 'forward.fill';

  return (
    <View style={{ paddingTop: (includeTopInset ? insets.top : 0) + 8, paddingBottom: 10, backgroundColor: '#08080F' }}>
    {Platform.OS === 'web' ? createElement('style', null, `
      @media (max-width: 399px) {
        [data-testid="screen-header"] > :first-child,
        [data-testid="screen-header"] > :last-child { width: 64px !important; }
        [data-testid="screen-header-title"] { font-size: 16px !important; line-height: 21px !important; }
      }
    `) : null}
    <View testID="screen-header" style={[screenLayout.frame, styles.header, { maxWidth }]}>
      {/* Left button slot */}
      {onLeftPress ? (
        <TouchableOpacity testID={leftTestID} onPress={onLeftPress} style={[styles.leftButton, { width: slotWidth }]} accessibilityRole="button" accessibilityLabel={leftLabel || "Back"}>
          {roundBack ? (
            <View style={styles.roundBack}>
              {gameActions ? <Svg width={22} height={22} viewBox="0 0 24 24">
                <Path d="M20 12H4m7-7-7 7 7 7" fill="none" stroke="white" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              </Svg> : <IconSymbol name="chevron.left" size={22} color="white" />}
            </View>
          ) : exit ? (
            <View style={[styles.pill, styles.exit]}>
              <IconSymbol name="xmark" size={15} color="#FF98AC" />
              <Text numberOfLines={1} style={[styles.action, { color: '#FFB3C1' }]}>{leftLabel}</Text>
            </View>
          ) : leftIcon ? <IconSymbol name={leftIcon as any} size={18} color={leftColor} /> : null}
          {leftLabel && !roundBack && !exit ? (
            <Text style={[styles.leftButtonText, { color: leftColor }, leftIcon ? { marginLeft: 2 } : null]} numberOfLines={1}>
              {leftLabel}
            </Text>
          ) : null}
        </TouchableOpacity>
      ) : (
        <View style={[styles.leftButton, { width: slotWidth }]} />
      )}

      {/* Title */}
      <View style={styles.titleSlot}>
      <Text testID="screen-header-title" style={[styles.headerTitle, narrowNative && { fontSize: 16, lineHeight: 21 }]} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.85}>
        {title}
      </Text>
      {subtitle ? <Text style={styles.headerSubtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </View>

      {/* Right button slot */}
      {onRightPress ? (
        <TouchableOpacity testID={rightTestID} onPress={onRightPress} style={[styles.rightButton, { width: slotWidth }]} accessibilityRole="button" accessibilityLabel={rightAccessibilityLabel || rightLabel || rightIcon}>
          {skip ? (
            <View style={[styles.pill, styles.skip]}>
              <Text numberOfLines={1} style={[styles.action, { color: '#A9D7FF' }]}>{rightLabel}</Text>
              <Svg width={15} height={15} viewBox="0 0 20 20">
                <Path d="M3 4v12l9-6Z M15 4h2v12h-2Z" fill="#83C4FF" />
              </Svg>
            </View>
          ) : rightIcon ? <IconSymbol name={rightIcon as any} size={18} color={rightColor} /> : null}
          {rightLabel && !skip ? (
            <Text style={[styles.rightButtonText, { color: rightColor }, rightIcon ? { marginLeft: 2 } : null]} numberOfLines={1}>
              {rightLabel}
            </Text>
          ) : null}
        </TouchableOpacity>
      ) : (
        <View style={[styles.rightButton, { width: slotWidth }]} />
      )}
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: 36, width: '100%', borderRadius: 18, flexDirection: 'row', gap: 4,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  exit: { backgroundColor: '#301B29', borderColor: '#633146' },
  skip: { backgroundColor: '#12283F', borderColor: '#274F77' },
  action: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  roundBack: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#1E1F30',
    borderWidth: 1, borderColor: '#393D54', alignItems: 'center', justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    width: SCREEN_LAYOUT.headerSlot,
    flexShrink: 0,
    minHeight: SCREEN_LAYOUT.touchTarget,
    justifyContent: 'flex-start',
  },
  rightButton: {
    flexDirection: 'row',
    alignItems: 'center',
    width: SCREEN_LAYOUT.headerSlot,
    flexShrink: 0,
    minHeight: SCREEN_LAYOUT.touchTarget,
    justifyContent: 'flex-end',
  },
  leftButtonText: {
    color: '#007AFF',
    fontSize: 15,
    flexShrink: 1,
    fontWeight: '400',
  },
  rightButtonText: {
    fontSize: 15,
    flexShrink: 1,
    fontWeight: '500',
  },
  titleSlot: { flex: 1, minWidth: 0, marginHorizontal: 8, alignItems: 'center' },
  headerSubtitle: { color: '#A8AFBF', fontSize: 12, lineHeight: 17, textAlign: 'center' },
  headerTitle: {
    fontFamily: 'Viral-Black',
    fontSize: 18,
    lineHeight: 23,
    color: 'white',
    textAlign: 'center',
    width: '100%',
  },
});
