import { store } from './store.js';
import { generateIcebreaker } from './aiService.js';
import { v4 as uuidv4 } from 'uuid';

export class Scheduler {
  constructor(io) {
    this.io = io;
    this.intervalId = null;
  }

  start(intervalMs = 15000) {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.evaluateAll();
    }, intervalMs);
    console.log(`[Bondfire Scheduler] Running inactivity evaluation every ${intervalMs / 1000}s`);
  }

  stop() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  async evaluateAll() {
    const users = store.getUsers();
    const userMap = new Map(users.map(u => [u.id, u]));

    for (const conv of store.data.conversations) {
      if (conv.status !== 'active' || !conv.cadenceAgreed) continue;

      const userA = userMap.get(conv.participantIds[0]);
      const userB = userMap.get(conv.participantIds[1]);
      if (!userA || !userB) continue;

      const now = Date.now();
      const requiredInactivityMs = (conv.cadenceDays || 7) * 86400000;
      const actualInactivityMs = now - (conv.lastActivityAt || now);

      // Rule #2: Dormancy check - has it reached or exceeded the agreed threshold?
      if (actualInactivityMs >= requiredInactivityMs) {
        // Has an icebreaker already been dropped recently that hasn't expired?
        const timeSinceIcebreaker = conv.lastIcebreakerAt ? (now - conv.lastIcebreakerAt) : Infinity;

        // If no icebreaker yet, or if previous icebreaker was dropped longer than the cadence ago and ignored
        if (!conv.activeIcebreakerId || timeSinceIcebreaker >= requiredInactivityMs) {
          await this.triggerIcebreaker(conv.id, 'scheduled');
        }
      }
    }
  }

  async triggerIcebreaker(conversationId, reason = 'manual') {
    const conv = store.getConversation(conversationId);
    if (!conv) return null;

    const userA = store.getUser(conv.participantIds[0]);
    const userB = store.getUser(conv.participantIds[1]);
    if (!userA || !userB) return null;

    const history = store.getMessages(conversationId);

    // Call AI engine
    const icebreakerData = await generateIcebreaker({
      userA,
      userB,
      chatHistory: history
    });

    const newMsg = {
      id: 'msg_' + uuidv4().slice(0, 8),
      conversationId,
      senderId: 'bondfire-ai',
      type: 'icebreaker',
      content: icebreakerData.headline,
      icebreakerData,
      timestamp: Date.now(),
      status: 'delivered'
    };

    // Rule #3: Cleanly replace unanswered prompt instead of piling up
    store.replaceActiveIcebreaker(conversationId, newMsg);

    // Broadcast real-time to both connected clients
    if (this.io) {
      this.io.to(conversationId).emit('message_received', newMsg);
      this.io.to(conversationId).emit('conversation_updated', store.getConversation(conversationId));
      this.io.emit('global_update', { type: 'icebreaker_triggered', conversationId });
    }

    console.log(`[Bondfire AI] Dropped icebreaker in ${conversationId} (${reason}): ${icebreakerData.headline}`);
    return newMsg;
  }
}
