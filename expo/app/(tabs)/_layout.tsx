import { tabBarBottom } from '@/src/utils/mobileLayout';
import { Tabs, useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from '@/src/utils/preferredHaptics';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors } from '@/src/theme/Colors';
import { AudioManager } from '@/src/services/AudioManager';

const TAB_ITEMS = [
  { name: 'index', label: 'Games', colors: ['#3B9DFF', Colors.blue, '#0C63CC'], labelColor: '#45A2FF' },
  { name: 'tools', label: 'Tools', colors: ['#85DDD9', Colors.mint, '#509EA8'], labelColor: '#8BDEDB' },
  { name: 'friends', label: 'Friends', colors: ['#FF5F7F', Colors.pink, '#C12A55'], labelColor: '#FF6785' },
] as const;

type TabItem = typeof TAB_ITEMS[number];

function TabIcon({ focused, item }: { focused: boolean; item: TabItem }) {
  const reduced = useReducedMotion();
  const lift = useSharedValue(focused ? 1 : 0);
  const chip = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    const target = focused ? 1 : 0;
    lift.value = reduced ? target : withTiming(target, {
      duration: 320, easing: Easing.bezier(0.22, 1.48, 0.4, 1),
    });
    chip.value = reduced ? target : withTiming(target, { duration: 170 });
  }, [focused, reduced, lift, chip]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: 4 - 10 * lift.value }, { scale: 0.82 + 0.18 * lift.value }],
  }));
  const chipStyle = useAnimatedStyle(() => ({
    opacity: chip.value,
    transform: [{ scale: 0.55 + 0.45 * chip.value }],
  }));
  const stroke = !focused ? '#E4E3EE' : item.name === 'tools' ? '#072E32' : '#FFF';

  return (
    <Animated.View pointerEvents="none" style={[styles.icon, iconStyle]}>
      <Animated.View style={[styles.chip, chipStyle]}>
        <LinearGradient colors={item.colors} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.disc} />
      </Animated.View>
      {/* Positioned sibling keeps the glyph above the animated disc on web. */}
      <View style={styles.glyph} testID={`tab-glyph-${item.name}`}>
      <Svg width={26} height={26} viewBox="0 0 24 24" stroke={stroke}
        strokeWidth={1.7} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {item.name === 'index' && <>
          <Path d="M7.3 5.5h9.4c2.6 0 3.6 2 4.1 4.5l1.2 6.4c.6 3.2-2.1 4.8-4.3 2.6l-2.8-3H9l-2.8 3c-2.2 2.2-4.9.6-4.3-2.6L3.1 10c.5-2.5 1.6-4.5 4.2-4.5Z" />
          <Path d="M6.3 10.8h4m-2-2v4m7.3-.9h.1m2-2.3h.1" strokeWidth={2} />
        </>}
        {item.name === 'tools' && <>
          {/* The gap in the tilted card leaves the die legible on both backgrounds. */}
          <Path d="M7.8 6.9 8.6 3.6Q9 1.6 11 2.1L20.5 4.5Q22.5 5 22 7L19.3 18Q18.8 20 16.8 19.5L15 19" />
          <Path d="m16.1 6.3 1.45 2.8-2.6 1.8-1.45-2.8Z" fill={stroke} stroke="none" />
          <Path d="M5 9.1h6.8q2.8 0 2.8 2.8v6.8q0 2.8-2.8 2.8H5q-2.8 0-2.8-2.8v-6.8q0-2.8 2.8-2.8Z" />
          <Path d="M5.6 18.1h.01m2.79-2.8h.01m2.79-2.8h.01" strokeWidth={2.25} />
        </>}
        {item.name === 'friends' && <>
          <Circle cx={9} cy={7.5} r={3.8} />
          <Path d="M2.2 20.7v-1.3c0-3.4 2.9-5.4 6.8-5.4s6.8 2 6.8 5.4v1.3M15.4 4a3.8 3.8 0 0 1 0 7.2m2 3.2c2.7.7 4.4 2.1 4.4 5v1.3" />
        </>}
      </Svg>
      </View>
    </Animated.View>
  );
}

function CustomTabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottom = tabBarBottom(insets.bottom);

  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true)
    );
    const hideSubscription = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false)
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  return (
    <View style={[styles.tabBarOuterWrapper, { bottom }]} pointerEvents="box-none">
      <View testID="bottom-tab-bar" style={styles.tabBarContainer} pointerEvents="box-none">
        <View style={styles.tabBarShell}>
          <LinearGradient pointerEvents="none" colors={['#282937', '#20212C']}
            start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={styles.pill} />
          <View style={styles.tabBarContent}>
            {state.routes
              .filter((r) => TAB_ITEMS.some((t) => t.name === r.name))
              .map((route) => {
                const item = TAB_ITEMS.find((t) => t.name === route.name);
                if (!item) return null;
                const active = state.routes[state.index];
                const isFocused = active?.key === route.key || (active?.name === 'game/[id]' && route.name === 'index');
                const { options } = descriptors[route.key];

                const onPress = () => {
                  if (Platform.OS !== 'web') {
                    Haptics.impactAsync(
                      isFocused
                        ? Haptics.ImpactFeedbackStyle.Light
                        : Haptics.ImpactFeedbackStyle.Medium
                    );
                  }
                  const event = emitter.emit({
                    type: 'tabPress',
                    target: route.key,
                    canPreventDefault: true,
                  });
                  if (!event.defaultPrevented) {
                    if (Platform.OS === 'web' && !isFocused) void AudioManager.play('buttonTap', .48);
                    if (route.name === 'index') {
                      router.navigate({ pathname: '/(tabs)', params: { defaultTab: 'Games', resetAt: Date.now().toString() } });
                    } else if (!isFocused) {
                      navigateToTab(route.key);
                    }
                  }
                };

                return (
                  <Pressable
                    key={route.key}
                    testID={`tab-btn-${route.name}`}
                    onPress={onPress}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isFocused }}
                    {...(Platform.OS === 'web' ? { 'aria-current': isFocused ? 'page' as const : undefined } : {})}
                    accessibilityLabel={options.tabBarAccessibilityLabel ?? item.label}
                    style={({ pressed }) => [styles.tabItem, pressed && styles.tabItemPressed]}
                  >
                    <TabIcon item={item} focused={isFocused} />
                    <Text style={[styles.label, isFocused && { color: item.labelColor, fontWeight: '700' }]}
                      numberOfLines={1} maxFontSizeMultiplier={1.25}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        </View>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Games' }} />
      <Tabs.Screen name="tools" options={{ title: 'Tools' }} />
      <Tabs.Screen name="friends" options={{ title: 'Friends' }} />
      {/* Keep details navigable. CustomTabBar filters the buttons; href:null now redirects in SDK 58. */}
      <Tabs.Screen name="game/[id]" options={{ title: 'Game' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarOuterWrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 1000,
  },
  tabBarContainer: {
    width: '100%',
    maxWidth: 420,
    paddingHorizontal: 16,
  },
  tabBarShell: {
    // Include the raised part in the hit area while keeping the visible bar compact.
    height: 72,
  },
  pill: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 58,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#FFFFFF19',
    boxShadow: '0px 12px 25px rgba(3, 3, 7, 0.46)',
  },
  tabBarContent: {
    flex: 1,
    flexDirection: 'row',
    paddingHorizontal: 5,
  },
  tabItem: {
    flex: 1,
    paddingBottom: 6,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  tabItemPressed: {
    opacity: 0.75,
  },
  icon: {
    position: 'absolute',
    bottom: 20,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glyph: {
    position: 'relative',
    zIndex: 1,
    width: 26,
    height: 26,
  },
  chip: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    borderColor: '#222332',
    borderWidth: 3,
    boxShadow: '0px 5px 15px rgba(20, 14, 45, 0.56)',
  },
  disc: {
    flex: 1,
    borderRadius: 22,
    borderTopWidth: 1,
    borderColor: '#FFFFFF50',
  },
  label: {
    fontWeight: '500',
    color: '#E4E3EE',
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
});
