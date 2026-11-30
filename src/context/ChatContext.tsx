import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import confetti from 'canvas-confetti';
import { User, Conversation, Message } from '../types';
import { clientStore } from '../services/clientStore';

interface ChatContextType {
  currentUser: User | null;
  users: User[];
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  typingUsers: Record<string, string>;
  isLoading: boolean;
  switchUser: (userId: string) => Promise<void>;
  selectConversation: (convId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  triggerIcebreaker: (convId?: string) => Promise<void>;
  fastForward: (days: number, convId?: string) => Promise<void>;
  updateCadence: (days: number, convId?: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  addContact: (identifier: string) => Promise<boolean>;
  resetDemo: () => Promise<void>;
  clearChat: (convId?: string) => Promise<void>;
  sendTyping: () => void;
  stopTyping: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize Socket connection (gracefully degrades if server not running)
  useEffect(() => {
    let s: Socket | null = null;
    try {
      s = io(window.location.origin, {
        path: '/socket.io',
        reconnectionAttempts: 2,
        timeout: 3000
      });
      setSocket(s);
    } catch {
      // Ignored in static mode
    }

    return () => {
      s?.disconnect();
    };
  }, []);

  // Fetch users & initialize default user
  const fetchUsers = useCallback(async (currentId?: string) => {
    try {
      const res = await fetch(`/api/users${currentId ? `?currentUserId=${currentId}` : ''}`);
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      if (Array.isArray(data.users) && data.users.length > 0) {
        setUsers(data.users);
        return data.users;
      }
      throw new Error('No users');
    } catch {
      const fallback = clientStore.getUsers(currentId);
      setUsers(fallback);
      return fallback;
    }
  }, []);

  // Fetch conversations for current user
  const fetchConversations = useCallback(async (userId: string) => {
    try {
      const res = await fetch(`/api/conversations?userId=${userId}`);
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      if (Array.isArray(data.conversations)) {
        setConversations(data.conversations);
        return data.conversations;
      }
      throw new Error('No conversations');
    } catch {
      const fallback = clientStore.getConversations(userId);
      setConversations(fallback);
      return fallback;
    }
  }, []);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (convId: string) => {
    try {
      const res = await fetch(`/api/conversations/${convId}/messages`);
      if (!res.ok) throw new Error('API unavailable');
      const data = await res.json();
      if (Array.isArray(data.messages)) {
        setMessages(data.messages);
        return;
      }
      throw new Error('No messages');
    } catch {
      const fallback = clientStore.getMessages(convId);
      setMessages(fallback);
    }
  }, []);

  // Initial load
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const allUsers = await fetchUsers();
      if (allUsers.length > 0) {
        const defaultUser = allUsers[0];
        setCurrentUser(defaultUser);
        const convs = await fetchConversations(defaultUser.id);
        if (convs.length > 0) {
          setActiveConversationId(convs[0].id);
          await fetchMessages(convs[0].id);
        }
      }
      setIsLoading(false);
    })();
  }, [fetchUsers, fetchConversations, fetchMessages]);

  // Handle active conversation change
  useEffect(() => {
    if (!activeConversationId) return;

    if (socket?.connected) {
      socket.emit('join_conversation', activeConversationId);
    }
    fetchMessages(activeConversationId);

    return () => {
      if (socket?.connected) {
        socket.emit('leave_conversation', activeConversationId);
      }
    };
  }, [activeConversationId, socket, fetchMessages]);

  // Socket event listeners
  useEffect(() => {
    if (!socket || !currentUser) return;

    const handleMessageReceived = (msg: Message) => {
      if (msg.conversationId === activeConversationId) {
        setMessages(prev => {
          if (msg.type === 'icebreaker') {
            confetti({
              particleCount: 40,
              spread: 60,
              origin: { y: 0.6 },
              colors: ['#f97316', '#ea580c', '#fdba74']
            });
            return [...prev.filter(m => m.id !== msg.id), msg];
          }
          if (prev.some(m => m.id === msg.id)) return prev;
          return [...prev, msg];
        });
      }
      if (currentUser) {
        fetchConversations(currentUser.id);
      }
    };

    const handleConversationUpdated = (updatedConv: Conversation) => {
      setConversations(prev =>
        prev.map(c => c.id === updatedConv.id ? { ...c, ...updatedConv } : c)
      );
    };

    const handleGlobalUpdate = () => {
      if (currentUser) {
        fetchConversations(currentUser.id);
        if (activeConversationId) {
          fetchMessages(activeConversationId);
        }
      }
    };

    const handleUserTyping = ({ userId, userName }: { userId: string; userName: string }) => {
      setTypingUsers(prev => ({ ...prev, [userId]: userName }));
    };

    const handleUserStopTyping = ({ userId }: { userId: string }) => {
      setTypingUsers(prev => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    };

    const handleChatCleared = ({ conversationId }: { conversationId: string }) => {
      if (conversationId === activeConversationId) {
        setMessages([]);
      }
      if (currentUser) {
        fetchConversations(currentUser.id);
      }
    };

    socket.on('message_received', handleMessageReceived);
    socket.on('conversation_updated', handleConversationUpdated);
    socket.on('global_update', handleGlobalUpdate);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stop_typing', handleUserStopTyping);
    socket.on('chat_cleared', handleChatCleared);

    return () => {
      socket.off('message_received', handleMessageReceived);
      socket.off('conversation_updated', handleConversationUpdated);
      socket.off('global_update', handleGlobalUpdate);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stop_typing', handleUserStopTyping);
      socket.off('chat_cleared', handleChatCleared);
    };
  }, [socket, currentUser, activeConversationId, fetchConversations, fetchMessages]);

  // Switch active user
  const switchUser = async (userId: string) => {
    setIsLoading(true);
    try {
      let targetUser: User | null = null;
      try {
        const res = await fetch(`/api/users/${userId}`);
        if (res.ok) {
          const data = await res.json();
          targetUser = data.user || null;
        }
      } catch {}

      if (!targetUser) {
        targetUser = clientStore.getUser(userId) || null;
      }

      if (targetUser) {
        setCurrentUser(targetUser);
        await fetchUsers(targetUser.id);
        const convs = await fetchConversations(targetUser.id);
        if (convs.length > 0) {
          setActiveConversationId(convs[0].id);
          await fetchMessages(convs[0].id);
        } else {
          setActiveConversationId(null);
          setMessages([]);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  const selectConversation = (convId: string) => {
    setActiveConversationId(convId);
    setTypingUsers({});
  };

  // Send human message
  const sendMessage = async (content: string) => {
    if (!currentUser || !activeConversationId || !content.trim()) return;
    const text = content.trim();

    try {
      const res = await fetch(`/api/conversations/${activeConversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          content: text
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          confetti({
            particleCount: 50,
            spread: 70,
            origin: { y: 0.8 },
            colors: ['#22c55e', '#f97316', '#3b82f6']
          });
          return;
        }
      }
    } catch {}

    // Static SPA fallback
    const newMsg = clientStore.addMessage(activeConversationId, currentUser.id, text);
    setMessages(prev => [...prev, newMsg]);
    fetchConversations(currentUser.id);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.8 },
      colors: ['#22c55e', '#f97316', '#3b82f6']
    });
  };

  // Trigger AI icebreaker
  const triggerIcebreaker = async (convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;

    try {
      const res = await fetch(`/api/conversations/${targetId}/trigger-icebreaker`, {
        method: 'POST'
      });
      if (res.ok) return;
    } catch {}

    // Static fallback
    const iceMsg = clientStore.triggerIcebreaker(targetId);
    if (targetId === activeConversationId) {
      setMessages(prev => [...prev, iceMsg]);
    }
    if (currentUser) {
      fetchConversations(currentUser.id);
    }
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#f97316', '#ea580c', '#fdba74']
    });
  };

  // Simulate inactivity (Fast-forward)
  const fastForward = async (days: number, convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;

    try {
      const res = await fetch(`/api/conversations/${targetId}/fast-forward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ days })
      });
      if (res.ok) {
        if (currentUser) {
          await fetchConversations(currentUser.id);
          await fetchMessages(targetId);
        }
        return;
      }
    } catch {}

    clientStore.fastForward(targetId, days);
    if (currentUser) {
      await fetchConversations(currentUser.id);
      await fetchMessages(targetId);
    }
  };

  // Update cadence
  const updateCadence = async (days: number, convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId || !currentUser) return;

    try {
      const res = await fetch(`/api/conversations/${targetId}/cadence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          days
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.conversation) {
          setConversations(prev =>
            prev.map(c => c.id === targetId ? { ...c, ...data.conversation } : c)
          );
          return;
        }
      }
    } catch {}

    const updated = clientStore.updateCadence(targetId, currentUser.id, days);
    if (updated && currentUser) {
      fetchConversations(currentUser.id);
    }
  };

  // Update profile & characteristics
  const updateProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          await fetchUsers(data.user.id);
          return;
        }
      }
    } catch {}

    const updated = clientStore.updateUser(currentUser.id, updates);
    if (updated) {
      setCurrentUser({ ...updated });
      await fetchUsers(updated.id);
    }
  };

  // Add contact / invite
  const addContact = async (identifier: string): Promise<boolean> => {
    if (!currentUser || !identifier.trim()) return false;

    try {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentUserId: currentUser.id,
          contactIdentifier: identifier.trim()
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.conversation) {
          await fetchConversations(currentUser.id);
          setActiveConversationId(data.conversation.id);
          return true;
        }
      }
    } catch {}

    const newConv = clientStore.addContact(currentUser.id, identifier);
    await fetchConversations(currentUser.id);
    setActiveConversationId(newConv.id);
    return true;
  };

  // Reset demo
  const resetDemo = async () => {
    try {
      await fetch('/api/reset-seeds', { method: 'POST' });
    } catch {}

    clientStore.reset();
    const allUsers = await fetchUsers();
    if (allUsers.length > 0) {
      setCurrentUser(allUsers[0]);
      const convs = await fetchConversations(allUsers[0].id);
      if (convs.length > 0) {
        setActiveConversationId(convs[0].id);
        await fetchMessages(convs[0].id);
      }
    }
  };

  // Clear current chat messages
  const clearChat = async (convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;

    try {
      await fetch(`/api/conversations/${targetId}/clear`, { method: 'POST' });
    } catch {}

    clientStore.clearChat(targetId);
    setMessages([]);
    if (currentUser) {
      await fetchConversations(currentUser.id);
    }
  };

  const sendTyping = () => {
    if (!socket?.connected || !currentUser || !activeConversationId) return;
    socket.emit('typing', {
      conversationId: activeConversationId,
      userId: currentUser.id,
      userName: currentUser.name
    });
  };

  const stopTyping = () => {
    if (!socket?.connected || !currentUser || !activeConversationId) return;
    socket.emit('stop_typing', {
      conversationId: activeConversationId,
      userId: currentUser.id
    });
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId) || null;

  return (
    <ChatContext.Provider
      value={{
        currentUser,
        users,
        conversations,
        activeConversation,
        messages,
        typingUsers,
        isLoading,
        switchUser,
        selectConversation,
        sendMessage,
        triggerIcebreaker,
        fastForward,
        updateCadence,
        updateProfile,
        addContact,
        resetDemo,
        clearChat,
        sendTyping,
        stopTyping
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
