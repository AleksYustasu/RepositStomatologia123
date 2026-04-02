import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  TextInputProps,
  I18nManager,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { isRTL } from '@/i18n';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string | null;
  iconLeft?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  type?: 'text' | 'phone' | 'password' | 'email';
  onChangeText?: (text: string) => void;
}

function applyPhoneMask(value: string): string {
  const digits = value.replace(/\D/g, '');
  let cleaned = digits;
  if (cleaned.startsWith('7') || cleaned.startsWith('8')) {
    cleaned = cleaned.substring(1);
  }
  let result = '+7 ';
  if (cleaned.length > 0) {
    result += '(' + cleaned.substring(0, 3);
  }
  if (cleaned.length >= 3) {
    result += ') ' + cleaned.substring(3, 6);
  }
  if (cleaned.length >= 6) {
    result += '-' + cleaned.substring(6, 8);
  }
  if (cleaned.length >= 8) {
    result += '-' + cleaned.substring(8, 10);
  }
  return result;
}

export default function Input({
  label,
  error,
  iconLeft,
  iconRight,
  type = 'text',
  onChangeText,
  value,
  ...rest
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const borderColor = useRef(new Animated.Value(0)).current;

  const rtl = isRTL();

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    Animated.timing(borderColor, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [borderColor]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    Animated.timing(borderColor, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [borderColor]);

  const handleChangeText = useCallback(
    (text: string) => {
      if (type === 'phone') {
        const masked = applyPhoneMask(text);
        onChangeText?.(masked);
      } else {
        onChangeText?.(text);
      }
    },
    [type, onChangeText],
  );

  const interpolatedBorderColor = borderColor.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? Colors.error : Colors.border, error ? Colors.error : Colors.primary],
  });

  const isPassword = type === 'password';
  const keyboardType: TextInputProps['keyboardType'] =
    type === 'phone' ? 'phone-pad' : type === 'email' ? 'email-address' : 'default';

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, rtl && styles.rtlText]}>{label}</Text>
      )}
      <Animated.View
        style={[
          styles.inputContainer,
          { borderColor: interpolatedBorderColor },
          rtl && styles.rtlRow,
        ]}
      >
        {iconLeft && (
          <Ionicons
            name={iconLeft}
            size={20}
            color={isFocused ? Colors.primary : Colors.textTertiary}
            style={styles.iconLeft}
          />
        )}
        <TextInput
          {...rest}
          value={value}
          onChangeText={handleChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={isPassword && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={type === 'email' ? 'none' : rest.autoCapitalize}
          style={[
            styles.input,
            rtl && styles.rtlInput,
          ]}
          placeholderTextColor={Colors.textTertiary}
          textAlign={rtl ? 'right' : 'left'}
        />
        {isPassword && (
          <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={Colors.textTertiary}
            />
          </Pressable>
        )}
        {iconRight && !isPassword && (
          <Ionicons
            name={iconRight}
            size={20}
            color={Colors.textTertiary}
            style={styles.iconRight}
          />
        )}
      </Animated.View>
      {error && (
        <Text style={[styles.error, rtl && styles.rtlText]}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    marginBottom: 6,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    paddingHorizontal: 14,
    height: 52,
  },
  rtlRow: {
    flexDirection: 'row-reverse',
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.text,
    paddingVertical: 0,
  },
  rtlInput: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  rtlText: {
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  iconLeft: {
    marginRight: 10,
  },
  iconRight: {
    marginLeft: 10,
  },
  eyeButton: {
    padding: 4,
    marginLeft: 8,
  },
  error: {
    fontSize: FontSize.sm,
    color: Colors.error,
    marginTop: 4,
  },
});
