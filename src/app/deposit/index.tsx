import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import Button from '@/components/ui/Button';

type TransactionType = 'topup' | 'payment';
type FilterType = 'all' | 'topup' | 'payment';

interface Transaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  date: string;
}

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    type: 'topup',
    description: 'Пополнение с карты *4589',
    amount: 10000,
    date: '02.04.2026',
  },
  {
    id: '2',
    type: 'payment',
    description: 'Профессиональная чистка',
    amount: -3500,
    date: '01.04.2026',
  },
  {
    id: '3',
    type: 'topup',
    description: 'Пополнение с карты *4589',
    amount: 5000,
    date: '28.03.2026',
  },
  {
    id: '4',
    type: 'payment',
    description: 'Консультация ортодонта',
    amount: -2000,
    date: '25.03.2026',
  },
  {
    id: '5',
    type: 'payment',
    description: 'Лечение кариеса',
    amount: -4500,
    date: '20.03.2026',
  },
  {
    id: '6',
    type: 'topup',
    description: 'Пополнение через Apple Pay',
    amount: 10000,
    date: '15.03.2026',
  },
];

const FILTER_OPTIONS: { key: FilterType; labelKey: string; labelFallback: string }[] = [
  { key: 'all', labelKey: 'promotions.all', labelFallback: 'Все' },
  { key: 'topup', labelKey: 'deposit.topUp', labelFallback: 'Пополнение' },
  { key: 'payment', labelKey: 'deposit.title', labelFallback: 'Списание' },
];

export default function DepositScreen() {
  const { t } = useTranslation();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTransactions =
    filter === 'all'
      ? MOCK_TRANSACTIONS
      : MOCK_TRANSACTIONS.filter((tx) => tx.type === filter);

  const handleTopUp = useCallback(() => {
    Alert.alert(
      t('deposit.topUp', 'Пополнить'),
      t('deposit.enterAmount', 'Введите сумму пополнения'),
      [
        { text: t('common.cancel', 'Отмена'), style: 'cancel' },
        {
          text: t('common.confirm', 'Подтвердить'),
          onPress: () => {
            Alert.alert(
              t('common.success', 'Успешно'),
              t('deposit.topUpSuccess', 'Депозит успешно пополнен'),
            );
          },
        },
      ],
    );
  }, [t]);

  const renderTransaction = useCallback(
    ({ item }: { item: Transaction }) => {
      const isTopup = item.type === 'topup';
      return (
        <View style={styles.transactionItem}>
          <View
            style={[
              styles.transactionIcon,
              {
                backgroundColor: isTopup
                  ? Colors.successLight
                  : Colors.errorLight,
              },
            ]}
          >
            <Ionicons
              name={isTopup ? 'arrow-up' : 'arrow-down'}
              size={20}
              color={isTopup ? Colors.success : Colors.error}
            />
          </View>
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionDescription}>
              {item.description}
            </Text>
            <Text style={styles.transactionDate}>{item.date}</Text>
          </View>
          <Text
            style={[
              styles.transactionAmount,
              { color: isTopup ? Colors.success : Colors.error },
            ]}
          >
            {isTopup ? '+' : ''}{item.amount.toLocaleString('ru-RU')} {'\u20BD'}
          </Text>
        </View>
      );
    },
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {t('deposit.title', 'Депозит')}
        </Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>
          {t('deposit.balance', 'Текущий баланс')}
        </Text>
        <Text style={styles.balanceAmount}>
          {'\u20BD'} 15,000
        </Text>
        <Button
          title={t('deposit.topUp', 'Пополнить')}
          onPress={handleTopUp}
          variant="secondary"
          size="md"
          style={styles.topUpButton}
          iconLeft="add-circle-outline"
        />
      </View>

      <View style={styles.historySection}>
        <Text style={styles.historyTitle}>
          {t('deposit.history', 'История операций')}
        </Text>

        <View style={styles.filtersRow}>
          {FILTER_OPTIONS.map((option) => (
            <Pressable
              key={option.key}
              style={[
                styles.filterChip,
                filter === option.key
                  ? styles.filterChipActive
                  : styles.filterChipInactive,
              ]}
              onPress={() => setFilter(option.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  filter === option.key
                    ? styles.filterChipTextActive
                    : styles.filterChipTextInactive,
                ]}
              >
                {t(option.labelKey, option.labelFallback)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlatList
        data={filteredTransactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name="receipt-outline"
              size={64}
              color={Colors.textTertiary}
            />
            <Text style={styles.emptyText}>
              {t('deposit.noTransactions', 'Нет операций')}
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
    paddingHorizontal: 16,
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
  balanceCard: {
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
    backgroundColor: Colors.primary,
    borderRadius: 20,
    padding: 24,
    ...Colors.cardShadowLarge,
  },
  balanceLabel: {
    fontSize: FontSize.md,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  balanceAmount: {
    fontSize: FontSize['5xl'],
    fontWeight: FontWeight.bold,
    color: Colors.white,
    marginBottom: 16,
  },
  topUpButton: {
    alignSelf: 'flex-start',
  },
  historySection: {
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  historyTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 12,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterChipInactive: {
    backgroundColor: Colors.white,
    borderColor: Colors.border,
  },
  filterChipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  filterChipTextActive: {
    color: Colors.white,
  },
  filterChipTextInactive: {
    color: Colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    ...Colors.cardShadow,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    marginBottom: 2,
  },
  transactionDate: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
  },
  transactionAmount: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    marginLeft: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginTop: 16,
  },
});
