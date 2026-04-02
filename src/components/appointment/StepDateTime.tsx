import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import AppointmentService from '@/services/appointment.service';
import type { TimeSlot, DoctorSchedule } from '@/types/doctor';

const WEEKDAYS_RU = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const WEEKDAYS_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function formatMonthYear(year: number, month: number, lang: string): string {
  const date = new Date(year, month, 1);
  const locale =
    lang === 'ru'
      ? 'ru-RU'
      : lang === 'en'
        ? 'en-US'
        : lang === 'zh-Hans'
          ? 'zh-CN'
          : lang === 'zh-Hant'
            ? 'zh-TW'
            : lang === 'ar'
              ? 'ar-SA'
              : 'ru-RU';
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
  } catch {
    return `${month + 1}/${year}`;
  }
}

export default function StepDateTime() {
  const { t, i18n } = useTranslation();
  const { selectedDoctor, selectedDate, selectedTimeSlot, selectDate, selectTimeSlot } =
    useAppointment();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const lang = i18n.language;
  const weekdays = lang === 'en' ? WEEKDAYS_EN : WEEKDAYS_RU;

  useEffect(() => {
    let cancelled = false;
    const loadSchedule = async () => {
      try {
        const daysInMonth = getDaysInMonth(viewYear, viewMonth);
        const dates = new Set<string>();
        for (let d = 1; d <= daysInMonth; d++) {
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          if (dateStr < todayStr) continue;
          try {
            const resp = await AppointmentService.getAvailableSlots(
              selectedDoctor?.id || '',
              dateStr,
            );
            if (resp.slots.some((s) => s.isAvailable)) {
              dates.add(dateStr);
            }
          } catch {
            // skip unavailable dates
          }
        }
        if (!cancelled) {
          setAvailableDates(dates);
        }
      } catch {
        if (!cancelled) setAvailableDates(new Set());
      }
    };
    loadSchedule();
    return () => {
      cancelled = true;
    };
  }, [selectedDoctor?.id, viewYear, viewMonth]);

  useEffect(() => {
    if (!selectedDate) {
      setTimeSlots([]);
      return;
    }
    let cancelled = false;
    const loadSlots = async () => {
      setLoadingSlots(true);
      try {
        const resp = await AppointmentService.getAvailableSlots(
          selectedDoctor?.id || '',
          selectedDate,
        );
        if (!cancelled) setTimeSlots(resp.slots);
      } catch {
        if (!cancelled) setTimeSlots([]);
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    };
    loadSlots();
    return () => {
      cancelled = true;
    };
  }, [selectedDoctor?.id, selectedDate]);

  const goToPreviousMonth = useCallback(() => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  }, [viewMonth, viewYear]);

  const goToNextMonth = useCallback(() => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  }, [viewMonth, viewYear]);

  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfWeek(viewYear, viewMonth);
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handleDateSelect = (day: number) => {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    selectDate(dateStr);
  };

  const formatSlotTime = (time: string) => {
    try {
      return time.substring(0, 5);
    } catch {
      return time;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.subtitle}>{t('appointment.selectDate')}</Text>

      <View style={styles.calendarContainer}>
        <View style={styles.monthHeader}>
          <Pressable onPress={goToPreviousMonth} disabled={!canGoPrev}>
            <Ionicons
              name="chevron-back"
              size={24}
              color={canGoPrev ? Colors.text : Colors.textTertiary}
            />
          </Pressable>
          <Text style={styles.monthTitle}>
            {formatMonthYear(viewYear, viewMonth, lang)}
          </Text>
          <Pressable onPress={goToNextMonth}>
            <Ionicons name="chevron-forward" size={24} color={Colors.text} />
          </Pressable>
        </View>

        <View style={styles.weekdayRow}>
          {weekdays.map((wd) => (
            <Text key={wd} style={styles.weekdayText}>
              {wd}
            </Text>
          ))}
        </View>

        <View style={styles.daysGrid}>
          {calendarDays.map((day, index) => {
            if (day === null) {
              return <View key={`empty-${index}`} style={styles.dayCell} />;
            }

            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isPast = dateStr < todayStr;
            const isAvailable = availableDates.has(dateStr);
            const isSelected = selectedDate === dateStr;
            const isToday = dateStr === todayStr;

            return (
              <Pressable
                key={dateStr}
                onPress={() => !isPast && isAvailable && handleDateSelect(day)}
                disabled={isPast || !isAvailable}
                style={[
                  styles.dayCell,
                  isAvailable && !isPast && styles.dayCellAvailable,
                  isSelected && styles.dayCellSelected,
                  isToday && !isSelected && styles.dayCellToday,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    isPast && styles.dayTextPast,
                    isAvailable && !isPast && styles.dayTextAvailable,
                    isSelected && styles.dayTextSelected,
                  ]}
                >
                  {day}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {selectedDate && (
        <View style={styles.timeSlotsContainer}>
          <Text style={styles.timeSlotsTitle}>{t('appointment.selectTime')}</Text>
          {loadingSlots ? (
            <Text style={styles.loadingText}>{t('common.loading')}</Text>
          ) : timeSlots.length === 0 ? (
            <Text style={styles.noSlotsText}>{t('doctor.noAvailableSlots')}</Text>
          ) : (
            <View style={styles.timeSlotsGrid}>
              {timeSlots.map((slot) => {
                const isSelected = selectedTimeSlot?.id === slot.id;
                return (
                  <Pressable
                    key={slot.id}
                    onPress={() => slot.isAvailable && selectTimeSlot(slot)}
                    disabled={!slot.isAvailable}
                    style={[
                      styles.timeSlot,
                      slot.isAvailable ? styles.timeSlotAvailable : styles.timeSlotTaken,
                      isSelected && styles.timeSlotSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeSlotText,
                        !slot.isAvailable && styles.timeSlotTextTaken,
                        isSelected && styles.timeSlotTextSelected,
                      ]}
                    >
                      {formatSlotTime(slot.startTime)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      )}
    </ScrollView>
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
  calendarContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    ...Colors.cardShadow,
    marginBottom: 20,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    textTransform: 'capitalize',
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayText: {
    flex: 1,
    textAlign: 'center',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textTertiary,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  dayCellAvailable: {
    backgroundColor: Colors.primarySurface,
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
  },
  dayCellToday: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  dayText: {
    fontSize: FontSize.md,
    color: Colors.textTertiary,
  },
  dayTextPast: {
    color: Colors.borderLight,
  },
  dayTextAvailable: {
    color: Colors.primary,
    fontWeight: FontWeight.medium,
  },
  dayTextSelected: {
    color: Colors.white,
    fontWeight: FontWeight.bold,
  },
  timeSlotsContainer: {
    marginBottom: 20,
  },
  timeSlotsTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    color: Colors.text,
    marginBottom: 12,
  },
  loadingText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  noSlotsText: {
    fontSize: FontSize.md,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingVertical: 20,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlot: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    minWidth: 72,
    alignItems: 'center',
  },
  timeSlotAvailable: {
    backgroundColor: Colors.primarySurface,
    borderColor: Colors.primary,
  },
  timeSlotTaken: {
    backgroundColor: Colors.surfaceSecondary,
    borderColor: Colors.border,
  },
  timeSlotSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeSlotText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    color: Colors.primary,
  },
  timeSlotTextTaken: {
    color: Colors.textTertiary,
  },
  timeSlotTextSelected: {
    color: Colors.white,
  },
});
