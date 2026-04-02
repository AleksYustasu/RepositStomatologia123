import { Doctor, Specialty, TimeSlot } from './doctor';
import { Service } from './service';

export interface Appointment {
  id: string;
  userId: string;
  doctorId: string;
  doctor: Doctor;
  serviceId: string;
  service: Service;
  specialtyId: string;
  specialty: Specialty;
  date: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  totalCost: number;
  depositPaid: number;
  promoCode: string | null;
  discount: number;
  notes: string | null;
  clinicBranch: string;
  roomNumber: string | null;
  createdAt: string;
  updatedAt: string;
}

export type AppointmentStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

export interface AppointmentCreateData {
  doctorId: string;
  serviceId: string;
  specialtyId: string;
  date: string;
  timeSlotId: string;
  promoCode?: string;
  notes?: string;
  payFromDeposit?: boolean;
}

export interface AppointmentWizardState {
  currentStep: number;
  selectedSpecialty: Specialty | null;
  selectedDoctor: Doctor | null;
  selectedService: Service | null;
  selectedDate: string | null;
  selectedTimeSlot: TimeSlot | null;
  promoCode: string | null;
  discount: number;
  notes: string;
}

export interface AppointmentFilter {
  status?: AppointmentStatus;
  fromDate?: string;
  toDate?: string;
  doctorId?: string;
  specialtyId?: string;
}
