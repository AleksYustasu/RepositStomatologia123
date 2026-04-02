import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';

type NotificationType = 'appointment' | 'promotion' | 'message' | 'document';

interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  time: string;
  isRead: boolean;
}

interface NotificationSection {
  title: string;
  data: NotificationItem[];
}

const NOTIFICATION_ICONS: Record<NotificationType, keyof typeof Ionicons.glyphMap> = {
  appointment: 'calendar-outline',
  promotion: 'pricetag-outline',
  message: 'chatbubble-outline',
  document: 'document-outline',
};

const NOTIFICATION_COLORS: Record<NotificationType, string> = {
  appointment: Colors.primary,
  promotion: Colors.accent,
  message: Colors.secondary,
  document: Colors.info,
};

const MOCK_SECTIONS: NotificationSection[] = [
  {
    title: 'today',
    data: [
      {
        id: '1',
        type: 'appointment',
        title: 'Напоминание о приёме',
        description: 'Приём у Ивановой М.П. через 2 часа',
        time: '08:00',
        isRead: false,
      },
      {
        id: '2',
        type: 'promotion',
        title: 'Новая акция',
        description: 'Отбеливание зубов со скидкой 30% до конца месяца',
        time: '09:15',
        isRead: false,
      },
      {
        id: '3',
        type: 'message',
        title: 'Новое сообщение',
        description: 'Иванова М.П.: Результаты анализов готовы',
        time: '10:35',
        isRead: true,
      },
    ],
  },
  {
    title: 'yesterday',
    data: [
      {
        id: '4',
        type: 'appointment',
        title: 'Запись подтверждена',
        description: 'Ваша запись на 15 апреля подтверждена',
        time: '14:20',
        isRead: true,
      },
      {
        id: '5',
        type: 'document',
        title: 'Документы готовы',
        description: 'Результаты рентгена доступны для скачивания',
        time: '11:45',
        isRead: true,
      },
    ],
  },
  {
    title: '01.04.2026',
    data: [
      {
        id: '6',
        type: 'promotion',
        title: 'Специальное предложение',
        description: 'Семейная скидка 10% на все виды лечения',
        time: '16:00',
        isRead: true,
      },
      {
        id: '7',
        type: 'message',
        title: 'Новое сообщение',
        description: 'Петров С.А.: Снимок получил, обсудим на приёме',
        time: '13:30',
        isRead: true,
      },
      {
        id: '8',
        type: 'appointment',
        title: 'Напоминание о приёме',
        description: 'Приём у Сидоровой Е.В. завтра в 11:00',
        time: '18:00',
        isRead: true,
      },
    ],
  },
];

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const [sections, setSections] = useState(MOCK_SECTIONS);

  const handleMarkAllRead = useCallback(() => {
    setSections((prev) =>
      prev.map((section) => ({
        ...section,
        data: section.data.map((item) => ({ ...item, isRead: true })),
      })),
    );
  }, []);

  const getSectionTitle = useCallback(
    (key: string) => {
      switch (key) {
        case 'today':
          return t('common.today', 'Сегодня');
        case 'yesterday':
          return t('common.yesterday', 'Вчера');
        default:
          return key;
      }
    },
    [t],
  );

  const renderNotification = useCallback(
    ({ item }: { item: NotificationItem }) => {
      const iconName = NOTIFICATION_ICONS[item.type];
      const iconColor = NOTIFICATION_COLORS[item.type];

      return (
        <View
          style={[
            styles.notificationItem,
            !item.isRead && styles.notificationItemUnread,
          ]}
        >
          {!item.isRead && <View style={styles.unreadDot} />}
          <View
            style={[
              styles.notificationIcon,
              { backgroundColor: iconColor + '15' },
            ]}
          >
            <Ionicons name={iconName} size={22} color={iconColor} />
          </View>
          <View style={styles.notificationContent}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>{item.title}</Text>
              <Text style={styles.notificationTime}>{item.time}</Text>
            </View>
            <Text style={styles.notificationDescription} numberOfLines={2}>
              {item.description}
            </Text>
          </View>
        </View>
      );
    },
    [],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: NotificationSection }) => (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionHeaderText}>
          {getSectionTitle(section.title)}
        </Text>
      </View>
    ),
    [getSectionTitle],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {t('notifications.title', 'Уведомления')}
        </Text>
        <Pressable onPress={handleMarkAllRead} style={styles.markReadButton}>
          <Text style={styles.markReadText}>
            {t('notifications.markAllRead', 'Прочитать все')}
          </Text>
        </Pressable>
      </View>

      <SectionList
        sections={sections}
        renderItem={renderNotification}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="notifications-off-outline"
              size={64}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyText}>
              {t('notifications.noNotifications', 'Нет уведомлений')}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  markReadButton: {
    padding: 8,
  },
  markReadText: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  listContent: {
    paddingBottom: 32,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionHeaderText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: Colors.white,
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    position: 'relative',
  },
  notificationItemUnread: {
    backgroundColor: Colors.infoLight,
  },
  unreadDot: {
    position: 'absolute',
    top: 18,
    left: 10,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  notificationIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    flex: 1,
    marginRight: 8,
  },
  notificationTime: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  notificationDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: 16,
  },
});
