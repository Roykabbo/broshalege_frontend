'use client';
import { useQuery } from '@tanstack/react-query';
import { CalendarDays } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { useState } from 'react';
import apiClient from '@/lib/api-client';
import { useInstitutionStore } from '@/stores/institution-store';
import { cn } from '@/lib/utils';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: string;
  source: 'INSTITUTION' | 'GROUP';
  start_datetime: string;
  end_datetime?: string;
  notification_priority?: string;
}

export default function CalendarPage() {
  const { activeInstitutionId } = useInstitutionStore();
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: events = [], isLoading } = useQuery({
    queryKey: ['calendar', activeInstitutionId],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/calendar?institution_id=${activeInstitutionId}`);
      return res.data.data as CalendarEvent[];
    },
    enabled: !!activeInstitutionId,
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventsForDay = (day: Date) =>
    events.filter((e) => isSameDay(new Date(e.start_datetime), day));

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">Calendar</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
            }
            className="p-1 rounded hover:bg-stone-100 text-stone-600"
          >
            ‹
          </button>
          <span className="text-sm font-medium min-w-[120px] text-center">
            {format(currentDate, 'MMMM yyyy')}
          </span>
          <button
            onClick={() =>
              setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
            }
            className="p-1 rounded hover:bg-stone-100 text-stone-600"
          >
            ›
          </button>
        </div>
      </div>

      {!activeInstitutionId ? (
        <div className="text-center py-12">
          <CalendarDays className="h-12 w-12 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-400">Join an institution to view your calendar.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-stone-200 shadow-sm overflow-hidden">
          <div className="grid grid-cols-7 border-b border-stone-200">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="text-center text-xs font-medium text-stone-400 py-2">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {/* Empty cells for first week offset */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="border-b border-r border-stone-100 min-h-[80px]" />
            ))}
            {days.map((day, i) => {
              const dayEvents = getEventsForDay(day);
              const isLast = (monthStart.getDay() + i + 1) % 7 === 0;
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    'border-b border-r border-stone-100 min-h-[80px] p-1',
                    isLast && 'border-r-0'
                  )}
                >
                  <div
                    className={cn(
                      'text-xs font-medium w-6 h-6 flex items-center justify-center rounded-full mb-1',
                      isToday(day) && 'bg-[#cc7722] text-white'
                    )}
                  >
                    {format(day, 'd')}
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 2).map((e) => (
                      <div
                        key={e.id}
                        className={cn(
                          'text-[10px] px-1 py-0.5 rounded truncate',
                          e.source === 'INSTITUTION'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-amber-100 text-amber-700',
                          e.notification_priority === 'HIGH' && 'bg-red-100 text-red-700'
                        )}
                      >
                        {e.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-[10px] text-stone-400">+{dayEvents.length - 2} more</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Upcoming events list */}
      {events.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-medium text-stone-500 uppercase tracking-wider">
            Upcoming Events
          </h2>
          {events
            .filter((e) => new Date(e.start_datetime) >= new Date())
            .sort((a, b) => new Date(a.start_datetime).getTime() - new Date(b.start_datetime).getTime())
            .slice(0, 5)
            .map((e) => (
              <div
                key={e.id}
                className="flex items-start gap-3 p-3 bg-white rounded-lg border border-stone-200"
              >
                <div className="text-center min-w-[36px]">
                  <p className="text-xs font-bold text-[#cc7722]">
                    {format(new Date(e.start_datetime), 'MMM')}
                  </p>
                  <p className="text-lg font-bold leading-none">
                    {format(new Date(e.start_datetime), 'd')}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium">{e.title}</p>
                  {e.description && (
                    <p className="text-xs text-stone-400">{e.description}</p>
                  )}
                  <p className="text-xs text-stone-400 mt-0.5">
                    {e.source === 'INSTITUTION' ? 'Institution' : 'Group'} · {e.event_type.replace(/_/g, ' ')}
                  </p>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
