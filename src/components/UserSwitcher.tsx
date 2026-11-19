import React, { useState, useEffect } from 'react';
import { Flame, RefreshCw, UserCheck, ZoomIn, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface UserSwitcherProps {
  onOpenProfile: () => void;
}

const ZOOM_LEVELS = [
  { label: '90%', value: '0.9' },
  { label: '100%', value: '1.0' },
  { label: '110%', value: '1.1' },
  { label: '125%', value: '1.25' }
];

export const UserSwitcher: React.FC<UserSwitcherProps> = () => {
  const { users, currentUser, switchUser, resetDemo } = useChat();
  const [currentZoom, setCurrentZoom] = useState<string>(() => {
    const saved = localStorage.getItem('bondfire_zoom');
    // If it was previously stuck on 1.25, reset back to clean 1.0!
    if (!saved || saved === '1.25') return '1.0';
    return saved;
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--app-zoom', currentZoom);
    localStorage.setItem('bondfire_zoom', currentZoom);
  }, [currentZoom]);

  return (
    <header className="bg-pastel-canvas/90 backdrop-blur-md border-b border-pastel-border px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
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

      {/* Right Controls: Zoom + Persona Switcher + Reset */}
      <div className="flex items-center gap-3">
        {/* Zoom Selector (125% default) */}
        <div className="flex items-center gap-1 bg-white/80 p-0.5 rounded-xl border border-pastel-border shadow-soft">
          <div className="px-1.5 text-pastel-textMuted text-[10px] font-semibold flex items-center gap-1">
            <ZoomIn className="w-3 h-3 text-brand-500" />
            <span className="hidden sm:inline">Zoom:</span>
          </div>
          {ZOOM_LEVELS.map(z => {
            const isSelected = currentZoom === z.value;
            return (
              <button
                key={z.value}
                onClick={() => setCurrentZoom(z.value)}
                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition ${
                  isSelected
                    ? 'bg-brand-500 text-white shadow-xs'
                    : 'text-pastel-textMuted hover:text-pastel-textMain hover:bg-stone-100'
                }`}
              >
                {z.label}
              </button>
            );
          })}
        </div>

        {/* Demo Switcher */}
        <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-xl border border-pastel-border shadow-soft">
          <span className="text-[10px] text-pastel-textMuted font-semibold px-1.5 hidden sm:inline">
            Viewing:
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
