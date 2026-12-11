import React, { useState, useEffect } from 'react';
import { X, Lock, Plus, Sparkles, Tag } from 'lucide-react';
import { useChat } from '../context/ChatContext';
import { AVATAR_PRESETS } from './CuteArtwork';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PRESET_VIBES = [
  '☕ Chai & Filter Coffee',
  '🎧 Indie & Nostalgic Music',
  '🏏 Cricket & Weekend Sports',
  '🎬 Great Movies & Thrillers',
  '🏔️ Hills & Road Trips',
  '🍜 Street Food Walks',
  '💡 Building Side Projects',
  '📚 Books & Podcasts',
  '🎨 Sketching & Photos',
  '🌿 Morning Walks'
];

export const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose }) => {
  const { currentUser, updateProfile } = useChat();

  const [name, setName] = useState(currentUser?.name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [avatarEmoji, setAvatarEmoji] = useState(currentUser?.avatarEmoji || '☕');
  const [avatarBg, setAvatarBg] = useState(currentUser?.avatarBg || '#FDECE4');
  const [characteristics, setCharacteristics] = useState<string[]>(
    currentUser?.characteristics || []
  );
  const [newTag, setNewTag] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen && currentUser) {
      setName(currentUser.name || '');
      setBio(currentUser.bio || '');
      setAvatarEmoji(currentUser.avatarEmoji || '☕');
      setAvatarBg(currentUser.avatarBg || '#FDECE4');
      setCharacteristics(currentUser.characteristics || []);
    }
  }, [isOpen, currentUser]);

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
        name: name.trim() || currentUser.name,
        bio: bio.trim(),
        avatarEmoji,
        avatarBg,
        characteristics
      });
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2F2A26]/35 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-pastel-border rounded-[2rem] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-pop-in">
        {/* Header */}
        <div className="px-6 py-4 border-b border-pastel-border flex items-center justify-between bg-pastel-canvas/50">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: avatarBg }}
              className="w-10 h-10 rounded-2xl border-2 border-white shadow-xs flex items-center justify-center text-xl"
            >
              {avatarEmoji}
            </div>
            <div>
              <h2 className="text-base font-bold text-pastel-textMain font-['Fraunces']">
                Your Profile &amp; Private Vibes
              </h2>
              <p className="text-xs text-pastel-textMuted">{currentUser.phone}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-pastel-textMuted hover:text-pastel-textMain hover:bg-pastel-canvas transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          <div className="bg-pastel-sage border border-pastel-sageBorder rounded-2xl p-3.5 flex items-start gap-3">
            <Lock className="w-4 h-4 text-pastel-sageText shrink-0 mt-0.5" />
            <p className="text-xs text-pastel-sageText leading-relaxed">
              Your interests stay <strong>100% private</strong>. Friends never see this list — it only helps Bondfire pick natural topics when a chat goes quiet.
            </p>
          </div>

          {/* Cute Badge Picker */}
          <div>
            <label className="block text-xs font-bold text-pastel-textMain mb-2">
              Your Cute Badge
            </label>
            <div className="flex flex-wrap gap-2">
              {AVATAR_PRESETS.map(p => {
                const selected = avatarEmoji === p.emoji;
                return (
                  <button
                    key={p.emoji}
                    type="button"
                    onClick={() => {
                      setAvatarEmoji(p.emoji);
                      setAvatarBg(p.bg);
                    }}
                    style={{ backgroundColor: p.bg }}
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg transition ${
                      selected ? 'ring-2 ring-brand-500 scale-110 shadow-soft' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {p.emoji}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-pastel-bg border border-pastel-border rounded-xl px-3.5 py-2.5 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-pastel-textMain mb-1.5">
                Little Status / Bio
              </label>
              <input
                type="text"
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder="Always up for chai..."
                className="w-full bg-pastel-bg border border-pastel-border rounded-xl px-3.5 py-2.5 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400"
              />
            </div>
          </div>

          {/* Interests */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-pastel-textMain flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-brand-500" />
                Things You Enjoy ({characteristics.length})
              </label>
              <span className="text-[11px] text-pastel-textMuted">Kept hidden 🔒</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3 min-h-[46px] p-2.5 bg-pastel-bg border border-pastel-border rounded-2xl">
              {characteristics.length === 0 ? (
                <span className="text-xs text-pastel-textMuted italic p-1">
                  Pick a few vibes below!
                </span>
              ) : (
                characteristics.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:text-red-600 transition"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))
              )}
            </div>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddTag(newTag))}
                placeholder="Add something else you like..."
                className="flex-1 bg-pastel-bg border border-pastel-border rounded-xl px-3.5 py-2 text-xs text-pastel-textMain focus:bg-white focus:outline-none focus:border-brand-400"
              />
              <button
                type="button"
                onClick={() => handleAddTag(newTag)}
                disabled={!newTag.trim()}
                className="px-4 py-2 bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </div>

            <div>
              <div className="text-[11px] text-pastel-textMuted font-semibold mb-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-brand-500" />
                Quick ideas:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_VIBES.filter(p => !characteristics.includes(p)).map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleAddTag(preset)}
                    className="text-[11px] bg-white hover:bg-pastel-peach/60 text-pastel-textMuted hover:text-pastel-peachText px-2.5 py-1 rounded-xl border border-pastel-border transition flex items-center gap-1"
                  >
                    <Plus className="w-2.5 h-2.5" />
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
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
            disabled={isSaving}
            className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition shadow-soft active:scale-95"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};
