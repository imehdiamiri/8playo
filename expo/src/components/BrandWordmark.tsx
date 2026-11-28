import React from 'react';
import { Image } from 'react-native';

const wordmark = require('@/assets/images/8playo-logo.png');

export function BrandWordmark({ height = 32, testID }: { height?: number; testID?: string }) {
  return (
    <Image testID={testID} source={wordmark} accessibilityLabel="8Playo" accessible
      style={{ width: height * 1044 / 400, height, flexShrink: 0 }} resizeMode="contain" />
  );
}
