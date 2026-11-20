import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Flame,
  Calendar,
  RotateCcw,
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
    clearChat,
    typingUsers,
    sendTyping,
    stopTyping
  } = useChat();

  const [inputText, setInputText] = useState('');
  const [isSparking, setIsSparking] = useState(false);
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
      <div className="px-4 py-2.5 bg-white/80 backdrop-blur-md border-b border-pastel-border flex items-center justify-between z-10 shadow-soft">
        {/* Contact Info */}
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <img
              src={otherUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={otherUser?.name || 'Contact'}
              className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-soft"
            />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-bold text-xs sm:text-sm text-pastel-textMain">
                {otherUser?.name || 'Contact'}
              </h2>
              <span className="text-[10px] text-pastel-textMuted bg-pastel-canvas px-1.5 py-0.2 rounded-full border border-pastel-border font-medium">
                @{otherUser?.username || 'user'}
              </span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-pastel-textMuted mt-0.2 truncate max-w-xs">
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
            className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-pastel-peach/70 hover:bg-pastel-peach border border-pastel-peachBorder text-xs font-semibold text-pastel-peachText transition shadow-xs"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-500" />
            <span>Cadence: Every {activeConversation.cadenceDays}d</span>
            {activeConversation.cadenceAgreed ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            )}
          </button>

          {/* Clear Chat Button */}
          <button
            onClick={() => clearChat()}
            title="Clear Chat Messages"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-red-50 hover:text-red-600 border border-pastel-border text-xs font-semibold text-pastel-textMuted transition active:scale-95 shadow-xs"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Clear Chat</span>
          </button>

          {/* Trigger AI Icebreaker Now */}
          <button
            onClick={handleManualSpark}
            disabled={isSparking}
            title="Spark an instant AI icebreaker bridge"
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white text-xs font-bold transition shadow-soft hover:shadow-medium active:scale-95"
          >
            <Flame className={`w-3.5 h-3.5 ${isSparking ? 'animate-spin' : 'animate-flame-pulse'}`} />
            <span>{isSparking ? 'Synthesizing...' : 'Spark Bridge'}</span>
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
        {/* Soft Connection Banner */}
        <div className="max-w-md mx-auto my-1.5 p-3 rounded-xl bg-white/90 border border-brand-200/80 text-center shadow-soft">
          <div className="flex items-center justify-center gap-1 text-xs text-brand-600 font-bold mb-0.5">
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
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} my-0.5 group animate-fade-in`}
            >
              <div
                className={`max-w-[80%] sm:max-w-md rounded-xl px-3.5 py-2 shadow-soft transition ${
                  isMe
                    ? 'bg-gradient-to-r from-brand-500 to-amber-500 text-white rounded-br-xs'
                    : 'bg-white border border-pastel-border text-pastel-textMain rounded-bl-xs'
                }`}
              >
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </p>
                <div
                  className={`flex items-center gap-1 justify-end mt-0.5 text-[10px] ${
                    isMe ? 'text-amber-100' : 'text-pastel-textLight'
                  }`}
                >
                  <span>{formattedTime}</span>
                  {isMe && <CheckCheck className="w-3 h-3 text-white" />}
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
      <div className="p-2.5 sm:p-3 bg-white/90 backdrop-blur-md border-t border-pastel-border shadow-soft">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={`Message ${otherUser?.name || 'friend'}...`}
            className="flex-1 bg-pastel-canvas/50 border border-pastel-border rounded-xl px-3.5 py-2 text-xs sm:text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-200 transition shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 disabled:opacity-40 text-white font-bold transition flex items-center justify-center shadow-soft hover:shadow-medium active:scale-95 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
