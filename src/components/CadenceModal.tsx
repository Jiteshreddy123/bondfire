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
    description: 'Best for close buddies or active collaborators who love keeping the flame bright.'
  },
  {
    days: 7,
    label: 'Every 1 Week (7 Days)',
    subtitle: 'Recommended Sweet Spot',
    description: 'The golden balance: drops an icebreaker once a week whenever conversation naturally dips.'
  },
  {
    days: 14,
    label: 'Every 2 Weeks (14 Days)',
    subtitle: 'Casual Catch-up',
    description: 'Gentle bi-weekly rhythm for old classmates, distant friends, and casual acquaintances.'
  },
  {
    days: 30,
    label: 'Every 1 Month (30 Days)',
    subtitle: 'Zero Pressure',
    description: 'Guarantees you never go a full month without a spontaneous spark, with zero guilt.'
  }
];

export const CadenceModal: React.FC<CadenceModalProps> = ({ isOpen, onClose }) => {
  const { activeConversation, currentUser, updateCadence } = useChat();

  const currentCadenceDays = activeConversation?.cadenceDays || 7;
  const [selectedDays, setSelectedDays] = useState<number>(currentCadenceDays);
  const [isUpdating, setIsUpdating] = useState(false);

  if (!isOpen || !activeConversation || !currentUser) return null;

  const otherUser = activeConversation.otherUser;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center shadow-xs">
              <Calendar className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain">Bridge Frequency</h2>
              <p className="text-xs text-pastel-textMuted">Mutual check-in cadence</p>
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
        <div className="p-6 space-y-4">
          {/* Mutual Agreement Status Badge */}
          <div className="p-3.5 rounded-2xl bg-pastel-canvas/60 border border-pastel-border flex items-center justify-between text-xs shadow-inner">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-500" />
              <span className="text-stone-700 font-bold">Consensus Status:</span>
            </div>
            {activeConversation.cadenceAgreed ? (
              <span className="px-3 py-1 rounded-full text-pastel-sageText bg-pastel-sage border border-pastel-sageBorder font-bold flex items-center gap-1 shadow-xs">
                <Check className="w-3 h-3" />
                Agreed ({activeConversation.cadenceDays} Days)
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-pastel-peachText bg-pastel-peach border border-pastel-peachBorder font-bold flex items-center gap-1 shadow-xs">
                <Clock className="w-3 h-3" />
                Pending Consensus
              </span>
            )}
          </div>

          {otherProposal && (
            <p className="text-[11px] text-pastel-textMuted italic">
              {otherUser?.name || 'Contact'} currently prefers: <strong className="text-pastel-textMain">Every {otherProposal} Days</strong>.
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
                  className={`p-3.5 rounded-2xl border cursor-pointer transition duration-150 flex items-start gap-3 ${
                    isSelected
                      ? 'bg-pastel-peach/40 border-brand-400 shadow-soft ring-1 ring-brand-200'
                      : 'bg-white border-pastel-border hover:border-brand-200 hover:bg-stone-50 shadow-xs'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 flex items-center justify-center border transition ${
                      isSelected
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-stone-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-pastel-textMain">{opt.label}</span>
                      <span className="text-[10px] text-brand-600 font-bold uppercase tracking-wider">
                        {opt.subtitle}
                      </span>
                    </div>
                    <p className="text-[11px] text-pastel-textMuted leading-normal">
                      {opt.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-pastel-textMuted leading-relaxed bg-pastel-canvas/40 p-3 rounded-2xl border border-pastel-border">
            🌿 <strong>Calm rule:</strong> The dormancy timer only advances while the chat is peaceful.
            Any message either of you sends softly resets the clock!
          </p>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-pastel-border bg-pastel-canvas/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-pastel-textMuted hover:text-pastel-textMain transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isUpdating}
            className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white rounded-xl text-xs font-bold transition shadow-soft hover:shadow-medium active:scale-95"
          >
            {isUpdating ? 'Saving...' : 'Set Frequency'}
          </button>
        </div>
      </div>
    </div>
  );
};
