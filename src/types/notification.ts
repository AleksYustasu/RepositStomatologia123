export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, string> | null;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'appointment_reminder'
  | 'appointment_confirmed'
  | 'appointment_cancelled'
  | 'appointment_rescheduled'
  | 'chat_message'
  | 'deposit_topup'
  | 'promotion'
  | 'system';

export interface NotificationPreferences {
  pushEnabled: boolean;
  appointmentReminders: boolean;
  chatMessages: boolean;
  promotions: boolean;
  reminderHoursBefore: number;
}

export interface PushTokenData {
  token: string;
  platform: 'ios' | 'android';
  deviceId: string;
}
