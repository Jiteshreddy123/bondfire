import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { store, normalizePhone } from './store.js';
import { Scheduler } from './scheduler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT']
  }
});

app.use(cors());
app.use(express.json());

const scheduler = new Scheduler(io);

// Lightweight in-memory typing state (supports both HTTP polling & Socket.IO)
// Map<convId, Map<userId, { userName, expiresAt }>>
const typingState = new Map();

function sanitizeOtherUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    phone: u.phone,
    avatar: u.avatar,
    avatarEmoji: u.avatarEmoji,
    avatarBg: u.avatarBg,
    bio: u.bio,
    accountStatus: u.accountStatus || 'online',
    characteristicsCount: (u.characteristics || []).length
  };
}

function enrichConversation(conv, viewerId) {
  const now = Date.now();
  const otherParticipantId = conv.participantIds.find(id => id !== viewerId) || conv.participantIds[0];
  const otherUser = store.getUser(otherParticipantId);
  const messages = store.getMessages(conv.id);
  const lastMessage = messages[messages.length - 1] || null;

  const inactiveMs = now - (conv.lastActivityAt || now);
  const inactiveDays = Math.max(0, Math.floor(inactiveMs / 86400000));
  const cadenceDays = conv.cadenceDays || 7;
  const daysUntilNextIcebreaker = Math.max(0, cadenceDays - inactiveDays);

  return {
    ...conv,
    otherUser: sanitizeOtherUser(otherUser),
    lastMessage,
    inactiveDays,
    daysUntilNextIcebreaker,
    isDormant: inactiveDays >= cadenceDays
  };
}

// ---------------- HEALTH CHECK ----------------
app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: Date.now() });
});

// ---------------- REAL AUTH & QR SESSION ----------------

// Sign in or register using phone number (+ optional connectToUserId from QR scan)
app.post('/api/auth/enter', (req, res) => {
  const { name, phone, avatarEmoji, avatarBg, bio, characteristics, connectToUserId } = req.body;
  const normPhone = normalizePhone(phone);

  if (!normPhone || normPhone.length < 7) {
    return res.status(400).json({ error: 'Please enter a valid phone number.' });
  }

  let user = store.findUserByPhone(phone);

  if (user) {
    // If previously invited by phone before registering, upgrade to full active account!
    if (user.accountStatus === 'invited') {
      user = store.updateUser(user.id, {
        name: (name && name.trim()) || user.name,
        username: ((name && name.trim()) || user.username).replace(/[^a-zA-Z0-9]/g, '').toLowerCase() + '_' + user.id.slice(-3),
        phone: phone.trim(),
        avatarEmoji: avatarEmoji || user.avatarEmoji || '🌿',
        avatarBg: avatarBg || user.avatarBg || '#FDECE6',
        bio: bio || 'Here on Bondfire ✨',
        characteristics: Array.isArray(characteristics) && characteristics.length > 0 ? characteristics : ['Coffee & Chai', 'Good Conversations'],
        accountStatus: 'online'
      });
    } else if (name && name.trim() && !user.name) {
      user = store.updateUser(user.id, { name: name.trim() });
    }
  } else {
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Please tell us your name so friends recognize you.' });
    }
    const cleanName = name.trim();
    const id = 'u_' + uuidv4().slice(0, 8);
    const baseHandle = cleanName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'friend';
    user = store.addUser({
      id,
      name: cleanName,
      username: `${baseHandle}_${id.slice(-4)}`,
      phone: phone.trim(),
      email: '',
      avatar: '',
      avatarEmoji: avatarEmoji || '☕',
      avatarBg: avatarBg || '#FDECE6',
      bio: bio || 'Always up for an easy catch-up ✨',
      characteristics: Array.isArray(characteristics) && characteristics.length > 0
        ? characteristics
        : ['Chai & Coffee', 'Weekend Walks', 'Music'],
      accountStatus: 'online'
    });
  }

  let connectedConversationId = null;
  if (connectToUserId && connectToUserId !== user.id) {
    const targetUser = store.getUser(connectToUserId);
    if (targetUser) {
      const conv = store.createConversation([user.id, targetUser.id], 7);
      connectedConversationId = conv.id;
      io.emit('global_update', { type: 'new_conversation', conversationId: conv.id });
    }
  }

  const sessionToken = 'qr_' + uuidv4().replace(/-/g, '').slice(0, 20);
  store.createLoginToken(user.id, sessionToken);

  res.json({
    user,
    sessionToken,
    connectedConversationId
  });
});

// Lookup whether a phone already has an account (for smooth login UX)
app.get('/api/auth/check-phone', (req, res) => {
  const { phone } = req.query;
  const user = store.findUserByPhone(phone);
  if (!user || user.accountStatus === 'invited') {
    return res.json({ exists: false, invited: Boolean(user) });
  }
  res.json({
    exists: true,
    preview: sanitizeOtherUser(user)
  });
});

// Create a fresh QR login token for transferring active session to phone
app.post('/api/auth/qr-session', (req, res) => {
  const { userId } = req.body;
  const user = store.getUser(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const token = 'login_' + uuidv4().replace(/-/g, '').slice(0, 18);
  const record = store.createLoginToken(user.id, token);
  res.json({ token, expiresAt: record.expiresAt });
});

// Redeem QR login token when scanned on another device
app.get('/api/auth/qr-session/:token', (req, res) => {
  const user = store.redeemLoginToken(req.params.token);
  if (!user) {
    return res.status(404).json({ error: 'QR login link expired or invalid. Please sign in with your phone number.' });
  }
  res.json({ user });
});

// Public preview when someone scans a friend's Connect QR (?connect=<userId>)
app.get('/api/users/public/:id', (req, res) => {
  const user = store.getUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'Invite link not found' });
  res.json({ user: sanitizeOtherUser(user) });
});

// Get current user's own profile (includes private characteristics!)
app.get('/api/users/:id', (req, res) => {
  const user = store.getUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// Update profile & private vibes
app.put('/api/users/:id', (req, res) => {
  const updated = store.updateUser(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'User not found' });
  io.emit('user_updated', sanitizeOtherUser(updated));
  res.json({ user: updated });
});

// ---------------- CONNECTIONS & CONVERSATIONS ----------------

// Connect with someone by QR targetUserId OR by phone number
app.post('/api/connect', (req, res) => {
  const { currentUserId, targetUserId, phone, contactName } = req.body;
  const me = store.getUser(currentUserId);
  if (!me) return res.status(401).json({ error: 'Please sign in first.' });

  let targetUser = null;

  if (targetUserId) {
    targetUser = store.getUser(targetUserId);
    if (!targetUser) {
      return res.status(404).json({ error: 'Could not find that person. Ask them to share a fresh QR code.' });
    }
  } else if (phone) {
    const norm = normalizePhone(phone);
    if (!norm || norm.length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (normalizePhone(me.phone) === norm) {
      return res.status(400).json({ error: "That's your own phone number! Try a friend's number or share your QR." });
    }
    targetUser = store.findUserByPhone(phone);
    if (!targetUser) {
      const id = 'u_' + uuidv4().slice(0, 8);
      const displayLabel = (contactName && contactName.trim()) || phone.trim();
      targetUser = store.addUser({
        id,
        name: displayLabel,
        username: `invite_${id.slice(-4)}`,
        phone: phone.trim(),
        email: '',
        avatar: '',
        avatarEmoji: '🌱',
        avatarBg: '#EAF3FA',
        bio: 'Invited via phone — waiting for them to scan or sign in!',
        characteristics: ['Good Food', 'Everyday Life'],
        accountStatus: 'invited'
      });
    }
  } else {
    return res.status(400).json({ error: 'Provide a phone number or scan a QR code.' });
  }

  if (targetUser.id === me.id) {
    return res.status(400).json({ error: 'You cannot connect with yourself.' });
  }

  const conv = store.createConversation([me.id, targetUser.id], 7);
  io.emit('global_update', { type: 'new_conversation', conversationId: conv.id });

  res.json({
    conversation: enrichConversation(conv, me.id),
    targetUser: sanitizeOtherUser(targetUser)
  });
});

// Get conversations for a user (+ throttled dormancy evaluation)
app.get('/api/conversations', async (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  await scheduler.maybeEvaluate(10000);

  const rawConvs = store.getConversationsForUser(userId);
  const conversations = rawConvs.map(conv => enrichConversation(conv, userId));
  res.json({ conversations });
});

// Get conversation messages + live typing state
app.get('/api/conversations/:id/messages', async (req, res) => {
  const convId = req.params.id;
  await scheduler.maybeEvaluate(10000);

  const messages = store.getMessages(convId);
  const conv = store.getConversation(convId);

  const now = Date.now();
  const typingUsers = {};
  const convTyping = typingState.get(convId);
  if (convTyping) {
    for (const [uid, info] of convTyping.entries()) {
      if (info.expiresAt > now) {
        typingUsers[uid] = info.userName;
      } else {
        convTyping.delete(uid);
      }
    }
  }

  res.json({
    messages,
    typingUsers,
    conversation: conv
  });
});

// Send message
app.post('/api/conversations/:id/messages', (req, res) => {
  const { senderId, content } = req.body;
  if (!senderId || !content || !content.trim()) {
    return res.status(400).json({ error: 'Missing message fields' });
  }

  const msg = {
    id: 'msg_' + uuidv4().slice(0, 8),
    conversationId: req.params.id,
    senderId,
    type: 'text',
    content: content.trim(),
    timestamp: Date.now(),
    status: 'delivered'
  };

  store.addMessage(msg);

  // Clear typing for sender
  const convTyping = typingState.get(req.params.id);
  if (convTyping) convTyping.delete(senderId);

  io.to(req.params.id).emit('message_received', msg);
  io.emit('conversation_updated', store.getConversation(req.params.id));

  res.json({ message: msg });
});

// Typing status over HTTP (works seamlessly without WebSockets)
app.post('/api/conversations/:id/typing', (req, res) => {
  const { userId, userName, isTyping } = req.body;
  const convId = req.params.id;
  if (!userId) return res.status(400).json({ error: 'userId required' });

  if (!typingState.has(convId)) typingState.set(convId, new Map());
  const convTyping = typingState.get(convId);

  if (isTyping) {
    convTyping.set(userId, { userName: userName || 'Friend', expiresAt: Date.now() + 3500 });
  } else {
    convTyping.delete(userId);
  }
  res.json({ ok: true });
});

// Clear conversation messages
app.post('/api/conversations/:id/clear', (req, res) => {
  store.clearMessages(req.params.id);
  io.to(req.params.id).emit('chat_cleared', { conversationId: req.params.id });
  io.emit('conversation_updated', store.getConversation(req.params.id));
  res.json({ success: true });
});

// Propose / update cadence
app.post('/api/conversations/:id/cadence', (req, res) => {
  const { userId, days } = req.body;
  const conv = store.getConversation(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  if (!conv.cadenceProposals) conv.cadenceProposals = {};
  conv.cadenceProposals[userId] = Number(days);

  const [p1, p2] = conv.participantIds;
  const prop1 = conv.cadenceProposals[p1];
  const prop2 = conv.cadenceProposals[p2];

  if (prop1 && prop2 && prop1 === prop2) {
    conv.cadenceDays = prop1;
    conv.cadenceAgreed = true;
  } else if (prop1 && prop2 && prop1 !== prop2) {
    conv.cadenceDays = Math.max(prop1, prop2);
    conv.cadenceAgreed = false;
  } else {
    conv.cadenceDays = Number(days);
    conv.cadenceAgreed = true;
  }

  store.updateConversation(conv.id, conv);
  io.to(conv.id).emit('cadence_updated', conv);
  io.emit('conversation_updated', conv);

  res.json({ conversation: enrichConversation(conv, userId) });
});

// Trigger gentle conversation prompt manually
app.post('/api/conversations/:id/trigger-icebreaker', async (req, res) => {
  const msg = await scheduler.triggerIcebreaker(req.params.id, 'manual_button');
  if (!msg) return res.status(500).json({ error: 'Could not spark starter right now.' });
  res.json({ message: msg });
});

// Fast-forward helper (for simulating quiet days)
app.post('/api/conversations/:id/fast-forward', async (req, res) => {
  const { days = 7 } = req.body;
  const conv = store.getConversation(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  conv.lastActivityAt = (conv.lastActivityAt || Date.now()) - Number(days) * 86400000;
  store.updateConversation(conv.id, conv);
  await scheduler.evaluateAll();

  io.to(conv.id).emit('conversation_updated', store.getConversation(conv.id));
  res.json({ success: true, conversation: store.getConversation(conv.id) });
});

// ---------------- SOCKET.IO (Bonus for local dev) ----------------
io.on('connection', (socket) => {
  socket.on('join_conversation', (convId) => socket.join(convId));
  socket.on('leave_conversation', (convId) => socket.leave(convId));
  socket.on('typing', ({ conversationId, userId, userName }) => {
    socket.to(conversationId).emit('user_typing', { userId, userName });
  });
  socket.on('stop_typing', ({ conversationId, userId }) => {
    socket.to(conversationId).emit('user_stop_typing', { userId });
  });
});

// ---------------- STATIC FRONTEND SERVING ----------------
const distPath = path.join(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Bondfire Server listening on http://0.0.0.0:${PORT}`);
  scheduler.start(15000);
});
