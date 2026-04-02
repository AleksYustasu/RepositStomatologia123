import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import Card from '@/components/ui/Card';

type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled';

interface MockAppointment {
  id: string;
  doctorName: string;
  serviceName: string;
  date: string;
  dayNumber: string;
  monthShort: string;
  time: string;
  status: AppointmentStatus;
}

const MOCK_UPCOMING: MockAppointment[] = [
  {
    id: '1',
    doctorName: 'Иванова М.П.',
    serviceName: 'Профессиональная чистка',
    date: '2026-04-15',
    dayNumber: '15',
    monthShort: 'апр',
    time: '10:00',
    status: 'confirmed',
  },
  {
    id: '2',
    doctorName: 'Петров С.А.',
    serviceName: 'Консультация ортодонта',
    date: '2026-04-20',
    dayNumber: '20',
    monthShort: 'апр',
    time: '14:30',
    status: 'pending',
  },
  {
    id: '3',
    doctorName: 'Сидорова Е.В.',
    serviceName: 'Лечение кариеса',
    date: '2026-04-25',
    dayNumber: '25',
    monthShort: 'апр',
    time: '11:00',
    status: 'confirmed',
  },
];

const MOCK_PAST: MockAppointment[] = [
  {
    id: '4',
    doctorName: 'Иванова М.П.',
    serviceName: 'Отбеливание зубов',
    date: '2026-03-10',
    dayNumber: '10',
    monthShort: 'мар',
    time: '09:00',
    status: 'confirmed',
  },
  {
    id: '5',
    doctorName: 'Козлов И.Н.',
    serviceName: 'Удаление зуба мудрости',
    date: '2026-02-28',
    dayNumber: '28',
    monthShort: 'фев',
    time: '16:00',
    status: 'cancelled',
  },
];

const STATUS_COLORS: Record<AppointmentStatus, string> = {
  confirmed: Colors.success,
  pending: Colors.warning,
  cancelled: Colors.error,
};

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  confirmed: 'confirmed',
  pending: 'pending',
  cancelled: 'cancelled',
};

export default function AppointmentsScreen() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const data = activeTab === 'upcoming' ? MOCK_UPCOMING : MOCK_PAST;

  const getStatusLabel = useCallback(
    (status: AppointmentStatus): string => {
      switch (status) {
        case 'confirmed':
          return t('common.confirm', 'Подтверждён');
        case 'pending':
          return t('common.loading', 'Ожидает');
        case 'cancelled':
          return t('common.cancel', 'Отменён');
        default:
          return status;
      }
    },
    [t],
  );

  const renderAppointment = useCallback(
    ({ item }: { item: MockAppointment }) => (
      <Card style={styles.appointmentCard}>
        <View style={styles.appointmentRow}>
          <View style={styles.dateBlock}>
            <Text style={styles.dateDay}>{item.dayNumber}</Text>
            <Text style={styles.dateMonth}>{item.monthShort}</Text>
          </View>
          <View style={styles.appointmentCenter}>
            <Text style={styles.appointmentTime}>{item.time}</Text>
            <Text style={styles.appointmentDoctor}>{item.doctorName}</Text>
            <Text style={styles.appointmentService}>{item.serviceName}</Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: STATUS_COLORS[item.status] + '20' },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                { color: STATUS_COLORS[item.status] },
              ]}
            >
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
      </Card>
    ),
    [getStatusLabel],
  );

  const renderEmpty = useCallback(
    () => (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="calendar-outline"
          size={64}
          color={Colors.textTertiary}
        />
        <Text style={styles.emptyText}>
          {t('appointment.noAppointments', 'У вас пока нет записей')}
        </Text>
      </View>
    ),
    [t],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {t('appointment.title', 'Запись на приём')}
        </Text>
      </View>

      <View style={styles.segmentContainer}>
        <Pressable
          style={[
            styles.segmentButton,
            activeTab === 'upcoming' && styles.segmentButtonActive,
          ]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text
            style={[
              styles.segmentText,
              activeTab === 'upcoming' && styles.segmentTextActive,
            ]}
          >
            {t('appointment.upcoming', 'Предстоящие')}
          </Text>
        </Pressable>
        <Pressable
          style={[
            styles.segmentButton,
            activeTab === 'past' && styles.segmentButtonActive,
          ]}
          onPress={() => setActiveTab('past')}
        >
          <Text
            style={[
              styles.segmentText,
              activeTab === 'past' && styles.segmentTextActive,
            ]}
          >
            {t('appointment.past', 'Прошедшие')}
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={data}
        renderItem={renderAppointment}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmpty}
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  segmentContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  segmentButtonActive: {
    backgroundColor: Colors.white,
    ...Colors.cardShadow,
  },
  segmentText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  appointmentCard: {
    marginBottom: 12,
  },
  appointmentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateBlock: {
    width: 50,
    alignItems: 'center',
    marginRight: 14,
  },
  dateDay: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  dateMonth: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textTransform: 'lowercase',
  },
  appointmentCenter: {
    flex: 1,
  },
  appointmentTime: {
    fontSize: FontSize.sm,
    color: Colors.primary,
    fontWeight: FontWeight.semibold,
    marginBottom: 2,
  },
  appointmentDoctor: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  appointmentService: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginLeft: 8,
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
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
