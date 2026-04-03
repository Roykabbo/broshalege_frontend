'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Users, MessageSquare } from 'lucide-react';
import { useInstitutionStore } from '@/stores/institution-store';
import { useAuthStore } from '@/stores/auth-store';
import { useInstitutionMembers } from '@/hooks/use-people';
import { useCreateConversation } from '@/hooks/use-conversations';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export default function PeoplePage() {
  const { activeInstitutionId, activeInstitutionName } = useInstitutionStore();
  const currentUser = useAuthStore((s) => s.user);
  const [search, setSearch] = useState('');
  const { data, isLoading } = useInstitutionMembers(activeInstitutionId, search);
  const { mutate: createConversation, isPending: starting } = useCreateConversation();
  const router = useRouter();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!activeInstitutionId) {
    return (
      <div className="max-w-2xl mx-auto py-12 text-center">
        <Users className="h-12 w-12 text-stone-300 mx-auto mb-4" />
        <p className="text-stone-500">Join an institution to browse its members.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">
          People · {activeInstitutionName}
        </h1>
        <span className="text-sm text-stone-400">{data?.members.length ?? 0} members</span>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search members..."
          className="pl-9"
        />
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl border border-stone-200 bg-white animate-pulse" />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {data?.members.map((member) => {
          const initials = member.full_name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          const avatarSrc = member.profile_picture
            ? `${apiUrl}${member.profile_picture}`
            : undefined;
          const isSelf = member.user_id === currentUser?.id;

          return (
            <div
              key={member.user_id}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-stone-200 hover:border-[#cc7722]/40 transition-colors"
            >
              <Link href={`/profile/${member.user_id}`} className="shrink-0">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={avatarSrc} alt={member.full_name} />
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </Link>
              <Link href={`/profile/${member.user_id}`} className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-900 truncate">{member.full_name}</p>
                <p className="text-xs text-stone-400 truncate">
                  {member.role}{member.department ? ` · ${member.department}` : ''}
                  {member.batch ? ` · ${member.batch}` : ''}
                </p>
              </Link>
              {!isSelf && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="shrink-0 h-8 w-8 p-0 text-stone-400 hover:text-[#cc7722]"
                  disabled={starting}
                  title="Send message"
                  onClick={() =>
                    createConversation(member.user_id, {
                      onSuccess: (conv) => router.push(`/messages?conversationId=${conv.id}`),
                    })
                  }
                >
                  <MessageSquare className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        })}
      </div>

      {!isLoading && data?.members.length === 0 && (
        <div className="text-center py-12">
          <p className="text-stone-400">No members found{search ? ' matching your search' : ''}.</p>
        </div>
      )}
    </div>
  );
}
