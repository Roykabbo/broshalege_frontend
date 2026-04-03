import apiClient from '@/lib/api-client';
import type { MembershipSummary, MembershipRequest } from 'shared/src/types';

export interface RequestMembershipInput {
  institution_id: string;
  role: 'STUDENT' | 'ALUMNI' | 'FACULTY' | 'STAFF';
  department?: string;
  program?: string;
  batch?: string;
  student_id?: string;
  enrollment_year?: number;
  graduation_year?: number;
}

const membershipService = {
  async request(data: RequestMembershipInput) {
    const res = await apiClient.post('/v1/memberships', data);
    return res.data.data;
  },

  async getMyMemberships(): Promise<MembershipSummary[]> {
    const res = await apiClient.get('/v1/memberships/me');
    return res.data.data;
  },

  async getInstitutionMemberships(
    institutionId: string,
    params?: { page?: number; limit?: number; status?: string }
  ): Promise<{ memberships: MembershipRequest[]; meta: unknown }> {
    const qs = new URLSearchParams();
    if (params?.page) qs.set('page', String(params.page));
    if (params?.limit) qs.set('limit', String(params.limit));
    if (params?.status) qs.set('status', params.status);
    const res = await apiClient.get(`/v1/institutions/${institutionId}/memberships?${qs}`);
    return { memberships: res.data.data, meta: res.data.meta };
  },

  async approve(membershipId: string) {
    const res = await apiClient.patch(`/v1/memberships/${membershipId}/approve`);
    return res.data.data;
  },

  async reject(membershipId: string, reason?: string) {
    const res = await apiClient.patch(`/v1/memberships/${membershipId}/reject`, {
      rejection_reason: reason,
    });
    return res.data.data;
  },

  async remove(membershipId: string) {
    const res = await apiClient.delete(`/v1/memberships/${membershipId}`);
    return res.data;
  },
};

export default membershipService;
