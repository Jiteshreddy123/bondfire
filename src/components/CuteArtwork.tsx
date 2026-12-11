import React from 'react';
import { User } from '../types';

export const AVATAR_PRESETS = [
  { emoji: '☕', bg: '#FDECE4', label: 'Warm Chai' },
  { emoji: '🌿', bg: '#EAF3EC', label: 'Matcha Leaf' },
  { emoji: '🌻', bg: '#FDF5DB', label: 'Sunflower' },
  { emoji: '🎧', bg: '#F1ECF9', label: 'Music Lover' },
  { emoji: '🏔️', bg: '#EAF3FB', label: 'Explorer' },
  { emoji: '🍓', bg: '#FBECEF', label: 'Berry' },
  { emoji: '🎨', bg: '#FDECE4', label: 'Creator' },
  { emoji: '🌙', bg: '#F1ECF9', label: 'Night Owl' },
  { emoji: '📚', bg: '#FDF5DB', label: 'Reader' },
  { emoji: '🐾', bg: '#EAF3EC', label: 'Animal Friend' }
];

interface AvatarBadgeProps {
  user?: Partial<User> | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
  className?: string;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  user,
  size = 'md',
  showStatus = false,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8 text-base rounded-full',
    md: 'w-11 h-11 text-xl rounded-2xl',
    lg: 'w-14 h-14 text-2xl rounded-2xl',
    xl: 'w-16 h-16 text-3xl rounded-3xl'
  }[size];

  const emoji = user?.avatarEmoji || '☕';
  const bg = user?.avatarBg || '#FDECE4';
  const isInvited = user?.accountStatus === 'invited';

  return (
    <div className={`relative shrink-0 inline-flex items-center justify-center ${className}`}>
      {user?.avatar ? (
        <img
          src={user.avatar}
          alt={user.name || 'Friend'}
          className={`${sizeClasses} object-cover border-2 border-white shadow-soft`}
        />
      ) : (
        <div
          style={{ backgroundColor: bg }}
          className={`${sizeClasses} flex items-center justify-center border-2 border-white shadow-soft select-none transition-transform duration-200`}
        >
          <span className="leading-none">{emoji}</span>
        </div>
      )}
      {showStatus && (
        <span
          title={isInvited ? 'Waiting to join via phone/QR' : 'Active on Bondfire'}
          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
            isInvited ? 'bg-amber-400' : 'bg-emerald-400'
          }`}
        />
      )}
    </div>
  );
};

export const CozyCampfireScene: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-full max-w-sm select-none ${className}`}
  >
    {/* Soft Pastel Backdrop Glow */}
    <ellipse cx="180" cy="118" rx="145" ry="82" fill="#FDECE4" opacity="0.65" />
    <ellipse cx="120" cy="95" rx="68" ry="52" fill="#FDF5DB" opacity="0.7" />
    <ellipse cx="248" cy="100" rx="64" ry="48" fill="#EAF3EC" opacity="0.75" />

    {/* Floating Twinkles */}
    <path
      d="M72 52L75 60L83 63L75 66L72 74L69 66L61 63L69 60L72 52Z"
      fill="#EE8860"
      opacity="0.7"
      className="animate-subtle-float"
    />
    <path
      d="M294 46L296.5 52L302.5 54.5L296.5 57L294 63L291.5 57L285.5 54.5L291.5 52L294 46Z"
      fill="#75A989"
      opacity="0.75"
      className="animate-subtle-float"
    />
    <circle cx="268" cy="146" r="5" fill="#F5B092" opacity="0.6" />
    <circle cx="94" cy="148" r="4" fill="#A99F96" opacity="0.35" />

    {/* Warm Ground Mat */}
    <ellipse cx="180" cy="186" rx="122" ry="16" fill="#E9DFD1" />

    {/* Left Cute Mug (Sage) */}
    <g className="animate-subtle-float" style={{ animationDelay: '0.2s' }}>
      <rect x="64" y="132" width="44" height="40" rx="12" fill="#D4EADF" stroke="#538D6B" strokeWidth="2.5" />
      <path d="M108 142C116 142 120 147 120 153C120 159 116 164 108 164" stroke="#538D6B" strokeWidth="2.5" strokeLinecap="round" />
      {/* Mug cute face */}
      <circle cx="80" cy="150" r="2.2" fill="#2F2A26" />
      <circle cx="94" cy="150" r="2.2" fill="#2F2A26" />
      <path d="M84 155C85.5 157 88.5 157 90 155" stroke="#2F2A26" strokeWidth="2" strokeLinecap="round" />
      <circle cx="76" cy="154" r="2.5" fill="#F5A79C" opacity="0.7" />
      <circle cx="98" cy="154" r="2.5" fill="#F5A79C" opacity="0.7" />
      {/* Steam */}
      <path d="M80 122C78 117 83 113 81 107" stroke="#7BA68B" strokeWidth="2" strokeLinecap="round" />
      <path d="M92 124C90 118 95 114 93 108" stroke="#7BA68B" strokeWidth="2" strokeLinecap="round" />
    </g>

    {/* Right Cute Mug (Lavender) */}
    <g className="animate-subtle-float" style={{ animationDelay: '0.8s' }}>
      <rect x="252" y="132" width="44" height="40" rx="12" fill="#E4DCF5" stroke="#7B66A3" strokeWidth="2.5" />
      <path d="M252 142C244 142 240 147 240 153C240 159 244 164 252 164" stroke="#7B66A3" strokeWidth="2.5" strokeLinecap="round" />
      {/* Mug cute face */}
      <circle cx="268" cy="150" r="2.2" fill="#2F2A26" />
      <circle cx="282" cy="150" r="2.2" fill="#2F2A26" />
      <path d="M272 155C273.5 157 276.5 157 278 155" stroke="#2F2A26" strokeWidth="2" strokeLinecap="round" />
      <circle cx="264" cy="154" r="2.5" fill="#F5A79C" opacity="0.7" />
      <circle cx="286" cy="154" r="2.5" fill="#F5A79C" opacity="0.7" />
      {/* Steam */}
      <path d="M268 122C266 117 271 113 269 107" stroke="#9A88BD" strokeWidth="2" strokeLinecap="round" />
      <path d="M280 124C278 118 283 114 281 108" stroke="#9A88BD" strokeWidth="2" strokeLinecap="round" />
    </g>

    {/* Cozy Logs */}
    <rect x="138" y="168" width="84" height="14" rx="7" transform="rotate(-8 138 168)" fill="#B07D56" stroke="#7C5335" strokeWidth="2" />
    <rect x="142" y="158" width="84" height="14" rx="7" transform="rotate(8 142 158)" fill="#C69268" stroke="#7C5335" strokeWidth="2" />

    {/* Friendly Smiling Campfire Mascot */}
    <g className="animate-flame-pulse" style={{ transformOrigin: '180px 150px' }}>
      <path
        d="M180 68C180 68 214 102 214 134C214 154 199 166 180 166C161 166 146 154 146 134C146 114 157 98 163 92C163 92 164 106 171 108C171 92 180 68 180 68Z"
        fill="#F48A5E"
        stroke="#CF5329"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M180 102C180 102 198 120 198 139C198 151 190 158 180 158C170 158 162 151 162 139C162 126 171 116 180 102Z"
        fill="#FBE29D"
      />
      {/* Cute Flame Face */}
      <circle cx="171" cy="136" r="2.6" fill="#2F2A26" />
      <circle cx="189" cy="136" r="2.6" fill="#2F2A26" />
      <path d="M176 142C178 145 182 145 184 142" stroke="#2F2A26" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="166" cy="141" r="3" fill="#F28482" opacity="0.55" />
      <circle cx="194" cy="141" r="3" fill="#F28482" opacity="0.55" />
    </g>

    {/* Connecting Dotted Arc Above */}
    <path
      d="M96 92C120 40 240 40 264 92"
      stroke="#E46C40"
      strokeWidth="2"
      strokeDasharray="5 6"
      strokeLinecap="round"
      opacity="0.55"
    />
    {/* Tiny Heart on Arc */}
    <path
      d="M180 46C180 46 172 39 172 34C172 31 174.5 29 177 29C178.7 29 179.7 30 180 30.8C180.3 30 181.3 29 183 29C185.5 29 188 31 188 34C188 39 180 46 180 46Z"
      fill="#F28482"
      className="animate-subtle-float"
    />
  </svg>
);

export const TinyInvitePostcard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 180 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`w-36 h-24 select-none ${className}`}
  >
    <rect x="22" y="20" width="136" height="84" rx="16" fill="#FFFDF9" stroke="#E5DDD0" strokeWidth="2.5" />
    <rect x="116" y="32" width="28" height="32" rx="6" fill="#FDECE4" stroke="#F5B092" strokeWidth="1.8" />
    <path d="M130 42L132 47L137 49L132 51L130 56L128 51L123 49L128 47L130 42Z" fill="#E46C40" />
    <line x1="38" y1="44" x2="98" y2="44" stroke="#E9E1D5" strokeWidth="4" strokeLinecap="round" />
    <line x1="38" y1="60" x2="86" y2="60" stroke="#F2ECE2" strokeWidth="4" strokeLinecap="round" />
    <line x1="38" y1="76" x2="112" y2="76" stroke="#F2ECE2" strokeWidth="4" strokeLinecap="round" />
    <circle cx="144" cy="86" r="14" fill="#EAF3EC" stroke="#75A989" strokeWidth="2" />
    <path d="M138 86L142 90L150 82" stroke="#2F6B4E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
