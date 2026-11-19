import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Flame,
  Calendar,
  FastForward,
  Shield,
  CheckCheck
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { IcebreakerCard } from './IcebreakerCard';

interface ChatWindowProps {
  onOpenCadence: () => void;
  onOpenProfile: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onOpenCadence }) => {
  const {
    currentUser,
    activeConversation,
    messages,
    sendMessage,
    triggerIcebreaker,
    fastForward,
    typingUsers,
    sendTyping,
    stopTyping
  } = useChat();

  const [inputText, setInputText] = useState('');
  const [isSparking, setIsSparking] = useState(false);
  const [isFastForwarding, setIsFastForwarding] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const otherUser = activeConversation?.otherUser;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const content = inputText;
    setInputText('');
    stopTyping();
    await sendMessage(content);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    sendTyping();

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 1500);
  };

  const handleSelectSuggestedReply = (reply: string) => {
    setInputText(reply);
  };

  const handleManualSpark = async () => {
    setIsSparking(true);
    try {
      await triggerIcebreaker();
    } finally {
      setIsSparking(false);
    }
  };

  const handleSimulateFastForward = async (days: number) => {
    setIsFastForwarding(true);
    try {
      await fastForward(days);
    } finally {
      setIsFastForwarding(false);
    }
  };

  if (!activeConversation) {
    return (
      <div className="flex-1 bg-pastel-bg flex flex-col items-center justify-center p-8 text-center select-none">
        <div className="w-16 h-16 rounded-3xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center mb-4 shadow-soft">
          <Flame className="w-8 h-8 text-brand-500 animate-pulse" />
        </div>
        <h2 className="text-xl font-bold text-pastel-textMain font-['Outfit'] mb-1.5">
          Welcome to Bondfire
        </h2>
        <p className="text-xs text-pastel-textMuted max-w-sm leading-relaxed">
          Select a friend from the left sidebar to start chatting, or invite someone new to keep your bond alive.
        </p>
      </div>
    );
  }

  const typingNames = Object.values(typingUsers).filter(
    name => name !== currentUser?.name
  );

  return (
    <div className="flex-1 bg-pastel-bg flex flex-col h-full relative overflow-hidden">
      {/* Top Conversation Header */}
      <div className="px-5 py-3.5 bg-white/80 backdrop-blur-md border-b border-pastel-border flex items-center justify-between z-10 shadow-soft">
        {/* Contact Info */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={otherUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={otherUser?.name || 'Contact'}
              className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-soft"
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-pastel-textMain">
                {otherUser?.name || 'Contact'}
              </h2>
              <span className="text-[10px] text-pastel-textMuted bg-pastel-canvas px-2 py-0.5 rounded-full border border-pastel-border font-medium">
                @{otherUser?.username || 'user'}
              </span>
            </div>
            <div className="text-[11px] text-pastel-textMuted mt-0.5 truncate max-w-xs">
              {otherUser?.bio || 'Connected on Bondfire'}
            </div>
          </div>
        </div>

        {/* Action Controls & Simulator Bar */}
        <div className="flex items-center gap-2">
          {/* Cadence button */}
          <button
            onClick={onOpenCadence}
            title="Configure Cadence"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-peach/70 hover:bg-pastel-peach border border-pastel-peachBorder text-xs font-semibold text-pastel-peachText transition shadow-xs"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-500" />
            <span>Cadence: Every {activeConversation.cadenceDays}d</span>
            {activeConversation.cadenceAgreed ? (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            ) : (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>

          {/* Simulate Fast-Forward Button */}
          <button
            onClick={() => handleSimulateFastForward(7)}
            disabled={isFastForwarding}
            title="Simulate 7 days of inactivity to test automated trigger"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-lavender hover:bg-purple-100 border border-pastel-lavenderBorder text-xs font-semibold text-pastel-lavenderText transition active:scale-95 shadow-xs"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Simulate</span> +7d Inactivity
          </button>

          {/* Trigger AI Icebreaker Now */}
          <button
            onClick={handleManualSpark}
            disabled={isSparking}
            title="Spark an instant AI icebreaker bridge"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white text-xs font-bold transition shadow-soft hover:shadow-medium active:scale-95"
          >
            <Flame className={`w-3.5 h-3.5 ${isSparking ? 'animate-spin' : 'animate-flame-pulse'}`} />
            <span>{isSparking ? 'Synthesizing...' : 'Spark Bridge'}</span>
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
        {/* Soft Connection Banner */}
        <div className="max-w-md mx-auto my-2 p-3.5 rounded-2xl bg-white/90 border border-brand-200/80 text-center shadow-soft">
          <div className="flex items-center justify-center gap-1.5 text-xs text-brand-600 font-bold mb-1">
            <Shield className="w-3.5 h-3.5 text-brand-500" />
            Shame-Free Peace of Mind
          </div>
          <p className="text-[11px] text-pastel-textMuted leading-relaxed">
            Neither of you needs to stress over breaking the ice. If conversation pauses for{' '}
            <strong className="text-pastel-textMain">{activeConversation.cadenceDays} days</strong>, Bondfire AI
            will softly rekindle things with a fresh bridge.
          </p>
        </div>

        {/* Message Bubbles */}
        {messages.map((msg, index) => {
          if (msg.type === 'icebreaker' && msg.icebreakerData) {
            return (
              <IcebreakerCard
                key={msg.id || index}
                data={msg.icebreakerData}
                timestamp={msg.timestamp}
                onSelectReply={handleSelectSuggestedReply}
              />
            );
          }

          const isMe = msg.senderId === currentUser?.id;
          const formattedTime = new Date(msg.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          });

          return (
            <div
              key={msg.id || index}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} my-1 group animate-fade-in`}
            >
              <div
                className={`max-w-[85%] sm:max-w-md rounded-2xl px-4 py-2.5 shadow-soft transition ${
                  isMe
                    ? 'bg-gradient-to-r from-brand-500 to-amber-500 text-white rounded-br-xs'
                    : 'bg-white border border-pastel-border text-pastel-textMain rounded-bl-xs'
                }`}
              >
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </p>
                <div
                  className={`flex items-center gap-1 justify-end mt-1 text-[10px] ${
                    isMe ? 'text-amber-100' : 'text-pastel-textLight'
                  }`}
                >
                  <span>{formattedTime}</span>
                  {isMe && <CheckCheck className="w-3.5 h-3.5 text-white" />}
                </div>
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {typingNames.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-pastel-textMuted pl-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.4s]" />
            </div>
            <span className="font-medium">{typingNames.join(', ')} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <div className="p-3 sm:p-4 bg-white/90 backdrop-blur-md border-t border-pastel-border shadow-soft">
        <form onSubmit={handleSend} className="flex items-center gap-2.5 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={`Message ${otherUser?.name || 'friend'}...`}
            className="flex-1 bg-pastel-canvas/50 border border-pastel-border rounded-2xl px-4 py-3 text-xs sm:text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-3 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 disabled:opacity-40 text-white font-bold transition flex items-center justify-center shadow-soft hover:shadow-medium active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
