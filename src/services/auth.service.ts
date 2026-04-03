import apiClient from '@/lib/api-client';
import axios from 'axios';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  full_name: string;
  email: string;
  password: string;
  account_type: 'STUDENT' | 'INSTITUTION';
}

const authService = {
  async login(data: LoginInput) {
    const res = await apiClient.post('/v1/auth/login', data);
    return res.data.data;
  },

  async register(data: RegisterInput) {
    const res = await apiClient.post('/v1/auth/register', data);
    return res.data.data;
  },

  async logout() {
    const res = await apiClient.post('/v1/auth/logout');
    return res.data;
  },

  async refresh() {
    const res = await axios.post(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/auth/refresh`,
      {},
      { withCredentials: true }
    );
    return res.data.data;
  },

  async forgotPassword(email: string) {
    const res = await apiClient.post('/v1/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token: string, password: string) {
    const res = await apiClient.post('/v1/auth/reset-password', { token, password });
    return res.data;
  },

  async verifyEmail(token: string) {
    const res = await apiClient.get(`/v1/auth/verify-email?token=${token}`);
    return res.data;
  },
};

export default authService;
