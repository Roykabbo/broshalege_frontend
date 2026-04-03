'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Users, BookOpen, UserCog, Heart, MessageCircle, ChevronDown, ChevronUp, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import apiClient from '@/lib/api-client';
import { useInstitutionStore } from '@/stores/institution-store';
import { useAuthStore } from '@/stores/auth-store';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface GroupPost {
  id: string;
  content: string;
  author: { id: string; full_name: string; profile_picture: string | null };
  is_announcement: boolean;
  is_pinned: boolean;
  is_liked: boolean;
  _count: { comments: number; likes: number };
  created_at: string;
}

interface GroupMember {
  user_id: string;
  role: string;
  user: { id: string; full_name: string; profile_picture: string | null };
}

interface MyGroup {
  id: string;
  institution_id: string;
  department: string;
  batch: string;
  name: string;
  status: string;
  cr_user_id: string | null;
  cr_user: { id: string; full_name: string; profile_picture: string | null } | null;
  _count: { members: number };
  my_role: string;
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function GroupPage() {
  const { activeInstitutionId } = useInstitutionStore();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const [postContent, setPostContent] = useState('');
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const [showMembers, setShowMembers] = useState(false);

  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['groups', 'me'],
    queryFn: async () => {
      const res = await apiClient.get('/v1/groups/me');
      return res.data.data as MyGroup[];
    },
    enabled: !!activeInstitutionId,
  });

  const activeGroup = groups.find((g) => g.institution_id === activeInstitutionId);
  const isCR = activeGroup?.cr_user_id === user?.id;

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ['group-posts', activeGroup?.id],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/groups/${activeGroup!.id}/posts`);
      return res.data.data as { posts: GroupPost[]; meta: unknown };
    },
    enabled: !!activeGroup,
  });

  const { data: members = [] } = useQuery({
    queryKey: ['group-members', activeGroup?.id],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/groups/${activeGroup!.id}/members`);
      return res.data.data as GroupMember[];
    },
    enabled: !!activeGroup && showMembers,
  });

  const { mutate: createPost, isPending: posting } = useMutation({
    mutationFn: () =>
      apiClient.post(`/v1/groups/${activeGroup!.id}/posts`, {
        content: postContent,
        is_announcement: isAnnouncement,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-posts', activeGroup?.id] });
      setPostContent('');
      setIsAnnouncement(false);
      toast.success('Post published!');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message ?? 'Failed to post';
      toast.error(msg);
    },
  });

  const { mutate: toggleLike } = useMutation({
    mutationFn: (postId: string) =>
      apiClient.post(`/v1/groups/${activeGroup!.id}/posts/${postId}/like`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group-posts', activeGroup?.id] });
    },
  });

  const posts = postsData?.posts ?? [];

  if (!activeInstitutionId) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <BookOpen className="h-12 w-12 text-stone-300 mx-auto mb-4" />
        <p className="text-stone-400">Join an institution to see your class group.</p>
      </div>
    );
  }

  if (groupsLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-xl border border-stone-200 bg-white animate-pulse" />
        ))}
      </div>
    );
  }

  if (!activeGroup) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <Users className="h-12 w-12 text-stone-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-stone-700 mb-2">No Group Yet</h2>
        <p className="text-stone-400">
          You&apos;ll be added to a class group when your membership is approved with department and
          batch info.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Group header */}
      <div className="bg-white rounded-xl border border-stone-200 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold text-stone-800">{activeGroup.name}</h1>
            <p className="text-sm text-stone-400">
              {activeGroup.department} · Batch {activeGroup.batch}
            </p>
          </div>
          {isCR && (
            <Badge className="bg-purple-100 text-purple-700 border border-purple-200 shrink-0">
              You are CR
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-4 mt-3">
          {activeGroup.cr_user ? (
            <div className="flex items-center gap-1.5 text-sm text-stone-600">
              <UserCog className="h-4 w-4 text-purple-600" />
              <span>CR: <span className="font-medium">{activeGroup.cr_user.full_name}</span></span>
            </div>
          ) : (
            <p className="text-sm text-stone-400 italic">No CR assigned yet</p>
          )}
          <button
            onClick={() => setShowMembers((v) => !v)}
            className="flex items-center gap-1 text-sm text-[#cc7722] hover:underline ml-auto"
          >
            {activeGroup._count.members} members
            {showMembers ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Members list */}
        {showMembers && (
          <div className="mt-3 border-t border-stone-100 pt-3">
            {members.length === 0 ? (
              <p className="text-xs text-stone-400 text-center py-2">Loading members…</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {members.map((m) => {
                  const avatarSrc = m.user.profile_picture
                    ? `${apiUrl}${m.user.profile_picture}`
                    : undefined;
                  return (
                    <div key={m.user.id} className="flex items-center gap-2">
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarImage src={avatarSrc} alt={m.user.full_name} />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(m.user.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{m.user.full_name}</p>
                        {m.role === 'CR' && (
                          <p className="text-[10px] text-purple-600">CR</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create post */}
      <div className="bg-white rounded-xl border border-stone-200 p-4">
        <Textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          placeholder={isCR ? 'Share an update or announcement with your class…' : 'Share something with your class…'}
          rows={3}
          className="resize-none text-sm"
        />
        <div className="flex items-center justify-between mt-2">
          {isCR && (
            <label className="flex items-center gap-2 cursor-pointer text-sm text-stone-600">
              <input
                type="checkbox"
                checked={isAnnouncement}
                onChange={(e) => setIsAnnouncement(e.target.checked)}
                className="h-4 w-4 rounded border-stone-300"
              />
              Post as announcement
            </label>
          )}
          <div className="ml-auto">
            <Button
              size="sm"
              disabled={!postContent.trim() || posting}
              onClick={() => createPost()}
            >
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {posting ? 'Posting…' : 'Post'}
            </Button>
          </div>
        </div>
      </div>

      {/* Posts */}
      {postsLoading && (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-28 rounded-xl border border-stone-200 bg-white animate-pulse" />
          ))}
        </div>
      )}

      {!postsLoading && posts.length === 0 && (
        <div className="text-center py-8">
          <p className="text-stone-400 text-sm">No posts in this group yet. Be the first!</p>
        </div>
      )}

      {posts.map((post) => {
        const avatarSrc = post.author.profile_picture
          ? `${apiUrl}${post.author.profile_picture}`
          : undefined;

        return (
          <div key={post.id} className="bg-white rounded-xl border border-stone-200 shadow-sm p-4">
            {post.is_pinned && (
              <p className="text-[10px] font-medium text-stone-400 uppercase tracking-wide mb-2">
                📌 Pinned
              </p>
            )}
            {post.is_announcement && (
              <Badge className="mb-2 bg-purple-100 text-purple-700 border border-purple-200 text-xs">
                Announcement
              </Badge>
            )}
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={avatarSrc} alt={post.author.full_name} />
                <AvatarFallback>{getInitials(post.author.full_name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium leading-none">{post.author.full_name}</p>
                <p className="text-xs text-stone-400 mt-0.5">
                  {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                </p>
              </div>
            </div>
            <p className="text-sm text-stone-800 whitespace-pre-wrap">{post.content}</p>
            <div className="flex items-center gap-4 mt-3 pt-3 border-t border-stone-100">
              <button
                onClick={() => toggleLike(post.id)}
                className={cn(
                  'flex items-center gap-1.5 text-xs',
                  post.is_liked ? 'text-red-500' : 'text-stone-400 hover:text-red-500'
                )}
              >
                <Heart className={cn('h-4 w-4', post.is_liked && 'fill-current')} />
                {post._count.likes}
              </button>
              <span className="flex items-center gap-1.5 text-xs text-stone-400">
                <MessageCircle className="h-4 w-4" />
                {post._count.comments}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
