import apiClient from '@/lib/api-client';
import type { PostSummary } from 'shared/src/types';

export interface CreatePostInput {
  content: string;
  institution_id?: string;
  visibility?: 'PUBLIC' | 'INSTITUTION' | 'FOLLOWERS';
  files?: File[];
}

const postService = {
  async create(data: CreatePostInput): Promise<PostSummary> {
    const formData = new FormData();
    formData.append('content', data.content);
    if (data.institution_id) formData.append('institution_id', data.institution_id);
    if (data.visibility) formData.append('visibility', data.visibility);
    if (data.files) {
      data.files.forEach((file) => formData.append('files', file));
    }
    const res = await apiClient.post('/v1/posts', formData);
    return res.data.data;
  },

  async listByInstitution(
    institutionId: string,
    params?: { page?: number; limit?: number }
  ): Promise<{ posts: PostSummary[]; meta: unknown }> {
    const qs = new URLSearchParams({ institution_id: institutionId });
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    const res = await apiClient.get(`/v1/posts?${qs}`);
    return { posts: res.data.data, meta: res.data.meta };
  },

  async listByUser(
    userId: string,
    params?: { page?: number; limit?: number; institution_id?: string }
  ): Promise<{ posts: PostSummary[]; meta: unknown }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.institution_id) qs.set('institution_id', params.institution_id);
    const res = await apiClient.get(`/v1/posts/user/${userId}?${qs}`);
    return { posts: res.data.data, meta: res.data.meta };
  },

  async deletePost(postId: string) {
    const res = await apiClient.delete(`/v1/posts/${postId}`);
    return res.data;
  },

  async vote(postId: string) {
    const res = await apiClient.post(`/v1/posts/${postId}/vote`);
    return res.data.data as { voted: boolean; value: string | null };
  },

  async getComments(postId: string) {
    const res = await apiClient.get(`/v1/posts/${postId}/comments`);
    return res.data.data as Comment[];
  },

  async addComment(postId: string, content: string, parentId?: string) {
    const res = await apiClient.post(`/v1/posts/${postId}/comments`, {
      content,
      ...(parentId ? { parent_id: parentId } : {}),
    });
    return res.data.data as Comment;
  },
};

export interface Comment {
  id: string;
  post_id: string;
  parent_id: string | null;
  content: string;
  created_at: string;
  author: { id: string; full_name: string; profile_picture: string | null };
  like_count: number;
  replies: Comment[];
}

export default postService;
