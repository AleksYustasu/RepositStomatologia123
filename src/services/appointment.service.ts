import api from './api';
import type { Specialty, Doctor, DoctorSchedule, TimeSlot } from '@/types/doctor';
import type { Service } from '@/types/service';
import type {
  Appointment,
  AppointmentCreateData,
  AppointmentFilter,
} from '@/types/appointment';

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export interface AvailableSlotsResponse {
  doctorId: string;
  date: string;
  slots: TimeSlot[];
}

export const AppointmentService = {
  async getSpecializations(): Promise<Specialty[]> {
    const response = await api.get<Specialty[]>('/specializations');
    return response.data;
  },

  async getDoctors(specialtyId: string): Promise<Doctor[]> {
    const response = await api.get<Doctor[]>('/doctors', {
      params: { specialty: specialtyId },
    });
    return response.data;
  },

  async getServices(doctorId: string): Promise<Service[]> {
    const response = await api.get<Service[]>('/services', {
      params: { doctor: doctorId },
    });
    return response.data;
  },

  async getAvailableSlots(doctorId: string, date: string): Promise<AvailableSlotsResponse> {
    const response = await api.get<AvailableSlotsResponse>('/slots', {
      params: { doctor: doctorId, date },
    });
    return response.data;
  },

  async createAppointment(data: AppointmentCreateData): Promise<Appointment> {
    const response = await api.post<Appointment>('/appointments', data);
    return response.data;
  },

  async getMyAppointments(filters?: AppointmentFilter): Promise<Appointment[]> {
    const response = await api.get<Appointment[]>('/appointments/my', {
      params: filters,
    });
    return response.data;
  },

  async cancelAppointment(id: string): Promise<void> {
    await api.delete(`/appointments/${id}`);
  },

  async rescheduleAppointment(
    id: string,
    newDate: string,
    newTimeSlotId: string,
  ): Promise<Appointment> {
    const response = await api.put<Appointment>(`/appointments/${id}`, {
      date: newDate,
      timeSlotId: newTimeSlotId,
    });
    return response.data;
  },
};

export default AppointmentService;
