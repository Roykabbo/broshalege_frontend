'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import messageService, { type SendMessageInput } from '@/services/message.service';

export function useMessages(conversationId: string | null, params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['messages', conversationId, params],
    queryFn: () => messageService.getMessages(conversationId!, params),
    enabled: !!conversationId,
    refetchInterval: conversationId ? 3000 : false,
    staleTime: 0,
  });
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendMessageInput) => messageService.sendMessage(conversationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: () => toast.error('Failed to send message'),
  });
}

export function useDeleteMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (messageId: string) => messageService.deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', conversationId] });
    },
    onError: () => toast.error('Failed to delete message'),
  });
}
