import React from 'react';
import { Flame, RefreshCw, UserCheck, Shield } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface UserSwitcherProps {
  onOpenProfile: () => void;
}

export const UserSwitcher: React.FC<UserSwitcherProps> = ({ onOpenProfile }) => {
  const { users, currentUser, switchUser, resetDemo } = useChat();

  return (
    <div className="bg-[#0e121d] border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
      {/* Brand & Tagline */}
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1.5 font-bold text-slate-200">
          <Flame className="w-4 h-4 text-brand-500 animate-flame-pulse" />
          <span className="font-['Outfit'] font-extrabold text-white text-sm">Bondfire</span>
        </span>
        <span className="hidden lg:inline text-slate-400 font-medium">
          — Keeping connections alive without the awkwardness & embarrassment
        </span>
      </div>

      {/* Demo Switcher */}
      <div className="flex items-center gap-2">
        <div className="text-[11px] text-slate-400 hidden sm:flex items-center gap-1">
          <UserCheck className="w-3.5 h-3.5 text-brand-400" />
          <span>Viewing as:</span>
        </div>

        <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
          {users.map(u => {
            const isSelected = currentUser?.id === u.id;
            return (
              <button
                key={u.id}
                onClick={() => switchUser(u.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-gradient-to-r from-brand-600 to-amber-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                <img src={u.avatar} alt={u.name} className="w-4 h-4 rounded-full object-cover" />
                <span>{u.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Reset Demo State Button */}
        <button
          onClick={resetDemo}
          title="Reset to fresh demo seeds"
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent hover:border-slate-700 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
