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
    <div className="w-full my-3.5 flex flex-col items-center">
      {/* Decorative center divider */}
      <div className="flex items-center gap-2.5 w-full max-w-md mb-2">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-brand-300" />
        <div className="flex items-center gap-1.5 text-[11px] text-brand-600 font-semibold px-2.5 py-0.5 rounded-full bg-white border border-brand-200 shadow-soft">
          <Flame className="w-3 h-3 text-brand-500 animate-flame-pulse" />
          <span>Bondfire AI Bridge</span>
        </div>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-brand-300" />
      </div>

      {/* Main Warm Pastel Glow Card */}
      <div className="w-full max-w-md relative group">
        <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF9F3] to-[#FFF4EC] border border-brand-200/90 p-4 sm:p-4.5 shadow-soft transition-all duration-300 hover:shadow-peach-glow">
          {/* Header */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              {getCategoryBadge()}
              {data.replaced && (
                <span className="inline-flex items-center gap-1 text-[10px] text-pastel-textMuted bg-white/90 px-2 py-0.5 rounded-full border border-pastel-border shadow-xs">
                  <RefreshCw className="w-2.5 h-2.5 text-brand-500" />
                  Refreshed
                </span>
              )}
            </div>
            <span className="text-[10px] text-pastel-textLight font-medium">{formattedTime}</span>
          </div>

          {/* Headline */}
          <h3 className="text-sm sm:text-base font-bold text-pastel-textMain mb-2 leading-snug">
            {data.headline}
          </h3>

          {/* Summary / Trending Fact */}
          <p className="text-xs text-stone-700 mb-3 leading-relaxed bg-white/90 p-3 rounded-xl border border-stone-200/70 shadow-xs">
            {data.summary}
          </p>

          {/* Question Box */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-xl p-3 mb-3 shadow-xs">
            <div className="text-[10px] uppercase tracking-wider text-amber-800 font-bold mb-1 flex items-center gap-1">
              <MessageCircle className="w-3 h-3 text-amber-600" />
              Conversation Starter
            </div>
            <p className="text-xs sm:text-sm font-semibold text-amber-950 italic leading-relaxed">
              "{data.question}"
            </p>
          </div>

          {/* Tags */}
          {data.tags && data.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {data.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[9px] font-semibold text-stone-600 bg-white px-2 py-0.5 rounded-md border border-stone-200 shadow-xs"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Suggested Reply Buttons */}
          <div>
            <div className="text-[10px] text-pastel-textMuted font-semibold mb-1.5">
              Tap a starter to break the ice effortlessly:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.suggestedReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectReply(reply)}
                  className="text-xs bg-white hover:bg-brand-500 hover:text-white text-stone-700 px-3 py-1.5 rounded-lg border border-stone-200 hover:border-brand-500 transition-all duration-150 text-left font-medium shadow-xs active:scale-95"
                >
                  "{reply}"
                </button>
              ))}
            </div>
          </div>

          {/* Footer note */}
          <div className="mt-3 pt-2.5 border-t border-brand-200/60 flex items-center justify-between text-[10px] text-pastel-textMuted">
            <span className="flex items-center gap-1">
              {data.repliedTo ? (
                <>
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Ice broken & conversation reignited!</span>
                </>
              ) : (
                <span className="italic text-pastel-textMuted">
                  Zero pressure: bot initiated, no awkwardness.
                </span>
              )}
            </span>
            <span className="text-stone-400 font-medium">Replaces on next cycle</span>
          </div>
        </div>
      </div>
    </div>
  );
};
