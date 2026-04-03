import apiClient from '@/lib/api-client';
import type { MessageDetail } from 'shared/src/types';

export interface SendMessageInput {
  content: string;
  files?: File[];
}

const messageService = {
  async getMessages(
    conversationId: string,
    params?: { page?: number; limit?: number }
  ): Promise<{ messages: MessageDetail[]; meta: unknown }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const res = await apiClient.get(`/v1/conversations/${conversationId}/messages?${qs}`);
    return { messages: res.data.data, meta: res.data.meta };
  },

  async sendMessage(conversationId: string, data: SendMessageInput): Promise<MessageDetail> {
    const formData = new FormData();
    formData.append('content', data.content);
    if (data.files) {
      data.files.forEach((f) => formData.append('files', f));
    }
    const res = await apiClient.post(`/v1/conversations/${conversationId}/messages`, formData);
    return res.data.data;
  },

  async deleteMessage(messageId: string) {
    const res = await apiClient.delete(`/v1/messages/${messageId}`);
    return res.data;
  },
};

export default messageService;
