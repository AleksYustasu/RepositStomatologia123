import React, { useState, useCallback } from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize } from '@/constants/fonts';

interface ChatInputProps {
  onSend: (text: string) => void;
  onAttach?: () => void;
  onTyping?: (isTyping: boolean) => void;
  disabled?: boolean;
}

export default function ChatInput({
  onSend,
  onAttach,
  onTyping,
  disabled = false,
}: ChatInputProps) {
  const { t } = useTranslation();
  const [text, setText] = useState('');

  const handleChangeText = useCallback(
    (value: string) => {
      setText(value);
      onTyping?.(value.length > 0);
    },
    [onTyping],
  );

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    onTyping?.(false);
  }, [text, onSend, onTyping]);

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <View style={styles.container}>
      <Pressable onPress={onAttach} style={styles.attachButton}>
        <Ionicons name="attach" size={24} color={Colors.textSecondary} />
      </Pressable>
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={handleChangeText}
        placeholder={t('consultation.typeMessage')}
        placeholderTextColor={Colors.textTertiary}
        multiline
        maxLength={2000}
        editable={!disabled}
      />
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        style={[styles.sendButton, canSend && styles.sendButtonActive]}
      >
        <Ionicons
          name="arrow-up"
          size={20}
          color={canSend ? Colors.white : Colors.textTertiary}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.white,
    gap: 8,
  },
  attachButton: {
    padding: 6,
    marginBottom: 4,
  },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.text,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  sendButtonActive: {
    backgroundColor: Colors.primary,
  },
});
