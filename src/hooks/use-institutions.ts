'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import institutionService from '@/services/institution.service';
import type { InstitutionStructure } from 'shared/src/types';

export function useMyInstitution() {
  return useQuery({
    queryKey: ['institution', 'me'],
    queryFn: () => institutionService.getMyInstitution(),
  });
}

export function useSearchInstitutions(query: string) {
  return useQuery({
    queryKey: ['institutions', 'search', query],
    queryFn: () => institutionService.search(query),
    enabled: query.length > 1,
  });
}

export function useInstitution(institutionId: string | null) {
  return useQuery({
    queryKey: ['institution', institutionId],
    queryFn: () => institutionService.getById(institutionId!),
    enabled: !!institutionId,
  });
}

export function useCreateInstitution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Parameters<typeof institutionService.create>[0]) =>
      institutionService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institution', 'me'] });
      toast.success('Institution created!');
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Failed to create institution';
      toast.error(msg);
    },
  });
}

export function useUpdateStructure(institutionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (structure: InstitutionStructure) =>
      institutionService.updateStructure(institutionId, structure),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institution', institutionId] });
      queryClient.invalidateQueries({ queryKey: ['institution', 'me'] });
      toast.success('Structure updated!');
    },
    onError: () => toast.error('Failed to update structure'),
  });
}

export function useInstitutionMembers(
  institutionId: string | null,
  params?: { page?: number; limit?: number; search?: string }
) {
  return useQuery({
    queryKey: ['institution-members', institutionId, params],
    queryFn: () => institutionService.getMembers(institutionId!, params),
    enabled: !!institutionId,
  });
}
