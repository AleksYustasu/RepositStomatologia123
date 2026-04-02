import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  text: string;
  backgroundColor?: string;
  textColor?: string;
  size?: BadgeSize;
  style?: ViewStyle;
}

const sizeConfig: Record<BadgeSize, { px: number; py: number; fontSize: number }> = {
  sm: { px: 6, py: 2, fontSize: FontSize.xs },
  md: { px: 10, py: 4, fontSize: FontSize.sm },
  lg: { px: 14, py: 6, fontSize: FontSize.md },
};

export default function Badge({
  text,
  backgroundColor = Colors.primarySurface,
  textColor = Colors.primary,
  size = 'md',
  style,
}: BadgeProps) {
  const cfg = sizeConfig[size];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor,
          paddingHorizontal: cfg.px,
          paddingVertical: cfg.py,
        },
        style,
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize: cfg.fontSize,
          },
        ]}
        numberOfLines={1}
      >
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 100,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: FontWeight.semibold,
  },
});
