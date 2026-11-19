import React, { useState } from 'react';
import { X, ShieldCheck, Plus, Sparkles, User, Tag } from 'lucide-react';
import { useChat } from '../context/ChatContext';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_CHARACTERISTICS = [
  'Specialty Coffee Brewing',
  'Sci-Fi Cinema & Novels',
  'Indie Game Development',
  'Bouldering & Climbing',
  'Sourdough Baking',
  'Ancient History',
  'Retro Synthwave & Vinyl',
  'Board Games & Strategy',
  'Urban Photography',
  'Mechanical Keyboards',
  'Trail Running & Hiking',
  'Podcasts & Philosophy',
  'Cooking & Street Food'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#151b28] border border-slate-700/80 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 to-[#182032]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
              <User className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Your Private Characteristics</h2>
              <p className="text-xs text-slate-400">Controls what topics Bondfire AI synthesizes for you</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Privacy Guarantee Banner */}
          <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-xl p-3.5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-semibold text-emerald-300 block mb-0.5">
                Privacy Shield: 100% Confidential
              </span>
              <p className="text-emerald-200/80 leading-relaxed">
                Your contacts can <strong>never</strong> see this list. Bondfire AI uses it strictly
                behind the scenes to discover shared bridges and eliminate awkward outreach.
              </p>
            </div>
          </div>

          {/* Name & Bio */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Short Bio / Status
              </label>
              <input
                type="text"
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="A little note about you..."
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-brand-500 transition"
              />
            </div>
          </div>

          {/* Characteristics & Interests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-400" />
                Interests, Passions & Quirks ({characteristics.length})
              </label>
              <span className="text-[11px] text-brand-400 font-medium">Add as many as you like</span>
            </div>

            {/* Current Tags */}
            <div className="flex flex-wrap gap-2 mb-3 min-h-[44px] p-2.5 bg-slate-900/60 border border-slate-800 rounded-xl">
              {characteristics.length === 0 ? (
                <span className="text-xs text-slate-500 italic p-1">No characteristics added yet. Choose from presets below or type your own!</span>
              ) : (
                characteristics.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-brand-500/20 text-brand-200 border border-brand-500/30 group animate-fadeIn"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-400 transition ml-0.5"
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
                placeholder="Add custom interest (e.g. Vintage synth restoration)..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-brand-500 transition"
              />
              <button
                type="button"
                onClick={() => handleAddTag(newTag)}
                disabled={!newTag.trim()}
                className="px-4 py-2 bg-brand-600 hover:bg-brand-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            {/* Suggested Presets */}
            <div>
              <div className="text-[11px] text-slate-400 mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Quick suggestions:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_CHARACTERISTICS.filter(p => !characteristics.includes(p)).slice(0, 8).map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAddTag(preset)}
                    className="text-[11px] bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700 transition flex items-center gap-1"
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
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-brand-500/20 active:scale-95"
          >
            {isSaving ? 'Saving...' : 'Save Characteristics'}
          </button>
        </div>
      </div>
    </div>
  );
};
