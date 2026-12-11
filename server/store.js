import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use Embarko's persistent DATA_DIR when deployed, otherwise local server dir
const STORAGE_DIR = process.env.DATA_DIR || __dirname;
try {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
} catch (err) {
  console.warn('Could not verify STORAGE_DIR:', err.message);
}

const DATA_FILE = path.join(STORAGE_DIR, 'bondfire_db.json');

export function normalizePhone(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (!digits) return '';
  // Match last 10 digits if >= 10 digits (handles +91 vs local 10-digit cleanly)
  return digits.length >= 10 ? digits.slice(-10) : digits;
}

const EMPTY_DB = {
  users: [],
  conversations: [],
  messages: [],
  loginTokens: {}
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
        // Clean upgrade if old mock seed-only file exists with no real users
        if (
          parsed &&
          Array.isArray(parsed.users) &&
          parsed.users.length > 0 &&
          parsed.users.every(u => ['user_arjun', 'user_ananya', 'user_rohan'].includes(u.id))
        ) {
          this.save(EMPTY_DB);
          return JSON.parse(JSON.stringify(EMPTY_DB));
        }
        return {
          users: parsed.users || [],
          conversations: parsed.conversations || [],
          messages: parsed.messages || [],
          loginTokens: parsed.loginTokens || {}
        };
      }
    } catch (e) {
      console.warn('Could not read existing store file, initializing clean db:', e.message);
    }
    this.save(EMPTY_DB);
    return JSON.parse(JSON.stringify(EMPTY_DB));
  }

  save(data = this.data) {
    try {
      const tempFile = `${DATA_FILE}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
      fs.renameSync(tempFile, DATA_FILE);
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

  findUserByPhone(rawPhone) {
    const norm = normalizePhone(rawPhone);
    if (!norm) return null;
    return this.data.users.find(u => normalizePhone(u.phone) === norm) || null;
  }

  findUserByIdentifier(identifier) {
    const clean = String(identifier || '').trim().toLowerCase();
    const normPhone = normalizePhone(identifier);
    return (
      this.data.users.find(u => {
        if (normPhone && normalizePhone(u.phone) === normPhone) return true;
        if (u.username && u.username.toLowerCase() === clean.replace(/^@/, '')) return true;
        if (u.id === identifier) return true;
        return false;
      }) || null
    );
  }

  updateUser(id, updates) {
    const user = this.getUser(id);
    if (!user) return null;
    if (updates.phone) {
      updates.phoneNormalized = normalizePhone(updates.phone);
    }
    Object.assign(user, updates);
    this.save();
    return user;
  }

  addUser(userData) {
    const record = {
      ...userData,
      phoneNormalized: normalizePhone(userData.phone),
      createdAt: userData.createdAt || Date.now()
    };
    this.data.users.push(record);
    this.save();
    return record;
  }

  // Login tokens for seamless QR session transfer (desktop <-> phone)
  createLoginToken(userId, token) {
    const now = Date.now();
    // Prune expired tokens
    for (const [k, v] of Object.entries(this.data.loginTokens || {})) {
      if (v.expiresAt < now) delete this.data.loginTokens[k];
    }
    this.data.loginTokens[token] = {
      userId,
      createdAt: now,
      expiresAt: now + 15 * 60 * 1000 // 15 min
    };
    this.save();
    return this.data.loginTokens[token];
  }

  redeemLoginToken(token) {
    const entry = this.data.loginTokens?.[token];
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      delete this.data.loginTokens[token];
      this.save();
      return null;
    }
    return this.getUser(entry.userId) || null;
  }

  getConversationsForUser(userId) {
    return this.data.conversations
      .filter(c => c.participantIds.includes(userId))
      .sort((a, b) => (b.lastActivityAt || 0) - (a.lastActivityAt || 0));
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
    const existing = this.data.conversations.find(
      c =>
        c.participantIds.length === participantIds.length &&
        participantIds.every(id => c.participantIds.includes(id))
    );
    if (existing) return existing;

    const newConv = {
      id: 'conv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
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
    if (msg.senderId !== 'bondfire-ai') {
      const conv = this.getConversation(msg.conversationId);
      if (conv) {
        conv.lastActivityAt = msg.timestamp || Date.now();
        if (conv.activeIcebreakerId) {
          const iceMsg = this.data.messages.find(m => m.id === conv.activeIcebreakerId);
          if (iceMsg && iceMsg.icebreakerData) {
            iceMsg.icebreakerData.repliedTo = true;
          }
          conv.activeIcebreakerId = null;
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

    if (conv.activeIcebreakerId) {
      const oldMsg = this.data.messages.find(m => m.id === conv.activeIcebreakerId);
      if (oldMsg && oldMsg.icebreakerData) {
        oldMsg.icebreakerData.replaced = true;
      }
    }

    this.data.messages.push(newIcebreakerMessage);
    conv.activeIcebreakerId = newIcebreakerMessage.id;
    conv.lastIcebreakerAt = newIcebreakerMessage.timestamp;
    this.save();
    return newIcebreakerMessage;
  }
}

export const store = new Store();
