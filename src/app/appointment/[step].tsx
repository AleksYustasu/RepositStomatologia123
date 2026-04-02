import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/constants/colors';
import AppointmentWizard from '@/components/appointment/AppointmentWizard';
import { useAppointmentStore } from '@/store/useAppointmentStore';
import { useEffect } from 'react';

export default function AppointmentStepScreen() {
  const { step } = useLocalSearchParams<{ step: string }>();
  const setStep = useAppointmentStore((state) => state.setStep);

  const stepNumber = parseInt(step || '1', 10);

  useEffect(() => {
    if (stepNumber >= 1 && stepNumber <= 5) {
      setStep(stepNumber);
    }
  }, [stepNumber, setStep]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </Pressable>
        <Pressable style={styles.closeButton} onPress={() => router.replace('/(tabs)')}>
          <Ionicons name="close" size={24} color={Colors.text} />
        </Pressable>
      </View>
      <AppointmentWizard />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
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
  closeButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
