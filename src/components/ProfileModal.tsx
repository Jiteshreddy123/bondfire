import React, { useState } from 'react';
import { X, ShieldCheck, Plus, Sparkles, User, Tag } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_CHARACTERISTICS = [
  'South Indian Filter Kaapi',
  'Tapri Masala Chai & Street Food',
  'A.R. Rahman & Coke Studio',
  'Test Cricket & IPL Strategy',
  'Sci-Fi Cinema & Nolan Thrillers',
  'Mani Ratnam & Malayalam Films',
  'Himalayan Treks & Backpacking',
  'Weekend Badminton & Fitness',
  'Indie Board Games (Catan, Splendor)',
  'Clay Pottery & Terracotta Art',
  'Heritage Walks & Monument Photography',
  'Retro 90s Bollywood Nostalgia',
  'Mechanical Keyboards'
];

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile } = useChat();

  const [name, setName] = useState(currentUser?.name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [characteristics, setCharacteristics] = useState<string[]>(
    currentUser?.characteristics || []
  );
  const [newTag, setNewTag] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !currentUser) return null;

  const handleAddTag = (tagToAdd: string) => {
    const trimmed = tagToAdd.trim();
    if (trimmed && !characteristics.includes(trimmed)) {
      setCharacteristics([...characteristics, trimmed]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setCharacteristics(characteristics.filter(t => t !== tagToRemove));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateProfile({
        name,
        bio,
        characteristics
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4.5 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-pastel-peach border border-pastel-peachBorder flex items-center justify-center shadow-xs">
              <User className="w-5 h-5 text-brand-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain">Your Secret Characteristics</h2>
              <p className="text-xs text-pastel-textMuted">Shapes what topics Bondfire AI curates for you</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-pastel-textMuted hover:text-pastel-textMain hover:bg-stone-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Privacy Guarantee Banner */}
          <div className="bg-pastel-sage border border-pastel-sageBorder rounded-2xl p-4 flex items-start gap-3 shadow-xs">
            <ShieldCheck className="w-5 h-5 text-pastel-sageText shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-pastel-sageText block mb-0.5">
                Privacy Shield: 100% Confidential
              </span>
              <p className="text-pastel-sageText/80 leading-relaxed">
                Your contacts can <strong>never</strong> see this list. Bondfire's AI uses it strictly
                behind the scenes to discover shared bridges and eliminate awkward outreach.
              </p>
            </div>
          </div>

          {/* Name & Bio */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-pastel-textMain uppercase tracking-wider mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-pastel-canvas/50 border border-pastel-border rounded-xl px-3.5 py-2.5 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-inner"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-pastel-textMain uppercase tracking-wider mb-1.5">
                Short Bio / Status
              </label>
              <input
                type="text"
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="A gentle note about you..."
                className="w-full bg-pastel-canvas/50 border border-pastel-border rounded-xl px-3.5 py-2.5 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100 transition shadow-inner"
              />
            </div>
          </div>

          {/* Characteristics & Interests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-pastel-textMain uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-500" />
                Interests & Passions ({characteristics.length})
              </label>
              <span className="text-[11px] text-brand-600 font-semibold">Never shown to friends</span>
            </div>

            {/* Current Tags */}
            <div className="flex flex-wrap gap-2 mb-3 min-h-[46px] p-2.5 bg-pastel-canvas/40 border border-pastel-border rounded-2xl">
              {characteristics.length === 0 ? (
                <span className="text-xs text-pastel-textMuted italic p-1">No characteristics added yet. Choose from presets below!</span>
              ) : (
                characteristics.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder shadow-xs group"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-500 transition ml-0.5"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Custom Input */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag(newTag))}
                placeholder="Add custom interest (e.g. Specialty Tea, Pottery)..."
                className="flex-1 bg-pastel-canvas/50 border border-pastel-border rounded-xl px-3.5 py-2 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400 transition"
              />
              <button
                type="button"
                onClick={() => handleAddTag(newTag)}
                disabled={!newTag.trim()}
                className="px-4 py-2 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition shadow-soft"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {/* Suggested Presets */}
            <div>
              <div className="text-[11px] text-pastel-textMuted font-semibold mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Popular inspirations:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_CHARACTERISTICS.filter(p => !characteristics.includes(p)).slice(0, 8).map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAddTag(preset)}
                    className="text-[11px] bg-white hover:bg-brand-50 hover:text-brand-600 text-stone-600 px-2.5 py-1 rounded-lg border border-pastel-border transition flex items-center gap-1 shadow-xs"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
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
            disabled={isSaving}
            className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white rounded-xl text-xs font-bold transition shadow-soft hover:shadow-medium active:scale-95"
          >
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
};
