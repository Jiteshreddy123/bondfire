import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import confetti from 'canvas-confetti';
import { User, Conversation, Message } from '../types';

const STORAGE_USER_KEY = 'bondfire_user_id';

interface AuthPayload {
  name?: string;
  phone: string;
  avatarEmoji?: string;
  avatarBg?: string;
  bio?: string;
  characteristics?: string[];
}

interface ConnectPayload {
  targetUserId?: string;
  phone?: string;
  contactName?: string;
}

interface ChatContextType {
  currentUser: User | null;
  pendingConnectUser: Partial<User> | null;
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  typingUsers: Record<string, string>;
  isLoading: boolean;
  enterAccount: (payload: AuthPayload) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  clearPendingConnect: () => void;
  createQrLoginUrl: () => Promise<string | null>;
  connectPerson: (payload: ConnectPayload) => Promise<{ ok: boolean; error?: string; conversation?: Conversation }>;
  selectConversation: (convId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  triggerIcebreaker: (convId?: string) => Promise<void>;
  fastForward: (days: number, convId?: string) => Promise<void>;
  updateCadence: (days: number, convId?: string) => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<void>;
  clearChat: (convId?: string) => Promise<void>;
  sendTyping: () => void;
  stopTyping: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [pendingConnectUser, setPendingConnectUser] = useState<Partial<User> | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const activeConvRef = useRef<string | null>(null);
  activeConvRef.current = activeConversationId;

  // Socket.IO connection (optional enhancement for local dev; HTTP polling guarantees Embarko reliability)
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
      // Static/HTTP-only hosts rely on adaptive polling
    }
    return () => {
      s?.disconnect();
    };
  }, []);

  const fetchConversations = useCallback(async (userId: string): Promise<Conversation[]> => {
    try {
      const res = await fetch(`/api/conversations?userId=${encodeURIComponent(userId)}`);
      if (!res.ok) return [];
      const data = await res.json();
      const convs = Array.isArray(data.conversations) ? data.conversations : [];
      setConversations(convs);
      return convs;
    } catch {
      return [];
    }
  }, []);

  const fetchMessages = useCallback(async (convId: string) => {
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(convId)}/messages`);
      if (!res.ok) return;
      const data = await res.json();
      if (convId !== activeConvRef.current) return;

      if (Array.isArray(data.messages)) {
        setMessages(prev => {
          const prevSig = prev.map(m => `${m.id}:${m.icebreakerData?.replaced}:${m.icebreakerData?.repliedTo}`).join('|');
          const nextSig = data.messages.map((m: Message) => `${m.id}:${m.icebreakerData?.replaced}:${m.icebreakerData?.repliedTo}`).join('|');
          return prevSig === nextSig ? prev : data.messages;
        });
      }
      if (data.typingUsers) {
        setTypingUsers(data.typingUsers);
      }
    } catch {
      // Silent retry on next poll
    }
  }, []);

  const connectPerson = useCallback(
    async (payload: ConnectPayload, explicitUserId?: string): Promise<{ ok: boolean; error?: string; conversation?: Conversation }> => {
      const uid = explicitUserId || currentUser?.id;
      if (!uid) return { ok: false, error: 'Please sign in first.' };

      try {
        const res = await fetch('/api/connect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentUserId: uid,
            targetUserId: payload.targetUserId,
            phone: payload.phone,
            contactName: payload.contactName
          })
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Could not connect.' };
        }
        await fetchConversations(uid);
        if (data.conversation) {
          setActiveConversationId(data.conversation.id);
          await fetchMessages(data.conversation.id);
        }
        return { ok: true, conversation: data.conversation };
      } catch {
        return { ok: false, error: 'Network error while connecting.' };
      }
    },
    [currentUser?.id, fetchConversations, fetchMessages]
  );

  // Bootstrap session + handle QR query params (?auth=token or ?connect=userId)
  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams(window.location.search);
        const authToken = params.get('auth');
        const connectUserId = params.get('connect');

        let loggedInUser: User | null = null;

        // 1. Check QR Magic Login Token first (?auth=...)
        if (authToken) {
          try {
            const res = await fetch(`/api/auth/qr-session/${encodeURIComponent(authToken)}`);
            if (res.ok) {
              const data = await res.json();
              if (data.user) {
                loggedInUser = data.user;
                localStorage.setItem(STORAGE_USER_KEY, data.user.id);
              }
            }
          } catch {}
        }

        // 2. Otherwise check saved session
        if (!loggedInUser) {
          const savedUserId = localStorage.getItem(STORAGE_USER_KEY);
          if (savedUserId) {
            try {
              const res = await fetch(`/api/users/${encodeURIComponent(savedUserId)}`);
              if (res.ok) {
                const data = await res.json();
                if (data.user && data.user.accountStatus !== 'invited') {
                  loggedInUser = data.user;
                }
              } else {
                localStorage.removeItem(STORAGE_USER_KEY);
              }
            } catch {}
          }
        }

        // 3. Handle ?connect=<userId> invite QR
        if (connectUserId) {
          try {
            const res = await fetch(`/api/users/public/${encodeURIComponent(connectUserId)}`);
            if (res.ok) {
              const data = await res.json();
              if (data.user) {
                if (loggedInUser && loggedInUser.id !== data.user.id) {
                  // Logged in already -> connect immediately!
                  setCurrentUser(loggedInUser);
                  await connectPerson({ targetUserId: data.user.id }, loggedInUser.id);
                } else {
                  setPendingConnectUser(data.user);
                }
              }
            }
          } catch {}
        }

        if (loggedInUser) {
          setCurrentUser(loggedInUser);
          const convs = await fetchConversations(loggedInUser.id);
          if (convs.length > 0 && !activeConvRef.current) {
            setActiveConversationId(convs[0].id);
            await fetchMessages(convs[0].id);
          }
        }

        // Clean URL bar nicely after handling query params
        if (authToken || connectUserId || params.get('join')) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, [fetchConversations, fetchMessages, connectPerson]);

  // Adaptive HTTP Polling so cross-device real-time chat works reliably everywhere (including Embarko)
  useEffect(() => {
    if (!currentUser) return;

    const convInterval = setInterval(() => {
      fetchConversations(currentUser.id);
    }, 5000);

    return () => clearInterval(convInterval);
  }, [currentUser, fetchConversations]);

  useEffect(() => {
    if (!currentUser || !activeConversationId) return;

    fetchMessages(activeConversationId);
    if (socket?.connected) {
      socket.emit('join_conversation', activeConversationId);
    }

    const msgInterval = setInterval(() => {
      fetchMessages(activeConversationId);
    }, 2000);

    return () => {
      clearInterval(msgInterval);
      if (socket?.connected) {
        socket.emit('leave_conversation', activeConversationId);
      }
    };
  }, [currentUser, activeConversationId, socket, fetchMessages]);

  // Socket.IO fast-path when available locally
  useEffect(() => {
    if (!socket || !currentUser) return;

    const handleMessageReceived = (msg: Message) => {
      if (msg.conversationId === activeConvRef.current) {
        setMessages(prev => (prev.some(m => m.id === msg.id) ? prev : [...prev, msg]));
      }
      fetchConversations(currentUser.id);
    };

    const handleChatCleared = ({ conversationId }: { conversationId: string }) => {
      if (conversationId === activeConvRef.current) setMessages([]);
      fetchConversations(currentUser.id);
    };

    socket.on('message_received', handleMessageReceived);
    socket.on('chat_cleared', handleChatCleared);

    return () => {
      socket.off('message_received', handleMessageReceived);
      socket.off('chat_cleared', handleChatCleared);
    };
  }, [socket, currentUser, fetchConversations]);

  const enterAccount = async (payload: AuthPayload): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/enter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          connectToUserId: pendingConnectUser?.id
        })
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Could not sign in.' };
      }

      localStorage.setItem(STORAGE_USER_KEY, data.user.id);
      setCurrentUser(data.user);
      setPendingConnectUser(null);

      const convs = await fetchConversations(data.user.id);
      if (data.connectedConversationId) {
        setActiveConversationId(data.connectedConversationId);
        await fetchMessages(data.connectedConversationId);
      } else if (convs.length > 0) {
        setActiveConversationId(convs[0].id);
        await fetchMessages(convs[0].id);
      } else {
        setActiveConversationId(null);
        setMessages([]);
      }

      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to reach Bondfire server. Please try again.' };
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_USER_KEY);
    setCurrentUser(null);
    setConversations([]);
    setActiveConversationId(null);
    setMessages([]);
    setTypingUsers({});
  };

  const clearPendingConnect = () => setPendingConnectUser(null);

  const createQrLoginUrl = async (): Promise<string | null> => {
    if (!currentUser) return null;
    try {
      const res = await fetch('/api/auth/qr-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (!res.ok) return null;
      const data = await res.json();
      return `${window.location.origin}/?auth=${encodeURIComponent(data.token)}`;
    } catch {
      return null;
    }
  };

  const selectConversation = (convId: string) => {
    setActiveConversationId(convId);
    setTypingUsers({});
  };

  const sendMessage = async (content: string) => {
    if (!currentUser || !activeConversationId || !content.trim()) return;
    const text = content.trim();

    const hadActiveIcebreaker = Boolean(
      conversations.find(c => c.id === activeConversationId)?.activeIcebreakerId
    );

    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(activeConversationId)}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId: currentUser.id, content: text })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          setMessages(prev => (prev.some(m => m.id === data.message.id) ? prev : [...prev, data.message]));
          fetchConversations(currentUser.id);
          if (hadActiveIcebreaker) {
            confetti({
              particleCount: 45,
              spread: 65,
              origin: { y: 0.8 },
              colors: ['#E46C40', '#75A989', '#F5E0A3']
            });
          }
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  const triggerIcebreaker = async (convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(targetId)}/trigger-icebreaker`, {
        method: 'POST'
      });
      if (res.ok) {
        await fetchMessages(targetId);
        if (currentUser) await fetchConversations(currentUser.id);
        confetti({
          particleCount: 30,
          spread: 55,
          origin: { y: 0.65 },
          colors: ['#E46C40', '#F5B092', '#FBE29D']
        });
      }
    } catch (err) {
      console.error('Failed to trigger prompt:', err);
    }
  };

  const fastForward = async (days: number, convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;
    try {
      await fetch(`/api/conversations/${encodeURIComponent(targetId)}/fast-forward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ days })
      });
      if (currentUser) {
        await fetchConversations(currentUser.id);
        await fetchMessages(targetId);
      }
    } catch (err) {
      console.error('Failed to fast forward:', err);
    }
  };

  const updateCadence = async (days: number, convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId || !currentUser) return;
    try {
      const res = await fetch(`/api/conversations/${encodeURIComponent(targetId)}/cadence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, days })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.conversation) {
          setConversations(prev =>
            prev.map(c => (c.id === targetId ? { ...c, ...data.conversation } : c))
          );
        }
      }
    } catch (err) {
      console.error('Failed to update cadence:', err);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(currentUser.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setCurrentUser(data.user);
      }
    } catch (err) {
      console.error('Failed to update profile:', err);
    }
  };

  const clearChat = async (convId?: string) => {
    const targetId = convId || activeConversationId;
    if (!targetId) return;
    try {
      await fetch(`/api/conversations/${encodeURIComponent(targetId)}/clear`, { method: 'POST' });
      setMessages([]);
      if (currentUser) await fetchConversations(currentUser.id);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  };

  const sendTyping = () => {
    if (!currentUser || !activeConversationId) return;
    fetch(`/api/conversations/${encodeURIComponent(activeConversationId)}/typing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, userName: currentUser.name, isTyping: true })
    }).catch(() => {});

    if (socket?.connected) {
      socket.emit('typing', {
        conversationId: activeConversationId,
        userId: currentUser.id,
        userName: currentUser.name
      });
    }
  };

  const stopTyping = () => {
    if (!currentUser || !activeConversationId) return;
    fetch(`/api/conversations/${encodeURIComponent(activeConversationId)}/typing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: currentUser.id, userName: currentUser.name, isTyping: false })
    }).catch(() => {});

    if (socket?.connected) {
      socket.emit('stop_typing', {
        conversationId: activeConversationId,
        userId: currentUser.id
      });
    }
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId) || null;

  return (
    <ChatContext.Provider
      value={{
        currentUser,
        pendingConnectUser,
        conversations,
        activeConversation,
        messages,
        typingUsers,
        isLoading,
        enterAccount,
        logout,
        clearPendingConnect,
        createQrLoginUrl,
        connectPerson: (payload) => connectPerson(payload),
        selectConversation,
        sendMessage,
        triggerIcebreaker,
        fastForward,
        updateCadence,
        updateProfile,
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
