'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Users, FileText, UserCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useMyInstitution, useCreateInstitution } from '@/hooks/use-institutions';

const createSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  type: z.enum(['SCHOOL', 'COLLEGE', 'UNIVERSITY', 'OTHER']),
  city: z.string().min(1, 'City is required'),
  country: z.string().min(1, 'Country is required'),
  contact_email: z.string().email('Invalid email'),
  description: z.string().optional(),
  website: z.string().url().optional().or(z.literal('')),
});

type CreateFormData = z.infer<typeof createSchema>;

export default function InstitutionDashboardPage() {
  const { data: institution, isLoading } = useMyInstitution();
  const { mutate: createInstitution, isPending } = useCreateInstitution();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: { type: 'UNIVERSITY' },
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="h-32 rounded-xl bg-white border border-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Create Your Institution</CardTitle>
            <CardDescription>
              Set up your institution&apos;s profile to get started
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit((data) => createInstitution(data))}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label>Institution Name</Label>
                <Input {...register('name')} placeholder="e.g. State University" />
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select {...register('type')}>
                    <option value="UNIVERSITY">University</option>
                    <option value="COLLEGE">College</option>
                    <option value="SCHOOL">School</option>
                    <option value="OTHER">Other</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Contact Email</Label>
                  <Input {...register('contact_email')} type="email" />
                  {errors.contact_email && (
                    <p className="text-xs text-red-500">{errors.contact_email.message}</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>City</Label>
                  <Input {...register('city')} />
                  {errors.city && <p className="text-xs text-red-500">{errors.city.message}</p>}
                </div>
                <div className="space-y-1.5">
                  <Label>Country</Label>
                  <Input {...register('country')} />
                  {errors.country && (
                    <p className="text-xs text-red-500">{errors.country.message}</p>
                  )}
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Description (optional)</Label>
                <Input {...register('description')} />
              </div>
              <div className="space-y-1.5">
                <Label>Website (optional)</Label>
                <Input {...register('website')} type="url" placeholder="https://..." />
              </div>
              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? 'Creating...' : 'Create Institution'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-start gap-4">
        <div className="h-16 w-16 rounded-xl bg-[#cc7722]/10 flex items-center justify-center">
          <Building2 className="h-8 w-8 text-[#cc7722]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-stone-800">{institution.name}</h1>
          <p className="text-stone-500">
            {institution.type} · {institution.city}, {institution.country}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-50 flex items-center justify-center">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{institution.member_count ?? 0}</p>
              <p className="text-xs text-stone-400">Members</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <UserCheck className="h-5 w-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{institution.pending_count ?? 0}</p>
              <p className="text-xs text-stone-400">Pending Requests</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-50 flex items-center justify-center">
              <FileText className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-stone-400">Institution</p>
              <p className="text-sm font-medium">{institution.is_verified ? 'Verified' : 'Unverified'}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Institution Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-stone-400">Contact Email</dt>
              <dd className="font-medium">{institution.contact_email}</dd>
            </div>
            {institution.website && (
              <div>
                <dt className="text-stone-400">Website</dt>
                <dd>
                  <a href={institution.website} className="text-[#cc7722] hover:underline" target="_blank" rel="noreferrer">
                    {institution.website}
                  </a>
                </dd>
              </div>
            )}
            {institution.description && (
              <div className="col-span-2">
                <dt className="text-stone-400">Description</dt>
                <dd>{institution.description}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
