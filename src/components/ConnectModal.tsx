import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  X,
  QrCode,
  Camera,
  Phone,
  Copy,
  Check,
  Smartphone,
  Sparkles,
  UserPlus
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useChat } from '../context/ChatContext';
import { AvatarBadge } from './CuteArtwork';
import { QrScannerBox } from './QrScannerBox';

interface ConnectModalProps {
  isOpen: boolean;
  initialTab?: 'my-qr' | 'scan' | 'phone' | 'phone-login';
  onClose: () => void;
}

export const ConnectModal: React.FC<ConnectModalProps> = ({
  isOpen,
  initialTab = 'my-qr',
  onClose
}) => {
  const { currentUser, connectPerson, createQrLoginUrl } = useChat();

  const [tab, setTab] = useState<'my-qr' | 'scan' | 'phone' | 'phone-login'>(initialTab);
  const [phoneInput, setPhoneInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [magicLoginUrl, setMagicLoginUrl] = useState<string | null>(null);
  const [loadingLoginQr, setLoadingLoginQr] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setError('');
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (isOpen && tab === 'phone-login' && !magicLoginUrl) {
      setLoadingLoginQr(true);
      createQrLoginUrl()
        .then(url => setMagicLoginUrl(url))
        .finally(() => setLoadingLoginQr(false));
    }
  }, [isOpen, tab, magicLoginUrl, createQrLoginUrl]);

  if (!isOpen || !currentUser) return null;

  const myConnectUrl = `${window.location.origin}/?connect=${encodeURIComponent(currentUser.id)}`;

  const handleCopyLink = (urlToCopy: string) => {
    navigator.clipboard.writeText(urlToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleScannedValue = async (raw: string) => {
    setError('');
    let targetUserId: string | undefined;
    let authToken: string | undefined;

    try {
      const parsedUrl = new URL(raw);
      targetUserId = parsedUrl.searchParams.get('connect') || undefined;
      authToken = parsedUrl.searchParams.get('auth') || undefined;
    } catch {
      // Raw ID or phone
      if (raw.startsWith('u_')) {
        targetUserId = raw.trim();
      }
    }

    if (authToken) {
      window.location.href = `/?auth=${encodeURIComponent(authToken)}`;
      return;
    }

    setIsSubmitting(true);
    const res = targetUserId
      ? await connectPerson({ targetUserId })
      : await connectPerson({ phone: raw });
    setIsSubmitting(false);

    if (res.ok) {
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#E46C40', '#75A989', '#F5E0A3']
      });
      onClose();
    } else {
      setError(res.error || 'Could not recognize that QR code.');
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneInput.trim()) return;
    setError('');
    setIsSubmitting(true);

    const res = await connectPerson({
      phone: phoneInput.trim(),
      contactName: nameInput.trim() || undefined
    });

    setIsSubmitting(false);
    if (res.ok) {
      setPhoneInput('');
      setNameInput('');
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.65 },
        colors: ['#E46C40', '#75A989', '#F5E0A3']
      });
      onClose();
    } else {
      setError(res.error || 'Could not connect that phone number.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F2A26]/35 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl flex flex-col animate-pop-in max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center">
              <QrCode className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain font-['Fraunces']">
                Connect with Someone
              </h2>
              <p className="text-xs text-pastel-textMuted">Share your QR, scan theirs, or use phone</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-pastel-textMuted hover:text-pastel-textMain hover:bg-pastel-canvas transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clean 4-option pill bar */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-4 gap-1 p-1 bg-pastel-canvas rounded-2xl border border-pastel-border/60 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => { setTab('my-qr'); setError(''); }}
              className={`py-2 px-1.5 rounded-xl flex flex-col items-center gap-1 transition ${
                tab === 'my-qr' ? 'bg-white text-pastel-textMain shadow-soft' : 'text-pastel-textMuted hover:text-pastel-textMain'
              }`}
            >
              <QrCode className="w-4 h-4 text-brand-500" />
              <span>My QR</span>
            </button>

            <button
              type="button"
              onClick={() => { setTab('scan'); setError(''); }}
              className={`py-2 px-1.5 rounded-xl flex flex-col items-center gap-1 transition ${
                tab === 'scan' ? 'bg-white text-pastel-textMain shadow-soft' : 'text-pastel-textMuted hover:text-pastel-textMain'
              }`}
            >
              <Camera className="w-4 h-4 text-brand-500" />
              <span>Scan QR</span>
            </button>

            <button
              type="button"
              onClick={() => { setTab('phone'); setError(''); }}
              className={`py-2 px-1.5 rounded-xl flex flex-col items-center gap-1 transition ${
                tab === 'phone' ? 'bg-white text-pastel-textMain shadow-soft' : 'text-pastel-textMuted hover:text-pastel-textMain'
              }`}
            >
              <Phone className="w-4 h-4 text-brand-500" />
              <span>Phone</span>
            </button>

            <button
              type="button"
              onClick={() => { setTab('phone-login'); setError(''); }}
              className={`py-2 px-1.5 rounded-xl flex flex-col items-center gap-1 transition ${
                tab === 'phone-login' ? 'bg-white text-pastel-textMain shadow-soft' : 'text-pastel-textMuted hover:text-pastel-textMain'
              }`}
            >
              <Smartphone className="w-4 h-4 text-brand-500" />
              <span>My Phone</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-2xl bg-pastel-rose border border-pastel-roseBorder text-pastel-roseText text-xs font-semibold">
              {error}
            </div>
          )}

          {tab === 'my-qr' && (
            <div className="text-center space-y-4 animate-fade-in">
              <div className="flex items-center justify-center gap-2.5 bg-pastel-bg px-4 py-2.5 rounded-2xl border border-pastel-border w-fit mx-auto">
                <AvatarBadge user={currentUser} size="sm" />
                <div className="text-left">
                  <div className="text-xs font-bold text-pastel-textMain">{currentUser.name}</div>
                  <div className="text-[11px] text-pastel-textMuted">{currentUser.phone}</div>
                </div>
              </div>

              <div className="inline-block p-4 rounded-3xl bg-[#FFFDF9] border-2 border-pastel-peachBorder shadow-soft">
                <QRCodeSVG
                  value={myConnectUrl}
                  size={196}
                  bgColor="#FFFDF9"
                  fgColor="#2F2A26"
                  level="M"
                />
              </div>

              <p className="text-xs text-pastel-textMuted max-w-xs mx-auto leading-relaxed">
                Have your friend point their camera here (or scan with Bondfire). You'll connect in one tap — no app install required!
              </p>

              <button
                type="button"
                onClick={() => handleCopyLink(myConnectUrl)}
                className="w-full py-3 rounded-2xl bg-pastel-canvas hover:bg-pastel-peach/60 border border-pastel-border text-xs font-bold text-pastel-textMain flex items-center justify-center gap-2 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-brand-500" />}
                <span>{copied ? 'Invite Link Copied!' : 'Copy My Connect Link'}</span>
              </button>
            </div>
          )}

          {tab === 'scan' && (
            <div className="space-y-3 animate-fade-in">
              <QrScannerBox onScanValue={handleScannedValue} />
              <p className="text-[11px] text-center text-pastel-textMuted">
                Point your camera at a friend's Bondfire QR card to start chatting right away.
              </p>
            </div>
          )}

          {tab === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4 animate-fade-in">
              <div>
                <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                  Friend's Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-pastel-textLight absolute left-3.5 top-3.5" />
                  <input
                    type="tel"
                    value={phoneInput}
                    onChange={e => setPhoneInput(e.target.value)}
                    placeholder="+91 98123 45678"
                    autoFocus
                    className="w-full bg-pastel-bg border border-pastel-border rounded-2xl pl-10 pr-4 py-3 text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                  Their Name <span className="font-normal text-pastel-textMuted">(optional if already joined)</span>
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={e => setNameInput(e.target.value)}
                  placeholder="e.g. Priya, Rahul..."
                  className="w-full bg-pastel-bg border border-pastel-border rounded-2xl px-4 py-2.5 text-sm text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 transition"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-pastel-sage/70 border border-pastel-sageBorder text-[11px] text-pastel-sageText leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  If they're already on Bondfire, you'll connect right away. If not, we'll create a personal chat invite &amp; QR you can share with them!
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !phoneInput.trim()}
                className="w-full py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white font-bold text-sm transition shadow-soft flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>{isSubmitting ? 'Connecting...' : 'Connect by Phone'}</span>
              </button>
            </form>
          )}

          {tab === 'phone-login' && (
            <div className="text-center space-y-4 animate-fade-in">
              <div className="text-xs font-bold text-pastel-textMain">
                Open your account on another device 📱
              </div>
              {loadingLoginQr ? (
                <div className="py-14 text-xs text-pastel-textMuted">Generating secure QR pass...</div>
              ) : magicLoginUrl ? (
                <>
                  <div className="inline-block p-4 rounded-3xl bg-[#FFFDF9] border-2 border-pastel-lavenderBorder shadow-soft">
                    <QRCodeSVG
                      value={magicLoginUrl}
                      size={196}
                      bgColor="#FFFDF9"
                      fgColor="#2F2A26"
                      level="M"
                    />
                  </div>
                  <p className="text-xs text-pastel-textMuted max-w-xs mx-auto leading-relaxed">
                    Scan this QR code with your phone camera to log straight into <strong>{currentUser.name}</strong>'s chats in your mobile browser.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyLink(magicLoginUrl)}
                    className="w-full py-2.5 rounded-2xl bg-pastel-lavender hover:bg-pastel-lavenderBorder/60 border border-pastel-lavenderBorder text-xs font-bold text-pastel-lavenderText flex items-center justify-center gap-2 transition"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Login Link Copied!' : 'Copy Quick-Login Link'}</span>
                  </button>
                </>
              ) : (
                <div className="text-xs text-pastel-roseText">Could not generate login QR right now.</div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
