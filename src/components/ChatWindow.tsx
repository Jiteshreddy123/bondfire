import React, { useState, useRef, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Send,
  Calendar,
  RotateCcw,
  CheckCheck,
  QrCode,
  Phone,
  ArrowLeft,
  Copy,
  Check,
  Sparkles,
  Camera
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { IcebreakerCard } from './IcebreakerCard';
import { AvatarBadge, CozyCampfireScene } from './CuteArtwork';

interface ChatWindowProps {
  onOpenCadence: () => void;
  onOpenProfile: () => void;
  onOpenConnect: (tab?: 'my-qr' | 'scan' | 'phone' | 'phone-login') => void;
  onBackMobile?: () => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  onOpenCadence,
  onOpenConnect,
  onBackMobile
}) => {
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
  const [showInChatQr, setShowInChatQr] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const otherUser = activeConversation?.otherUser;
  const isInvitedFriend = otherUser?.accountStatus === 'invited';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingUsers]);

  // Auto-open in-chat QR helper card if friend was just added by phone and hasn't joined yet
  useEffect(() => {
    if (isInvitedFriend) {
      setShowInChatQr(true);
    } else {
      setShowInChatQr(false);
    }
  }, [activeConversation?.id, isInvitedFriend]);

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

  const connectQrLink = currentUser
    ? `${window.location.origin}/?connect=${encodeURIComponent(currentUser.id)}`
    : window.location.origin;

  const copyChatInvite = () => {
    navigator.clipboard.writeText(connectQrLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  if (!activeConversation) {
    return (
      <div className="flex-1 cozy-paper-dots flex flex-col items-center justify-center p-6 sm:p-10 text-center select-none overflow-y-auto">
        <CozyCampfireScene className="max-w-[280px] mb-2" />
        <h2 className="font-['Fraunces'] text-2xl font-bold text-pastel-textMain mb-2">
          Pull up a chair ☕
        </h2>
        <p className="text-xs sm:text-sm text-pastel-textMuted max-w-md leading-relaxed mb-6">
          Select someone from your circle, or connect with a friend right now using a QR code or their phone number.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg">
          <button
            onClick={() => onOpenConnect('my-qr')}
            className="p-4 rounded-2xl bg-white hover:bg-pastel-peach/40 border border-pastel-border hover:border-pastel-peachBorder shadow-soft transition text-left space-y-1.5 group"
          >
            <QrCode className="w-5 h-5 text-brand-500 group-hover:scale-110 transition-transform" />
            <div className="text-xs font-bold text-pastel-textMain">Show My QR</div>
            <div className="text-[11px] text-pastel-textMuted">Let a friend scan you</div>
          </button>

          <button
            onClick={() => onOpenConnect('scan')}
            className="p-4 rounded-2xl bg-white hover:bg-pastel-sage/50 border border-pastel-border hover:border-pastel-sageBorder shadow-soft transition text-left space-y-1.5 group"
          >
            <Camera className="w-5 h-5 text-pastel-sageText group-hover:scale-110 transition-transform" />
            <div className="text-xs font-bold text-pastel-textMain">Scan Friend's QR</div>
            <div className="text-[11px] text-pastel-textMuted">Open browser camera</div>
          </button>

          <button
            onClick={() => onOpenConnect('phone')}
            className="p-4 rounded-2xl bg-white hover:bg-pastel-sky/50 border border-pastel-border hover:border-pastel-skyBorder shadow-soft transition text-left space-y-1.5 group"
          >
            <Phone className="w-5 h-5 text-pastel-skyText group-hover:scale-110 transition-transform" />
            <div className="text-xs font-bold text-pastel-textMain">Phone Number</div>
            <div className="text-[11px] text-pastel-textMuted">Connect via digits</div>
          </button>
        </div>
      </div>
    );
  }

  const typingNames = Object.values(typingUsers).filter(
    name => name !== currentUser?.name
  );

  return (
    <div className="flex-1 cozy-paper-dots flex flex-col h-full relative overflow-hidden">
      {/* Top Conversation Header */}
      <div className="px-3.5 sm:px-5 py-3 bg-white/90 backdrop-blur-md border-b border-pastel-border flex items-center justify-between gap-2 z-10 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          {onBackMobile && (
            <button
              onClick={onBackMobile}
              className="md:hidden p-2 -ml-1 rounded-xl hover:bg-pastel-canvas text-pastel-textMain transition"
              title="Back to chats"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}

          <AvatarBadge user={otherUser} size="md" showStatus />

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm sm:text-base text-pastel-textMain truncate">
                {otherUser?.name || 'Friend'}
              </h2>
              {isInvitedFriend && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pastel-honey text-pastel-honeyText border border-pastel-honeyBorder shrink-0">
                  Invited
                </span>
              )}
            </div>
            <div className="text-[11px] text-pastel-textMuted flex items-center gap-1.5 truncate">
              {otherUser?.phone && (
                <span className="inline-flex items-center gap-1 font-medium">
                  <Phone className="w-3 h-3 text-brand-500" />
                  {otherUser.phone}
                </span>
              )}
              {otherUser?.bio && (
                <span className="hidden sm:inline truncate text-pastel-textLight">
                  • {otherUser.bio}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Controls including In-Chat QR Connect! */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Toggle Person-to-Person QR Code right in Chat Interface */}
          <button
            onClick={() => setShowInChatQr(v => !v)}
            title="Show person-to-person connect QR code"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-bold transition active:scale-95 ${
              showInChatQr
                ? 'bg-brand-500 text-white border-brand-500 shadow-xs'
                : 'bg-white hover:bg-pastel-peach/60 text-pastel-textMain border-pastel-border'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span className="hidden lg:inline">Chat QR</span>
          </button>

          {/* Cadence button */}
          <button
            onClick={onOpenCadence}
            title="Set check-in rhythm"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-sage/70 hover:bg-pastel-sage border border-pastel-sageBorder text-xs font-bold text-pastel-sageText transition"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{activeConversation.cadenceDays}d</span>
          </button>

          {/* Clear Chat */}
          <button
            onClick={() => clearChat()}
            title="Clear chat"
            className="p-2 rounded-xl bg-white hover:bg-pastel-rose hover:text-pastel-roseText border border-pastel-border text-pastel-textMuted transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Gentle Nudge Button */}
          <button
            onClick={handleManualSpark}
            disabled={isSparking}
            title="Drop an easy conversation starter"
            className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-pastel-peach hover:bg-brand-500 hover:text-white text-pastel-peachText border border-pastel-peachBorder hover:border-brand-500 text-xs font-bold transition shadow-xs active:scale-95"
          >
            <Sparkles className={`w-3.5 h-3.5 ${isSparking ? 'animate-spin' : ''}`} />
            <span>{isSparking ? 'Thinking...' : 'Nudge'}</span>
          </button>
        </div>
      </div>

      {/* Expandable Person-to-Person QR Connection Card inside Chat Interface */}
      {showInChatQr && (
        <div className="bg-white/95 border-b border-pastel-peachBorder px-4 sm:px-6 py-4 shadow-soft animate-fade-in z-10">
          <div className="max-w-xl mx-auto flex flex-col sm:flex-row items-center gap-4">
            <div className="p-2.5 rounded-2xl bg-[#FFFDF9] border-2 border-pastel-peachBorder shadow-xs shrink-0">
              <QRCodeSVG
                value={connectQrLink}
                size={108}
                bgColor="#FFFDF9"
                fgColor="#2F2A26"
                level="M"
              />
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="text-xs font-bold text-pastel-peachText">
                {isInvitedFriend
                  ? `Invite ${otherUser?.name} to join this chat 📱`
                  : 'Person-to-Person Connect QR'}
              </div>
              <p className="text-xs text-pastel-textMuted leading-relaxed">
                Have <strong>{otherUser?.name || 'your friend'}</strong> scan this QR code with their phone camera (or share your link) — they'll connect straight into this chat with no app download.
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  onClick={copyChatInvite}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder text-xs font-bold hover:bg-brand-500 hover:text-white transition"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy Invite Link'}</span>
                </button>
                {otherUser?.phone && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-pastel-bg border border-pastel-border text-xs font-semibold text-pastel-textMain">
                    <Phone className="w-3 h-3 text-brand-500" />
                    {otherUser.phone}
                  </span>
                )}
                <button
                  onClick={() => setShowInChatQr(false)}
                  className="text-xs text-pastel-textMuted hover:text-pastel-textMain px-2 py-1 font-medium"
                >
                  Hide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2.5">
        {/* Cozy Whisper Note */}
        <div className="max-w-md mx-auto my-2 px-4 py-2.5 rounded-2xl bg-white/85 border border-pastel-border text-center shadow-xs">
          <p className="text-[11px] text-pastel-textMuted leading-relaxed">
            🌿 Quietly keeping an eye on things — if things go silent for{' '}
            <strong className="text-pastel-textMain">{activeConversation.cadenceDays} days</strong>, we'll drop an easy topic for you both.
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
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} my-1 animate-fade-in`}
            >
              <div
                className={`max-w-[82%] sm:max-w-lg rounded-3xl px-4 py-2.5 shadow-xs ${
                  isMe
                    ? 'bg-brand-500 text-white rounded-br-md'
                    : 'bg-white border border-pastel-border text-pastel-textMain rounded-bl-md'
                }`}
              >
                <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </p>
                <div
                  className={`flex items-center gap-1 justify-end mt-1 text-[10px] ${
                    isMe ? 'text-brand-100' : 'text-pastel-textLight'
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
          <div className="flex items-center gap-2 text-xs text-pastel-textMuted pl-2 animate-fade-in">
            <div className="flex gap-1 bg-white px-3 py-2 rounded-2xl border border-pastel-border shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-bounce [animation-delay:0.4s]" />
            </div>
            <span className="font-medium text-xs">{typingNames.join(', ')} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Toolbar */}
      <div className="p-3 sm:p-4 bg-white/90 backdrop-blur-md border-t border-pastel-border">
        <form onSubmit={handleSend} className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={handleInputChange}
            placeholder={`Write to ${otherUser?.name || 'friend'}...`}
            className="flex-1 bg-pastel-bg border border-pastel-border rounded-2xl px-4 py-3 text-sm sm:text-base text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-bold transition flex items-center justify-center shadow-soft active:scale-95 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
