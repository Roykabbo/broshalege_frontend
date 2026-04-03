import apiClient from '@/lib/api-client';

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

const notificationService = {
  async getNotifications(params?: { page?: number; limit?: number; unread_only?: boolean }): Promise<{
    notifications: Notification[];
    meta: unknown;
  }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.unread_only) qs.set('unread_only', 'true');
    const res = await apiClient.get(`/v1/notifications?${qs}`);
    return { notifications: res.data.data, meta: res.data.meta };
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get('/v1/notifications/unread-count');
    return res.data.data.count;
  },

  async markAsRead(notificationId: string): Promise<Notification> {
    const res = await apiClient.patch(`/v1/notifications/${notificationId}/read`);
    return res.data.data;
  },

  async markAllAsRead(): Promise<void> {
    await apiClient.patch('/v1/notifications/read-all');
  },
};

export default notificationService;
