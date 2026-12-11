import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  SlidersHorizontal,
  Clock,
  QrCode,
  Phone,
  Sparkles
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { AvatarBadge, TinyInvitePostcard } from './CuteArtwork';

interface SidebarProps {
  onOpenProfile: () => void;
  onOpenConnect: (tab?: 'my-qr' | 'scan' | 'phone' | 'phone-login') => void;
  onSelectConversationMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  onOpenProfile,
  onOpenConnect,
  onSelectConversationMobile
}) => {
  const {
    currentUser,
    conversations,
    activeConversation,
    selectConversation
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv => {
    const name = conv.otherUser?.name || '';
    const phone = conv.otherUser?.phone || '';
    return (
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      phone.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleSelect = (convId: string) => {
    selectConversation(convId);
    onSelectConversationMobile?.();
  };

  return (
    <aside className="w-full md:w-88 lg:w-96 bg-pastel-bg border-r border-pastel-border flex flex-col h-full select-none shrink-0">
      {/* Top Header */}
      <div className="p-4 border-b border-pastel-border/80 bg-white/60">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-['Fraunces'] font-bold text-lg text-pastel-textMain tracking-tight">
              Your Circle
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
              {filteredConversations.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onOpenConnect('my-qr')}
              title="Show QR or Scan to Connect"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white transition shadow-xs active:scale-95 text-xs font-bold"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Connect</span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-2.5 text-pastel-textLight" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by name or phone..."
            className="w-full bg-white border border-pastel-border rounded-2xl pl-9 pr-3.5 py-2 text-xs text-pastel-textMain placeholder:text-pastel-textLight focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-xs"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredConversations.length === 0 ? (
          <div className="p-5 text-center space-y-4 mt-4 animate-fade-in">
            <div className="flex justify-center">
              <TinyInvitePostcard />
            </div>
            <div className="space-y-1">
              <div className="text-sm font-bold text-pastel-textMain">No friends connected yet</div>
              <p className="text-xs text-pastel-textMuted leading-relaxed max-w-[230px] mx-auto">
                Share your QR code, scan a friend's QR, or enter their phone number to start chatting.
              </p>
            </div>
            <div className="flex flex-col gap-2 max-w-[220px] mx-auto pt-1">
              <button
                onClick={() => onOpenConnect('my-qr')}
                className="w-full py-2.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-soft transition"
              >
                <QrCode className="w-4 h-4" />
                <span>Show My QR Code</span>
              </button>
              <button
                onClick={() => onOpenConnect('phone')}
                className="w-full py-2.5 px-4 rounded-2xl bg-white hover:bg-pastel-canvas border border-pastel-border text-pastel-textMain text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition"
              >
                <Phone className="w-4 h-4 text-brand-500" />
                <span>Add by Phone Number</span>
              </button>
            </div>
          </div>
        ) : (
          filteredConversations.map(conv => {
            const isSelected = activeConversation?.id === conv.id;
            const other = conv.otherUser;
            const lastMsg = conv.lastMessage;
            const isDormant = conv.isDormant;
            const isInvited = other?.accountStatus === 'invited';

            return (
              <div
                key={conv.id}
                onClick={() => handleSelect(conv.id)}
                className={`p-3 rounded-2xl cursor-pointer transition-all duration-150 flex items-start gap-3 relative group ${
                  isSelected
                    ? 'bg-white border-2 border-brand-400 shadow-soft'
                    : 'bg-white/80 hover:bg-white border border-pastel-border/80 hover:border-pastel-border shadow-xs'
                }`}
              >
                <AvatarBadge user={other} size="md" showStatus />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-bold text-pastel-textMain truncate group-hover:text-brand-600 transition">
                      {other?.name || 'Friend'}
                    </span>
                    <span className="text-[11px] text-pastel-textLight font-medium shrink-0 ml-1">
                      {conv.cadenceDays}d
                    </span>
                  </div>

                  {/* Phone or Message Preview */}
                  <div className="text-xs text-pastel-textMuted truncate mb-2 flex items-center gap-1">
                    {lastMsg ? (
                      lastMsg.type === 'icebreaker' ? (
                        <span className="text-pastel-peachText font-semibold flex items-center gap-1 truncate">
                          <Sparkles className="w-3 h-3 text-brand-500 shrink-0" />
                          <span>Nudge: {lastMsg.content}</span>
                        </span>
                      ) : (
                        <span className="truncate">{lastMsg.content}</span>
                      )
                    ) : (
                      <span className="text-pastel-textLight italic">
                        {isInvited ? `Invited • ${other?.phone}` : 'Say hi or tap for a prompt ✨'}
                      </span>
                    )}
                  </div>

                  {/* Pastel Status Pill */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isInvited ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-pastel-honey text-pastel-honeyText border border-pastel-honeyBorder">
                        <span>Waiting to join • Share QR</span>
                      </span>
                    ) : isDormant ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
                        <span>Quiet {conv.inactiveDays}d • Ready for a spark ✨</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-pastel-sage text-pastel-sageText border border-pastel-sageBorder">
                        <Clock className="w-2.5 h-2.5" />
                        <span>Active • Nudge in {conv.daysUntilNextIcebreaker}d</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Profile + Quick Connect Footer */}
      <div className="p-3 border-t border-pastel-border bg-white/60 space-y-2">
        <div className="flex items-center gap-2">
          <div
            onClick={onOpenProfile}
            className="flex-1 flex items-center justify-between p-2.5 rounded-2xl bg-white border border-pastel-border shadow-xs cursor-pointer hover:border-brand-300 transition group min-w-0"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <AvatarBadge user={currentUser} size="sm" showStatus />
              <div className="min-w-0">
                <div className="text-xs font-bold text-pastel-textMain truncate group-hover:text-brand-600 transition">
                  {currentUser?.name || 'My Profile'}
                </div>
                <div className="text-[11px] text-pastel-textMuted truncate">
                  {currentUser?.characteristics?.length || 0} private vibes 🔒
                </div>
              </div>
            </div>
            <SlidersHorizontal className="w-4 h-4 text-pastel-textMuted group-hover:text-brand-500 shrink-0 ml-2" />
          </div>

          <button
            onClick={() => onOpenConnect('phone')}
            title="Add Friend by Phone"
            className="p-3 rounded-2xl bg-pastel-peach/80 hover:bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder transition shadow-xs"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
