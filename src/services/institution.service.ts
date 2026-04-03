import apiClient from '@/lib/api-client';
import type { InstitutionDetail, InstitutionSummary, InstitutionMember, InstitutionStructure } from 'shared/src/types';

const institutionService = {
  async getMyInstitution(): Promise<InstitutionDetail | null> {
    try {
      const res = await apiClient.get('/v1/institutions/me');
      return res.data.data;
    } catch {
      return null;
    }
  },

  async create(data: {
    name: string;
    type: string;
    city: string;
    country: string;
    contact_email: string;
    description?: string;
    website?: string;
  }): Promise<InstitutionDetail> {
    const res = await apiClient.post('/v1/institutions', data);
    return res.data.data;
  },

  async search(query: string): Promise<InstitutionSummary[]> {
    const res = await apiClient.get(`/v1/institutions?search=${encodeURIComponent(query)}`);
    return res.data.data;
  },

  async getById(institutionId: string): Promise<InstitutionDetail> {
    const res = await apiClient.get(`/v1/institutions/${institutionId}`);
    return res.data.data;
  },

  async updateStructure(institutionId: string, structure: InstitutionStructure) {
    const res = await apiClient.patch(`/v1/institutions/${institutionId}/structure`, { structure });
    return res.data.data;
  },

  async getMemberDetail(institutionId: string, userId: string) {
    const res = await apiClient.get(`/v1/institutions/${institutionId}/members/${userId}`);
    return res.data.data as {
      id: string;
      status: string;
      role: string;
      department: string | null;
      batch: string | null;
      program: string | null;
      student_id: string | null;
      enrollment_year: number | null;
      graduation_year: number | null;
      verified_at: string | null;
      requested_at: string;
      user: {
        id: string;
        full_name: string;
        email: string;
        profile_picture: string | null;
        bio: string | null;
        location: string | null;
        created_at: string;
      };
    };
  },

  async getMembers(
    institutionId: string,
    params?: { page?: number; limit?: number; search?: string }
  ): Promise<{ members: InstitutionMember[]; meta: unknown }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.search) qs.set('search', params.search);
    const res = await apiClient.get(`/v1/institutions/${institutionId}/members?${qs}`);
    return { members: res.data.data, meta: res.data.meta };
  },
};

export default institutionService;
