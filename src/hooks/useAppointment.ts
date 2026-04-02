import { useCallback, useMemo } from 'react';
import { useAppointmentStore } from '@/store/useAppointmentStore';
import type { Specialty, Doctor, TimeSlot } from '@/types/doctor';
import type { Service } from '@/types/service';
import type { AppointmentCreateData } from '@/types/appointment';
import { Config } from '@/constants/config';

interface StepValidation {
  isValid: boolean;
  message: string | null;
}

interface UseAppointmentReturn {
  currentStep: number;
  selectedSpecialty: Specialty | null;
  selectedDoctor: Doctor | null;
  selectedService: Service | null;
  selectedDate: string | null;
  selectedTimeSlot: TimeSlot | null;
  appointments: ReturnType<typeof useAppointmentStore>['appointments'];
  isLoading: boolean;
  error: string | null;

  setStep: (step: number) => void;
  selectSpecialty: (specialty: Specialty) => void;
  selectDoctor: (doctor: Doctor) => void;
  selectService: (service: Service) => void;
  selectDate: (date: string) => void;
  selectTimeSlot: (slot: TimeSlot) => void;
  confirmBooking: (data?: Partial<AppointmentCreateData>) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
  fetchAppointments: () => Promise<void>;
  resetWizard: () => void;

  canProceed: boolean;
  stepValidation: StepValidation;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  totalSteps: number;
}

export function useAppointment(): UseAppointmentReturn {
  const store = useAppointmentStore();

  const validateStep = useCallback(
    (step: number): StepValidation => {
      switch (step) {
        case 1:
          if (!store.selectedSpecialty) {
            return { isValid: false, message: 'Please select a specialty.' };
          }
          return { isValid: true, message: null };

        case 2:
          if (!store.selectedDoctor) {
            return { isValid: false, message: 'Please select a doctor.' };
          }
          return { isValid: true, message: null };

        case 3:
          if (!store.selectedService) {
            return { isValid: false, message: 'Please select a service.' };
          }
          return { isValid: true, message: null };

        case 4:
          if (!store.selectedDate) {
            return { isValid: false, message: 'Please select a date.' };
          }
          if (!store.selectedTimeSlot) {
            return { isValid: false, message: 'Please select a time slot.' };
          }
          return { isValid: true, message: null };

        case 5:
          // Confirmation step - all previous steps must be valid
          for (let s = 1; s <= 4; s++) {
            const v = validateStep(s);
            if (!v.isValid) return v;
          }
          return { isValid: true, message: null };

        default:
          return { isValid: false, message: 'Invalid step.' };
      }
    },
    [
      store.selectedSpecialty,
      store.selectedDoctor,
      store.selectedService,
      store.selectedDate,
      store.selectedTimeSlot,
    ],
  );

  const stepValidation = useMemo(
    () => validateStep(store.currentStep),
    [validateStep, store.currentStep],
  );

  const canProceed = stepValidation.isValid;
  const isFirstStep = store.currentStep === 1;
  const isLastStep = store.currentStep === Config.APPOINTMENT_WIZARD_STEPS;
  const totalSteps = Config.APPOINTMENT_WIZARD_STEPS;

  const selectSpecialty = useCallback(
    (specialty: Specialty) => {
      store.setSpecialty(specialty);
    },
    [store],
  );

  const selectDoctor = useCallback(
    (doctor: Doctor) => {
      store.setDoctor(doctor);
    },
    [store],
  );

  const selectService = useCallback(
    (service: Service) => {
      store.setService(service);
    },
    [store],
  );

  const selectDate = useCallback(
    (date: string) => {
      store.setDate(date);
    },
    [store],
  );

  const selectTimeSlot = useCallback(
    (slot: TimeSlot) => {
      store.setTimeSlot(slot);
    },
    [store],
  );

  const goToNextStep = useCallback(() => {
    if (canProceed && store.currentStep < totalSteps) {
      store.setStep(store.currentStep + 1);
    }
  }, [canProceed, store, totalSteps]);

  const goToPreviousStep = useCallback(() => {
    if (store.currentStep > 1) {
      store.setStep(store.currentStep - 1);
    }
  }, [store]);

  const confirmBooking = useCallback(
    async (data?: Partial<AppointmentCreateData>): Promise<void> => {
      const fullValidation = validateStep(5);
      if (!fullValidation.isValid) {
        throw new Error(fullValidation.message || 'Please complete all steps.');
      }
      await store.confirmBooking(data);
    },
    [store, validateStep],
  );

  const cancelBooking = useCallback(
    async (id: string): Promise<void> => {
      await store.cancelBooking(id);
    },
    [store],
  );

  const fetchAppointments = useCallback(async (): Promise<void> => {
    await store.fetchAppointments();
  }, [store]);

  const resetWizard = useCallback(() => {
    store.resetWizard();
  }, [store]);

  return {
    currentStep: store.currentStep,
    selectedSpecialty: store.selectedSpecialty,
    selectedDoctor: store.selectedDoctor,
    selectedService: store.selectedService,
    selectedDate: store.selectedDate,
    selectedTimeSlot: store.selectedTimeSlot,
    appointments: store.appointments,
    isLoading: store.isLoading,
    error: store.error,

    setStep: store.setStep,
    selectSpecialty,
    selectDoctor,
    selectService,
    selectDate,
    selectTimeSlot,
    confirmBooking,
    cancelBooking,
    fetchAppointments,
    resetWizard,

    canProceed,
    stepValidation,
    goToNextStep,
    goToPreviousStep,
    isFirstStep,
    isLastStep,
    totalSteps,
  };
}

export default useAppointment;
