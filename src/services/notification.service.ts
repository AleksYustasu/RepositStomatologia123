import api from './api';
import type {
  AppNotification,
  NotificationPreferences,
  PushTokenData,
} from '@/types/notification';

export interface PaginatedNotifications {
  data: AppNotification[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const NotificationService = {
  async registerPushToken(data: PushTokenData): Promise<{ success: boolean }> {
    const response = await api.post<{ success: boolean }>('/notifications/register', data);
    return response.data;
  },

  async getNotifications(page: number = 1): Promise<PaginatedNotifications> {
    const response = await api.get<PaginatedNotifications>('/notifications', {
      params: { page },
    });
    return response.data;
  },

  async markAsRead(id: string): Promise<void> {
    await api.put(`/notifications/${id}/read`);
  },

  async markAllAsRead(): Promise<void> {
    await api.put('/notifications/read-all');
  },

  async updatePreferences(prefs: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    const response = await api.put<NotificationPreferences>('/notifications/preferences', prefs);
    return response.data;
  },
};

export default NotificationService;
