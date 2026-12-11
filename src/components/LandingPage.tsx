import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Phone,
  QrCode,
  Sparkles,
  Check,
  Copy,
  Smartphone,
  Smile
} from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { AVATAR_PRESETS, AvatarBadge, CozyCampfireScene } from './CuteArtwork';

interface LandingPageProps {
  onEnterApp: () => void;
}

const QUICK_INTEREST_TAGS = [
  '☕ Chai & Coffee',
  '🎧 Music',
  '🎬 Movies',
  '🏔️ Travel & Treks',
  '🍜 Street Food',
  '📚 Books',
  '💡 Building Things',
  '🏏 Cricket & Sports',
  '🎨 Art & Photos',
  '🌿 Slow Mornings'
];

const MINI_STORY_CARDS = [
  {
    label: '☕ Shared Love',
    title: 'Morning fuel check',
    question: 'How many cups does your day actually run on?',
    reply: 'Two strong cups minimum ☕'
  },
  {
    label: '🌿 Fun Mix',
    title: 'The classic evening debate',
    question: 'Rainy evening outside — ginger chai or hot filter coffee?',
    reply: 'Ginger chai, unbeatable in the rain 🌧️'
  },
  {
    label: '💭 Easy Catch-up',
    title: 'Tiny win of the week',
    question: "What's one small thing that made you smile recently?",
    reply: 'Had really good food with zero plans!'
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const { currentUser, pendingConnectUser, enterAccount } = useChat();

  const [authTab, setAuthTab] = useState<'phone' | 'qr'>('phone');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(AVATAR_PRESETS[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>(['☕ Chai & Coffee', '🎧 Music']);
  const [returningPreview, setReturningPreview] = useState<{ name?: string; avatarEmoji?: string; avatarBg?: string } | null>(null);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [storyIdx, setStoryIdx] = useState(0);

  const loginQrUrl = `${window.location.origin}/?join=1`;

  // Live check if phone number already belongs to a returning person
  useEffect(() => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setReturningPreview(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/auth/check-phone?phone=${encodeURIComponent(phone)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists && data.preview) {
            setReturningPreview(data.preview);
          } else {
            setReturningPreview(null);
          }
        }
      } catch {}
    }, 350);

    return () => clearTimeout(timer);
  }, [phone]);

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : prev.length < 6 ? [...prev, tag] : prev
    );
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone.trim() || phone.replace(/\D/g, '').length < 7) {
      setError('Please enter your phone number so friends can find you.');
      return;
    }
    if (!returningPreview && !name.trim()) {
      setError('Please add your name so your friends know it is you!');
      return;
    }

    setIsSubmitting(true);
    const res = await enterAccount({
      name: name.trim() || returningPreview?.name,
      phone: phone.trim(),
      avatarEmoji: selectedPreset.emoji,
      avatarBg: selectedPreset.bg,
      characteristics: selectedTags
    });
    setIsSubmitting(false);

    if (res.ok) {
      onEnterApp();
    } else {
      setError(res.error || 'Something went wrong. Please try again.');
    }
  };

  const copySiteLink = () => {
    navigator.clipboard.writeText(loginQrUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const activeStory = MINI_STORY_CARDS[storyIdx];

  return (
    <div className="min-h-screen cozy-paper-dots text-pastel-textMain flex flex-col selection:bg-brand-100 selection:text-brand-900">
      {/* Simple Cozy Header */}
      <nav className="w-full max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center shadow-soft text-xl">
            <span className="animate-wiggle-soft inline-block">🪵</span>
          </div>
          <div>
            <span className="font-['Fraunces'] font-bold text-2xl tracking-tight text-pastel-textMain block leading-none">
              Bondfire
            </span>
            <span className="text-[11px] text-pastel-textMuted font-medium">
              warm, no-awkwardness catch-ups
            </span>
          </div>
        </div>

        {currentUser ? (
          <button
            onClick={onEnterApp}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white hover:bg-pastel-peach/60 border border-pastel-border text-sm font-bold text-pastel-textMain shadow-soft transition active:scale-95"
          >
            <AvatarBadge user={currentUser} size="sm" />
            <span>Open Chats</span>
            <ArrowRight className="w-4 h-4 text-brand-500" />
          </button>
        ) : (
          <button
            onClick={() => setAuthTab(authTab === 'phone' ? 'qr' : 'phone')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-white hover:bg-pastel-canvas border border-pastel-border text-xs sm:text-sm font-semibold text-pastel-textMain shadow-soft transition"
          >
            <QrCode className="w-4 h-4 text-brand-500" />
            <span>{authTab === 'qr' ? 'Phone Login' : 'Scan QR to Log In'}</span>
          </button>
        )}
      </nav>

      {/* Main Hero + Real Login/QR Card */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-4 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Warm Storytelling + Cute Illustration */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pastel-honey border border-pastel-honeyBorder text-pastel-honeyText text-xs font-bold shadow-xs animate-fade-in">
              <span>✨</span>
              <span>No app install • Opens straight in your browser</span>
            </div>

            <h1 className="font-['Fraunces'] text-3xl sm:text-5xl font-bold text-pastel-textMain leading-[1.15] tracking-tight">
              Keep your favorite people close —{' '}
              <span className="warm-text-accent italic font-semibold">
                even when life gets busy.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-pastel-textMuted leading-relaxed max-w-xl mx-auto lg:mx-0">
              Texting an old friend or someone cool you met months ago shouldn't feel weird.
              Connect with a quick QR scan or phone number, and let gentle, private prompts break the silence for you.
            </p>

            {/* Cute Handcrafted Illustration */}
            <div className="pt-1 flex justify-center lg:justify-start">
              <CozyCampfireScene className="max-w-[330px]" />
            </div>

            {/* Tiny Human Promises */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2.5 pt-1">
              <span className="px-3.5 py-1.5 rounded-2xl bg-white border border-pastel-border text-xs font-semibold text-pastel-textMain shadow-xs">
                🔒 Interests stay secret
              </span>
              <span className="px-3.5 py-1.5 rounded-2xl bg-pastel-sage border border-pastel-sageBorder text-xs font-semibold text-pastel-sageText shadow-xs">
                📷 Connect via QR or phone
              </span>
              <span className="px-3.5 py-1.5 rounded-2xl bg-pastel-lavender border border-pastel-lavenderBorder text-xs font-semibold text-pastel-lavenderText shadow-xs">
                ☕ Zero guilt nudges
              </span>
            </div>
          </div>

          {/* Right Column: Live Sign-In / QR Access Card */}
          <div className="lg:col-span-6">
            <div className="bg-white/95 backdrop-blur-sm rounded-[2rem] border border-pastel-border shadow-medium p-6 sm:p-8 max-w-md mx-auto animate-pop-in">
              {/* If arrived from scanning a friend's QR */}
              {pendingConnectUser && (
                <div className="mb-5 p-3.5 rounded-2xl bg-pastel-peach/70 border border-pastel-peachBorder flex items-center gap-3 animate-fade-in">
                  <AvatarBadge user={pendingConnectUser} size="md" showStatus />
                  <div className="text-left min-w-0">
                    <div className="text-xs font-bold text-pastel-peachText">
                      Invite scanned! 🎉
                    </div>
                    <div className="text-sm font-bold text-pastel-textMain truncate">
                      Connect directly with {pendingConnectUser.name}
                    </div>
                  </div>
                </div>
              )}

              {/* Mode Switch Tabs: Join on this device vs Scan Website QR */}
              <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-pastel-canvas rounded-2xl mb-6 border border-pastel-border/60">
                <button
                  type="button"
                  onClick={() => setAuthTab('phone')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                    authTab === 'phone'
                      ? 'bg-white text-pastel-textMain shadow-soft'
                      : 'text-pastel-textMuted hover:text-pastel-textMain'
                  }`}
                >
                  <Phone className="w-4 h-4 text-brand-500" />
                  <span>Log In / Join</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('qr')}
                  className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                    authTab === 'qr'
                      ? 'bg-white text-pastel-textMain shadow-soft'
                      : 'text-pastel-textMuted hover:text-pastel-textMain'
                  }`}
                >
                  <QrCode className="w-4 h-4 text-brand-500" />
                  <span>Website QR</span>
                </button>
              </div>

              {authTab === 'qr' ? (
                <div className="text-center space-y-4 py-2 animate-fade-in">
                  <div className="inline-block p-4 rounded-3xl bg-[#FFFDF9] border-2 border-pastel-peachBorder shadow-soft">
                    <QRCodeSVG
                      value={loginQrUrl}
                      size={196}
                      bgColor="#FFFDF9"
                      fgColor="#2F2A26"
                      level="M"
                      includeMargin={false}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-center gap-1.5 text-sm font-bold text-pastel-textMain">
                      <Smartphone className="w-4 h-4 text-brand-500" />
                      <span>Scan to open & log in on your phone</span>
                    </div>
                    <p className="text-xs text-pastel-textMuted max-w-xs mx-auto leading-relaxed">
                      Point any phone camera at this QR code. It opens Bondfire right in your browser — zero installs needed!
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={copySiteLink}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-2xl bg-pastel-canvas hover:bg-pastel-peach/60 border border-pastel-border text-xs font-bold text-pastel-textMain transition"
                    >
                      {copiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-brand-500" />}
                      <span>{copiedUrl ? 'Link Copied!' : 'Copy Website Link'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthTab('phone')}
                      className="py-2.5 px-4 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition shadow-soft"
                    >
                      Sign In Here &rarr;
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleJoinSubmit} className="space-y-4 animate-fade-in">
                  {/* Returning user warm greeting */}
                  {returningPreview && (
                    <div className="p-3 rounded-2xl bg-pastel-sage border border-pastel-sageBorder flex items-center gap-3 animate-fade-in">
                      <AvatarBadge user={returningPreview} size="sm" />
                      <div className="text-xs text-pastel-sageText">
                        Welcome back, <strong className="font-bold">{returningPreview.name}</strong>! Ready to jump straight back in.
                      </div>
                    </div>
                  )}

                  {/* Phone Input */}
                  <div>
                    <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                      Your Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-pastel-textLight absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full bg-pastel-bg border border-pastel-border rounded-2xl pl-10 pr-4 py-3 text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
                      />
                    </div>
                    <p className="text-[11px] text-pastel-textMuted mt-1">
                      Used so friends can add you &amp; to restore your chats anytime.
                    </p>
                  </div>

                  {/* Show name & avatar picker for new users */}
                  {!returningPreview && (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                          Your Name
                        </label>
                        <div className="relative">
                          <Smile className="w-4 h-4 text-pastel-textLight absolute left-3.5 top-3.5" />
                          <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="What do friends call you?"
                            className="w-full bg-pastel-bg border border-pastel-border rounded-2xl pl-10 pr-4 py-3 text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
                          />
                        </div>
                      </div>

                      {/* Cute Avatar Picker */}
                      <div>
                        <label className="block text-xs font-bold text-pastel-textMain mb-2">
                          Pick a cute badge
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {AVATAR_PRESETS.slice(0, 7).map(preset => {
                            const active = selectedPreset.emoji === preset.emoji;
                            return (
                              <button
                                key={preset.emoji}
                                type="button"
                                onClick={() => setSelectedPreset(preset)}
                                style={{ backgroundColor: preset.bg }}
                                title={preset.label}
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg transition-transform ${
                                  active
                                    ? 'ring-2 ring-brand-500 scale-110 shadow-soft'
                                    : 'opacity-80 hover:opacity-100 hover:scale-105'
                                }`}
                              >
                                {preset.emoji}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Secret Little Interests */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-bold text-pastel-textMain">
                            A couple things you enjoy
                          </label>
                          <span className="text-[11px] text-pastel-textMuted">Kept private 🔒</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {QUICK_INTEREST_TAGS.slice(0, 8).map(tag => {
                            const picked = selectedTags.includes(tag);
                            return (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => toggleTag(tag)}
                                className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border transition ${
                                  picked
                                    ? 'bg-pastel-peach text-pastel-peachText border-pastel-peachBorder shadow-xs'
                                    : 'bg-pastel-bg text-pastel-textMuted border-pastel-border hover:bg-white'
                                }`}
                              >
                                {tag}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}

                  {error && (
                    <div className="p-2.5 rounded-xl bg-pastel-rose border border-pastel-roseBorder text-pastel-roseText text-xs font-semibold">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white font-bold text-sm transition shadow-soft hover:shadow-peach-glow active:scale-[0.99] flex items-center justify-center gap-2"
                  >
                    <span>
                      {isSubmitting
                        ? 'Opening your space...'
                        : returningPreview
                        ? 'Continue to My Chats'
                        : pendingConnectUser
                        ? `Join & Connect with ${pendingConnectUser.name}`
                        : 'Enter Bondfire'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Clean Minimal Preview Strip */}
        <section className="mt-16 max-w-3xl mx-auto">
          <div className="bg-white/90 rounded-3xl border border-pastel-border shadow-soft p-6 sm:p-7">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <div className="text-xs font-bold text-brand-600 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>How a quiet chat comes back to life</span>
                </div>
                <h2 className="font-['Fraunces'] text-xl font-bold text-pastel-textMain mt-0.5">
                  Light, human conversation starters
                </h2>
              </div>
              <div className="flex gap-1.5">
                {MINI_STORY_CARDS.map((card, i) => (
                  <button
                    key={card.label}
                    onClick={() => setStoryIdx(i)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      storyIdx === i
                        ? 'bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder'
                        : 'bg-pastel-bg text-pastel-textMuted hover:text-pastel-textMain border border-pastel-border'
                    }`}
                  >
                    {card.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-pastel-bg/80 border border-pastel-border p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold text-pastel-textMuted">{activeStory.title}</div>
                <div className="text-sm sm:text-base font-bold text-pastel-textMain">
                  "{activeStory.question}"
                </div>
              </div>
              <div className="shrink-0 px-3.5 py-2 rounded-2xl bg-white border border-pastel-peachBorder text-xs font-semibold text-pastel-peachText shadow-xs">
                Tap to reply: "{activeStory.reply}"
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
