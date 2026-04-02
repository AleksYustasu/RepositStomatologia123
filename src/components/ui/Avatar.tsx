import React from 'react';
import { View, Image, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  uri?: string | null;
  name?: string;
  size?: AvatarSize;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
  style?: ViewStyle;
}

const sizeConfig: Record<AvatarSize, { dimension: number; fontSize: number; dotSize: number }> = {
  sm: { dimension: 32, fontSize: FontSize.sm, dotSize: 8 },
  md: { dimension: 48, fontSize: FontSize.base, dotSize: 10 },
  lg: { dimension: 64, fontSize: FontSize.xl, dotSize: 12 },
  xl: { dimension: 96, fontSize: FontSize['3xl'], dotSize: 16 },
};

function getInitials(name?: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].substring(0, 2).toUpperCase();
}

export default function Avatar({
  uri,
  name,
  size = 'md',
  showOnlineStatus = false,
  isOnline = false,
  style,
}: AvatarProps) {
  const cfg = sizeConfig[size];
  const initials = getInitials(name);

  return (
    <View style={[{ width: cfg.dimension, height: cfg.dimension }, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={[
            styles.image,
            {
              width: cfg.dimension,
              height: cfg.dimension,
              borderRadius: cfg.dimension / 2,
            },
          ]}
        />
      ) : (
        <View
          style={[
            styles.fallback,
            {
              width: cfg.dimension,
              height: cfg.dimension,
              borderRadius: cfg.dimension / 2,
            },
          ]}
        >
          <Text style={[styles.initials, { fontSize: cfg.fontSize }]}>{initials}</Text>
        </View>
      )}
      {showOnlineStatus && (
        <View
          style={[
            styles.statusDot,
            {
              width: cfg.dotSize,
              height: cfg.dotSize,
              borderRadius: cfg.dotSize / 2,
              backgroundColor: isOnline ? Colors.statusOnline : Colors.statusOffline,
              borderWidth: cfg.dotSize > 10 ? 2 : 1.5,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: Colors.surfaceSecondary,
  },
  fallback: {
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: Colors.primary,
    fontWeight: FontWeight.bold,
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderColor: Colors.white,
  },
});
