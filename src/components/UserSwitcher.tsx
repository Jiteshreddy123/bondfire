import React, { useEffect } from 'react';
import { Flame, RefreshCw, UserCheck } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface UserSwitcherProps {
  onOpenProfile: () => void;
  onBackToLanding?: () => void;
}

export const UserSwitcher: React.FC<UserSwitcherProps> = ({ onBackToLanding }) => {
  const { users, currentUser, switchUser, resetDemo } = useChat();

  // Clear any residual zoom override from previous attempts
  useEffect(() => {
    localStorage.removeItem('bondfire_zoom');
    document.documentElement.style.removeProperty('--app-zoom');
    document.documentElement.style.removeProperty('zoom');
  }, []);

  return (
    <header className="bg-pastel-canvas/90 backdrop-blur-md border-b border-pastel-border px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
      {/* Brand & Tagline (Clickable to return to Landing Page) */}
      <div
        onClick={onBackToLanding}
        className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition group"
        title="Return to Landing Page"
      >
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-500 to-amber-400 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
          <Flame className="w-4.5 h-4.5 text-white animate-flame-pulse" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-['Outfit'] font-extrabold text-pastel-textMain text-base tracking-tight group-hover:text-brand-600 transition">
              Bondfire
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
              Web App
            </span>
          </div>
        </div>
        <span className="hidden xl:inline text-pastel-textMuted font-medium text-xs pl-2.5 border-l border-pastel-border">
          Keeping connections alive without the awkwardness & embarrassment
        </span>
      </div>

      {/* Right Controls: Persona Switcher + Reset */}
      <div className="flex items-center gap-3">
        {/* Demo Switcher */}
        <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-xl border border-pastel-border shadow-soft">
          <span className="text-xs text-pastel-textMuted font-semibold px-2 hidden sm:inline flex items-center gap-1">
            <UserCheck className="w-4 h-4 text-brand-500" />
            <span>Viewing:</span>
          </span>
          {users.map(u => {
            const isSelected = currentUser?.id === u.id;
            return (
              <button
                key={u.id}
                onClick={() => switchUser(u.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-gradient-to-r from-brand-500 to-amber-500 text-white shadow-soft'
                    : 'text-pastel-textMuted hover:text-pastel-textMain hover:bg-stone-50'
                }`}
              >
                <img
                  src={u.avatar}
                  alt={u.name}
                  className="w-5 h-5 rounded-full object-cover border border-white/60"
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
          className="p-2 rounded-xl bg-white/80 hover:bg-stone-100 text-pastel-textMuted hover:text-pastel-textMain border border-pastel-border transition shadow-soft"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
