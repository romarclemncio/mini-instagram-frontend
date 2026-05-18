import apiClient from './client';
import { Notification } from '../types';

export interface NotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
}

export const notificationsApi = {
  getNotifications: async (page = 1): Promise<NotificationsResponse> => {
    const response = await apiClient.get<NotificationsResponse>(`/notifications?page=${page}`);
    return response.data;
  },

  markRead: async (): Promise<void> => {
    await apiClient.put('/notifications/read');
  },
};
