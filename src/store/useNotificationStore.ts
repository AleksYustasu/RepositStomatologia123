import { create } from 'zustand';
import type { AppNotification } from '@/types/notification';
import NotificationService from '@/services/notification.service';

interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
}

interface NotificationActions {
  fetchNotifications: (page?: number) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  clearAll: () => void;
}

type NotificationStore = NotificationState & NotificationActions;

function computeUnreadCount(notifications: AppNotification[]): number {
  return notifications.filter((n) => !n.isRead).length;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,

  fetchNotifications: async (page: number = 1) => {
    set({ isLoading: true, error: null });

    try {
      const result = await NotificationService.getNotifications(page);
      const updatedNotifications =
        page === 1 ? result.data : [...get().notifications, ...result.data];

      set({
        notifications: updatedNotifications,
        unreadCount: computeUnreadCount(updatedNotifications),
        isLoading: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch notifications';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  markAsRead: async (id: string) => {
    try {
      await NotificationService.markAsRead(id);

      set((state) => {
        const updated = state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n,
        );
        return {
          notifications: updated,
          unreadCount: computeUnreadCount(updated),
        };
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to mark as read';
      set({ error: message });
      throw error;
    }
  },

  markAllRead: async () => {
    try {
      await NotificationService.markAllAsRead();

      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        unreadCount: 0,
      }));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to mark all as read';
      set({ error: message });
      throw error;
    }
  },

  clearAll: () => {
    set({ notifications: [], unreadCount: 0, error: null });
  },
}));

export default useNotificationStore;
