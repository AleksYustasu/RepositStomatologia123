import React, { useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  time: string;
}

interface DoctorInfo {
  name: string;
  initials: string;
  status: 'online' | 'busy' | 'offline';
}

const MOCK_DOCTORS: Record<string, DoctorInfo> = {
  '1': { name: 'Иванова Мария Петровна', initials: 'ИМ', status: 'online' },
  '2': { name: 'Петров Сергей Александрович', initials: 'ПС', status: 'offline' },
  '3': { name: 'Сидорова Елена Васильевна', initials: 'СЕ', status: 'online' },
};

const MOCK_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    text: 'Здравствуйте, доктор! У меня вопрос по поводу результатов рентгена.',
    isUser: true,
    time: '10:20',
  },
  {
    id: '2',
    text: 'Здравствуйте! Да, конечно. Я посмотрел ваш снимок. Всё выглядит хорошо.',
    isUser: false,
    time: '10:22',
  },
  {
    id: '3',
    text: 'Нужно ли мне приходить на повторный приём?',
    isUser: true,
    time: '10:25',
  },
  {
    id: '4',
    text: 'Да, рекомендую записаться через 2 недели для контрольного осмотра. Это стандартная процедура.',
    isUser: false,
    time: '10:28',
  },
  {
    id: '5',
    text: 'Хорошо, запишусь. Спасибо большое!',
    isUser: true,
    time: '10:30',
  },
  {
    id: '6',
    text: 'Пожалуйста! Если будут вопросы, не стесняйтесь писать. Всего доброго!',
    isUser: false,
    time: '10:32',
  },
];

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const [messages, setMessages] = useState<ChatMessage[]>(MOCK_MESSAGES);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  const doctor = MOCK_DOCTORS[id || '1'] || MOCK_DOCTORS['1'];

  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case 'online':
        return Colors.statusOnline;
      case 'busy':
        return Colors.statusBusy;
      default:
        return Colors.statusOffline;
    }
  }, []);

  const getStatusLabel = useCallback(
    (status: string) => {
      switch (status) {
        case 'online':
          return t('consultation.doctorOnline', 'Онлайн');
        case 'busy':
          return t('consultation.doctorBusy', 'Занят');
        default:
          return t('consultation.doctorOffline', 'Не в сети');
      }
    },
    [t],
  );

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      time: new Date().toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInputText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [inputText]);

  const renderMessage = useCallback(
    ({ item }: { item: ChatMessage }) => (
      <View
        style={[
          styles.messageBubbleContainer,
          item.isUser
            ? styles.messageBubbleContainerUser
            : styles.messageBubbleContainerDoctor,
        ]}
      >
        <View
          style={[
            styles.messageBubble,
            item.isUser ? styles.messageBubbleUser : styles.messageBubbleDoctor,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              item.isUser
                ? styles.messageTextUser
                : styles.messageTextDoctor,
            ]}
          >
            {item.text}
          </Text>
          <Text
            style={[
              styles.messageTime,
              item.isUser
                ? styles.messageTimeUser
                : styles.messageTimeDoctor,
            ]}
          >
            {item.time}
          </Text>
        </View>
      </View>
    ),
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable style={styles.headerBackButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>

        <View style={styles.headerAvatarContainer}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>{doctor.initials}</Text>
          </View>
          <View
            style={[
              styles.headerOnlineDot,
              { backgroundColor: getStatusColor(doctor.status) },
            ]}
          />
        </View>

        <View style={styles.headerInfo}>
          <Text style={styles.headerName} numberOfLines={1}>
            {doctor.name}
          </Text>
          <Text
            style={[
              styles.headerStatus,
              { color: getStatusColor(doctor.status) },
            ]}
          >
            {getStatusLabel(doctor.status)}
          </Text>
        </View>

        <Pressable style={styles.headerVideoButton}>
          <Ionicons name="videocam-outline" size={24} color={Colors.primary} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          inverted={false}
        />

        <View style={styles.inputContainer}>
          <Pressable style={styles.attachButton}>
            <Ionicons
              name="attach-outline"
              size={24}
              color={Colors.textSecondary}
            />
          </Pressable>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder={t('consultation.typeMessage', 'Введите сообщение...')}
            placeholderTextColor={Colors.textTertiary}
            multiline
            maxLength={1000}
          />
          <Pressable
            style={[
              styles.sendButton,
              inputText.trim()
                ? styles.sendButtonActive
                : styles.sendButtonInactive,
            ]}
            onPress={handleSend}
            disabled={!inputText.trim()}
          >
            <Ionicons
              name="send"
              size={20}
              color={inputText.trim() ? Colors.white : Colors.textTertiary}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerBackButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarContainer: {
    position: 'relative',
    marginRight: 10,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primarySurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerAvatarText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  headerOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.white,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
  },
  headerStatus: {
    fontSize: FontSize.sm,
  },
  headerVideoButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  messageBubbleContainer: {
    marginBottom: 8,
    maxWidth: '80%',
  },
  messageBubbleContainerUser: {
    alignSelf: 'flex-end',
  },
  messageBubbleContainerDoctor: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 16,
  },
  messageBubbleUser: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  messageBubbleDoctor: {
    backgroundColor: Colors.white,
    borderBottomLeftRadius: 4,
    ...Colors.cardShadow,
  },
  messageText: {
    fontSize: FontSize.md,
    lineHeight: 20,
  },
  messageTextUser: {
    color: Colors.white,
  },
  messageTextDoctor: {
    color: Colors.text,
  },
  messageTime: {
    fontSize: FontSize.xs,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  messageTimeUser: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  messageTimeDoctor: {
    color: Colors.textTertiary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    gap: 8,
  },
  attachButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonActive: {
    backgroundColor: Colors.primary,
  },
  sendButtonInactive: {
    backgroundColor: Colors.surfaceSecondary,
  },
});
