import React, { useCallback, useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ActivityIndicator,
  Animated,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  iconLeft?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const variantStyles: Record<ButtonVariant, { bg: string; text: string; border: string }> = {
  primary: { bg: Colors.primary, text: Colors.textInverse, border: Colors.primary },
  secondary: { bg: Colors.secondary, text: Colors.textInverse, border: Colors.secondary },
  outline: { bg: Colors.transparent, text: Colors.primary, border: Colors.primary },
  ghost: { bg: Colors.transparent, text: Colors.primary, border: Colors.transparent },
  danger: { bg: Colors.error, text: Colors.textInverse, border: Colors.error },
};

const sizeStyles: Record<ButtonSize, { height: number; px: number; fontSize: number; iconSize: number }> = {
  sm: { height: 36, px: 12, fontSize: FontSize.sm, iconSize: 16 },
  md: { height: 48, px: 20, fontSize: FontSize.base, iconSize: 20 },
  lg: { height: 56, px: 24, fontSize: FontSize.lg, iconSize: 24 },
};

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  iconLeft,
  iconRight,
  fullWidth = false,
  style,
  textStyle,
}: ButtonProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  const handlePressOut = useCallback(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  }, [scaleAnim]);

  const vs = variantStyles[variant];
  const ss = sizeStyles[size];
  const isDisabled = disabled || loading;

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], width: fullWidth ? '100%' : undefined }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[
          styles.base,
          {
            backgroundColor: vs.bg,
            borderColor: vs.border,
            height: ss.height,
            paddingHorizontal: ss.px,
            opacity: isDisabled ? 0.5 : 1,
            borderWidth: variant === 'outline' ? 1.5 : 0,
          },
          fullWidth && styles.fullWidth,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            size="small"
            color={vs.text}
          />
        ) : (
          <View style={styles.content}>
            {iconLeft && (
              <Ionicons
                name={iconLeft}
                size={ss.iconSize}
                color={vs.text}
                style={styles.iconLeft}
              />
            )}
            <Text
              style={[
                styles.text,
                {
                  color: vs.text,
                  fontSize: ss.fontSize,
                },
                textStyle,
              ]}
            >
              {title}
            </Text>
            {iconRight && (
              <Ionicons
                name={iconRight}
                size={ss.iconSize}
                color={vs.text}
                style={styles.iconRight}
              />
            )}
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: FontWeight.semibold,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
