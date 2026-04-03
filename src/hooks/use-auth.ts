'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import authService, { type LoginInput, type RegisterInput } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth-store';
import { useInstitutionStore } from '@/stores/institution-store';

export function useLogin() {
  const { setUser, setAccessToken } = useAuthStore();
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginInput) => authService.login(data),
    onSuccess: (data) => {
      setUser(data.user);
      setAccessToken(data.access_token);
      toast.success('Welcome back!');
      if (data.user?.account_type === 'INSTITUTION') {
        router.push('/institution/dashboard');
      } else {
        router.push('/feed');
      }
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Login failed';
      toast.error(msg);
    },
  });
}

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterInput) => authService.register(data),
    onSuccess: (data) => {
      toast.success('Account created! Please check your email to verify.');
      if (data.user?.account_type === 'INSTITUTION') {
        router.push('/login');
      } else {
        router.push('/login');
      }
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Registration failed';
      toast.error(msg);
    },
  });
}

export function useLogout() {
  const { logout } = useAuthStore();
  const { clearActiveInstitution } = useInstitutionStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      logout();
      clearActiveInstitution();
      queryClient.clear();
      router.push('/login');
    },
  });
}
