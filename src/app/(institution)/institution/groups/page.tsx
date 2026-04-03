'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Users2, UserCog, UserMinus, ChevronDown, ChevronUp } from 'lucide-react';
import { useMyInstitution } from '@/hooks/use-institutions';
import apiClient from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface GroupMember {
  user_id: string;
  role: string;
  user: { id: string; full_name: string; profile_picture: string | null };
}

interface Group {
  id: string;
  name: string;
  department: string;
  batch: string;
  cr_user_id: string | null;
  status: string;
  cr_user: { id: string; full_name: string; profile_picture: string | null } | null;
  _count: { members: number };
}

function getInitials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function GroupsPage() {
  const { data: institution } = useMyInstitution();
  const queryClient = useQueryClient();
  const [pickerGroupId, setPickerGroupId] = useState<string | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const { data: groups = [], isLoading } = useQuery({
    queryKey: ['institution-groups', institution?.id],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/institutions/${institution!.id}/groups`);
      return res.data.data as Group[];
    },
    enabled: !!institution,
  });

  const { data: pickerMembers = [], isLoading: loadingMembers } = useQuery({
    queryKey: ['group-members', pickerGroupId],
    queryFn: async () => {
      const res = await apiClient.get(`/v1/groups/${pickerGroupId}/members`);
      return res.data.data as GroupMember[];
    },
    enabled: !!pickerGroupId,
  });

  const { mutate: assignCR, isPending: assigning } = useMutation({
    mutationFn: ({ groupId, userId }: { groupId: string; userId: string }) =>
      apiClient.patch(`/v1/groups/${groupId}/assign-cr`, { user_id: userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institution-groups', institution?.id] });
      queryClient.invalidateQueries({ queryKey: ['group-members', pickerGroupId] });
      toast.success('CR assigned successfully!');
      setPickerGroupId(null);
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error
          ?.message ?? 'Failed to assign CR';
      toast.error(msg);
    },
  });

  const { mutate: removeCR } = useMutation({
    mutationFn: (groupId: string) => apiClient.patch(`/v1/groups/${groupId}/remove-cr`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institution-groups', institution?.id] });
      toast.success('CR removed.');
    },
    onError: () => toast.error('Failed to remove CR'),
  });

  const togglePicker = (groupId: string) =>
    setPickerGroupId((prev) => (prev === groupId ? null : groupId));

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-stone-800">Groups</h1>
        <span className="text-sm text-stone-400">{groups.length} group{groups.length !== 1 ? 's' : ''}</span>
      </div>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-white border border-stone-200 animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && groups.length === 0 && (
        <div className="text-center py-12">
          <Users2 className="h-10 w-10 text-stone-300 mx-auto mb-3" />
          <p className="text-stone-400 text-sm">
            No groups yet. Groups are auto-created when memberships with department and batch are
            approved.
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-stone-200 divide-y divide-stone-100">
        {groups.map((group) => {
          const isPickerOpen = pickerGroupId === group.id;
          return (
            <div key={group.id}>
              {/* Group row */}
              <div className="flex items-center gap-4 px-4 py-3">
                <div className="h-9 w-9 rounded-lg bg-purple-100 flex items-center justify-center shrink-0">
                  <Users2 className="h-4 w-4 text-purple-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-stone-900">{group.name}</p>
                    {group.status === 'ARCHIVED' && (
                      <Badge variant="secondary" className="text-xs">Archived</Badge>
                    )}
                  </div>
                  <p className="text-xs text-stone-400">
                    {group.department} · Batch {group.batch} · {group._count.members} member{group._count.members !== 1 ? 's' : ''}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  {group.cr_user ? (
                    <>
                      <div className="hidden sm:flex items-center gap-1.5 text-xs text-purple-700 bg-purple-50 px-2 py-1 rounded-full">
                        <UserCog className="h-3.5 w-3.5" />
                        <span className="font-medium">{group.cr_user.full_name}</span>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50 px-2"
                        onClick={() => removeCR(group.id)}
                      >
                        <UserMinus className="h-3.5 w-3.5 mr-1" />
                        Remove CR
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs px-2"
                        onClick={() => togglePicker(group.id)}
                      >
                        Change CR
                        {isPickerOpen ? (
                          <ChevronUp className="h-3.5 w-3.5 ml-1" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 ml-1" />
                        )}
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() => togglePicker(group.id)}
                      disabled={group._count.members === 0}
                    >
                      <UserCog className="h-3.5 w-3.5 mr-1.5" />
                      Assign CR
                      {isPickerOpen ? (
                        <ChevronUp className="h-3.5 w-3.5 ml-1" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 ml-1" />
                      )}
                    </Button>
                  )}
                </div>
              </div>

              {/* Member picker for CR assignment */}
              {isPickerOpen && (
                <div className="mx-4 mb-3 border border-stone-200 rounded-lg bg-stone-50 overflow-hidden">
                  <p className="text-xs font-medium text-stone-500 px-3 py-2 border-b border-stone-200">
                    Select a member to assign as CR
                  </p>
                  {loadingMembers ? (
                    <div className="p-3 space-y-2">
                      {[1, 2].map((i) => (
                        <div key={i} className="h-9 rounded bg-stone-200 animate-pulse" />
                      ))}
                    </div>
                  ) : pickerMembers.length === 0 ? (
                    <p className="text-xs text-stone-400 text-center py-4">
                      No members in this group yet
                    </p>
                  ) : (
                    <div className="max-h-56 overflow-y-auto divide-y divide-stone-100">
                      {pickerMembers.map((m) => {
                        const avatarSrc = m.user.profile_picture
                          ? `${apiUrl}${m.user.profile_picture}`
                          : undefined;
                        const isCurrent = m.user.id === group.cr_user_id;
                        return (
                          <div
                            key={m.user.id}
                            className="flex items-center justify-between px-3 py-2 hover:bg-white"
                          >
                            <div className="flex items-center gap-2">
                              <Avatar className="h-7 w-7">
                                <AvatarImage src={avatarSrc} alt={m.user.full_name} />
                                <AvatarFallback className="text-[10px]">
                                  {getInitials(m.user.full_name)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-xs font-medium">{m.user.full_name}</p>
                                <p className="text-[10px] text-stone-400 capitalize">{m.role.toLowerCase()}</p>
                              </div>
                            </div>
                            {isCurrent ? (
                              <Badge className="text-[10px] bg-purple-50 text-purple-700 border border-purple-200">
                                Current CR
                              </Badge>
                            ) : (
                              <Button
                                size="sm"
                                className="h-6 text-xs px-2"
                                disabled={assigning}
                                onClick={() =>
                                  assignCR({ groupId: group.id, userId: m.user.id })
                                }
                              >
                                Assign
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
