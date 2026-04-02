import axios from 'axios';
import { Config } from '@/constants/config';
import type { User } from '@/types/user';
import type { Doctor } from '@/types/doctor';
import type { Service } from '@/types/service';

interface BitrixLeadFields {
  TITLE: string;
  NAME: string;
  LAST_NAME: string;
  SECOND_NAME: string;
  PHONE: Array<{ VALUE: string; VALUE_TYPE: string }>;
  EMAIL: Array<{ VALUE: string; VALUE_TYPE: string }>;
  SOURCE_ID: string;
  STATUS_ID: string;
  COMMENTS: string;
  UF_CRM_DOCTOR_ID: string;
  UF_CRM_DOCTOR_NAME: string;
  UF_CRM_SERVICE_ID: string;
  UF_CRM_SERVICE_NAME: string;
  UF_CRM_APPOINTMENT_DATE: string;
  UF_CRM_APPOINTMENT_TIME: string;
  UF_CRM_SERVICE_PRICE: number;
  UF_CRM_CLINIC_BRANCH: string;
}

interface BitrixCreateLeadResponse {
  result: number;
  time: {
    start: number;
    finish: number;
    duration: number;
  };
}

interface BitrixUpdateResponse {
  result: boolean;
  time: {
    start: number;
    finish: number;
    duration: number;
  };
}

interface AppointmentData {
  user: User;
  doctor: Doctor;
  service: Service;
  date: string;
  startTime: string;
  notes?: string;
}

function mapAppointmentToLead(data: AppointmentData): BitrixLeadFields {
  const { user, doctor, service, date, startTime, notes } = data;

  const phones: Array<{ VALUE: string; VALUE_TYPE: string }> = [
    { VALUE: user.phone, VALUE_TYPE: 'MOBILE' },
  ];

  const emails: Array<{ VALUE: string; VALUE_TYPE: string }> = [];
  if (user.email) {
    emails.push({ VALUE: user.email, VALUE_TYPE: 'WORK' });
  }

  const doctorFullName = [doctor.lastName, doctor.firstName, doctor.middleName]
    .filter(Boolean)
    .join(' ');

  const commentParts: string[] = [
    `Service: ${service.name}`,
    `Doctor: ${doctorFullName}`,
    `Specialty: ${doctor.specialtyName}`,
    `Date: ${date}`,
    `Time: ${startTime}`,
    `Price: ${service.discountPrice ?? service.price} ${service.currency}`,
  ];
  if (notes) {
    commentParts.push(`Notes: ${notes}`);
  }

  return {
    TITLE: `Appointment: ${service.name} - ${user.firstName} ${user.lastName}`,
    NAME: user.firstName,
    LAST_NAME: user.lastName,
    SECOND_NAME: user.middleName || '',
    PHONE: phones,
    EMAIL: emails,
    SOURCE_ID: 'MOBILE_APP',
    STATUS_ID: 'NEW',
    COMMENTS: commentParts.join('\n'),
    UF_CRM_DOCTOR_ID: doctor.id,
    UF_CRM_DOCTOR_NAME: doctorFullName,
    UF_CRM_SERVICE_ID: service.id,
    UF_CRM_SERVICE_NAME: service.name,
    UF_CRM_APPOINTMENT_DATE: date,
    UF_CRM_APPOINTMENT_TIME: startTime,
    UF_CRM_SERVICE_PRICE: service.discountPrice ?? service.price,
    UF_CRM_CLINIC_BRANCH: doctor.clinicBranch,
  };
}

const bitrixApi = axios.create({
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const BitrixService = {
  async createLead(appointmentData: AppointmentData): Promise<number> {
    const fields = mapAppointmentToLead(appointmentData);

    const response = await bitrixApi.post<BitrixCreateLeadResponse>(
      `${Config.BITRIX_WEBHOOK_URL}/crm.lead.add.json`,
      { fields },
    );

    return response.data.result;
  },

  async updateLeadStatus(leadId: number, status: string): Promise<boolean> {
    const response = await bitrixApi.post<BitrixUpdateResponse>(
      `${Config.BITRIX_WEBHOOK_URL}/crm.lead.update.json`,
      {
        id: leadId,
        fields: {
          STATUS_ID: status,
        },
      },
    );

    return response.data.result;
  },
};

export { mapAppointmentToLead };
export type { AppointmentData, BitrixLeadFields };
export default BitrixService;
