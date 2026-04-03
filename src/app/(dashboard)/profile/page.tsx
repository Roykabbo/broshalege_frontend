'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Edit2, Save, X, Plus, Briefcase, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { ProfilePictureUpload } from '@/components/profile/profile-picture-upload';
import { AddInstitutionDialog } from '@/components/membership/add-institution-dialog';
import { useAuthStore } from '@/stores/auth-store';
import { useMyMemberships } from '@/hooks/use-memberships';
import userService, { type WorkExperience, type WorkExperienceInput } from '@/services/user.service';

interface ProfileFormData {
  full_name: string;
  bio: string;
  location: string;
  phone_number: string;
}

const EMPLOYMENT_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time',
  PART_TIME: 'Part-time',
  INTERNSHIP: 'Internship',
  FREELANCE: 'Freelance',
  CONTRACT: 'Contract',
};

function toDateInput(iso: string) {
  return iso ? iso.slice(0, 10) : '';
}

const defaultWeForm: WorkExperienceInput = {
  company: '',
  position: '',
  employment_type: 'FULL_TIME',
  location: '',
  is_current: false,
  start_date: '',
  end_date: '',
  description: '',
  visibility: 'PUBLIC',
};

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showWeForm, setShowWeForm] = useState(false);
  const [editingWe, setEditingWe] = useState<WorkExperience | null>(null);
  const [weForm, setWeForm] = useState<WorkExperienceInput>(defaultWeForm);

  const { data: memberships } = useMyMemberships();
  const queryClient = useQueryClient();

  const { data: profile } = useQuery({
    queryKey: ['user', 'me'],
    queryFn: () => userService.getMe(),
  });

  const { data: workExperiences = [] } = useQuery({
    queryKey: ['work-experiences', 'me'],
    queryFn: () => userService.getWorkExperiences(),
  });

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: (data: Partial<ProfileFormData>) => userService.updateMe(data),
    onSuccess: (data) => {
      if (user) setUser({ ...user, full_name: data.full_name, profile_picture: data.profile_picture });
      queryClient.invalidateQueries({ queryKey: ['user', 'me'] });
      toast.success('Profile updated!');
      setEditing(false);
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const { mutate: createWe, isPending: creatingWe } = useMutation({
    mutationFn: (data: WorkExperienceInput) => userService.createWorkExperience(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-experiences', 'me'] });
      toast.success('Work experience added!');
      setShowWeForm(false);
      setWeForm(defaultWeForm);
    },
    onError: () => toast.error('Failed to add work experience'),
  });

  const { mutate: updateWe, isPending: updatingWe } = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<WorkExperienceInput> }) =>
      userService.updateWorkExperience(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-experiences', 'me'] });
      toast.success('Updated!');
      setEditingWe(null);
      setWeForm(defaultWeForm);
    },
    onError: () => toast.error('Failed to update'),
  });

  const { mutate: deleteWe } = useMutation({
    mutationFn: (id: string) => userService.deleteWorkExperience(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['work-experiences', 'me'] });
      toast.success('Removed.');
    },
    onError: () => toast.error('Failed to remove'),
  });

  const { register, handleSubmit, reset } = useForm<ProfileFormData>({
    values: {
      full_name: profile?.full_name ?? '',
      bio: profile?.bio ?? '',
      location: profile?.location ?? '',
      phone_number: profile?.phone_number ?? '',
    },
  });

  const openEditWe = (we: WorkExperience) => {
    setEditingWe(we);
    setWeForm({
      company: we.company,
      position: we.position,
      employment_type: we.employment_type,
      location: we.location ?? '',
      is_current: we.is_current,
      start_date: we.start_date ? we.start_date.slice(0, 10) + 'T00:00:00.000Z' : '',
      end_date: we.end_date ? we.end_date.slice(0, 10) + 'T00:00:00.000Z' : '',
      description: we.description ?? '',
      visibility: we.visibility,
    });
    setShowWeForm(false);
  };

  const submitWeForm = () => {
    if (!weForm.company || !weForm.position || !weForm.start_date) {
      toast.error('Company, position, and start date are required');
      return;
    }
    const payload: WorkExperienceInput = {
      ...weForm,
      start_date: new Date(weForm.start_date).toISOString(),
      end_date: weForm.is_current ? undefined : (weForm.end_date ? new Date(weForm.end_date).toISOString() : undefined),
      location: weForm.location || undefined,
      description: weForm.description || undefined,
    };
    if (editingWe) {
      updateWe({ id: editingWe.id, data: payload });
    } else {
      createWe(payload);
    }
  };

  const statusColors: Record<string, string> = {
    VERIFIED: 'bg-green-100 text-green-700',
    PENDING: 'bg-yellow-100 text-yellow-700',
    REJECTED: 'bg-red-100 text-red-700',
  };

  const WeFormPanel = (
    <div className="mt-4 space-y-3 border-t border-stone-100 pt-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Company *</Label>
          <Input value={weForm.company} onChange={(e) => setWeForm({ ...weForm, company: e.target.value })} placeholder="e.g. Google" />
        </div>
        <div className="space-y-1.5">
          <Label>Position *</Label>
          <Input value={weForm.position} onChange={(e) => setWeForm({ ...weForm, position: e.target.value })} placeholder="e.g. Software Engineer" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Employment Type</Label>
          <Select value={weForm.employment_type} onChange={(e) => setWeForm({ ...weForm, employment_type: e.target.value as WorkExperienceInput['employment_type'] })}>
            {Object.entries(EMPLOYMENT_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Location</Label>
          <Input value={weForm.location} onChange={(e) => setWeForm({ ...weForm, location: e.target.value })} placeholder="City, Country" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Start Date *</Label>
          <Input type="date" value={toDateInput(weForm.start_date)} onChange={(e) => setWeForm({ ...weForm, start_date: e.target.value ? e.target.value + 'T00:00:00.000Z' : '' })} />
        </div>
        <div className="space-y-1.5">
          <Label>End Date</Label>
          <Input type="date" value={toDateInput(weForm.end_date ?? '')} onChange={(e) => setWeForm({ ...weForm, end_date: e.target.value ? e.target.value + 'T00:00:00.000Z' : '' })} disabled={weForm.is_current} />
        </div>
      </div>
      <label className="flex items-center gap-2 cursor-pointer text-sm text-stone-700">
        <input type="checkbox" checked={weForm.is_current} onChange={(e) => setWeForm({ ...weForm, is_current: e.target.checked, end_date: '' })} className="h-4 w-4 rounded border-stone-300" />
        I currently work here
      </label>
      <div className="space-y-1.5">
        <Label>Description (optional)</Label>
        <Textarea value={weForm.description} onChange={(e) => setWeForm({ ...weForm, description: e.target.value })} rows={2} placeholder="Brief description of your role…" />
      </div>
      <div className="space-y-1.5">
        <Label>Visibility</Label>
        <Select value={weForm.visibility} onChange={(e) => setWeForm({ ...weForm, visibility: e.target.value as WorkExperienceInput['visibility'] })}>
          <option value="PUBLIC">Public</option>
          <option value="INSTITUTION">Institution only</option>
          <option value="PRIVATE">Private</option>
        </Select>
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={submitWeForm} disabled={creatingWe || updatingWe}>
          {editingWe ? 'Save changes' : 'Add experience'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => { setShowWeForm(false); setEditingWe(null); setWeForm(defaultWeForm); }}>
          Cancel
        </Button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile card */}
      <Card>
        <CardHeader className="flex flex-row items-start justify-between">
          <CardTitle>My Profile</CardTitle>
          {!editing ? (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
              <Edit2 className="h-3.5 w-3.5 mr-1.5" />Edit
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => { reset(); setEditing(false); }}>
                <X className="h-3.5 w-3.5 mr-1.5" />Cancel
              </Button>
              <Button size="sm" onClick={handleSubmit((d) => updateProfile(d))} disabled={isPending}>
                <Save className="h-3.5 w-3.5 mr-1.5" />Save
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-6">
            <ProfilePictureUpload />
            <div className="flex-1 space-y-4">
              {editing ? (
                <>
                  <div className="space-y-1.5">
                    <Label>Full Name</Label>
                    <Input {...register('full_name')} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Bio</Label>
                    <Textarea {...register('bio')} rows={3} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>Location</Label>
                      <Input {...register('location')} placeholder="City, Country" />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Phone</Label>
                      <Input {...register('phone_number')} type="tel" />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="text-xl font-semibold">{profile?.full_name}</h2>
                    <p className="text-sm text-stone-500">{profile?.email}</p>
                  </div>
                  {profile?.bio && <p className="text-sm text-stone-700">{profile.bio}</p>}
                  {profile?.location && <p className="text-xs text-stone-400">{profile.location}</p>}
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Work Experience card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-stone-400" />
            Work Experience
          </CardTitle>
          <Button size="sm" variant="outline" onClick={() => { setShowWeForm((v) => !v); setEditingWe(null); setWeForm(defaultWeForm); }}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />Add
          </Button>
        </CardHeader>
        <CardContent>
          {(showWeForm && !editingWe) && WeFormPanel}

          {workExperiences.length === 0 && !showWeForm && (
            <p className="text-sm text-stone-400">No work experience added yet.</p>
          )}

          <div className="space-y-4 mt-2">
            {workExperiences.map((we) => (
              <div key={we.id}>
                {editingWe?.id === we.id ? (
                  WeFormPanel
                ) : (
                  <div className="flex gap-3 group">
                    <div className="h-9 w-9 rounded-lg bg-stone-100 flex items-center justify-center shrink-0 mt-0.5">
                      <Briefcase className="h-4 w-4 text-stone-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-stone-900">{we.position}</p>
                          <p className="text-sm text-stone-600">{we.company}</p>
                          <p className="text-xs text-stone-400 mt-0.5">
                            {EMPLOYMENT_LABELS[we.employment_type]}
                            {we.location && ` · ${we.location}`}
                          </p>
                          <p className="text-xs text-stone-400">
                            {format(new Date(we.start_date), 'MMM yyyy')} –{' '}
                            {we.is_current ? 'Present' : we.end_date ? format(new Date(we.end_date), 'MMM yyyy') : ''}
                          </p>
                        </div>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEditWe(we)}>
                            <Edit2 className="h-3.5 w-3.5 text-stone-400" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => deleteWe(we.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-stone-400 hover:text-red-500" />
                          </Button>
                        </div>
                      </div>
                      {we.description && (
                        <p className="text-xs text-stone-500 mt-1.5 leading-relaxed">{we.description}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Institutions card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between py-4">
          <CardTitle className="text-base">My Institutions</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setShowAddDialog(true)}>
            <Plus className="h-3.5 w-3.5 mr-1.5" />Join
          </Button>
        </CardHeader>
        <CardContent>
          {!memberships?.length && (
            <p className="text-sm text-stone-400">You haven&apos;t joined any institutions yet.</p>
          )}
          <div className="space-y-3">
            {memberships?.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{m.institution.name}</p>
                  <p className="text-xs text-stone-400">
                    {m.role} {m.department ? `· ${m.department}` : ''}
                  </p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[m.status] ?? 'bg-stone-100 text-stone-600'}`}>
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <AddInstitutionDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
    </div>
  );
}
