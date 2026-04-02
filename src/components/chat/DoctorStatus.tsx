import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import type { DoctorStatus as DoctorStatusType } from '@/types/doctor';

interface DoctorStatusProps {
  status: DoctorStatusType;
}

const statusColors: Record<DoctorStatusType, string> = {
  online: Colors.statusOnline,
  busy: Colors.statusBusy,
  offline: Colors.statusOffline,
};

const statusKeys: Record<DoctorStatusType, string> = {
  online: 'consultation.doctorOnline',
  busy: 'consultation.doctorBusy',
  offline: 'consultation.doctorOffline',
};

export default function DoctorStatus({ status }: DoctorStatusProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={[styles.dot, { backgroundColor: statusColors[status] }]} />
      <Text style={[styles.text, { color: statusColors[status] }]}>
        {t(statusKeys[status])}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  text: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
});
