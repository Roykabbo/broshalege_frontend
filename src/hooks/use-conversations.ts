'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import conversationService from '@/services/conversation.service';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => conversationService.list(),
  });
}

export function useCreateConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (participantId: string) => conversationService.create(participantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: () => toast.error('Failed to start conversation'),
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ['conversations', 'unread-count'],
    queryFn: () => conversationService.getUnreadCount(),
    refetchInterval: 30_000,
  });
}
