import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import PromotionCard from '@/components/promotions/PromotionCard';
import { useAuthStore } from '@/store/useAuthStore';
import type { Promotion } from '@/types/promotion';

const MOCK_NEXT_APPOINTMENT = {
  id: '1',
  doctorName: 'Иванова Мария Петровна',
  serviceName: 'Профессиональная чистка',
  date: '15 апреля',
  time: '10:00',
};

const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: '1',
    title: 'Отбеливание зубов со скидкой 30%',
    description: 'Профессиональное отбеливание зубов по акционной цене до конца месяца',
    imageUrl: 'https://picsum.photos/seed/dental1/400/200',
    discountPercent: 30,
    validUntil: '2026-04-30',
    category: 'whitening',
  },
  {
    id: '2',
    title: 'Бесплатная консультация ортодонта',
    description: 'Запишитесь на бесплатную консультацию по установке брекетов',
    imageUrl: 'https://picsum.photos/seed/dental2/400/200',
    discountPercent: 100,
    validUntil: '2026-05-15',
    category: 'braces',
  },
  {
    id: '3',
    title: 'Профессиональная чистка за 2500 руб',
    description: 'Ультразвуковая чистка зубов по специальной цене',
    imageUrl: 'https://picsum.photos/seed/dental3/400/200',
    discountPercent: 20,
    validUntil: '2026-04-20',
    category: 'cleaning',
  },
] as any;

interface QuickAction {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  labelKey: string;
  labelFallback: string;
  color: string;
  route: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    id: 'book',
    icon: 'add-circle',
    labelKey: 'home.bookAppointment',
    labelFallback: 'Записаться',
    color: Colors.primary,
    route: '/appointment/1',
  },
  {
    id: 'appointments',
    icon: 'calendar-outline',
    labelKey: 'home.myAppointments',
    labelFallback: 'Мои записи',
    color: Colors.secondary,
    route: '/(tabs)/appointments',
  },
  {
    id: 'promotions',
    icon: 'pricetag-outline',
    labelKey: 'home.promotions',
    labelFallback: 'Акции',
    color: Colors.accent,
    route: '/(tabs)/promotions',
  },
  {
    id: 'consultation',
    icon: 'chatbubbles-outline',
    labelKey: 'home.consultation',
    labelFallback: 'Консультация',
    color: Colors.info,
    route: '/(tabs)/consultations',
  },
];

export default function HomeScreen() {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const userName = user?.firstName || t('common.appName', 'DentalClinic');

  const renderPromotionItem = ({ item }: { item: Promotion }) => (
    <PromotionCard
      promotion={item}
      compact
      onPress={() => router.push('/(tabs)/promotions')}
    />
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>
              {t('home.greeting', { name: userName, defaultValue: 'Здравствуйте, {{name}}!' })}
            </Text>
          </View>
          <Pressable
            style={styles.notificationButton}
            onPress={() => router.push('/notifications')}
          >
            <Ionicons name="notifications-outline" size={24} color={Colors.text} />
            <View style={styles.notificationBadge} />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>
          {t('home.nextAppointment', 'Ближайшая запись')}
        </Text>
        <Card style={styles.appointmentCard}>
          <View style={styles.appointmentRow}>
            <View style={styles.appointmentIconContainer}>
              <Ionicons name="calendar" size={24} color={Colors.primary} />
            </View>
            <View style={styles.appointmentInfo}>
              <Text style={styles.appointmentDoctor}>
                {MOCK_NEXT_APPOINTMENT.doctorName}
              </Text>
              <Text style={styles.appointmentService}>
                {MOCK_NEXT_APPOINTMENT.serviceName}
              </Text>
              <Text style={styles.appointmentDateTime}>
                {MOCK_NEXT_APPOINTMENT.date} {t('common.today', 'в')} {MOCK_NEXT_APPOINTMENT.time}
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>
            {t('home.balance', 'Баланс депозита')}
          </Text>
          <Text style={styles.balanceAmount}>
            {'\u20BD'} 15,000
          </Text>
          <Button
            title={t('deposit.topUp', 'Пополнить')}
            onPress={() => router.push('/deposit')}
            variant="outline"
            size="sm"
            style={styles.topUpButton}
          />
        </Card>

        <Text style={styles.sectionTitle}>
          {t('home.quickActions', 'Быстрые действия')}
        </Text>
        <View style={styles.quickActionsGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Pressable
              key={action.id}
              style={styles.quickActionItem}
              onPress={() => router.push(action.route as any)}
            >
              <Card style={styles.quickActionCard}>
                <View
                  style={[
                    styles.quickActionIconBg,
                    { backgroundColor: action.color + '15' },
                  ]}
                >
                  <Ionicons name={action.icon} size={28} color={action.color} />
                </View>
                <Text style={styles.quickActionLabel} numberOfLines={2}>
                  {t(action.labelKey, action.labelFallback)}
                </Text>
              </Card>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {t('home.currentPromotions', 'Текущие акции')}
          </Text>
          <Pressable onPress={() => router.push('/(tabs)/promotions')}>
            <Text style={styles.seeAllText}>
              {t('common.done', 'Все')}
            </Text>
          </Pressable>
        </View>
        <FlatList
          data={MOCK_PROMOTIONS}
          renderItem={renderPromotionItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.promotionsList}
        />

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  scrollContent: {
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    paddingTop: 8,
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...Colors.cardShadow,
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: 20,
    marginBottom: 0,
  },
  seeAllText: {
    fontSize: FontSize.md,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  appointmentCard: {
    marginHorizontal: 20,
    marginBottom: 16,
  },
  appointmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primarySurface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  appointmentInfo: {
    flex: 1,
  },
  appointmentDoctor: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  appointmentService: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: 2,
  },
  appointmentDateTime: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  balanceCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: Colors.primarySurface,
  },
  balanceLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 12,
  },
  topUpButton: {
    alignSelf: 'flex-start',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    marginBottom: 20,
  },
  quickActionItem: {
    width: '50%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  quickActionCard: {
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  quickActionIconBg: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    textAlign: 'center',
  },
  promotionsList: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  bottomSpacer: {
    height: 100,
  },
});
