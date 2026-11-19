import React, { useState } from 'react';
import { X, UserPlus, AtSign, Sparkles } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface AddContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddContactModal: React.FC<AddContactModalProps> = ({ isOpen, onClose }) => {
  const { addContact, users, currentUser } = useChat();
  const [identifier, setIdentifier] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;

    setError('');
    setIsSubmitting(true);
    try {
      const ok = await addContact(identifier);
      if (ok) {
        setIdentifier('');
        onClose();
      } else {
        setError('Could not connect contact. Please verify details.');
      }
    } catch {
      setError('An unexpected error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickAdd = async (username: string) => {
    setError('');
    setIsSubmitting(true);
    try {
      const ok = await addContact(username);
      if (ok) {
        onClose();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableUsers = users.filter(u => u.id !== currentUser?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center shadow-xs">
              <UserPlus className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain">Add Connection</h2>
              <p className="text-xs text-pastel-textMuted">Connect by phone, email, or username</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-pastel-textMuted hover:text-pastel-textMain hover:bg-stone-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-pastel-textMain uppercase tracking-wider mb-2">
              Phone Number, Email, or @Username
            </label>
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="e.g. +1 (555) 456-7890 or @samira"
                className="w-full bg-pastel-canvas/50 border border-pastel-border rounded-2xl pl-10 pr-3.5 py-2.5 text-xs text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-inner"
                autoFocus
              />
              <div className="absolute left-3.5 top-3 text-stone-400">
                <AtSign className="w-4 h-4" />
              </div>
            </div>
            {error && <p className="text-xs text-red-500 mt-1.5 font-semibold">{error}</p>}
          </div>

          {/* Quick Add Demo Users */}
          {availableUsers.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-bold text-pastel-textMuted uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Quick-Connect Demo Friends:
              </div>
              <div className="space-y-2">
                {availableUsers.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickAdd(u.username)}
                    className="w-full flex items-center justify-between p-3 rounded-2xl bg-pastel-canvas/40 hover:bg-pastel-peach/40 border border-pastel-border hover:border-brand-200 transition text-left group shadow-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={u.avatar} alt={u.name} className="w-8 h-8 rounded-full object-cover border border-white shadow-xs" />
                      <div>
                        <div className="text-xs font-bold text-pastel-textMain group-hover:text-brand-600 transition">
                          {u.name}
                        </div>
                        <div className="text-[10px] text-pastel-textMuted">@{u.username} • {u.phone}</div>
                      </div>
                    </div>
                    <span className="text-[11px] text-brand-600 font-bold group-hover:underline">
                      Connect &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-pastel-peach/40 border border-pastel-peachBorder p-3.5 rounded-2xl text-[11px] text-pastel-peachText leading-relaxed">
            When you connect, both of your private characteristics remain shielded. Bondfire AI harmonizes
            curated bridges without either party having to break the silence.
          </div>

          {/* Footer buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-pastel-textMuted hover:text-pastel-textMain transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !identifier.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition shadow-soft hover:shadow-medium active:scale-95"
            >
              {isSubmitting ? 'Connecting...' : 'Send Connection Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
