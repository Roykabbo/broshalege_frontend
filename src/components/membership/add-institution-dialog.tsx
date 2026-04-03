'use client';
import { useState } from 'react';
import { Search, Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { useSearchInstitutions } from '@/hooks/use-institutions';
import { useRequestMembership } from '@/hooks/use-memberships';
import { useDebounce } from '@/hooks/use-debounce';
import type { InstitutionSummary, InstitutionStructure } from 'shared/src/types';

interface AddInstitutionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface MembershipFormData {
  role: 'STUDENT' | 'ALUMNI' | 'FACULTY' | 'STAFF';
  department?: string;
  batch?: string;
  student_id?: string;
  enrollment_year?: number;
}

export function AddInstitutionDialog({ open, onOpenChange }: AddInstitutionDialogProps) {
  const [step, setStep] = useState<'search' | 'form'>('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionSummary | null>(null);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const { data: searchResults, isLoading } = useSearchInstitutions(debouncedSearch);
  const { mutate: requestMembership, isPending } = useRequestMembership();

  const { register, handleSubmit, watch, reset } = useForm<MembershipFormData>({
    defaultValues: { role: 'STUDENT' },
  });

  const selectedRole = watch('role');

  const handleSelectInstitution = (institution: InstitutionSummary) => {
    setSelectedInstitution(institution);
    setStep('form');
  };

  const onSubmit = (data: MembershipFormData) => {
    if (!selectedInstitution) return;
    requestMembership(
      {
        institution_id: selectedInstitution.id,
        ...data,
      },
      {
        onSuccess: () => {
          onOpenChange(false);
          setStep('search');
          setSearchQuery('');
          setSelectedInstitution(null);
          reset();
        },
      }
    );
  };

  const handleClose = () => {
    onOpenChange(false);
    setStep('search');
    setSearchQuery('');
    setSelectedInstitution(null);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        {step === 'search' ? (
          <>
            <DialogHeader>
              <DialogTitle>Find Your Institution</DialogTitle>
            </DialogHeader>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search institutions..."
                className="pl-9"
              />
            </div>
            <div className="mt-2 space-y-1 max-h-64 overflow-y-auto">
              {isLoading && (
                <p className="text-sm text-stone-400 text-center py-4">Searching...</p>
              )}
              {!isLoading && debouncedSearch.length > 1 && searchResults?.length === 0 && (
                <p className="text-sm text-stone-400 text-center py-4">No institutions found</p>
              )}
              {searchResults?.map((institution) => (
                <button
                  key={institution.id}
                  onClick={() => handleSelectInstitution(institution)}
                  className="w-full flex items-start gap-3 p-3 rounded-lg hover:bg-stone-50 text-left"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900">{institution.name}</p>
                    <p className="text-xs text-stone-400">
                      {institution.type} · {institution.city}, {institution.country}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            <DialogHeader>
              <DialogTitle>Join {selectedInstitution?.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-2">
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select {...register('role')}>
                  <option value="STUDENT">Student</option>
                  <option value="ALUMNI">Alumni</option>
                  <option value="FACULTY">Faculty</option>
                  <option value="STAFF">Staff</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Department (optional)</Label>
                <Input {...register('department')} placeholder="e.g. Computer Science" />
              </div>

              <div className="space-y-1.5">
                <Label>Batch / Year (optional)</Label>
                <Input {...register('batch')} placeholder="e.g. 2024" />
              </div>

              {(selectedRole === 'STUDENT' || selectedRole === 'ALUMNI') && (
                <>
                  <div className="space-y-1.5">
                    <Label>Student ID</Label>
                    <Input {...register('student_id')} placeholder="Your student ID" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Enrollment Year</Label>
                    <Input
                      type="number"
                      {...register('enrollment_year', { valueAsNumber: true })}
                      placeholder="e.g. 2020"
                    />
                  </div>
                </>
              )}
            </div>
            <DialogFooter className="mt-4 gap-2">
              <Button type="button" variant="outline" onClick={() => setStep('search')}>
                Back
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Sending...' : 'Send Request'}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
