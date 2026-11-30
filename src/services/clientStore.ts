import { User, Conversation, Message, IcebreakerData } from '../types';

export const SEED_USERS: User[] = [
  {
    id: 'user_arjun',
    name: 'Arjun Sharma',
    username: 'arjun',
    phone: '+91 98765 43210',
    email: 'arjun@bondfire.app',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    bio: 'Bangalore tech builder & filter coffee enthusiast. Terrible at texting back, but always here.',
    characteristics: [
      'South Indian Filter Kaapi & Specialty Pour Overs',
      'Sci-Fi Cinema & Christopher Nolan Movies',
      'Weekend Badminton & Fitness',
      'Indie Board Games (Catan, Splendor)',
      'Coke Studio & Acoustic Indie Rock',
      'Mechanical Keyboards'
    ],
    createdAt: Date.now() - 30 * 86400000
  },
  {
    id: 'user_ananya',
    name: 'Ananya Iyer',
    username: 'ananya',
    phone: '+91 98123 45678',
    email: 'ananya@bondfire.app',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    bio: 'Product designer in Indiranagar. Constantly hunting for the perfect Mysore Pak & Kaapi.',
    characteristics: [
      'Authentic Degree Filter Kaapi & Bean Profiling',
      'Carnatic Fusion & A.R. Rahman Classics',
      'Mani Ratnam & Malayalam Cinema',
      'Clay Pottery & Terracotta Art',
      'Indie Board Games & Storytelling'
    ],
    createdAt: Date.now() - 25 * 86400000
  },
  {
    id: 'user_rohan',
    name: 'Rohan Verma',
    username: 'rohan',
    phone: '+91 97654 32109',
    email: 'rohan@bondfire.app',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: 'Old Delhi street food explorer, die-hard cricket fan, and weekend Himalayan trekker.',
    characteristics: [
      'Street Food Walks & Masala Chai',
      'Test Cricket & IPL Strategy',
      'Himalayan High-Altitude Treks (Kedarkantha, Hampta Pass)',
      '90s Bollywood Nostalgia & Kishore Kumar',
      'Historical Architecture & Monument Photography'
    ],
    createdAt: Date.now() - 20 * 86400000
  }
];

export const SEED_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_arjun_ananya',
    participantIds: ['user_arjun', 'user_ananya'],
    cadenceDays: 7,
    cadenceProposals: {
      'user_arjun': 7,
      'user_ananya': 7
    },
    cadenceAgreed: true,
    lastActivityAt: Date.now() - 6.5 * 86400000,
    lastIcebreakerAt: null,
    activeIcebreakerId: null,
    status: 'active',
    otherUser: SEED_USERS[1],
    inactiveDays: 6,
    daysUntilNextIcebreaker: 1,
    isDormant: false
  },
  {
    id: 'conv_arjun_rohan',
    participantIds: ['user_arjun', 'user_rohan'],
    cadenceDays: 14,
    cadenceProposals: {
      'user_arjun': 14,
      'user_rohan': 14
    },
    cadenceAgreed: true,
    lastActivityAt: Date.now() - 15 * 86400000,
    lastIcebreakerAt: null,
    activeIcebreakerId: null,
    status: 'active',
    otherUser: SEED_USERS[2],
    inactiveDays: 15,
    daysUntilNextIcebreaker: 0,
    isDormant: true
  }
];

export const SEED_MESSAGES: Message[] = [
  {
    id: 'msg_1',
    conversationId: 'conv_arjun_ananya',
    senderId: 'user_ananya',
    type: 'text',
    content: 'Arjun! Did you finally check out that new roastery in Koramangala they were raving about?',
    timestamp: Date.now() - 7 * 86400000,
    status: 'read'
  },
  {
    id: 'msg_2',
    conversationId: 'conv_arjun_ananya',
    senderId: 'user_arjun',
    type: 'text',
    content: 'Yes! Had their Chikmagalur single-estate brew yesterday. Hands down the smoothest cup I’ve had in months.',
    timestamp: Date.now() - 6.5 * 86400000,
    status: 'read'
  },
  {
    id: 'msg_r1',
    conversationId: 'conv_arjun_rohan',
    senderId: 'user_rohan',
    type: 'text',
    content: 'Arjun bhai! Great catching up at the college reunion last month. Hope Bangalore traffic is treating you gently!',
    timestamp: Date.now() - 16 * 86400000,
    status: 'read'
  },
  {
    id: 'msg_r2',
    conversationId: 'conv_arjun_rohan',
    senderId: 'user_arjun',
    type: 'text',
    content: 'Haha same here Rohan! Always good seeing you man. We definitely need to plan that Hampta Pass trek soon.',
    timestamp: Date.now() - 15 * 86400000,
    status: 'read'
  }
];

export const CLIENT_TOPICS: IcebreakerData[] = [
  {
    id: 'ice_1',
    headline: "Quick question: Coffee addict or casual drinker?",
    summary: "Most people say they drink it for the taste, but really it is just morning survival.",
    question: "How many cups do you actually need in a day to function normally?",
    category: "shared",
    tags: ["Coffee", "Daily Routine"],
    suggestedReplies: [
      "At least two cups, no question",
      "Just one strong morning cup is enough",
      "I can survive without it honestly"
    ]
  },
  {
    id: 'ice_2',
    headline: "Chai or filter coffee?",
    summary: "People usually have a very strong side on this one.",
    question: "If you had to pick one for your everyday morning, which one are you choosing?",
    category: "bridge",
    tags: ["Chai vs Coffee", "Preferences"],
    suggestedReplies: [
      "Strong ginger chai every single day",
      "Proper filter coffee, nothing else comes close",
      "Honestly fine with either"
    ]
  },
  {
    id: 'ice_3',
    headline: "What is currently on repeat for you?",
    summary: "Everyone has that one song they keep replaying until they get completely tired of it.",
    question: "What track or artist have you been listening to the most this week?",
    category: "shared",
    tags: ["Music", "Current Favorites"],
    suggestedReplies: [
      "Mostly acoustic indie tracks",
      "Old Rahman melodies on loop",
      "Whatever random playlist Spotify throws at me"
    ]
  },
  {
    id: 'ice_4',
    headline: "Weekend plans: Out exploring or staying home?",
    summary: "Some weekends you want to get out of the city, and other weekends you just want zero plans.",
    question: "How do your ideal weekends usually look—heading out or staying in and resting?",
    category: "bridge",
    tags: ["Weekends", "Downtime"],
    suggestedReplies: [
      "Staying home and catching up on sleep",
      "Heading out for a drive or meeting friends",
      "Usually a mix of both"
    ]
  },
  {
    id: 'ice_5',
    headline: "Best spot in town for quick food?",
    summary: "Everyone has that one small, reliable place they swear by when they don't want to cook.",
    question: "What is your go-to place when you just want good comfort food without overthinking?",
    category: "universal",
    tags: ["Food", "Local Spots"],
    suggestedReplies: [
      "A quiet local spot down the street",
      "A regular cafe nearby",
      "Whatever gets delivered fastest"
    ]
  }
];

class ClientStore {
  private users: User[];
  private conversations: Conversation[];
  private messages: Message[];

  constructor() {
    this.users = this.load('bondfire_users', SEED_USERS);
    this.conversations = this.load('bondfire_convs', SEED_CONVERSATIONS);
    this.messages = this.load('bondfire_msgs', SEED_MESSAGES);
  }

  private load<T>(key: string, fallback: T): T {
    try {
      const saved = localStorage.getItem(key);
      if (saved) return JSON.parse(saved);
    } catch {}
    return fallback;
  }

  private persist(key: string, val: any) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  getUsers(currentUserId?: string): User[] {
    return this.users.map(u => {
      if (currentUserId && u.id !== currentUserId) {
        const { characteristics, ...rest } = u;
        return { ...rest, characteristicsCount: (characteristics || []).length };
      }
      return u;
    });
  }

  getUser(id: string): User | undefined {
    return this.users.find(u => u.id === id);
  }

  updateUser(id: string, updates: Partial<User>): User | null {
    const user = this.users.find(u => u.id === id);
    if (!user) return null;
    Object.assign(user, updates);
    this.persist('bondfire_users', this.users);
    return user;
  }

  getConversations(userId: string): Conversation[] {
    const userConvs = this.conversations.filter(c => c.participantIds.includes(userId));
    const now = Date.now();
    return userConvs.map(conv => {
      const otherId = conv.participantIds.find(id => id !== userId);
      const otherUser = this.users.find(u => u.id === otherId);
      const msgs = this.getMessages(conv.id);
      const lastMsg = msgs[msgs.length - 1] || null;
      const inactiveDays = Math.max(0, Math.floor((now - conv.lastActivityAt) / 86400000));
      const cadenceDays = conv.cadenceDays || 7;
      return {
        ...conv,
        otherUser,
        lastMessage: lastMsg,
        inactiveDays,
        daysUntilNextIcebreaker: Math.max(0, cadenceDays - inactiveDays),
        isDormant: inactiveDays >= cadenceDays
      };
    });
  }

  getMessages(convId: string): Message[] {
    return this.messages.filter(m => m.conversationId === convId);
  }

  addMessage(convId: string, senderId: string, content: string): Message {
    const msg: Message = {
      id: 'msg_' + Math.random().toString(36).slice(2, 9),
      conversationId: convId,
      senderId,
      type: 'text',
      content,
      timestamp: Date.now(),
      status: 'delivered'
    };
    this.messages.push(msg);
    const conv = this.conversations.find(c => c.id === convId);
    if (conv) {
      conv.lastActivityAt = msg.timestamp;
      conv.activeIcebreakerId = null;
    }
    this.persist('bondfire_msgs', this.messages);
    this.persist('bondfire_convs', this.conversations);
    return msg;
  }

  triggerIcebreaker(convId: string): Message {
    const topic = CLIENT_TOPICS[Math.floor(Math.random() * CLIENT_TOPICS.length)];
    const msg: Message = {
      id: 'msg_' + Math.random().toString(36).slice(2, 9),
      conversationId: convId,
      senderId: 'bondfire-ai',
      type: 'icebreaker',
      content: topic.headline,
      icebreakerData: { ...topic, id: 'ice_' + Date.now() },
      timestamp: Date.now(),
      status: 'delivered'
    };
    this.messages.push(msg);
    const conv = this.conversations.find(c => c.id === convId);
    if (conv) {
      conv.activeIcebreakerId = msg.id;
      conv.lastIcebreakerAt = msg.timestamp;
    }
    this.persist('bondfire_msgs', this.messages);
    this.persist('bondfire_convs', this.conversations);
    return msg;
  }

  fastForward(convId: string, days: number) {
    const conv = this.conversations.find(c => c.id === convId);
    if (conv) {
      conv.lastActivityAt = conv.lastActivityAt - (days * 86400000);
      this.persist('bondfire_convs', this.conversations);
    }
  }

  clearChat(convId: string) {
    this.messages = this.messages.filter(m => m.conversationId !== convId);
    const conv = this.conversations.find(c => c.id === convId);
    if (conv) {
      conv.activeIcebreakerId = null;
      conv.lastIcebreakerAt = null;
      conv.lastActivityAt = Date.now();
    }
    this.persist('bondfire_msgs', this.messages);
    this.persist('bondfire_convs', this.conversations);
  }

  updateCadence(convId: string, userId: string, days: number): Conversation | null {
    const conv = this.conversations.find(c => c.id === convId);
    if (!conv) return null;
    if (!conv.cadenceProposals) conv.cadenceProposals = {};
    conv.cadenceProposals[userId] = days;
    conv.cadenceDays = days;
    conv.cadenceAgreed = true;
    this.persist('bondfire_convs', this.conversations);
    return conv;
  }

  addContact(currentUserId: string, identifier: string): Conversation {
    const clean = identifier.toLowerCase().trim();
    let target = this.users.find(u =>
      u.username.toLowerCase() === clean ||
      u.email.toLowerCase() === clean
    );
    if (!target) {
      target = {
        id: 'user_' + Math.random().toString(36).slice(2, 8),
        name: identifier.includes('@') ? identifier.split('@')[0] : identifier,
        username: identifier.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase(),
        phone: '+91 99000 11223',
        email: identifier.includes('@') ? identifier : `${identifier}@bondfire.app`,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${identifier}`,
        bio: 'Connected via Bondfire',
        characteristics: ['Reading', 'Morning Walks', 'Podcasts', 'Tea'],
        createdAt: Date.now()
      };
      this.users.push(target);
      this.persist('bondfire_users', this.users);
    }
    const newConv: Conversation = {
      id: 'conv_' + Date.now(),
      participantIds: [currentUserId, target.id],
      cadenceDays: 7,
      cadenceProposals: { [currentUserId]: 7, [target.id]: 7 },
      cadenceAgreed: true,
      lastActivityAt: Date.now(),
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active',
      otherUser: target
    };
    this.conversations.push(newConv);
    this.persist('bondfire_convs', this.conversations);
    return newConv;
  }

  reset() {
    this.users = JSON.parse(JSON.stringify(SEED_USERS));
    this.conversations = JSON.parse(JSON.stringify(SEED_CONVERSATIONS));
    this.messages = JSON.parse(JSON.stringify(SEED_MESSAGES));
    this.persist('bondfire_users', this.users);
    this.persist('bondfire_convs', this.conversations);
    this.persist('bondfire_msgs', this.messages);
  }
}

export const clientStore = new ClientStore();
