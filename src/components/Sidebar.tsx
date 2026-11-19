import React, { useState } from 'react';
import {
  Flame,
  Search,
  UserPlus,
  SlidersHorizontal,
  Clock,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  RefreshCw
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
    selectConversation,
    users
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
    <aside className="w-80 sm:w-88 md:w-96 bg-[#111622] border-r border-slate-800 flex flex-col h-full select-none shrink-0">
      {/* Top Header */}
      <div className="p-4 border-b border-slate-800/80 bg-gradient-to-b from-[#151c2c] to-[#111622]">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-amber-500 p-0.5 shadow-lg shadow-brand-500/25 flex items-center justify-center">
              <div className="w-full h-full bg-[#111622] rounded-[10px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-brand-500 animate-flame-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-base tracking-tight text-white font-['Outfit']">
                  Bondfire
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-400 border border-brand-500/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">
                No awkwardness & zero pressure
              </p>
            </div>
          </div>

          <button
            onClick={onOpenAddContact}
            title="Add Connection"
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-brand-600 hover:text-white text-slate-300 border border-slate-700/80 flex items-center justify-center transition shadow-sm active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search connections..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-brand-500/60 transition"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40 p-2 space-y-1">
        <div className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
          <span>Active Connections ({filteredConversations.length})</span>
          <span className="text-[10px] text-brand-400 font-normal">Cadence Tracked</span>
        </div>

        {filteredConversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">
            No connections found. Click the + button to add one!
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
                className={`p-3 rounded-xl cursor-pointer transition duration-150 flex items-start gap-3 relative group ${
                  isSelected
                    ? 'bg-gradient-to-r from-brand-950/40 to-slate-800/80 border border-brand-500/40 shadow-md'
                    : 'hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                {/* Avatar */}
                <div className="relative shrink-0">
                  <img
                    src={other?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                    alt={other?.name || 'Contact'}
                    className="w-11 h-11 rounded-full object-cover border border-slate-700"
                  />
                  <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#111622]" />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-bold text-slate-200 truncate group-hover:text-brand-300 transition">
                      {other?.name || 'Unknown Contact'}
                    </span>
                    <span className="text-[10px] text-slate-400 shrink-0 ml-1">
                      {conv.cadenceDays}d cadence
                    </span>
                  </div>

                  {/* Message Preview */}
                  <div className="text-[11px] text-slate-400 truncate mb-1.5 flex items-center gap-1">
                    {lastMsg?.type === 'icebreaker' ? (
                      <span className="text-amber-400 font-medium flex items-center gap-1">
                        <Flame className="w-3 h-3 text-brand-500 shrink-0" />
                        AI Icebreaker: {lastMsg.content}
                      </span>
                    ) : (
                      lastMsg?.content || 'No messages yet'
                    )}
                  </div>

                  {/* Dormancy / Bridge Status Pill */}
                  <div className="flex items-center gap-1.5">
                    {isDormant ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                        <Flame className="w-2.5 h-2.5 text-brand-500 animate-pulse" />
                        Dormant ({conv.inactiveDays}d) • AI Ready
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700/60">
                        <Clock className="w-2.5 h-2.5 text-slate-400" />
                        Active • Next in {conv.daysUntilNextIcebreaker}d
                      </span>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-1 absolute right-1.5 top-3 bottom-3 rounded-full bg-brand-500" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Current User Bottom Bar */}
      <div className="p-3 border-t border-slate-800 bg-[#0e121c] flex items-center justify-between">
        <div
          onClick={onOpenProfile}
          className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 transition p-1 rounded-xl flex-1 min-w-0"
        >
          <div className="relative">
            <img
              src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
              alt={currentUser?.name}
              className="w-9 h-9 rounded-full object-cover border border-brand-500/40"
            />
            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-brand-500 flex items-center justify-center">
              <ShieldCheck className="w-2.5 h-2.5 text-white" />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-100 truncate">
              {currentUser?.name || 'Loading...'}
            </div>
            <div className="text-[10px] text-brand-400 flex items-center gap-1">
              <span>{currentUser?.characteristics?.length || 0} characteristics</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">Edit</span>
            </div>
          </div>
        </div>

        <button
          onClick={onOpenProfile}
          title="Edit Characteristics"
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700/60"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
