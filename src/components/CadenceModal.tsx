import React, { useState } from 'react';
import { X, Calendar, Check, Clock, Users } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface CadenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CADENCE_OPTIONS = [
  {
    days: 3,
    label: 'Every 3 Days',
    subtitle: 'Close Circle',
    description: 'Best for close friends or active project partners who like staying in constant touch.'
  },
  {
    days: 7,
    label: 'Every 1 Week (7 Days)',
    subtitle: 'Recommended Balance',
    description: 'The golden balance: drops an icebreaker once a week whenever conversation naturally dips.'
  },
  {
    days: 14,
    label: 'Every 2 Weeks (14 Days)',
    subtitle: 'Casual Catch-up',
    description: 'Gentle bi-weekly rhythm for old classmates, distant buddies, and casual acquaintances.'
  },
  {
    days: 30,
    label: 'Every 1 Month (30 Days)',
    subtitle: 'Low Maintenance',
    description: 'Guarantees you never go a full month without a spontaneous spark, with zero pressure.'
  }
];

export const CadenceModal: React.FC<CadenceModalProps> = ({ isOpen, onClose }) => {
  const { activeConversation, currentUser, updateCadence } = useChat();

  const currentCadenceDays = activeConversation?.cadenceDays || 7;
  const [selectedDays, setSelectedDays] = useState<number>(currentCadenceDays);
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !activeConversation || !currentUser) return null;

  const otherUser = activeConversation.otherUser;
  const myProposal = activeConversation.cadenceProposals?.[currentUser.id];
  const otherParticipantId = activeConversation.participantIds.find(id => id !== currentUser.id);
  const otherProposal = otherParticipantId ? activeConversation.cadenceProposals?.[otherParticipantId] : null;

  const handleSave = async () => {
    setIsUpdating(true);
    try {
      await updateCadence(selectedDays);
      onClose();
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#151b28] border border-slate-700/80 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Icebreaker Frequency</h2>
              <p className="text-xs text-slate-400">Mutually agreed check-in cadence</p>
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
        <div className="p-6 space-y-4">
          {/* Mutual Agreement Status Badge */}
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-400" />
              <span className="text-slate-300 font-medium">Mutual Agreement:</span>
            </div>
            {activeConversation.cadenceAgreed ? (
              <span className="px-2.5 py-0.5 rounded-full text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 font-semibold flex items-center gap-1">
                <Check className="w-3 h-3" />
                Agreed ({activeConversation.cadenceDays} Days)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full text-amber-400 bg-amber-950/60 border border-amber-500/30 font-semibold flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Pending Consensus
              </span>
            )}
          </div>

          {otherProposal && (
            <p className="text-[11px] text-slate-400 italic">
              {otherUser?.name || 'Contact'} currently prefers: <strong>Every {otherProposal} Days</strong>.
            </p>
          )}

          {/* Options */}
          <div className="space-y-2.5">
            {CADENCE_OPTIONS.map(opt => {
              const isSelected = selectedDays === opt.days;
              return (
                <div
                  key={opt.days}
                  onClick={() => setSelectedDays(opt.days)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition duration-150 flex items-start gap-3 ${
                    isSelected
                      ? 'bg-brand-500/10 border-brand-500/60 shadow-lg shadow-brand-500/5'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 flex items-center justify-center border transition ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-slate-600 bg-transparent'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-slate-100">{opt.label}</span>
                      <span className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">
                        {opt.subtitle}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      {opt.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed bg-black/20 p-2.5 rounded-lg border border-slate-800/80">
            💡 <strong>Smart rule:</strong> The dormancy timer only ticks while the chat is quiet.
            Any normal message you or {otherUser?.name || 'your friend'} send automatically resets the clock!
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isUpdating}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-brand-500/20 active:scale-95"
          >
            {isUpdating ? 'Saving...' : 'Set Interval Preference'}
          </button>
        </div>
      </div>
    </div>
  );
};
