import apiClient from '@/lib/api-client';
import type { UserProfile } from 'shared/src/types';

const userService = {
  async getMe(): Promise<UserProfile> {
    const res = await apiClient.get('/v1/users/me');
    return res.data.data;
  },

  async updateMe(data: Partial<{ full_name: string; bio: string; location: string; phone_number: string; date_of_birth: string }>) {
    const res = await apiClient.patch('/v1/users/me', data);
    return res.data.data;
  },

  async updateProfilePicture(file: File) {
    const formData = new FormData();
    formData.append('profile_picture', file);
    const res = await apiClient.patch('/v1/users/me/profile-picture', formData);
    return res.data.data;
  },

  async changePassword(data: { current_password: string; new_password: string }) {
    const res = await apiClient.patch('/v1/users/me/password', data);
    return res.data;
  },

  async getUser(userId: string): Promise<UserProfile> {
    const res = await apiClient.get(`/v1/users/${userId}`);
    return res.data.data;
  },

  async getWorkExperiences(): Promise<WorkExperience[]> {
    const res = await apiClient.get('/v1/users/me/work-experiences');
    return res.data.data;
  },

  async createWorkExperience(data: WorkExperienceInput): Promise<WorkExperience> {
    const res = await apiClient.post('/v1/users/me/work-experiences', data);
    return res.data.data;
  },

  async updateWorkExperience(id: string, data: Partial<WorkExperienceInput>): Promise<WorkExperience> {
    const res = await apiClient.patch(`/v1/users/me/work-experiences/${id}`, data);
    return res.data.data;
  },

  async deleteWorkExperience(id: string): Promise<void> {
    await apiClient.delete(`/v1/users/me/work-experiences/${id}`);
  },
};

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  employment_type: 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP' | 'FREELANCE' | 'CONTRACT';
  location: string | null;
  is_current: boolean;
  start_date: string;
  end_date: string | null;
  description: string | null;
  visibility: 'PUBLIC' | 'INSTITUTION' | 'PRIVATE';
}

export interface WorkExperienceInput {
  company: string;
  position: string;
  employment_type: 'FULL_TIME' | 'PART_TIME' | 'INTERNSHIP' | 'FREELANCE' | 'CONTRACT';
  location?: string;
  is_current?: boolean;
  start_date: string;
  end_date?: string;
  description?: string;
  visibility?: 'PUBLIC' | 'INSTITUTION' | 'PRIVATE';
}

export default userService;
