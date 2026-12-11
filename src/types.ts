export interface User {
  id: string;
  name: string;
  username: string;
  phone: string;
  email?: string;
  avatar?: string;
  avatarEmoji?: string;
  avatarBg?: string;
  bio: string;
  characteristics?: string[];
  characteristicsCount?: number;
  accountStatus?: 'online' | 'invited';
  createdAt: number;
}

export interface IcebreakerData {
  id: string;
  headline: string;
  summary: string;
  question: string;
  category: 'shared' | 'bridge' | 'universal';
  tags: string[];
  suggestedReplies: string[];
  replaced?: boolean;
  repliedTo?: boolean;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  type: 'text' | 'icebreaker';
  content: string;
  icebreakerData?: IcebreakerData;
  timestamp: number;
  status: 'sent' | 'delivered' | 'read';
}

export interface Conversation {
  id: string;
  participantIds: string[];
  cadenceDays: number;
  cadenceProposals: Record<string, number>;
  cadenceAgreed: boolean;
  lastActivityAt: number;
  lastIcebreakerAt: number | null;
  activeIcebreakerId: string | null;
  status: 'active' | 'pending';
  otherUser?: Partial<User> | null;
  lastMessage?: Message | null;
  inactiveDays?: number;
  daysUntilNextIcebreaker?: number;
  isDormant?: boolean;
}
