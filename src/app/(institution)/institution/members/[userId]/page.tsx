'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow, format } from 'date-fns';
import {
  ArrowLeft, Mail, MapPin, Calendar, GraduationCap,
  BookOpen, Hash, Layers, UserX, Clock, BadgeCheck,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useMyInstitution } from '@/hooks/use-institutions';
import { useRemoveMembership } from '@/hooks/use-memberships';
import institutionService from '@/services/institution.service';
import postService from '@/services/post.service';

const ROLE_COLORS: Record<string, string> = {
  STUDENT: 'bg-blue-50 text-blue-700',
  ALUMNI: 'bg-purple-50 text-purple-700',
  FACULTY: 'bg-green-50 text-green-700',
  STAFF: 'bg-amber-50 text-amber-700',
};

export default function MemberDetailPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = React.use(params);
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const [confirmRemove, setConfirmRemove] = useState(false);

  const { data: institution } = useMyInstitution();
  const institutionId = institution?.id ?? null;

  const { data: member, isLoading } = useQuery({
    queryKey: ['member-detail', institutionId, userId],
    queryFn: () => institutionService.getMemberDetail(institutionId!, userId),
    enabled: !!institutionId && !!userId,
  });

  const { data: postsData } = useQuery({
    queryKey: ['posts', 'user', userId, institutionId],
    queryFn: () => postService.listByUser(userId, { institution_id: institutionId! }),
    enabled: !!userId && !!institutionId,
  });

  const { mutate: removeMember, isPending: removing } = useRemoveMembership(institutionId ?? '');

  if (isLoading || !institution) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-10 w-32 rounded-lg bg-stone-200 animate-pulse" />
        <div className="h-44 rounded-xl bg-white border border-stone-200 animate-pulse" />
        <div className="h-44 rounded-xl bg-white border border-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center">
        <p className="text-stone-400">Member not found.</p>
        <Link href="/institution/members" className="mt-4 inline-block text-sm text-[#cc7722] hover:underline">
          ← Back to Members
        </Link>
      </div>
    );
  }

  const { user } = member;
  const posts = postsData?.posts ?? [];

  const initials = user.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const avatarSrc = user.profile_picture ? `${apiUrl}${user.profile_picture}` : undefined;
  const roleColor = ROLE_COLORS[member.role] ?? 'bg-stone-100 text-stone-700';

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Back nav */}
      <Link
        href="/institution/members"
        className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Members
      </Link>

      {/* Profile header card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <Avatar className="h-20 w-20 shrink-0">
              <AvatarImage src={avatarSrc} alt={user.full_name} />
              <AvatarFallback className="text-2xl font-semibold">{initials}</AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h1 className="text-xl font-bold text-stone-900">{user.full_name}</h1>
                  <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColor}`}>
                    {member.role}
                  </span>
                </div>

                {/* Remove member */}
                {!confirmRemove ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => setConfirmRemove(true)}
                  >
                    <UserX className="h-4 w-4 mr-1.5" />
                    Remove Member
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-stone-500">Remove this member?</span>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={removing}
                      onClick={() =>
                        removeMember(member.id, {
                          onSuccess: () => router.push('/institution/members'),
                        })
                      }
                    >
                      {removing ? 'Removing…' : 'Confirm'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setConfirmRemove(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
                <span className="flex items-center gap-1.5 text-sm text-stone-500">
                  <Mail className="h-3.5 w-3.5" />
                  {user.email}
                </span>
                {user.location && (
                  <span className="flex items-center gap-1.5 text-sm text-stone-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {user.location}
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-sm text-stone-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined platform {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                </span>
              </div>

              {user.bio && (
                <p className="mt-3 text-sm text-stone-600 leading-relaxed">{user.bio}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Membership details card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-[#cc7722]" />
            Membership Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5">Status</dt>
              <dd>
                <Badge
                  variant="secondary"
                  className={
                    member.status === 'VERIFIED'
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : 'bg-stone-100 text-stone-600'
                  }
                >
                  {member.status}
                </Badge>
              </dd>
            </div>

            {member.department && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5 flex items-center gap-1">
                  <BookOpen className="h-3 w-3" /> Department
                </dt>
                <dd className="font-medium text-stone-800">{member.department}</dd>
              </div>
            )}

            {member.batch && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5 flex items-center gap-1">
                  <Layers className="h-3 w-3" /> Batch
                </dt>
                <dd className="font-medium text-stone-800">{member.batch}</dd>
              </div>
            )}

            {member.program && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5">Program</dt>
                <dd className="font-medium text-stone-800">{member.program}</dd>
              </div>
            )}

            {member.student_id && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5 flex items-center gap-1">
                  <Hash className="h-3 w-3" /> Student ID
                </dt>
                <dd className="font-mono font-medium text-stone-800">{member.student_id}</dd>
              </div>
            )}

            {member.enrollment_year && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5 flex items-center gap-1">
                  <GraduationCap className="h-3 w-3" /> Enrollment Year
                </dt>
                <dd className="font-medium text-stone-800">{member.enrollment_year}</dd>
              </div>
            )}

            {member.graduation_year && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5">Graduation Year</dt>
                <dd className="font-medium text-stone-800">{member.graduation_year}</dd>
              </div>
            )}

            <div>
              <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Requested
              </dt>
              <dd className="text-stone-600">{format(new Date(member.requested_at), 'MMM d, yyyy')}</dd>
            </div>

            {member.verified_at && (
              <div>
                <dt className="text-xs font-medium text-stone-400 uppercase tracking-wide mb-0.5">Verified</dt>
                <dd className="text-stone-600">{format(new Date(member.verified_at), 'MMM d, yyyy')}</dd>
              </div>
            )}
          </dl>
        </CardContent>
      </Card>

      {/* Posts in this institution */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-700 flex items-center gap-2">
          Posts in {institution.name}
          <span className="text-stone-400 font-normal">({posts.length})</span>
        </h2>

        {posts.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-sm text-stone-400">No posts yet in this institution.</p>
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post.id}>
              <CardContent className="p-4">
                <p className="text-sm text-stone-800 whitespace-pre-wrap">{post.content}</p>
                {post.attachments && post.attachments.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {post.attachments.map((url, i) => (
                      <img
                        key={i}
                        src={`${apiUrl}${url}`}
                        alt={`Attachment ${i + 1}`}
                        className="rounded-lg w-full h-32 object-cover border border-stone-100"
                      />
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-stone-50 text-xs text-stone-400">
                  <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
                  {post.is_pinned && <span className="text-[#cc7722]">Pinned</span>}
                  <span>{post.comment_count} comments</span>
                  <span>{post.upvote_count} upvotes</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
