import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { Formatters } from '@/utils/formatters';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import type { Promotion } from '@/types/promotion';

interface PromotionCardProps {
  promotion: Promotion;
  onPress?: () => void;
  compact?: boolean;
}

export default function PromotionCard({
  promotion,
  onPress,
  compact = false,
}: PromotionCardProps) {
  const { t } = useTranslation();

  return (
    <Card
      onPress={onPress}
      style={[styles.card, compact && styles.cardCompact]}
      padding={0}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: promotion.imageUrl }}
          style={[styles.image, compact && styles.imageCompact]}
          resizeMode="cover"
        />
        {promotion.discountPercent && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              {t('promotions.discountPercent', { percent: promotion.discountPercent })}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={compact ? 1 : 2}>
          {promotion.title}
        </Text>
        <Text style={styles.description} numberOfLines={2}>
          {promotion.description}
        </Text>
        <Text style={styles.validUntil}>
          {t('promotions.validUntil', {
            date: Formatters.formatDate(promotion.validUntil, 'long'),
          })}
        </Text>
        {!compact && (
          <Button
            title={t('promotions.bookWithPromotion')}
            onPress={onPress || (() => {})}
            size="sm"
            style={styles.button}
            fullWidth
          />
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  cardCompact: {
    width: 260,
    marginRight: 12,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 160,
  },
  imageCompact: {
    height: 120,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: Colors.error,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  discountText: {
    color: Colors.white,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  content: {
    padding: 14,
  },
  title: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 4,
  },
  description: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  validUntil: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    marginBottom: 12,
  },
  button: {
    marginTop: 4,
  },
});
