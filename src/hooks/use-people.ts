'use client';
import { useQuery } from '@tanstack/react-query';
import institutionService from '@/services/institution.service';
import { useDebounce } from './use-debounce';

export function useInstitutionMembers(institutionId: string | null, search: string = '') {
  const debouncedSearch = useDebounce(search, 300);

  return useQuery({
    queryKey: ['people', institutionId, debouncedSearch],
    queryFn: () =>
      institutionService.getMembers(institutionId!, {
        search: debouncedSearch || undefined,
        limit: 50,
      }),
    enabled: !!institutionId,
  });
}
