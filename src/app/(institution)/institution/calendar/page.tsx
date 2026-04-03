'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CalendarDays, Plus, X } from 'lucide-react';
import { format } from 'date-fns';
import { useMyInstitution } from '@/hooks/use-institutions';
import apiClient from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const EVENT_TYPES = [
  { value: 'HOLIDAY', label: 'Holiday' },
  { value: 'EXAM', label: 'Exam' },
  { value: 'EXAM_PERIOD', label: 'Exam Period' },
  { value: 'UNIVERSITY_EVENT', label: 'University Event' },
  { value: 'DEADLINE', label: 'Deadline' },
  { value: 'NOTICE', label: 'Notice' },
  { value: 'CLASS_SCHEDULED', label: 'Class Scheduled' },
  { value: 'CLASS_RESCHEDULED', label: 'Class Rescheduled' },
  { value: 'CLASS_CANCELLED', label: 'Class Cancelled' },
  { value: 'ASSIGNMENT_DUE', label: 'Assignment Due' },
  { value: 'CUSTOM', label: 'Custom' },
];

const HIGH_PRIORITY = ['CLASS_CANCELLED', 'CLASS_RESCHEDULED'];

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: string;
  source: string;
  start_datetime: string;
  end_datetime?: string;
  is_all_day: boolean;
}

interface FormState {
  title: string;
  description: string;
  event_type: string;
  start_datetime: string;
  end_datetime: string;
  is_all_day: boolean;
  room_number: string;
  subject_name: string;
}

const defaultForm: FormState = {
  title: '',
  description: '',
  event_type: 'HOLIDAY',
  start_datetime: '',
  end_datetime: '',
  is_all_day: false,
  room_number: '',
  subject_name: '',
};

export default function InstitutionCalendarPage() {
  const { data: institution } = useMyInstitution();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(defaultForm);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['calendar', 'institution-admin', institution?.id],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/calendar?institution_id=${institution!.id}`);
      return res.data.data as CalendarEvent[];
    },
    enabled: !!institution,
  });

  const institutionEvents = events
    .filter((e) => e.source === 'INSTITUTION')
    .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime());

  const { mutate: createEvent, isPending } = useMutation({
    mutationFn: async () => {
      const toISO = (val: string, eod = false) => {
        if (form.is_all_day) {
          return new Date(val + (eod ? 'T23:59:59' : 'T00:00:00')).toISOString();
        }
        return new Date(val).toISOString();
      };

      const payload: Record<string, unknown> = {
        title: form.title,
        event_type: form.event_type,
        source: 'INSTITUTION',
        institution_id: institution!.id,
        is_all_day: form.is_all_day,
        start_datetime: toISO(form.start_datetime),
      };
      if (form.description) payload.description = form.description;
      if (form.end_datetime) payload.end_datetime = toISO(form.end_datetime, true);
      if (form.room_number) payload.room_number = form.room_number;
      if (form.subject_name) payload.subject_name = form.subject_name;

      const res = await apiClient.post('/v1/calendar', payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'institution-admin', institution?.id] });
      toast.success('Event created!');
      setShowForm(false);
      setForm(defaultForm);
    },
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { error?: { message?: string } } } })?.response?.data
          ?.error?.message ?? 'Failed to create event';
      toast.error(msg);
    },
  });

  const { mutate: deleteEvent } = useMutation({
    mutationFn: (eventId: string) => apiClient.delete(`/v1/calendar/${eventId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['calendar', 'institution-admin', institution?.id] });
      toast.success('Event deleted.');
    },
    onError: () => toast.error('Failed to delete event'),
  });

  const typeLabel = (type: string) =>
    EVENT_TYPES.find((t) => t.value === type)?.label ?? type.replace(/_/g, ' ');

  const isClassEvent = ['CLASS_SCHEDULED', 'CLASS_RESCHEDULED', 'CLASS_CANCELLED'].includes(
    form.event_type
  );

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">Institution Calendar</h1>
        <Button
          size="sm"
          variant={showForm ? 'outline' : 'default'}
          onClick={() => {
            setShowForm(!showForm);
            setForm(defaultForm);
          }}
        >
          {showForm ? (
            <><X className="h-4 w-4 mr-1.5" />Cancel</>
          ) : (
            <><Plus className="h-4 w-4 mr-1.5" />New Event</>
          )}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Create Institution Event</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Mid-term Exam Week"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Event Type *</Label>
                <Select
                  value={form.event_type}
                  onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                >
                  {EVENT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5 flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_all_day}
                    onChange={(e) => setForm({ ...form, is_all_day: e.target.checked })}
                    className="h-4 w-4 rounded border-stone-300"
                  />
                  <span className="text-sm text-stone-700">All day</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Start *</Label>
                <Input
                  type={form.is_all_day ? 'date' : 'datetime-local'}
                  value={form.start_datetime}
                  onChange={(e) => setForm({ ...form, start_datetime: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>End (optional)</Label>
                <Input
                  type={form.is_all_day ? 'date' : 'datetime-local'}
                  value={form.end_datetime}
                  onChange={(e) => setForm({ ...form, end_datetime: e.target.value })}
                />
              </div>
            </div>

            {isClassEvent && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Subject (optional)</Label>
                  <Input
                    value={form.subject_name}
                    onChange={(e) => setForm({ ...form, subject_name: e.target.value })}
                    placeholder="e.g. Mathematics"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Room (optional)</Label>
                  <Input
                    value={form.room_number}
                    onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                    placeholder="e.g. B-201"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label>Description (optional)</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="Additional details..."
              />
            </div>

            {HIGH_PRIORITY.includes(form.event_type) && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded px-3 py-2">
                This event type is high-priority — all members will receive a notification immediately.
              </p>
            )}

            <Button
              onClick={() => createEvent()}
              disabled={isPending || !form.title.trim() || !form.start_datetime}
              className="w-full"
            >
              {isPending ? 'Creating...' : 'Create Event'}
            </Button>
          </CardContent>
        </Card>
      )}

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 rounded-xl bg-white border border-stone-200 animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && institutionEvents.length === 0 && !showForm && (
        <div className="text-center py-12">
          <CalendarDays className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400">No events yet. Create the first one!</p>
        </div>
      )}

      <div className="space-y-2">
        {institutionEvents.map((event) => (
          <div
            key={event.id}
            className="flex items-start gap-4 p-4 bg-white rounded-xl border border-stone-200"
          >
            <div className="text-center min-w-[40px] shrink-0">
              <p className="text-xs font-bold text-[#cc7722]">
                {format(new Date(event.start_datetime), 'MMM')}
              </p>
              <p className="text-lg font-bold leading-none">
                {format(new Date(event.start_datetime), 'd')}
              </p>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-medium text-stone-900">{event.title}</p>
                <Badge
                  className={cn(
                    'text-xs border',
                    HIGH_PRIORITY.includes(event.event_type)
                      ? 'bg-red-50 text-red-700 border-red-200'
                      : 'bg-purple-50 text-purple-700 border-purple-200'
                  )}
                >
                  {typeLabel(event.event_type)}
                </Badge>
              </div>
              {event.description && (
                <p className="text-xs text-stone-400 mt-0.5 truncate">{event.description}</p>
              )}
              {!event.is_all_day && (
                <p className="text-xs text-stone-400 mt-0.5">
                  {format(new Date(event.start_datetime), 'h:mm a')}
                  {event.end_datetime &&
                    ` – ${format(new Date(event.end_datetime), 'h:mm a')}`}
                </p>
              )}
            </div>
            <button
              onClick={() => deleteEvent(event.id)}
              className="p-1 rounded hover:bg-stone-100 text-stone-400 hover:text-red-500 shrink-0"
              title="Delete event"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
