import React, { useState } from 'react';
import { X, UserPlus, Phone, Mail, AtSign, Sparkles } from 'lucide-react';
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

  // Demo suggestions (users other than current)
  const availableUsers = users.filter(u => u.id !== currentUser?.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#151b28] border border-slate-700/80 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <UserPlus className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Add New Connection</h2>
              <p className="text-xs text-slate-400">Connect by phone, email, or username</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Phone Number, Email, or @Username
            </label>
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="e.g. +1 (555) 456-7890 or @samira"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-brand-500 transition"
                autoFocus
              />
              <div className="absolute left-3.5 top-3 text-slate-500">
                <AtSign className="w-4 h-4" />
              </div>
            </div>
            {error && <p className="text-xs text-red-400 mt-1.5 font-medium">{error}</p>}
          </div>

          {/* Quick Add Demo Users */}
          {availableUsers.length > 0 && (
            <div className="pt-2">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Quick-Connect Demo Contacts:
              </div>
              <div className="space-y-1.5">
                {availableUsers.map(u => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickAdd(u.username)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition text-left group"
                  >
                    <div className="flex items-center gap-2.5">
                      <img src={u.avatar} alt={u.name} className="w-7 h-7 rounded-full object-cover" />
                      <div>
                        <div className="text-xs font-semibold text-slate-200 group-hover:text-brand-400 transition">
                          {u.name}
                        </div>
                        <div className="text-[10px] text-slate-500">@{u.username} • {u.phone}</div>
                      </div>
                    </div>
                    <span className="text-[11px] text-brand-400 font-semibold group-hover:underline">
                      Connect &rarr;
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="bg-brand-950/30 border border-brand-500/20 p-3 rounded-xl text-[11px] text-slate-300 leading-relaxed">
            When you connect, both of you maintain private characteristics. Bondfire AI will harmonize
            your shared interests and manage conversational bridges automatically.
          </div>

          {/* Footer buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !identifier.trim()}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-brand-500/20 active:scale-95"
            >
              {isSubmitting ? 'Connecting...' : 'Send Connection Invite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
