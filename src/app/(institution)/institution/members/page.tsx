'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Search, Users, ChevronRight } from 'lucide-react';
import { useMyInstitution } from '@/hooks/use-institutions';
import { useInstitutionMemberships } from '@/hooks/use-memberships';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

export default function MembersPage() {
  const { data: institution } = useMyInstitution();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useInstitutionMemberships(institution?.id ?? null, {
    status: 'VERIFIED',
    limit: 100,
  });
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const members = data?.memberships ?? [];
  const filtered = search
    ? members.filter(
        (m) =>
          m.user.full_name.toLowerCase().includes(search.toLowerCase()) ||
          m.user.email.toLowerCase().includes(search.toLowerCase())
      )
    : members;

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">Members</h1>
        <span className="text-sm text-stone-400">{members.length} total</span>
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
            <div key={i} className="h-16 rounded-xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400">No members found.</p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100">
        {filtered.map((member) => {
          const initials = member.user.full_name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
          const avatarSrc = member.user.profile_picture
            ? `${apiUrl}${member.user.profile_picture}`
            : undefined;

          return (
            <Link
              key={member.id}
              href={`/institution/members/${member.user.id}`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-stone-50 transition-colors"
            >
              <Avatar className="h-9 w-9 shrink-0">
                <AvatarImage src={avatarSrc} alt={member.user.full_name} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-stone-900">{member.user.full_name}</p>
                <p className="text-xs text-stone-400">{member.user.email}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {member.department && (
                  <span className="text-xs text-stone-400">{member.department}</span>
                )}
                <Badge variant="secondary" className="text-xs">
                  {member.role}
                </Badge>
                <ChevronRight className="h-4 w-4 text-stone-300" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
