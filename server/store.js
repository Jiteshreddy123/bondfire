import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'bondfire_db.json');

const INITIAL_SEEDS = {
  users: [
    {
      id: 'user_alex',
      name: 'Alex Rivera',
      username: 'alex',
      phone: '+1 (555) 234-8901',
      email: 'alex@bondfire.app',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      bio: 'Coffee geek & tech builder. Bad at keeping in touch, but I always care.',
      characteristics: [
        'Specialty Coffee Brewing (V60 & AeroPress)',
        'Sci-Fi Cinema (Interstellar, Arrival, Blade Runner 2049)',
        'Indie Board Games & Social Deduction',
        'Synthwave & Ambient Lo-Fi Beats',
        'Urban Photography & Night Walks',
        'Mechanical Keyboards'
      ],
      createdAt: Date.now() - 30 * 86400000
    },
    {
      id: 'user_samira',
      name: 'Samira Chen',
      username: 'samira',
      phone: '+1 (555) 456-7890',
      email: 'samira@bondfire.app',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      bio: 'Game designer & climbing enthusiast. Looking for my next favorite espresso.',
      characteristics: [
        'Specialty Single-Origin Coffee & Espresso Profiling',
        'Indie Game Development & Narrative Design',
        'Bouldering & Indoor Rock Climbing',
        'Japanese Cinema & Studio Ghibli',
        'Lo-Fi Electronic & Chillwave'
      ],
      createdAt: Date.now() - 25 * 86400000
    },
    {
      id: 'user_marcus',
      name: 'Marcus Vance',
      username: 'marcus',
      phone: '+1 (555) 789-0123',
      email: 'marcus@bondfire.app',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      bio: 'Baker by weekend, amateur Roman historian by night.',
      characteristics: [
        'Wild Yeast Sourdough Bread Baking',
        'Ancient Roman Military & Architectural History',
        'Organic Vegetable Gardening & Heirloom Seeds',
        '80s Classic Hard Rock & Vinyl Collecting',
        'Hand-tool Woodworking'
      ],
      createdAt: Date.now() - 20 * 86400000
    }
  ],
  conversations: [
    {
      id: 'conv_alex_samira',
      participantIds: ['user_alex', 'user_samira'],
      cadenceDays: 7, // 1 week mutually agreed
      cadenceProposals: {
        'user_alex': 7,
        'user_samira': 7
      },
      cadenceAgreed: true,
      lastActivityAt: Date.now() - (6.5 * 86400000), // 6.5 days dormant (ready for icebreaker!)
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active'
    },
    {
      id: 'conv_alex_marcus',
      participantIds: ['user_alex', 'user_marcus'],
      cadenceDays: 14, // 2 weeks mutually agreed
      cadenceProposals: {
        'user_alex': 14,
        'user_marcus': 14
      },
      cadenceAgreed: true,
      lastActivityAt: Date.now() - (15 * 86400000), // 15 days dormant (past due for zero-overlap bridge!)
      lastIcebreakerAt: null,
      activeIcebreakerId: null,
      status: 'active'
    }
  ],
  messages: [
    // Seed messages between Alex and Samira
    {
      id: 'msg_1',
      conversationId: 'conv_alex_samira',
      senderId: 'user_samira',
      type: 'text',
      content: 'Hey Alex! Did you ever end up trying that natural Ethiopian bean from the roastery downtown?',
      timestamp: Date.now() - (7 * 86400000),
      status: 'read'
    },
    {
      id: 'msg_2',
      conversationId: 'conv_alex_samira',
      senderId: 'user_alex',
      type: 'text',
      content: 'Yes! Super floral and tasted like blueberries. Easily my favorite brew this month.',
      timestamp: Date.now() - (6.5 * 86400000),
      status: 'read'
    },
    // Seed message between Alex and Marcus
    {
      id: 'msg_m1',
      conversationId: 'conv_alex_marcus',
      senderId: 'user_marcus',
      type: 'text',
      content: 'Great catching up at the reunion last month Alex! Hope your projects are going well.',
      timestamp: Date.now() - (16 * 86400000),
      status: 'read'
    },
    {
      id: 'msg_m2',
      conversationId: 'conv_alex_marcus',
      senderId: 'user_alex',
      type: 'text',
      content: 'Same here Marcus! Always good to see you man.',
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
        return JSON.parse(raw);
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
