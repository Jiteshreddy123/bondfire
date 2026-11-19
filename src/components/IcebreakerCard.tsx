import React from 'react';
import { Flame, Sparkles, MessageCircle, HelpCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { IcebreakerData } from '../types';

interface IcebreakerCardProps {
  data: IcebreakerData;
  timestamp: number;
  onSelectReply: (reply: string) => void;
}

export const IcebreakerCard: React.FC<IcebreakerCardProps> = ({
  data,
  timestamp,
  onSelectReply
}) => {
  const formattedTime = new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  });

  const getCategoryBadge = () => {
    switch (data.category) {
      case 'shared':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder shadow-xs">
            <Flame className="w-3.5 h-3.5 text-brand-500" />
            Shared Passion
          </span>
        );
      case 'bridge':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pastel-lavender text-pastel-lavenderText border border-pastel-lavenderBorder shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-purple-500" />
            Curiosity Bridge (Option B)
          </span>
        );
      case 'universal':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-pastel-sky text-pastel-skyText border border-pastel-skyBorder shadow-xs">
            <HelpCircle className="w-3.5 h-3.5 text-sky-500" />
            Universal Dilemma (Option C)
          </span>
        );
    }
  };

  return (
    <div className="w-full my-6 flex flex-col items-center">
      {/* Decorative center divider */}
      <div className="flex items-center gap-3 w-full max-w-lg mb-2.5">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-brand-300" />
        <div className="flex items-center gap-1.5 text-xs text-brand-600 font-semibold px-3 py-1 rounded-full bg-white border border-brand-200 shadow-soft">
          <Flame className="w-3.5 h-3.5 text-brand-500 animate-flame-pulse" />
          <span>Bondfire AI Bridge</span>
        </div>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-brand-300" />
      </div>

      {/* Main Warm Pastel Glow Card */}
      <div className="w-full max-w-lg relative group">
        <div className="rounded-3xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF9F3] to-[#FFF4EC] border-2 border-brand-200/90 p-5 sm:p-6 shadow-medium transition-all duration-300 hover:shadow-peach-glow">
          {/* Header */}
          <div className="flex items-center justify-between mb-3.5">
            <div className="flex items-center gap-2">
              {getCategoryBadge()}
              {data.replaced && (
                <span className="inline-flex items-center gap-1 text-[11px] text-pastel-textMuted bg-white/90 px-2.5 py-0.5 rounded-full border border-pastel-border shadow-xs">
                  <RefreshCw className="w-3 h-3 text-brand-500" />
                  Refreshed prompt
                </span>
              )}
            </div>
            <span className="text-[11px] text-pastel-textLight font-medium">{formattedTime}</span>
          </div>

          {/* Headline */}
          <h3 className="text-base sm:text-lg font-bold text-pastel-textMain mb-2.5 leading-snug">
            {data.headline}
          </h3>

          {/* Summary / Trending Fact */}
          <p className="text-xs sm:text-sm text-stone-700 mb-4 leading-relaxed bg-white/90 p-3.5 rounded-2xl border border-stone-200/70 shadow-xs">
            {data.summary}
          </p>

          {/* Question Box */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-2xl p-4 mb-4 shadow-xs">
            <div className="text-[11px] uppercase tracking-wider text-amber-800 font-bold mb-1.5 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-amber-600" />
              Conversation Starter
            </div>
            <p className="text-sm font-semibold text-amber-950 italic leading-relaxed">
              "{data.question}"
            </p>
          </div>

          {/* Tags */}
          {data.tags && data.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {data.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-semibold text-stone-600 bg-white px-2.5 py-1 rounded-lg border border-stone-200 shadow-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Suggested Reply Buttons */}
          <div>
            <div className="text-[11px] text-pastel-textMuted font-semibold mb-2">
              Tap a starter to break the ice effortlessly:
            </div>
            <div className="flex flex-wrap gap-2">
              {data.suggestedReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectReply(reply)}
                  className="text-xs bg-white hover:bg-brand-500 hover:text-white text-stone-700 px-3.5 py-2 rounded-xl border border-stone-200 hover:border-brand-500 transition-all duration-200 text-left font-semibold shadow-soft active:scale-95"
                >
                  "{reply}"
                </button>
              ))}
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-4 pt-3 border-t border-brand-200/60 flex items-center justify-between text-[11px] text-pastel-textMuted">
            <span className="flex items-center gap-1.5">
              {data.repliedTo ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Ice broken & conversation reignited!</span>
                </>
              ) : (
                <span className="italic text-pastel-textMuted">
                  Zero pressure: bot initiated, no awkwardness.
                </span>
              )}
            </span>
            <span className="text-stone-400 font-medium">Replaces itself on next cycle</span>
          </div>
        </div>
      </div>
    </div>
  );
};
