import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import { store } from './store.js';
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

// ---------------- REST API ROUTES ----------------

// Get all users
app.get('/api/users', (req, res) => {
  const currentUserId = req.query.currentUserId;
  const users = store.getUsers().map(u => {
    // Rule #5: Never expose another user's private characteristics list to other users
    if (currentUserId && u.id !== currentUserId) {
      const { characteristics, ...safeUser } = u;
      return {
        ...safeUser,
        characteristicsCount: (characteristics || []).length // Show that they have set traits, but not what they are
      };
    }
    return u;
  });
  res.json({ users });
});

// Get single user profile
app.get('/api/users/:id', (req, res) => {
  const user = store.getUser(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

// Update user profile & private characteristics
app.put('/api/users/:id', (req, res) => {
  const updated = store.updateUser(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'User not found' });
  io.emit('user_updated', updated);
  res.json({ user: updated });
});

// Get conversations for a user with calculated dormancy & cadence metrics
app.get('/api/conversations', (req, res) => {
  const userId = req.query.userId;
  if (!userId) return res.status(400).json({ error: 'userId is required' });

  const rawConvs = store.getConversationsForUser(userId);
  const now = Date.now();

  const conversations = rawConvs.map(conv => {
    const otherParticipantId = conv.participantIds.find(id => id !== userId);
    const otherUser = store.getUser(otherParticipantId);
    const messages = store.getMessages(conv.id);
    const lastMessage = messages[messages.length - 1] || null;

    // Dormancy calculation
    const inactiveMs = now - (conv.lastActivityAt || now);
    const inactiveDays = Math.max(0, Math.floor(inactiveMs / 86400000));
    const cadenceDays = conv.cadenceDays || 7;
    const daysUntilNextIcebreaker = Math.max(0, cadenceDays - inactiveDays);

    return {
      ...conv,
      otherUser: otherUser ? {
        id: otherUser.id,
        name: otherUser.name,
        username: otherUser.username,
        avatar: otherUser.avatar,
        phone: otherUser.phone,
        email: otherUser.email,
        bio: otherUser.bio
      } : null,
      lastMessage,
      inactiveDays,
      daysUntilNextIcebreaker,
      isDormant: inactiveDays >= cadenceDays
    };
  });

  res.json({ conversations });
});

// Get conversation messages
app.get('/api/conversations/:id/messages', (req, res) => {
  const messages = store.getMessages(req.params.id);
  res.json({ messages });
});

// Send message (Human message resets dormancy timer!)
app.post('/api/conversations/:id/messages', (req, res) => {
  const { senderId, content } = req.body;
  if (!senderId || !content) return res.status(400).json({ error: 'Missing fields' });

  const msg = {
    id: 'msg_' + uuidv4().slice(0, 8),
    conversationId: req.params.id,
    senderId,
    type: 'text',
    content,
    timestamp: Date.now(),
    status: 'delivered'
  };

  store.addMessage(msg);
  io.to(req.params.id).emit('message_received', msg);
  io.emit('conversation_updated', store.getConversation(req.params.id));

  res.json({ message: msg });
});

// Clear conversation messages (Fresh clean start)
app.post('/api/conversations/:id/clear', (req, res) => {
  store.clearMessages(req.params.id);
  io.to(req.params.id).emit('chat_cleared', { conversationId: req.params.id });
  io.emit('conversation_updated', store.getConversation(req.params.id));
  res.json({ success: true });
});

// Propose / update cadence (Rule #4: mutual agreement)
app.post('/api/conversations/:id/cadence', (req, res) => {
  const { userId, days } = req.body;
  const conv = store.getConversation(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  if (!conv.cadenceProposals) conv.cadenceProposals = {};
  conv.cadenceProposals[userId] = Number(days);

  const [p1, p2] = conv.participantIds;
  const prop1 = conv.cadenceProposals[p1];
  const prop2 = conv.cadenceProposals[p2];

  // If both have matched proposals, it's agreed!
  if (prop1 && prop2 && prop1 === prop2) {
    conv.cadenceDays = prop1;
    conv.cadenceAgreed = true;
  } else if (prop1 && prop2 && prop1 !== prop2) {
    // If different, we set to the negotiated harmonized value or pending confirmation
    conv.cadenceDays = Math.max(prop1, prop2); // Default to less spammy option until aligned
    conv.cadenceAgreed = false;
  } else {
    conv.cadenceAgreed = false;
  }

  store.updateConversation(conv.id, conv);
  io.to(conv.id).emit('cadence_updated', conv);
  io.emit('conversation_updated', conv);

  res.json({ conversation: conv });
});

// Fast-forward dormancy simulator (simulate days passing for instant testing!)
app.post('/api/conversations/:id/fast-forward', async (req, res) => {
  const { days = 7 } = req.body;
  const conv = store.getConversation(req.params.id);
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  const offsetMs = Number(days) * 86400000;
  conv.lastActivityAt = (conv.lastActivityAt || Date.now()) - offsetMs;
  store.updateConversation(conv.id, conv);

  // Trigger evaluation immediately
  await scheduler.evaluateAll();

  io.to(conv.id).emit('conversation_updated', store.getConversation(conv.id));
  io.emit('global_update', { type: 'fast_forward', conversationId: conv.id });

  res.json({ success: true, conversation: conv });
});

// Manually trigger AI icebreaker for instant demo
app.post('/api/conversations/:id/trigger-icebreaker', async (req, res) => {
  const msg = await scheduler.triggerIcebreaker(req.params.id, 'manual_button');
  if (!msg) return res.status(500).json({ error: 'Failed to generate icebreaker' });
  res.json({ message: msg });
});

// Create new contact / conversation
app.post('/api/conversations', (req, res) => {
  const { currentUserId, contactIdentifier } = req.body;
  if (!currentUserId || !contactIdentifier) {
    return res.status(400).json({ error: 'Missing user credentials' });
  }

  const clean = contactIdentifier.toLowerCase().trim();
  const allUsers = store.getUsers();
  let targetUser = allUsers.find(u =>
    u.id !== currentUserId && (
      u.username.toLowerCase() === clean ||
      u.email.toLowerCase() === clean ||
      u.phone.replace(/\D/g, '') === clean.replace(/\D/g, '')
    )
  );

  // If user doesn't exist, create an invited contact persona
  if (!targetUser) {
    targetUser = store.addUser({
      id: 'user_' + uuidv4().slice(0, 8),
      name: contactIdentifier.includes('@') ? contactIdentifier.split('@')[0] : contactIdentifier,
      username: contactIdentifier.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase(),
      phone: contactIdentifier.includes('+') ? contactIdentifier : '+1 (555) 000-0000',
      email: contactIdentifier.includes('@') ? contactIdentifier : `${contactIdentifier}@bondfire.app`,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${contactIdentifier}`,
      bio: 'Invited via Bondfire.',
      characteristics: ['Outdoor Walking', 'Good Food', 'Podcasts', 'Acoustic Guitar'],
      createdAt: Date.now()
    });
  }

  const conv = store.createConversation([currentUserId, targetUser.id], 7);
  io.emit('global_update', { type: 'new_conversation', conversationId: conv.id });

  res.json({ conversation: conv, targetUser });
});

// Reset seeds to initial state
app.post('/api/reset-seeds', (req, res) => {
  store.resetSeeds();
  io.emit('global_update', { type: 'reset' });
  res.json({ success: true });
});

// ---------------- SOCKET.IO REAL-TIME EVENTS ----------------
io.on('connection', (socket) => {
  socket.on('join_conversation', (convId) => {
    socket.join(convId);
  });

  socket.on('leave_conversation', (convId) => {
    socket.leave(convId);
  });

  socket.on('typing', ({ conversationId, userId, userName }) => {
    socket.to(conversationId).emit('user_typing', { userId, userName });
  });

  socket.on('stop_typing', ({ conversationId, userId }) => {
    socket.to(conversationId).emit('user_stop_typing', { userId });
  });
});

// Serve static frontend build if present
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

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🔥 Bondfire Server running on http://localhost:${PORT}`);
  scheduler.start(10000); // Check inactivity every 10s
});
