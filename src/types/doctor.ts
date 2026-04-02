export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  middleName: string | null;
  avatarUrl: string | null;
  specialtyId: string;
  specialtyName: string;
  rating: number;
  reviewCount: number;
  experienceYears: number;
  bio: string;
  education: string[];
  certificates: string[];
  status: DoctorStatus;
  nearestSlot: string | null;
  clinicBranch: string;
}

export type DoctorStatus = 'online' | 'busy' | 'offline';

export interface Specialty {
  id: string;
  name: string;
  nameKey: string;
  icon: string;
  description: string;
  doctorCount: number;
}

export interface DoctorSchedule {
  doctorId: string;
  date: string;
  slots: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  duration: number;
}

export interface DoctorReview {
  id: string;
  userId: string;
  userName: string;
  doctorId: string;
  rating: number;
  comment: string;
  createdAt: string;
}
