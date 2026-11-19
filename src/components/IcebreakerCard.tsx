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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-500/20 text-brand-400 border border-brand-500/30">
            <Flame className="w-3.5 h-3.5 text-brand-500" />
            Shared Passion
          </span>
        );
      case 'bridge':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            Curiosity Bridge (Option B)
          </span>
        );
      case 'universal':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
            <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
            Universal Dilemma (Option C)
          </span>
        );
    }
  };

  return (
    <div className="w-full my-6 flex flex-col items-center">
      {/* Decorative center divider */}
      <div className="flex items-center gap-3 w-full max-w-lg mb-2">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-brand-500/30" />
        <div className="flex items-center gap-1.5 text-xs text-brand-400 font-medium px-2 py-0.5 rounded-full bg-brand-950/60 border border-brand-500/20">
          <Flame className="w-3 h-3 text-brand-500 animate-pulse" />
          Bondfire AI Mediator
        </div>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-brand-500/30" />
      </div>

      {/* Main Ember Glow Card */}
      <div className="w-full max-w-lg relative group">
        <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-500 to-amber-600 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500" />
        <div className="relative rounded-2xl bg-gradient-to-b from-[#182030] to-[#121622] border border-brand-500/30 p-5 shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {getCategoryBadge()}
              {data.replaced && (
                <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full">
                  <RefreshCw className="w-3 h-3" />
                  Refreshed prompt
                </span>
              )}
            </div>
            <span className="text-[11px] text-slate-500 font-medium">{formattedTime}</span>
          </div>

          {/* Headline */}
          <h3 className="text-base sm:text-lg font-bold text-slate-100 mb-2 leading-snug">
            {data.headline}
          </h3>

          {/* Summary / Trending Fact */}
          <p className="text-xs sm:text-sm text-slate-300 mb-4 leading-relaxed bg-black/20 p-3 rounded-xl border border-white/5">
            {data.summary}
          </p>

          {/* Question / Icebreaker */}
          <div className="bg-brand-950/40 border border-brand-500/20 rounded-xl p-3.5 mb-4">
            <div className="text-[11px] uppercase tracking-wider text-brand-400 font-semibold mb-1 flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" />
              Conversation Starter
            </div>
            <p className="text-sm font-medium text-amber-100 italic">
              "{data.question}"
            </p>
          </div>

          {/* Tags */}
          {data.tags && data.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {data.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-[10px] uppercase tracking-wider text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded-md border border-slate-700/50"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Quick Reaction Pills */}
          <div>
            <div className="text-[11px] text-slate-400 font-medium mb-2">
              Tap a quick response to break the ice:
            </div>
            <div className="flex flex-wrap gap-2">
              {data.suggestedReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectReply(reply)}
                  className="text-xs bg-slate-800/90 hover:bg-brand-600 hover:text-white text-slate-200 px-3 py-1.5 rounded-lg border border-slate-700 hover:border-brand-500 transition-all duration-200 text-left font-medium active:scale-95"
                >
                  "{reply}"
                </button>
              ))}
            </div>
          </div>

          {/* Status footer */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              {data.repliedTo ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300 font-medium">Ice broken & conversation reignited!</span>
                </>
              ) : (
                <span className="italic text-slate-400">
                  Zero pressure: bot initiated, no awkwardness.
                </span>
              )}
            </span>
            <span className="text-slate-500">Auto-replacing on next cycle if untouched</span>
          </div>
        </div>
      </div>
    </div>
  );
};
