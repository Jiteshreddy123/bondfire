import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Flame,
  Calendar,
  FastForward,
  Smile,
  Shield,
  Info,
  CheckCheck,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { IcebreakerCard } from './IcebreakerCard';

interface ChatWindowProps {
  onOpenCadence: () => void;
  onOpenProfile: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ onOpenCadence, onOpenProfile }) => {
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

  // Auto-scroll to bottom on messages change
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
      <div className="flex-1 bg-chat-bg flex flex-col items-center justify-center p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center mb-4">
          <Flame className="w-8 h-8 text-brand-500 animate-pulse" />
        </div>
        <h2 className="text-xl font-bold text-slate-100 font-['Outfit'] mb-1">
          Welcome to Bondfire
        </h2>
        <p className="text-xs text-slate-400 max-w-sm">
          Select a connection from the left sidebar to start chatting, or add a new friend to begin.
        </p>
      </div>
    );
  }

  const typingNames = Object.values(typingUsers).filter(
    name => name !== currentUser?.name
  );

  return (
    <div className="flex-1 bg-[#0c0f17] flex flex-col h-full relative overflow-hidden">
      {/* Top Conversation Header */}
      <div className="px-5 py-3.5 bg-[#131926]/90 backdrop-blur-md border-b border-slate-800 flex items-center justify-between z-10">
        {/* Contact Info */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={otherUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
              alt={otherUser?.name || 'Contact'}
              className="w-10 h-10 rounded-full object-cover border border-slate-700 shadow-sm"
            />
            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#131926]" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-slate-100">
                {otherUser?.name || 'Contact'}
              </h2>
              <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700/60">
                @{otherUser?.username || 'user'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <span>{otherUser?.bio || 'Bondfire connected'}</span>
            </div>
          </div>
        </div>

        {/* Action Controls & Simulator Bar */}
        <div className="flex items-center gap-2">
          {/* Cadence button */}
          <button
            onClick={onOpenCadence}
            title="Configure Cadence"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 transition"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-400" />
            <span>Cadence: Every {activeConversation.cadenceDays}d</span>
            {activeConversation.cadenceAgreed ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            ) : (
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            )}
          </button>

          {/* Simulate Fast-Forward Button */}
          <button
            onClick={() => handleSimulateFastForward(7)}
            disabled={isFastForwarding}
            title="Simulate 7 days of inactivity to test automated trigger"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/60 border border-purple-500/30 text-xs font-semibold text-purple-300 transition active:scale-95"
          >
            <FastForward className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Simulate</span> +7d Inactivity
          </button>

          {/* Trigger AI Icebreaker Now */}
          <button
            onClick={handleManualSpark}
            disabled={isSparking}
            title="Spark an instant AI icebreaker bridge"
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-brand-600 to-amber-600 hover:from-brand-500 hover:to-amber-500 text-white text-xs font-bold transition shadow-lg shadow-brand-500/20 active:scale-95"
          >
            <Flame className={`w-3.5 h-3.5 ${isSparking ? 'animate-spin' : 'animate-flame-pulse'}`} />
            <span>{isSparking ? 'Synthesizing...' : 'Spark Icebreaker'}</span>
          </button>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
        {/* Safe connection banner */}
        <div className="max-w-md mx-auto my-2 p-3 rounded-xl bg-slate-900/70 border border-slate-800 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs text-brand-400 font-semibold mb-1">
            <Shield className="w-3.5 h-3.5" />
            Shame-Free Guarantee Active
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Neither of you needs to worry about who reaches out first. If the conversation stays quiet
            for <strong>{activeConversation.cadenceDays} days</strong>, Bondfire AI will drop a curated
            topic based on your secret interests.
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
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} my-1 group animate-fadeIn`}
            >
              <div
                className={`max-w-[85%] sm:max-w-md rounded-2xl px-4 py-2.5 shadow-md ${
                  isMe
                    ? 'bg-gradient-to-br from-brand-600 to-amber-600 text-white rounded-br-xs'
                    : 'bg-[#1b2333] border border-slate-700/60 text-slate-100 rounded-bl-xs'
                }`}
              >
                <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </p>
                <div
                  className={`flex items-center gap-1 justify-end mt-1 text-[10px] ${
                    isMe ? 'text-amber-100/70' : 'text-slate-400'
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
          <div className="flex items-center gap-2 text-xs text-slate-400 pl-2 animate-pulse">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.4s]" />
            </div>
            <span>{typingNames.join(', ')} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <div className="p-3 sm:p-4 bg-[#111622] border-t border-slate-800">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={`Message ${otherUser?.name || 'connection'}...`}
            className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-brand-500 transition shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-4 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-amber-600 hover:from-brand-500 hover:to-amber-500 disabled:opacity-40 text-white font-bold transition flex items-center justify-center shadow-lg shadow-brand-500/20 active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
