import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

interface MockConversation {
  id: string;
  doctorName: string;
  doctorInitials: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  isOnline: boolean;
}

const MOCK_CONVERSATIONS: MockConversation[] = [
  {
    id: '1',
    doctorName: 'Иванова Мария Петровна',
    doctorInitials: 'ИМ',
    lastMessage: 'Здравствуйте! Результаты анализов готовы, всё в норме.',
    time: '10:35',
    unreadCount: 2,
    isOnline: true,
  },
  {
    id: '2',
    doctorName: 'Петров Сергей Александрович',
    doctorInitials: 'ПС',
    lastMessage: 'Снимок получил, давайте обсудим план лечения на приёме.',
    time: 'Вчера',
    unreadCount: 0,
    isOnline: false,
  },
  {
    id: '3',
    doctorName: 'Сидорова Елена Васильевна',
    doctorInitials: 'СЕ',
    lastMessage: 'Не забудьте принять обезболивающее, если будет дискомфорт.',
    time: 'Пн',
    unreadCount: 1,
    isOnline: true,
  },
];

export default function ConsultationsScreen() {
  const { t } = useTranslation();

  const renderConversation = useCallback(
    ({ item }: { item: MockConversation }) => (
      <Pressable
        style={styles.conversationItem}
        onPress={() => router.push(`/chat/${item.id}` as any)}
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{item.doctorInitials}</Text>
          </View>
          {item.isOnline && <View style={styles.onlineDot} />}
        </View>

        <View style={styles.conversationContent}>
          <View style={styles.conversationHeader}>
            <Text style={styles.doctorName} numberOfLines={1}>
              {item.doctorName}
            </Text>
            <Text style={styles.conversationTime}>{item.time}</Text>
          </View>
          <View style={styles.conversationFooter}>
            <Text style={styles.lastMessage} numberOfLines={1}>
              {item.lastMessage}
            </Text>
            {item.unreadCount > 0 && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    ),
    [],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="chatbubbles-outline"
          size={64}
          color={Colors.textTertiary}
        />
        <Text style={styles.emptyText}>
          {t('consultation.noChats', 'У вас нет активных чатов')}
        </Text>
      </View>
    ),
    [t],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {t('consultation.title', 'Консультации')}
        </Text>
      </View>

      <FlatList
        data={MOCK_CONVERSATIONS}
        renderItem={renderConversation}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  listContent: {
    paddingBottom: 100,
  },
  conversationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 14,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primarySurface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.statusOnline,
    borderWidth: 2,
    borderColor: Colors.background,
  },
  conversationContent: {
    flex: 1,
  },
  conversationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  doctorName: {
    flex: 1,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginRight: 8,
  },
  conversationTime: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  conversationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lastMessage: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginRight: 8,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    color: Colors.white,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginLeft: 86,
    marginRight: 20,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
});
