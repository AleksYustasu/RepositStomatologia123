import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import PromotionCard from '@/components/promotions/PromotionCard';
import type { Promotion } from '@/types/promotion';

const FILTER_KEYS = [
  { key: 'all', labelKey: 'promotions.all', labelFallback: 'Все' },
  { key: 'whitening', labelKey: 'promotions.whitening', labelFallback: 'Отбеливание' },
  { key: 'braces', labelKey: 'promotions.braces', labelFallback: 'Брекеты' },
  { key: 'implants', labelKey: 'promotions.implants', labelFallback: 'Импланты' },
  { key: 'cleaning', labelKey: 'promotions.cleaning', labelFallback: 'Чистка' },
];

const MOCK_PROMOTIONS: Promotion[] = [
  {
    id: '1',
    title: 'Отбеливание зубов со скидкой 30%',
    description: 'Профессиональное отбеливание зубов по акционной цене. Используем передовые технологии для яркой улыбки.',
    imageUrl: 'https://picsum.photos/seed/promo1/400/200',
    discountPercent: 30,
    validUntil: '2026-04-30',
    category: 'whitening',
  },
  {
    id: '2',
    title: 'Бесплатная консультация ортодонта',
    description: 'Запишитесь на бесплатную консультацию по установке брекетов или элайнеров.',
    imageUrl: 'https://picsum.photos/seed/promo2/400/200',
    discountPercent: 100,
    validUntil: '2026-05-15',
    category: 'braces',
  },
  {
    id: '3',
    title: 'Профессиональная чистка за 2500 руб',
    description: 'Ультразвуковая чистка зубов + Air Flow по специальной цене.',
    imageUrl: 'https://picsum.photos/seed/promo3/400/200',
    discountPercent: 20,
    validUntil: '2026-04-20',
    category: 'cleaning',
  },
  {
    id: '4',
    title: 'Имплантация под ключ от 35 000 руб',
    description: 'Полный комплекс имплантации: диагностика, установка импланта и коронки.',
    imageUrl: 'https://picsum.photos/seed/promo4/400/200',
    discountPercent: 15,
    validUntil: '2026-06-01',
    category: 'implants',
  },
  {
    id: '5',
    title: 'Семейная скидка 10%',
    description: 'Приведите семью и получите скидку 10% на все виды лечения.',
    imageUrl: 'https://picsum.photos/seed/promo5/400/200',
    discountPercent: 10,
    validUntil: '2026-05-31',
    category: 'general',
  },
] as any;

export default function PromotionsScreen() {
  const { t } = useTranslation();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredPromotions =
    selectedFilter === 'all'
      ? MOCK_PROMOTIONS
      : MOCK_PROMOTIONS.filter((p: any) => p.category === selectedFilter);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderPromotion = useCallback(
    ({ item }: { item: Promotion }) => (
      <View style={styles.promotionItem}>
        <PromotionCard
          promotion={item}
          onPress={() => router.push('/appointment/1')}
        />
      </View>
    ),
    [],
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('promotions.title', 'Акции')}</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
        style={styles.filtersScroll}
      >
        {FILTER_KEYS.map((filter) => (
          <Pressable
            key={filter.key}
            style={[
              styles.filterChip,
              selectedFilter === filter.key
                ? styles.filterChipActive
                : styles.filterChipInactive,
            ]}
            onPress={() => setSelectedFilter(filter.key)}
          >
            <Text
              style={[
                styles.filterChipText,
                selectedFilter === filter.key
                  ? styles.filterChipTextActive
                  : styles.filterChipTextInactive,
              ]}
            >
              {t(filter.labelKey, filter.labelFallback)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <FlatList
        data={filteredPromotions}
        renderItem={renderPromotion}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {t('promotions.noPromotions', 'Сейчас нет активных акций')}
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  filtersScroll: {
    maxHeight: 48,
    marginBottom: 8,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    gap: 8,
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
    fontSize: FontSize.md,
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
    paddingTop: 8,
    paddingBottom: 100,
  },
  promotionItem: {
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
