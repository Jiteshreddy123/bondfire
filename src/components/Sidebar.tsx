import React, { useState } from 'react';
import {
  Flame,
  Search,
  UserPlus,
  SlidersHorizontal,
  Clock,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface SidebarProps {
  onOpenProfile: () => void;
  onOpenAddContact: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onOpenProfile, onOpenAddContact }) => {
  const {
    currentUser,
    conversations,
    activeConversation,
    selectConversation
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter(conv => {
    const name = conv.otherUser?.name || '';
    const username = conv.otherUser?.username || '';
    return (
      name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      username.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <aside className="w-80 sm:w-88 md:w-96 bg-pastel-bg border-r border-pastel-border flex flex-col h-full select-none shrink-0">
      {/* Top Header */}
      <div className="p-4 border-b border-pastel-border/80 bg-pastel-canvas/40">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-sm text-pastel-textMain tracking-tight">
              Connections
            </h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
              {filteredConversations.length} Active
            </span>
          </div>

          <button
            onClick={onOpenAddContact}
            title="Add New Connection"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-brand-50 hover:text-brand-600 text-pastel-textMuted border border-pastel-border transition shadow-soft active:scale-95 text-xs font-semibold"
          >
            <UserPlus className="w-3.5 h-3.5 text-brand-500" />
            <span>Connect</span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-pastel-textLight" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search friends or contacts..."
            className="w-full bg-white border border-pastel-border rounded-xl pl-9 pr-3.5 py-2 text-xs text-pastel-textMain placeholder:text-pastel-textLight focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-soft"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredConversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-pastel-textMuted">
            No connections found. Click "+ Connect" above to invite someone!
          </div>
        ) : (
          filteredConversations.map(conv => {
            const isSelected = activeConversation?.id === conv.id;
            const other = conv.otherUser;
            const lastMsg = conv.lastMessage;
            const isDormant = conv.isDormant;

            return (
              <div
                key={conv.id}
                onClick={() => selectConversation(conv.id)}
                className={`p-3.5 rounded-2xl cursor-pointer transition-all duration-200 flex items-start gap-3 relative group ${
                  isSelected
                    ? 'bg-white border-2 border-brand-400/80 shadow-medium ring-2 ring-brand-100'
                    : 'bg-white/70 hover:bg-white border border-pastel-border/70 hover:border-pastel-border shadow-soft'
                }`}
              >
                {/* Avatar with soft status ring */}
                <div className="relative shrink-0">
                  <img
                    src={other?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                    alt={other?.name || 'Contact'}
                    className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-soft"
                  />
                  <div className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-pastel-textMain truncate group-hover:text-brand-600 transition">
                      {other?.name || 'Contact'}
                    </span>
                    <span className="text-[10px] text-pastel-textLight font-medium shrink-0 ml-1">
                      {conv.cadenceDays}d cadence
                    </span>
                  </div>

                  {/* Message Preview */}
                  <div className="text-[11px] text-pastel-textMuted truncate mb-2 flex items-center gap-1 font-normal">
                    {lastMsg?.type === 'icebreaker' ? (
                      <span className="text-pastel-peachText font-medium flex items-center gap-1">
                        <Flame className="w-3 h-3 text-brand-500 shrink-0" />
                        AI Bridge: {lastMsg.content}
                      </span>
                    ) : (
                      lastMsg?.content || 'No messages yet'
                    )}
                  </div>

                  {/* Pastel Status Pills */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {isDormant ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder shadow-xs">
                        <Flame className="w-2.5 h-2.5 text-brand-500 animate-pulse" />
                        Dormant ({conv.inactiveDays}d) • AI Bridge Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-pastel-sage text-pastel-sageText border border-pastel-sageBorder">
                        <Clock className="w-2.5 h-2.5 text-pastel-sageText" />
                        Active • Next in {conv.daysUntilNextIcebreaker}d
                      </span>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-1.5 absolute right-1.5 top-4 bottom-4 rounded-full bg-brand-500" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Current User Bottom Bar */}
      <div className="p-3 border-t border-pastel-border bg-pastel-canvas/50">
        <div
          onClick={onOpenProfile}
          className="flex items-center justify-between p-2 rounded-2xl bg-white border border-pastel-border shadow-soft cursor-pointer hover:border-brand-300 transition group"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative">
              <img
                src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                alt={currentUser?.name}
                className="w-9 h-9 rounded-full object-cover border border-pastel-peachBorder shadow-xs"
              />
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white flex items-center justify-center">
                <ShieldCheck className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-pastel-textMain truncate group-hover:text-brand-600 transition">
                {currentUser?.name || 'Loading...'}
              </div>
              <div className="text-[10px] text-pastel-textMuted flex items-center gap-1">
                <span className="text-pastel-peachText font-semibold">
                  {currentUser?.characteristics?.length || 0} secret traits
                </span>
                <span>•</span>
                <span className="underline">Configure</span>
              </div>
            </div>
          </div>

          <div className="p-1.5 rounded-xl bg-pastel-bg text-pastel-textMuted group-hover:text-brand-600 group-hover:bg-brand-50 transition border border-pastel-border">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </aside>
  );
};
