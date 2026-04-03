'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow, format } from 'date-fns';
import { MapPin, Calendar, Building2, Briefcase, MessageSquare } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import apiClient from '@/lib/api-client';
import postService from '@/services/post.service';
import { useAuthStore } from '@/stores/auth-store';
import { useCreateConversation } from '@/hooks/use-conversations';
import type { PostSummary } from 'shared/src/types';

interface PublicUser {
  id: string;
  full_name: string;
  profile_picture: string | null;
  bio: string | null;
  location: string | null;
  account_type: string;
  created_at: string;
  memberships: {
    id: string;
    role: string;
    batch: string | null;
    department: string | null;
    institution: { id: string; name: string; logo: string | null };
  }[];
  work_experiences: {
    id: string;
    company: string;
    position: string;
    employment_type: string | null;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
  }[];
}

export default function PublicProfilePage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = React.use(params);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const currentUser = useAuthStore((s) => s.user);
  const router = useRouter();
  const { mutate: createConversation, isPending: startingChat } = useCreateConversation();

  const { data: user, isLoading } = useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/users/${userId}`);
      return res.data.data as PublicUser;
    },
    enabled: !!userId,
  });

  const { data: postsData } = useQuery({
    queryKey: ['posts', 'user', userId],
    queryFn: () => postService.listByUser(userId),
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="h-40 rounded-xl bg-white border border-stone-200 animate-pulse" />
        <div className="h-32 rounded-xl bg-white border border-stone-200 animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <p className="text-stone-400">User not found.</p>
      </div>
    );
  }

  const isSelf = currentUser?.id === userId;
  const initials = user.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const avatarSrc = user.profile_picture ? `${apiUrl}${user.profile_picture}` : undefined;
  const posts: PostSummary[] = postsData?.posts ?? [];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <Avatar className="h-20 w-20 shrink-0">
              <AvatarImage src={avatarSrc} alt={user.full_name} />
              <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-xl font-bold text-stone-900">{user.full_name}</h1>
                  {user.bio && <p className="text-sm text-stone-600 mt-1">{user.bio}</p>}
                </div>
                {!isSelf && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="shrink-0"
                    disabled={startingChat}
                    onClick={() =>
                      createConversation(userId, {
                        onSuccess: (conv) => router.push(`/messages?conversationId=${conv.id}`),
                      })
                    }
                  >
                    <MessageSquare className="h-4 w-4 mr-1.5" />
                    Message
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-3 mt-2">
                {user.location && (
                  <span className="flex items-center gap-1 text-xs text-stone-400">
                    <MapPin className="h-3.5 w-3.5" />
                    {user.location}
                  </span>
                )}
                <span className="flex items-center gap-1 text-xs text-stone-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Joined {formatDistanceToNow(new Date(user.created_at), { addSuffix: true })}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {user.memberships.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-stone-600 flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Institutions
            </h2>
            {user.memberships.map((m) => (
              <div key={m.id} className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">{m.institution.name}</p>
                  <p className="text-xs text-stone-400">
                    {m.role}
                    {m.department ? ` · ${m.department}` : ''}
                    {m.batch ? ` · Batch ${m.batch}` : ''}
                  </p>
                </div>
                <Badge variant="secondary" className="text-xs">{m.role}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {user.work_experiences.length > 0 && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <h2 className="text-sm font-semibold text-stone-600 flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              Work Experience
            </h2>
            {user.work_experiences.map((exp) => (
              <div key={exp.id} className="flex items-start gap-3">
                <div className="h-8 w-8 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                  <Briefcase className="h-4 w-4 text-stone-400" />
                </div>
                <div>
                  <p className="text-sm font-medium">{exp.position}</p>
                  <p className="text-xs text-stone-500">{exp.company}</p>
                  <p className="text-xs text-stone-400">
                    {format(new Date(exp.start_date), 'MMM yyyy')} –{' '}
                    {exp.is_current
                      ? 'Present'
                      : exp.end_date
                      ? format(new Date(exp.end_date), 'MMM yyyy')
                      : ''}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-stone-600">
          Posts{posts.length > 0 ? ` · ${posts.length}` : ''}
        </h2>
        {posts.length > 0 ? (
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
                <p className="text-xs text-stone-400 mt-2">
                  {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                </p>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-6">
            <p className="text-stone-400 text-sm">No public posts yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
