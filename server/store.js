import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'bondfire_db.json');

const INITIAL_SEEDS = {
  users: [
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
  ],
  conversations: [
    {
      id: 'conv_arjun_ananya',
      participantIds: ['user_arjun', 'user_ananya'],
      cadenceDays: 7, // 1 week mutually agreed
      cadenceProposals: {
        'user_arjun': 7,
        'user_ananya': 7
      },
      cadenceAgreed: true,
      lastActivityAt: Date.now() - (6.5 * 86400000), // 6.5 days dormant (ready for icebreaker!)
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active'
    },
    {
      id: 'conv_arjun_rohan',
      participantIds: ['user_arjun', 'user_rohan'],
      cadenceDays: 14, // 2 weeks mutually agreed
      cadenceProposals: {
        'user_arjun': 14,
        'user_rohan': 14
      },
      cadenceAgreed: true,
      lastActivityAt: Date.now() - (15 * 86400000), // 15 days dormant (past due for zero-overlap bridge!)
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active'
    }
  ],
  messages: [
    // Seed messages between Arjun and Ananya
    {
      id: 'msg_1',
      conversationId: 'conv_arjun_ananya',
      senderId: 'user_ananya',
      type: 'text',
      content: 'Arjun! Did you finally check out that new roastery in Koramangala they were raving about?',
      timestamp: Date.now() - (7 * 86400000),
      status: 'read'
    },
    {
      id: 'msg_2',
      conversationId: 'conv_arjun_ananya',
      senderId: 'user_arjun',
      type: 'text',
      content: 'Yes! Had their Chikmagalur single-estate brew yesterday. Hands down the smoothest cup I’ve had in months.',
      timestamp: Date.now() - (6.5 * 86400000),
      status: 'read'
    },
    // Seed messages between Arjun and Rohan
    {
      id: 'msg_r1',
      conversationId: 'conv_arjun_rohan',
      senderId: 'user_rohan',
      type: 'text',
      content: 'Arjun bhai! Great catching up at the college reunion last month. Hope Bangalore traffic is treating you gently!',
      timestamp: Date.now() - (16 * 86400000),
      status: 'read'
    },
    {
      id: 'msg_r2',
      conversationId: 'conv_arjun_rohan',
      senderId: 'user_arjun',
      type: 'text',
      content: 'Haha same here Rohan! Always good seeing you man. We definitely need to plan that Hampta Pass trek soon.',
      timestamp: Date.now() - (15 * 86400000),
      status: 'read'
    }
  ]
};

export class Store {
  constructor() {
    this.data = this.load();
  }

  load() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        // If it's old legacy users (Alex/Samira), upgrade to Indian seeds!
        if (parsed.users && parsed.users.some(u => u.username === 'alex')) {
          this.save(INITIAL_SEEDS);
          return JSON.parse(JSON.stringify(INITIAL_SEEDS));
        }
        return parsed;
      }
    } catch (e) {
      console.warn('Could not read existing store file, initializing seeds:', e.message);
    }
    this.save(INITIAL_SEEDS);
    return JSON.parse(JSON.stringify(INITIAL_SEEDS));
  }

  save(data = this.data) {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error('Failed to write store file:', e.message);
    }
  }

  getUsers() {
    return this.data.users;
  }

  getUser(id) {
    return this.data.users.find(u => u.id === id);
  }

  updateUser(id, updates) {
    const user = this.getUser(id);
    if (!user) return null;
    Object.assign(user, updates);
    this.save();
    return user;
  }

  addUser(userData) {
    this.data.users.push(userData);
    this.save();
    return userData;
  }

  getConversationsForUser(userId) {
    return this.data.conversations.filter(c => c.participantIds.includes(userId));
  }

  getConversation(id) {
    return this.data.conversations.find(c => c.id === id);
  }

  updateConversation(id, updates) {
    const conv = this.getConversation(id);
    if (!conv) return null;
    Object.assign(conv, updates);
    this.save();
    return conv;
  }

  createConversation(participantIds, cadenceDays = 7) {
    const existing = this.data.conversations.find(c =>
      c.participantIds.length === participantIds.length &&
      participantIds.every(id => c.participantIds.includes(id))
    );
    if (existing) return existing;

    const newConv = {
      id: 'conv_' + Date.now(),
      participantIds,
      cadenceDays,
      cadenceProposals: {
        [participantIds[0]]: cadenceDays,
        [participantIds[1]]: cadenceDays
      },
      cadenceAgreed: true,
      lastActivityAt: Date.now(),
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active'
    };
    this.data.conversations.push(newConv);
    this.save();
    return newConv;
  }

  getMessages(conversationId) {
    return this.data.messages.filter(m => m.conversationId === conversationId);
  }

  addMessage(msg) {
    this.data.messages.push(msg);
    // Update conversation lastActivityAt if it's a human message
    if (msg.senderId !== 'bondfire-ai') {
      const conv = this.getConversation(msg.conversationId);
      if (conv) {
        conv.lastActivityAt = msg.timestamp || Date.now();
        // If there was an active icebreaker, mark that someone engaged with it!
        if (conv.activeIcebreakerId) {
          const iceMsg = this.data.messages.find(m => m.id === conv.activeIcebreakerId);
          if (iceMsg && iceMsg.icebreakerData) {
            iceMsg.icebreakerData.repliedTo = true;
          }
          conv.activeIcebreakerId = null; // Cleared because conversation has restarted
        }
      }
    }
    this.save();
    return msg;
  }

  clearMessages(conversationId) {
    this.data.messages = this.data.messages.filter(m => m.conversationId !== conversationId);
    const conv = this.getConversation(conversationId);
    if (conv) {
      conv.activeIcebreakerId = null;
      conv.lastIcebreakerAt = null;
      conv.lastActivityAt = Date.now();
    }
    this.save();
    return true;
  }

  replaceActiveIcebreaker(conversationId, newIcebreakerMessage) {
    const conv = this.getConversation(conversationId);
    if (!conv) return null;

    // If an existing icebreaker was unanswered, mark it as replaced
    if (conv.activeIcebreakerId) {
      const oldMsg = this.data.messages.find(m => m.id === conv.activeIcebreakerId);
      if (oldMsg && oldMsg.icebreakerData) {
        oldMsg.icebreakerData.replaced = true;
      }
    }

    // Add the new icebreaker message
    this.data.messages.push(newIcebreakerMessage);
    conv.activeIcebreakerId = newIcebreakerMessage.id;
    conv.lastIcebreakerAt = newIcebreakerMessage.timestamp;
    this.save();
    return newIcebreakerMessage;
  }

  resetSeeds() {
    this.data = JSON.parse(JSON.stringify(INITIAL_SEEDS));
    this.save();
    return this.data;
  }
}

export const store = new Store();
