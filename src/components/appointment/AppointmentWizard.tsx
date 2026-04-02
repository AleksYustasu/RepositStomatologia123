import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FontSize, FontWeight } from '@/constants/fonts';
import { useAppointment } from '@/hooks/useAppointment';
import Button from '@/components/ui/Button';
import StepSpecialization from './StepSpecialization';
import StepDoctor from './StepDoctor';
import StepService from './StepService';
import StepDateTime from './StepDateTime';
import StepConfirmation from './StepConfirmation';

const STEP_TITLES = [
  'appointment.step1Title',
  'appointment.step2Title',
  'appointment.step3Title',
  'appointment.step4Title',
  'appointment.step5Title',
];

export default function AppointmentWizard() {
  const { t } = useTranslation();
  const {
    currentStep,
    totalSteps,
    isFirstStep,
    isLastStep,
    canProceed,
    goToNextStep,
    goToPreviousStep,
  } = useAppointment();

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <StepSpecialization />;
      case 2:
        return <StepDoctor />;
      case 3:
        return <StepService />;
      case 4:
        return <StepDateTime />;
      case 5:
        return <StepConfirmation />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <Text style={styles.stepLabel}>
          {t('appointment.step', { current: currentStep, total: totalSteps })}
        </Text>
        <View style={styles.progressBar}>
          {Array.from({ length: totalSteps }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressSegment,
                {
                  backgroundColor:
                    index < currentStep ? Colors.primary : Colors.borderLight,
                  marginRight: index < totalSteps - 1 ? 4 : 0,
                },
              ]}
            />
          ))}
        </View>
        <Text style={styles.stepTitle}>{t(STEP_TITLES[currentStep - 1])}</Text>
      </View>

      <View style={styles.content}>{renderStepContent()}</View>

      <View style={styles.footer}>
        {!isFirstStep && (
          <Button
            title={t('common.back')}
            onPress={goToPreviousStep}
            variant="outline"
            style={styles.backButton}
          />
        )}
        {!isLastStep && (
          <Button
            title={t('common.next')}
            onPress={goToNextStep}
            disabled={!canProceed}
            style={styles.nextButton}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  stepLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  progressBar: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    marginBottom: 12,
  },
  progressSegment: {
    flex: 1,
    borderRadius: 2,
  },
  stepTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.text,
  },
  content: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
    backgroundColor: Colors.white,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
  },
});
