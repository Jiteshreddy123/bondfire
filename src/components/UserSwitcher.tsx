import React, { useEffect } from 'react';
import { Flame, RefreshCw, UserCheck } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface UserSwitcherProps {
  onOpenProfile: () => void;
}

export const UserSwitcher: React.FC<UserSwitcherProps> = () => {
  const { users, currentUser, switchUser, resetDemo } = useChat();

  // Clear any residual zoom override from previous attempts
  useEffect(() => {
    localStorage.removeItem('bondfire_zoom');
    document.documentElement.style.removeProperty('--app-zoom');
    document.documentElement.style.removeProperty('zoom');
  }, []);

  return (
    <header className="bg-pastel-canvas/90 backdrop-blur-md border-b border-pastel-border px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
      {/* Brand & Tagline */}
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-500 to-amber-400 flex items-center justify-center shadow-sm">
          <Flame className="w-4 h-4 text-white animate-flame-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-['Outfit'] font-extrabold text-pastel-textMain text-sm tracking-tight">
              Bondfire
            </span>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
              Pastel Harmony
            </span>
          </div>
        </div>
        <span className="hidden xl:inline text-pastel-textMuted font-medium text-[11px] pl-2 border-l border-pastel-border">
          Keeping connections alive without the awkwardness & embarrassment
        </span>
      </div>

      {/* Right Controls: Persona Switcher + Reset */}
      <div className="flex items-center gap-2.5">
        {/* Demo Switcher */}
        <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-xl border border-pastel-border shadow-soft">
          <span className="text-[11px] text-pastel-textMuted font-semibold px-1.5 hidden sm:inline flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-brand-500" />
            <span>Viewing:</span>
          </span>
          {users.map(u => {
            const isSelected = currentUser?.id === u.id;
            return (
              <button
                key={u.id}
                onClick={() => switchUser(u.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-gradient-to-r from-brand-500 to-amber-500 text-white shadow-soft'
                    : 'text-pastel-textMuted hover:text-pastel-textMain hover:bg-stone-50'
                }`}
              >
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="w-4 h-4 rounded-full object-cover border border-white/60"
                />
                <span>{u.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Reset Demo State Button */}
        <button
          onClick={resetDemo}
          title="Reset to fresh demo state"
          className="p-1.5 rounded-xl bg-white/80 hover:bg-stone-100 text-pastel-textMuted hover:text-pastel-textMain border border-pastel-border transition shadow-soft"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>
    </header>
  );
};
