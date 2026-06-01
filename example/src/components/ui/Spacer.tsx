import React from 'react';
import { View } from 'react-native';

import { Spacing } from '@/constants/theme';

type SpacerSize = keyof typeof Spacing | number;

type SpacerProps = {
  size?: SpacerSize;
  horizontal?: boolean;
};

export function Spacer({ size = 'three', horizontal = false }: SpacerProps) {
  const pixelSize = typeof size === 'number' ? size : Spacing[size];

  return (
    <View
      style={{
        height: horizontal ? undefined : pixelSize,
        width: horizontal ? pixelSize : undefined,
      }}
    />
  );
}
