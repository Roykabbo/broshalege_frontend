'use client';
import Link from 'next/link';
import { Check, X, Clock } from 'lucide-react';
import { useMyInstitution } from '@/hooks/use-institutions';
import { useInstitutionMemberships, useApproveMembership, useRejectMembership } from '@/hooks/use-memberships';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

export default function RequestsPage() {
  const { data: institution } = useMyInstitution();
  const { data, isLoading } = useInstitutionMemberships(institution?.id ?? null, {
    status: 'PENDING',
    limit: 50,
  });
  const { mutate: approve, isPending: approving } = useApproveMembership(institution?.id ?? '');
  const { mutate: reject, isPending: rejecting } = useRejectMembership(institution?.id ?? '');
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const pending = data?.memberships ?? [];

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">Membership Requests</h1>
        <span className="text-sm text-stone-400">{pending.length} pending</span>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && pending.length === 0 && (
        <div className="text-center py-12">
          <Clock className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400">No pending membership requests.</p>
        </div>
      )}

      <div className="space-y-3">
        {pending.map((req) => {
          const initials = req.user.full_name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          const avatarSrc = req.user.profile_picture
            ? `${apiUrl}${req.user.profile_picture}`
            : undefined;

          return (
            <div
              key={req.id}
              className="flex items-start gap-4 p-4 bg-white rounded-xl border border-stone-200"
            >
              <Link href={`/profile/${req.user.id}`} className="shrink-0">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={avatarSrc} alt={req.user.full_name} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/profile/${req.user.id}`} className="text-sm font-medium text-stone-900 hover:underline">
                  {req.user.full_name}
                </Link>
                <p className="text-xs text-stone-400">{req.user.email}</p>
                <div className="mt-1 flex flex-wrap gap-2 text-xs text-stone-500">
                  <span className="bg-stone-100 px-1.5 py-0.5 rounded">{req.role}</span>
                  {req.department && (
                    <span className="bg-stone-100 px-1.5 py-0.5 rounded">{req.department}</span>
                  )}
                  {req.batch && (
                    <span className="bg-stone-100 px-1.5 py-0.5 rounded">Batch {req.batch}</span>
                  )}
                  {req.student_id && (
                    <span className="bg-stone-100 px-1.5 py-0.5 rounded">ID: {req.student_id}</span>
                  )}
                </div>
                <p className="text-xs text-stone-400 mt-1">
                  Requested {formatDistanceToNow(new Date(req.requested_at), { addSuffix: true })}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:bg-red-50 border-red-200"
                  onClick={() => reject({ membershipId: req.id })}
                  disabled={rejecting}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="sm"
                  onClick={() => approve(req.id)}
                  disabled={approving}
                >
                  <Check className="h-3.5 w-3.5 mr-1" />
                  Approve
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
