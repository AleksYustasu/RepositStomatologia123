import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import { Formatters } from '@/utils/formatters';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';

export default function StepConfirmation() {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    selectedDoctor,
    selectedService,
    selectedDate,
    selectedTimeSlot,
    isLoading,
    confirmBooking,
    resetWizard,
  } = useAppointment();

  const [promoCode, setPromoCode] = useState('');
  const [discount, setDiscount] = useState(0);

  const doctorFullName = selectedDoctor
    ? `${selectedDoctor.lastName} ${selectedDoctor.firstName}`
    : '';

  const servicePrice = selectedService?.discountPrice || selectedService?.price || 0;
  const totalCost = Math.max(0, servicePrice - discount);

  const handleApplyPromo = useCallback(() => {
    if (promoCode.trim().length >= 4) {
      setDiscount(Math.round(servicePrice * 0.1));
    }
  }, [promoCode, servicePrice]);

  const handleConfirm = useCallback(async () => {
    try {
      await confirmBooking({
        promoCode: promoCode || undefined,
        payFromDeposit: false,
      });
      Alert.alert(t('common.success'), t('appointment.bookingSuccess'), [
        {
          text: t('common.done'),
          onPress: () => {
            resetWizard();
            router.replace('/(tabs)/appointments');
          },
        },
      ]);
    } catch {
      Alert.alert(t('common.error'), t('appointment.bookingFailed'));
    }
  }, [confirmBooking, promoCode, resetWizard, router, t]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.summaryCard}>
        <View style={styles.doctorRow}>
          <Avatar
            uri={selectedDoctor?.avatarUrl}
            name={doctorFullName}
            size="lg"
          />
          <View style={styles.doctorInfo}>
            <Text style={styles.doctorName}>{doctorFullName}</Text>
            <Text style={styles.doctorSpecialty}>
              {selectedDoctor?.specialtyName}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('appointment.step3Title')}</Text>
          <Text style={styles.infoValue} numberOfLines={1}>
            {selectedService?.name}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('appointment.step4Title')}</Text>
          <Text style={styles.infoValue}>
            {selectedDate ? Formatters.formatDate(selectedDate, 'long') : ''}
            {selectedTimeSlot ? `, ${selectedTimeSlot.startTime.substring(0, 5)}` : ''}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>{t('appointment.step3Title')}</Text>
          <Text style={styles.infoValue}>
            {Formatters.formatCurrency(servicePrice)}
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.promoRow}>
          <View style={styles.promoInput}>
            <Input
              placeholder={t('appointment.promoCode')}
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
            />
          </View>
          <Button
            title={t('appointment.applyPromo')}
            onPress={handleApplyPromo}
            variant="outline"
            size="sm"
            style={styles.promoButton}
          />
        </View>

        {discount > 0 && (
          <View style={styles.infoRow}>
            <Text style={styles.discountLabel}>{t('appointment.discount')}</Text>
            <Text style={styles.discountValue}>
              -{Formatters.formatCurrency(discount)}
            </Text>
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('appointment.totalCost')}</Text>
          <Text style={styles.totalValue}>
            {Formatters.formatCurrency(totalCost)}
          </Text>
        </View>
      </Card>

      <Button
        title={t('appointment.confirmBooking')}
        onPress={handleConfirm}
        size="lg"
        fullWidth
        loading={isLoading}
        style={styles.confirmButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  summaryCard: {
    marginBottom: 24,
    padding: 20,
  },
  doctorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorInfo: {
    marginLeft: 14,
    flex: 1,
  },
  doctorName: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.borderLight,
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.text,
    flex: 1,
    textAlign: 'right',
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  promoInput: {
    flex: 1,
  },
  promoButton: {
    marginTop: 26,
  },
  discountLabel: {
    fontSize: FontSize.md,
    color: Colors.secondary,
  },
  discountValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.secondary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  totalValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.extrabold,
    color: Colors.primary,
  },
  confirmButton: {
    marginBottom: 32,
  },
});
