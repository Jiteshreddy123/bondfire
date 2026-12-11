import { store } from './store.js';
import { generateIcebreaker } from './aiService.js';
import { v4 as uuidv4 } from 'uuid';

export class Scheduler {
  constructor(io) {
    this.io = io;
    this.intervalId = null;
    this.lastEvalAt = 0;
    this.isEvaluating = false;
  }

  start(intervalMs = 15000) {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      this.maybeEvaluate();
    }, intervalMs);
    console.log(`[Bondfire] Gentle inactivity monitor active (${intervalMs / 1000}s)`);
  }

  stop() {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  async maybeEvaluate(minIntervalMs = 10000) {
    const now = Date.now();
    if (this.isEvaluating || now - this.lastEvalAt < minIntervalMs) return;
    this.lastEvalAt = now;
    this.isEvaluating = true;
    try {
      await this.evaluateAll();
    } finally {
      this.isEvaluating = false;
    }
  }

  async evaluateAll() {
    const users = store.getUsers();
    const userMap = new Map(users.map(u => [u.id, u]));

    for (const conv of store.data.conversations) {
      if (conv.status !== 'active' || !conv.cadenceAgreed) continue;

      const userA = userMap.get(conv.participantIds[0]);
      const userB = userMap.get(conv.participantIds[1]);
      if (!userA || !userB) continue;
      // Don't auto-drop prompts in pending phone-invite chats before the friend joins
      if (userA.accountStatus === 'invited' || userB.accountStatus === 'invited') continue;

      const now = Date.now();
      const requiredInactivityMs = (conv.cadenceDays || 7) * 86400000;
      const actualInactivityMs = now - (conv.lastActivityAt || now);

      if (actualInactivityMs >= requiredInactivityMs) {
        const timeSinceIcebreaker = conv.lastIcebreakerAt ? now - conv.lastIcebreakerAt : Infinity;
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

    store.replaceActiveIcebreaker(conversationId, newMsg);

    if (this.io) {
      this.io.to(conversationId).emit('message_received', newMsg);
      this.io.to(conversationId).emit('conversation_updated', store.getConversation(conversationId));
      this.io.emit('global_update', { type: 'icebreaker_triggered', conversationId });
    }

    console.log(`[Bondfire] Conversation nudge dropped in ${conversationId} (${reason}): ${icebreakerData.headline}`);
    return newMsg;
  }
}
