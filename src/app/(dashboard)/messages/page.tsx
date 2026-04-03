'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Send, Plus, Search, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { useConversations, useCreateConversation } from '@/hooks/use-conversations';
import { useMessages, useSendMessage } from '@/hooks/use-messages';
import { useInstitutionMembers } from '@/hooks/use-people';
import { useInstitutionStore } from '@/stores/institution-store';
import { useSocket } from '@/providers/socket-provider';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth-store';
import { cn } from '@/lib/utils';

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const socket = useSocket();

  const { data: conversations = [], isLoading } = useConversations();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [showNewMsg, setShowNewMsg] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');

  // Track whether we need an instant scroll (conversation switch) vs smooth (new msg)
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevActiveId = useRef<string | null>(null);

  const user = useAuthStore((s) => s.user);
  const { activeInstitutionId } = useInstitutionStore();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  const activeConv = conversations.find((c) => c.id === activeId);
  const { data: messagesData } = useMessages(activeId);
  const { mutate: sendMessage, isPending: sending } = useSendMessage(activeId ?? '');
  const { mutate: createConversation, isPending: creatingConv } = useCreateConversation();
  const { data: membersData } = useInstitutionMembers(
    showNewMsg ? activeInstitutionId : null,
    memberSearch
  );

  // Auto-select conversation from URL param
  useEffect(() => {
    const convId = searchParams.get('conversationId');
    if (convId) setActiveId(convId);
  }, [searchParams]);

  // Track message count so scroll only fires when a message is actually added
  const prevMessageCount = useRef(0);

  useEffect(() => {
    if (!messagesData) return;
    const count = messagesData.messages.length;
    const isSwitch = prevActiveId.current !== activeId;
    const hasNew = count > prevMessageCount.current;

    prevActiveId.current = activeId;
    prevMessageCount.current = count;

    if (isSwitch || hasNew) {
      messagesEndRef.current?.scrollIntoView({
        behavior: isSwitch ? 'instant' : 'smooth',
      });
    }
  }, [messagesData, activeId]);

  // Real-time: write new messages directly into the cache — no network round-trip
  useEffect(() => {
    if (!socket) return;

    const handler = ({
      conversationId: convId,
      message,
    }: {
      conversationId: string;
      message: { id: string; [key: string]: unknown };
    }) => {
      // Patch the messages cache synchronously → instant UI update
      queryClient.setQueriesData(
        { queryKey: ['messages', convId] },
        (old: unknown) => {
          if (!old || typeof old !== 'object') return old;
          const prev = old as { messages: Array<{ id: string }>; meta: unknown };
          // Deduplicate — mutation's invalidation may have already added it
          if (prev.messages?.some((m) => m.id === message.id)) return old;
          return { ...prev, messages: [...(prev.messages ?? []), message] };
        }
      );
      // Refresh conversation list preview + unread badge
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    };

    socket.on('message:new', handler);
    return () => { socket.off('message:new', handler); };
  }, [socket, queryClient]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeId) return;
    sendMessage(
      { content: messageText },
      { onSuccess: () => setMessageText('') }
    );
  };

  const handleStartConversation = (userId: string) => {
    createConversation(userId, {
      onSuccess: (conv) => {
        setActiveId(conv.id);
        setShowNewMsg(false);
        setMemberSearch('');
      },
    });
  };

  const filteredMembers =
    membersData?.members.filter((m) => m.user_id !== user?.id) ?? [];

  // Messages come from the backend oldest→newest — display them as-is
  const messages = messagesData?.messages ?? [];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-7rem)]">
      <div className="flex h-full border border-stone-200 rounded-xl overflow-hidden bg-white">

        {/* ── Conversation list ── */}
        <div className="w-72 shrink-0 border-r border-stone-200 flex flex-col">
          <div className="p-3 border-b border-stone-200 flex items-center justify-between">
            <h2 className="font-semibold text-stone-800">Messages</h2>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-stone-400 hover:text-[#cc7722]"
              title="New message"
              onClick={() => setShowNewMsg((v) => !v)}
            >
              {showNewMsg ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>

          {/* New message member picker */}
          {showNewMsg && (
            <div className="border-b border-stone-200 bg-stone-50 p-2 space-y-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-stone-400" />
                <Input
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search members…"
                  className="pl-7 h-8 text-xs"
                />
              </div>
              <div className="max-h-48 overflow-y-auto space-y-0.5">
                {!activeInstitutionId && (
                  <p className="text-xs text-stone-400 text-center py-2">
                    Join an institution to message members.
                  </p>
                )}
                {filteredMembers.length === 0 && activeInstitutionId && (
                  <p className="text-xs text-stone-400 text-center py-2">No members found</p>
                )}
                {filteredMembers.map((m) => {
                  const avatarSrc = m.profile_picture
                    ? `${apiUrl}${m.profile_picture}`
                    : undefined;
                  return (
                    <button
                      key={m.user_id}
                      disabled={creatingConv}
                      onClick={() => handleStartConversation(m.user_id)}
                      className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-stone-100 text-left"
                    >
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarImage src={avatarSrc} alt={m.full_name} />
                        <AvatarFallback className="text-[10px]">
                          {getInitials(m.full_name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{m.full_name}</p>
                        <p className="text-[10px] text-stone-400 truncate">
                          {m.role}
                          {m.department ? ` · ${m.department}` : ''}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {isLoading && (
              <div className="p-3 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 rounded-lg bg-stone-100 animate-pulse" />
                ))}
              </div>
            )}
            {conversations.length === 0 && !isLoading && !showNewMsg && (
              <div className="p-6 text-center">
                <MessageSquare className="h-8 w-8 text-stone-300 mx-auto mb-2" />
                <p className="text-xs text-stone-400">No conversations yet</p>
                <button
                  onClick={() => setShowNewMsg(true)}
                  className="mt-2 text-xs text-[#cc7722] hover:underline"
                >
                  Start a new message
                </button>
              </div>
            )}
            {conversations.map((conv) => {
              const avatarSrc = conv.other_participant.profile_picture
                ? `${apiUrl}${conv.other_participant.profile_picture}`
                : undefined;
              return (
                <button
                  key={conv.id}
                  onClick={() => {
                    setActiveId(conv.id);
                    setShowNewMsg(false);
                  }}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2.5 hover:bg-stone-50 text-left border-b border-stone-100',
                    activeId === conv.id && 'bg-[#cc7722]/5'
                  )}
                >
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarImage
                      src={avatarSrc}
                      alt={conv.other_participant.full_name}
                    />
                    <AvatarFallback>{getInitials(conv.other_participant.full_name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate">
                        {conv.other_participant.full_name}
                      </p>
                      {conv.unread_count > 0 && (
                        <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#cc7722] text-[10px] text-white font-medium">
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-stone-400 truncate">
                      {conv.last_message?.content ?? 'No messages yet'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ── Message thread ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {!activeId ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-12 w-12 text-stone-300 mx-auto mb-3" />
                <p className="text-stone-400">Select a conversation to read messages</p>
                <button
                  onClick={() => setShowNewMsg(true)}
                  className="mt-2 text-sm text-[#cc7722] hover:underline"
                >
                  or start a new one
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div className="px-4 py-3 border-b border-stone-200 flex items-center gap-3 shrink-0">
                {activeConv && (
                  <>
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={
                          activeConv.other_participant.profile_picture
                            ? `${apiUrl}${activeConv.other_participant.profile_picture}`
                            : undefined
                        }
                        alt={activeConv.other_participant.full_name}
                      />
                      <AvatarFallback>
                        {getInitials(activeConv.other_participant.full_name)}
                      </AvatarFallback>
                    </Avatar>
                    <p className="font-medium text-sm">
                      {activeConv.other_participant.full_name}
                    </p>
                  </>
                )}
              </div>

              {/* Messages — oldest at top, newest at bottom */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
                {messages.length === 0 && (
                  <div className="h-full flex items-center justify-center">
                    <p className="text-sm text-stone-400">
                      No messages yet. Say hello!
                    </p>
                  </div>
                )}

                {messages.map((msg, i) => {
                  const isOwn = msg.sender_id === user?.id;
                  // Show timestamp if first message or gap > 5 min from previous
                  const prev = messages[i - 1];
                  const showTime =
                    !prev ||
                    new Date(msg.created_at).getTime() -
                      new Date(prev.created_at).getTime() >
                      5 * 60 * 1000;

                  return (
                    <div key={msg.id}>
                      {showTime && (
                        <p className="text-center text-[10px] text-stone-400 my-2">
                          {formatDistanceToNow(new Date(msg.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      )}
                      <div
                        className={cn(
                          'flex items-end gap-1.5',
                          isOwn ? 'justify-end' : 'justify-start'
                        )}
                      >
                        {/* Other person's avatar */}
                        {!isOwn && activeConv && (
                          <Avatar className="h-6 w-6 shrink-0 mb-0.5">
                            <AvatarImage
                              src={
                                activeConv.other_participant.profile_picture
                                  ? `${apiUrl}${activeConv.other_participant.profile_picture}`
                                  : undefined
                              }
                              alt={activeConv.other_participant.full_name}
                            />
                            <AvatarFallback className="text-[9px]">
                              {getInitials(activeConv.other_participant.full_name)}
                            </AvatarFallback>
                          </Avatar>
                        )}

                        <div
                          className={cn(
                            'max-w-[65%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                            isOwn
                              ? 'bg-[#cc7722] text-white rounded-br-sm'
                              : 'bg-stone-100 text-stone-900 rounded-bl-sm'
                          )}
                        >
                          <p className="break-words">{msg.content}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Anchor — always at the bottom of the list */}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-stone-200 flex gap-2 shrink-0"
              >
                <Input
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a message…"
                  className="flex-1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e as unknown as React.FormEvent);
                    }
                  }}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!messageText.trim() || sending}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesContent />
    </Suspense>
  );
}
