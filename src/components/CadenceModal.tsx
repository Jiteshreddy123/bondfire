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
    description: 'Great for close friends or collaborators who like frequent catch-ups.'
  },
  {
    days: 7,
    label: 'Every 1 Week',
    subtitle: 'Sweet Spot',
    description: 'Drops a gentle prompt if a whole week goes quiet.'
  },
  {
    days: 14,
    label: 'Every 2 Weeks',
    subtitle: 'Relaxed',
    description: 'Easy bi-weekly rhythm for busy friends and classmates.'
  },
  {
    days: 30,
    label: 'Every Month',
    subtitle: 'Zero Pressure',
    description: 'Makes sure a whole month never slips by without saying hi.'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F2A26]/35 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl flex flex-col animate-pop-in">
        <div className="px-6 py-4 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-pastel-sage border border-pastel-sageBorder flex items-center justify-center">
              <Calendar className="w-5 h-5 text-pastel-sageText" />
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain font-['Fraunces']">
                Check-In Rhythm
              </h2>
              <p className="text-xs text-pastel-textMuted">How often to gently nudge if quiet</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-pastel-textMuted hover:text-pastel-textMain hover:bg-pastel-canvas transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3.5 rounded-2xl bg-pastel-bg border border-pastel-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-500" />
              <span className="text-pastel-textMain font-bold">Mutual Rhythm:</span>
            </div>
            {activeConversation.cadenceAgreed ? (
              <span className="px-3 py-1 rounded-full text-pastel-sageText bg-pastel-sage border border-pastel-sageBorder font-bold flex items-center gap-1">
                <Check className="w-3 h-3" />
                Every {activeConversation.cadenceDays}d
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full text-pastel-peachText bg-pastel-peach border border-pastel-peachBorder font-bold flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Pending match
              </span>
            )}
          </div>

          {otherProposal && (
            <p className="text-[11px] text-pastel-textMuted italic">
              {otherUser?.name || 'Friend'} currently prefers: <strong>Every {otherProposal} days</strong>.
            </p>
          )}

          <div className="space-y-2.5">
            {CADENCE_OPTIONS.map(opt => {
              const isSelected = selectedDays === opt.days;
              return (
                <div
                  key={opt.days}
                  onClick={() => setSelectedDays(opt.days)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
                    isSelected
                      ? 'bg-pastel-peach/50 border-brand-400 shadow-xs'
                      : 'bg-white border-pastel-border hover:border-brand-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full mt-0.5 flex items-center justify-center border transition ${
                      isSelected ? 'border-brand-500 bg-brand-500 text-white' : 'border-pastel-border bg-white'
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

          <p className="text-[11px] text-pastel-textMuted leading-relaxed bg-pastel-sage/60 p-3 rounded-2xl border border-pastel-sageBorder">
            🌿 Whenever either of you texts, the timer resets quietly — Bondfire only speaks up when things stay silent.
          </p>
        </div>

        <div className="px-6 py-4 border-t border-pastel-border bg-pastel-canvas/50 flex items-center justify-end gap-3">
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
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition shadow-soft active:scale-95"
          >
            {isUpdating ? 'Saving...' : 'Save Rhythm'}
          </button>
        </div>
      </div>
    </div>
  );
};
