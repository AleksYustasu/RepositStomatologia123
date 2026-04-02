import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SectionList, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import { Formatters } from '@/utils/formatters';
import AppointmentService from '@/services/appointment.service';
import type { Service } from '@/types/service';
import type { ServiceCategory } from '@/types/service';

interface SectionData {
  title: string;
  data: Service[];
}

export default function StepService() {
  const { t } = useTranslation();
  const { selectedDoctor, selectedService, selectService } = useAppointment();
  const [sections, setSections] = useState<SectionData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadServices = async () => {
      setLoading(true);
      try {
        const services: Service[] = await AppointmentService.getServices(
          selectedDoctor?.id || '',
        );
        if (!cancelled) {
          const grouped: Record<string, Service[]> = {};
          services.forEach((svc) => {
            const key = svc.categoryName || 'Other';
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(svc);
          });
          const sectionData: SectionData[] = Object.entries(grouped).map(
            ([title, data]) => ({ title, data }),
          );
          setSections(sectionData);
        }
      } catch {
        if (!cancelled) setSections([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadServices();
    return () => {
      cancelled = true;
    };
  }, [selectedDoctor?.id]);

  const renderServiceItem = ({ item }: { item: Service }) => {
    const isSelected = selectedService?.id === item.id;
    const priceDisplay = item.discountPrice
      ? Formatters.formatCurrency(item.discountPrice)
      : Formatters.formatCurrency(item.price);

    return (
      <Pressable
        onPress={() => selectService(item)}
        style={[styles.serviceItem, isSelected && styles.serviceItemSelected]}
      >
        <View style={styles.serviceInfo}>
          <Text style={styles.serviceName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.serviceDescription} numberOfLines={2}>
            {item.description}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.servicePrice}>{priceDisplay}</Text>
            {item.discountPrice && (
              <Text style={styles.originalPrice}>
                {Formatters.formatCurrency(item.price)}
              </Text>
            )}
            <Text style={styles.duration}>
              {Formatters.formatDuration(item.duration)}
            </Text>
          </View>
        </View>
        {isSelected && (
          <Ionicons name="checkmark-circle" size={24} color={Colors.primary} />
        )}
      </Pressable>
    );
  };

  const renderSectionHeader = ({ section }: { section: SectionData }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>{t('appointment.selectService')}</Text>
      <SectionList
        sections={sections}
        renderItem={renderServiceItem}
        renderSectionHeader={renderSectionHeader}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="list-outline" size={48} color={Colors.textTertiary} />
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
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  sectionHeader: {
    paddingVertical: 8,
    backgroundColor: Colors.background,
  },
  sectionTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  serviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: Colors.borderLight,
    ...Colors.cardShadow,
  },
  serviceItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primarySurface,
  },
  serviceInfo: {
    flex: 1,
    marginRight: 8,
  },
  serviceName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    color: Colors.text,
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 8,
    lineHeight: 18,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  servicePrice: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  originalPrice: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  duration: {
    fontSize: FontSize.sm,
    color: Colors.textTertiary,
    marginLeft: 'auto',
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
