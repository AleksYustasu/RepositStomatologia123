import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import type { Specialty } from '@/types/doctor';

interface SpecialtyItem {
  id: string;
  nameKey: string;
  icon: keyof typeof Ionicons.glyphMap;
  descriptionKey: string;
}

const SPECIALTIES: SpecialtyItem[] = [
  { id: '1', nameKey: 'appointment.specialty.therapy', icon: 'medical', descriptionKey: 'appointment.selectSpecialty' },
  { id: '2', nameKey: 'appointment.specialty.surgery', icon: 'cut', descriptionKey: 'appointment.selectSpecialty' },
  { id: '3', nameKey: 'appointment.specialty.orthodontics', icon: 'fitness', descriptionKey: 'appointment.selectSpecialty' },
  { id: '4', nameKey: 'appointment.specialty.implantology', icon: 'construct', descriptionKey: 'appointment.selectSpecialty' },
  { id: '5', nameKey: 'appointment.specialty.whitening', icon: 'sunny', descriptionKey: 'appointment.selectSpecialty' },
  { id: '6', nameKey: 'appointment.specialty.pediatric', icon: 'happy', descriptionKey: 'appointment.selectSpecialty' },
];

export default function StepSpecialization() {
  const { t } = useTranslation();
  const { selectedSpecialty, selectSpecialty } = useAppointment();

  const handleSelect = (item: SpecialtyItem) => {
    const specialty: Specialty = {
      id: item.id,
      name: t(item.nameKey),
      nameKey: item.nameKey,
      icon: item.icon,
      description: t(item.descriptionKey),
      doctorCount: 0,
    };
    selectSpecialty(specialty);
  };

  const renderItem = ({ item }: { item: SpecialtyItem }) => {
    const isSelected = selectedSpecialty?.id === item.id;

    return (
      <Pressable
        onPress={() => handleSelect(item)}
        style={[
          styles.card,
          isSelected && styles.cardSelected,
        ]}
      >
        <View style={[styles.iconContainer, isSelected && styles.iconContainerSelected]}>
          <Ionicons
            name={item.icon}
            size={28}
            color={isSelected ? Colors.white : Colors.primary}
          />
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {t(item.nameKey)}
        </Text>
        {isSelected && (
          <View style={styles.checkContainer}>
            <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>{t('appointment.selectSpecialty')}</Text>
      <FlatList
        data={SPECIALTIES}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.borderLight,
    ...Colors.cardShadow,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  iconContainerSelected: {
    backgroundColor: Colors.primary,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    textAlign: 'center',
  },
  checkContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
});
