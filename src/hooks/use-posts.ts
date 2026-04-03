'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import postService, { type CreatePostInput } from '@/services/post.service';

export function useInstitutionPosts(institutionId: string | null, params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['posts', 'institution', institutionId, params],
    queryFn: () => postService.listByInstitution(institutionId!, params),
    enabled: !!institutionId,
    staleTime: 30_000,
  });
}

export function useUserPosts(userId: string | null, params?: { page?: number; limit?: number; institution_id?: string }) {
  return useQuery({
    queryKey: ['posts', 'user', userId, params],
    queryFn: () => postService.listByUser(userId!, params),
    enabled: !!userId,
  });
}

export function useCreatePost(institutionId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePostInput) => postService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'institution', institutionId] });
      toast.success('Post created!');
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Failed to create post';
      toast.error(msg);
    },
  });
}

export function useDeletePost(institutionId?: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: string) => postService.deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'institution', institutionId] });
      toast.success('Post deleted.');
    },
    onError: () => toast.error('Failed to delete post'),
  });
}

export function useVotePost(institutionId?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (postId: string) => postService.vote(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'institution', institutionId] });
      queryClient.invalidateQueries({ queryKey: ['posts', 'user'] });
    },
    onError: () => toast.error('Failed to update vote'),
  });
}

export function usePostComments(postId: string | null) {
  return useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => postService.getComments(postId!),
    enabled: !!postId,
  });
}

export function useAddComment(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ content, parentId }: { content: string; parentId?: string }) =>
      postService.addComment(postId, content, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: () => toast.error('Failed to add comment'),
  });
}
