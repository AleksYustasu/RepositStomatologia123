import { create } from 'zustand';
import type { Specialty, Doctor, TimeSlot } from '@/types/doctor';
import type { Service } from '@/types/service';
import type { Appointment, AppointmentCreateData } from '@/types/appointment';
import AppointmentService from '@/services/appointment.service';
import { Config } from '@/constants/config';

interface AppointmentState {
  currentStep: number;
  selectedSpecialty: Specialty | null;
  selectedDoctor: Doctor | null;
  selectedService: Service | null;
  selectedDate: string | null;
  selectedTimeSlot: TimeSlot | null;
  appointments: Appointment[];
  isLoading: boolean;
  error: string | null;
}

interface AppointmentActions {
  setStep: (step: number) => void;
  setSpecialty: (specialty: Specialty | null) => void;
  setDoctor: (doctor: Doctor | null) => void;
  setService: (service: Service | null) => void;
  setDate: (date: string | null) => void;
  setTimeSlot: (slot: TimeSlot | null) => void;
  confirmBooking: (data?: Partial<AppointmentCreateData>) => Promise<Appointment>;
  cancelBooking: (id: string) => Promise<void>;
  fetchAppointments: () => Promise<void>;
  resetWizard: () => void;
}

type AppointmentStore = AppointmentState & AppointmentActions;

const initialWizardState: Pick<
  AppointmentState,
  | 'currentStep'
  | 'selectedSpecialty'
  | 'selectedDoctor'
  | 'selectedService'
  | 'selectedDate'
  | 'selectedTimeSlot'
> = {
  currentStep: 1,
  selectedSpecialty: null,
  selectedDoctor: null,
  selectedService: null,
  selectedDate: null,
  selectedTimeSlot: null,
};

export const useAppointmentStore = create<AppointmentStore>((set, get) => ({
  ...initialWizardState,
  appointments: [],
  isLoading: false,
  error: null,

  setStep: (step: number) => {
    if (step >= 1 && step <= Config.APPOINTMENT_WIZARD_STEPS) {
      set({ currentStep: step });
    }
  },

  setSpecialty: (specialty: Specialty | null) => {
    set({
      selectedSpecialty: specialty,
      selectedDoctor: null,
      selectedService: null,
      selectedDate: null,
      selectedTimeSlot: null,
    });
  },

  setDoctor: (doctor: Doctor | null) => {
    set({
      selectedDoctor: doctor,
      selectedService: null,
      selectedDate: null,
      selectedTimeSlot: null,
    });
  },

  setService: (service: Service | null) => {
    set({
      selectedService: service,
      selectedDate: null,
      selectedTimeSlot: null,
    });
  },

  setDate: (date: string | null) => {
    set({
      selectedDate: date,
      selectedTimeSlot: null,
    });
  },

  setTimeSlot: (slot: TimeSlot | null) => {
    set({ selectedTimeSlot: slot });
  },

  confirmBooking: async (extraData?: Partial<AppointmentCreateData>) => {
    const { selectedSpecialty, selectedDoctor, selectedService, selectedDate, selectedTimeSlot } =
      get();

    if (!selectedSpecialty || !selectedDoctor || !selectedService || !selectedDate || !selectedTimeSlot) {
      throw new Error('Please complete all booking steps before confirming.');
    }

    set({ isLoading: true, error: null });

    try {
      const data: AppointmentCreateData = {
        specialtyId: selectedSpecialty.id,
        doctorId: selectedDoctor.id,
        serviceId: selectedService.id,
        date: selectedDate,
        timeSlotId: selectedTimeSlot.id,
        ...extraData,
      };

      const appointment = await AppointmentService.createAppointment(data);

      set((state) => ({
        appointments: [appointment, ...state.appointments],
        isLoading: false,
        error: null,
      }));

      return appointment;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Booking failed';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  cancelBooking: async (id: string) => {
    set({ isLoading: true, error: null });

    try {
      await AppointmentService.cancelAppointment(id);

      set((state) => ({
        appointments: state.appointments.map((apt) =>
          apt.id === id ? { ...apt, status: 'cancelled' as const } : apt,
        ),
        isLoading: false,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cancellation failed';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  fetchAppointments: async () => {
    set({ isLoading: true, error: null });

    try {
      const appointments = await AppointmentService.getMyAppointments();
      set({ appointments, isLoading: false });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch appointments';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  resetWizard: () => {
    set({ ...initialWizardState, error: null });
  },
}));

export default useAppointmentStore;
