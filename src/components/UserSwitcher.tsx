import React from 'react';
import { QrCode, LogOut, Camera } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { AvatarBadge } from './CuteArtwork';

interface UserSwitcherProps {
  onOpenProfile: () => void;
  onOpenConnect: (tab: 'my-qr' | 'scan' | 'phone' | 'phone-login') => void;
  onBackToLanding?: () => void;
}

export const UserSwitcher: React.FC<UserSwitcherProps> = ({
  onOpenProfile,
  onOpenConnect,
  onBackToLanding
}) => {
  const { currentUser, logout } = useChat();

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-pastel-border px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 select-none z-20">
      {/* Brand */}
      <div
        onClick={onBackToLanding}
        className="flex items-center gap-2.5 cursor-pointer hover:opacity-85 transition group"
        title="Home"
      >
        <div className="w-9 h-9 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center shadow-xs text-lg group-hover:scale-105 transition-transform">
          <span>🪵</span>
        </div>
        <div>
          <span className="font-['Fraunces'] font-bold text-pastel-textMain text-lg tracking-tight block leading-none">
            Bondfire
          </span>
          <span className="hidden md:block text-[11px] text-pastel-textMuted font-medium mt-0.5">
            Stay close, without the awkwardness
          </span>
        </div>
      </div>

      {/* Right Actions: QR Pass + Scan + Current User + Logout */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => onOpenConnect('my-qr')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pastel-peach/80 hover:bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder text-xs font-bold transition active:scale-95"
        >
          <QrCode className="w-4 h-4" />
          <span className="hidden sm:inline">My QR</span>
        </button>

        <button
          onClick={() => onOpenConnect('scan')}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-pastel-sage/80 hover:bg-pastel-sage text-pastel-sageText border border-pastel-sageBorder text-xs font-bold transition active:scale-95"
        >
          <Camera className="w-4 h-4" />
          <span className="hidden sm:inline">Scan</span>
        </button>

        {currentUser && (
          <button
            onClick={onOpenProfile}
            className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-2xl bg-pastel-bg hover:bg-pastel-canvas border border-pastel-border transition"
            title="Edit your profile & private vibes"
          >
            <AvatarBadge user={currentUser} size="sm" />
            <div className="text-left">
              <div className="text-xs font-bold text-pastel-textMain leading-tight">
                {currentUser.name}
              </div>
              <div className="text-[10px] text-pastel-textMuted leading-tight">
                {currentUser.phone}
              </div>
            </div>
          </button>
        )}

        <button
          onClick={() => {
            logout();
            onBackToLanding?.();
          }}
          title="Sign out"
          className="p-2 rounded-xl bg-pastel-bg hover:bg-pastel-rose hover:text-pastel-roseText text-pastel-textMuted border border-pastel-border transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
