'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import membershipService, { type RequestMembershipInput } from '@/services/membership.service';

export function useMyMemberships() {
  return useQuery({
    queryKey: ['memberships', 'me'],
    queryFn: () => membershipService.getMyMemberships(),
  });
}

export function useInstitutionMemberships(
  institutionId: string | null,
  params?: { page?: number; limit?: number; status?: string }
) {
  return useQuery({
    queryKey: ['memberships', 'institution', institutionId, params],
    queryFn: () => membershipService.getInstitutionMemberships(institutionId!, params),
    enabled: !!institutionId,
  });
}

export function useRequestMembership() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RequestMembershipInput) => membershipService.request(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships', 'me'] });
      toast.success('Membership request sent!');
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Failed to send request';
      toast.error(msg);
    },
  });
}

export function useApproveMembership(institutionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) => membershipService.approve(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships', 'institution', institutionId] });
      toast.success('Membership approved!');
    },
    onError: () => toast.error('Failed to approve membership'),
  });
}

export function useRejectMembership(institutionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ membershipId, reason }: { membershipId: string; reason?: string }) =>
      membershipService.reject(membershipId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships', 'institution', institutionId] });
      toast.success('Membership rejected.');
    },
    onError: () => toast.error('Failed to reject membership'),
  });
}

export function useRemoveMembership(institutionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (membershipId: string) => membershipService.remove(membershipId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['memberships', 'institution', institutionId] });
      queryClient.invalidateQueries({ queryKey: ['institution', 'me'] });
      toast.success('Member removed.');
    },
    onError: () => toast.error('Failed to remove member'),
  });
}
