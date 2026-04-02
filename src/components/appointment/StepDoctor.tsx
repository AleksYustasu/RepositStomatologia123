import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import Avatar from '@/components/ui/Avatar';
import AppointmentService from '@/services/appointment.service';
import { Formatters } from '@/utils/formatters';
import type { Doctor } from '@/types/doctor';

export default function StepDoctor() {
  const { t } = useTranslation();
  const { selectedSpecialty, selectedDoctor, selectDoctor } = useAppointment();
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadDoctors = async () => {
      setLoading(true);
      try {
        const data = await AppointmentService.getDoctors(
          selectedSpecialty?.id || '',
        );
        if (!cancelled) setDoctors(data);
      } catch {
        if (!cancelled) setDoctors([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadDoctors();
    return () => {
      cancelled = true;
    };
  }, [selectedSpecialty?.id]);

  const filteredDoctors = useMemo(() => {
    if (!searchQuery.trim()) return doctors;
    const query = searchQuery.toLowerCase();
    return doctors.filter(
      (d) =>
        d.firstName.toLowerCase().includes(query) ||
        d.lastName.toLowerCase().includes(query) ||
        d.specialtyName.toLowerCase().includes(query),
    );
  }, [doctors, searchQuery]);

  const renderStars = (rating: number) => {
    return (
      <View style={styles.starsRow}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Ionicons
            key={i}
            name={i < Math.round(rating) ? 'star' : 'star-outline'}
            size={14}
            color={i < Math.round(rating) ? Colors.star : Colors.starEmpty}
          />
        ))}
        <Text style={styles.ratingText}>{Formatters.formatRating(rating)}</Text>
      </View>
    );
  };

  const renderDoctor = ({ item }: { item: Doctor }) => {
    const isSelected = selectedDoctor?.id === item.id;
    const fullName = `${item.lastName} ${item.firstName}`;

    return (
      <Pressable
        onPress={() => selectDoctor(item)}
        style={[styles.doctorCard, isSelected && styles.doctorCardSelected]}
      >
        <Avatar
          uri={item.avatarUrl}
          name={fullName}
          size="lg"
        />
        <View style={styles.doctorInfo}>
          <Text style={styles.doctorName} numberOfLines={1}>
            {fullName}
          </Text>
          <Text style={styles.doctorSpecialty} numberOfLines={1}>
            {item.specialtyName}
          </Text>
          {renderStars(item.rating)}
          <Text style={styles.experienceText}>
            {t('doctor.experienceYears', { years: Formatters.formatExperience(item.experienceYears) })}
          </Text>
          {item.nearestSlot && (
            <Text style={styles.slotText}>
              {t('doctor.nearestSlot')}: {Formatters.formatDateTime(item.nearestSlot)}
            </Text>
          )}
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
        )}
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.textTertiary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder={t('common.search')}
          placeholderTextColor={Colors.textTertiary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      <FlatList
        data={filteredDoctors}
        renderItem={renderDoctor}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={48} color={Colors.textTertiary} />
            <Text style={styles.emptyText}>
              {loading ? t('common.loading') : t('common.noData')}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 44,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    color: Colors.text,
  },
  listContent: {
    paddingBottom: 20,
    gap: 12,
  },
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    ...Colors.cardShadow,
  },
  doctorCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  doctorInfo: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  doctorName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 2,
  },
  doctorSpecialty: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    gap: 1,
  },
  ratingText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginLeft: 6,
  },
  experienceText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  slotText: {
    fontSize: FontSize.sm,
    color: Colors.secondary,
    fontWeight: FontWeight.medium,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: FontSize.md,
    color: Colors.textTertiary,
  },
});
