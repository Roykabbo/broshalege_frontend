import apiClient from '@/lib/api-client';
import type { ConversationSummary } from 'shared/src/types';

const conversationService = {
  async create(participantId: string): Promise<ConversationSummary> {
    const res = await apiClient.post('/v1/conversations', { participant_id: participantId });
    return res.data.data;
  },

  async list(): Promise<ConversationSummary[]> {
    const res = await apiClient.get('/v1/conversations');
    return res.data.data;
  },

  async getUnreadCount(): Promise<number> {
    const res = await apiClient.get('/v1/conversations/unread-count');
    return res.data.data.unread_count;
  },
};

export default conversationService;
