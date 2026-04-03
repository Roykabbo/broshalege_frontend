import { create } from 'zustand';

interface MessageState {
  activeConversationId: string | null;
  typingUsers: Record<string, string[]>;
  unreadCount: number;
  setActiveConversation: (id: string | null) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  setUnreadCount: (count: number) => void;
}

export const useMessageStore = create<MessageState>((set) => ({
  activeConversationId: null,
  typingUsers: {},
  unreadCount: 0,
  setActiveConversation: (id) => set({ activeConversationId: id }),
  setTyping: (conversationId, userId, isTyping) =>
    set((state) => {
      const current = state.typingUsers[conversationId] || [];
      const updated = isTyping
        ? [...new Set([...current, userId])]
        : current.filter((id) => id !== userId);
      return { typingUsers: { ...state.typingUsers, [conversationId]: updated } };
    }),
  setUnreadCount: (count) => set({ unreadCount: count }),
}));
