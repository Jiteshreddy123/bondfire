import React from 'react';
import { Sparkles, MessageCircle, HelpCircle, CheckCircle2, RefreshCw, Coffee } from 'lucide-react';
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
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
            <Coffee className="w-3.5 h-3.5" />
            Shared Spark
          </span>
        );
      case 'bridge':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-pastel-lavender text-pastel-lavenderText border border-pastel-lavenderBorder">
            <Sparkles className="w-3.5 h-3.5" />
            Fun Mix
          </span>
        );
      case 'universal':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-pastel-sky text-pastel-skyText border border-pastel-skyBorder">
            <HelpCircle className="w-3.5 h-3.5" />
            Easy Thought
          </span>
        );
    }
  };

  return (
    <div className="w-full my-4 flex flex-col items-center animate-pop-in">
      <div className="flex items-center gap-2.5 w-full max-w-lg mb-2">
        <div className="h-px flex-1 bg-pastel-border" />
        <div className="flex items-center gap-1.5 text-[11px] text-pastel-peachText font-bold px-3 py-0.5 rounded-full bg-pastel-peach/60 border border-pastel-peachBorder">
          <span>✨ Little Nudge</span>
        </div>
        <div className="h-px flex-1 bg-pastel-border" />
      </div>

      <div className="w-full max-w-lg">
        <div className="rounded-3xl bg-[#FFFDF9] border border-pastel-peachBorder p-4 sm:p-5 shadow-soft transition-all duration-300 hover:shadow-medium">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {getCategoryBadge()}
              {data.replaced && (
                <span className="inline-flex items-center gap-1 text-[11px] text-pastel-textMuted bg-pastel-canvas px-2.5 py-0.5 rounded-full border border-pastel-border">
                  <RefreshCw className="w-3 h-3 text-brand-500" />
                  Fresh one
                </span>
              )}
            </div>
            <span className="text-xs text-pastel-textLight font-medium">{formattedTime}</span>
          </div>

          <h3 className="font-['Fraunces'] text-base sm:text-lg font-bold text-pastel-textMain mb-2 leading-snug">
            {data.headline}
          </h3>

          <p className="text-xs sm:text-sm text-pastel-textMuted mb-3.5 leading-relaxed bg-pastel-bg/80 p-3 rounded-2xl border border-pastel-borderLight">
            {data.summary}
          </p>

          <div className="bg-pastel-honey/60 border border-pastel-honeyBorder rounded-2xl p-3.5 mb-3.5">
            <div className="text-[11px] uppercase tracking-wider text-pastel-honeyText font-bold mb-1 flex items-center gap-1">
              <MessageCircle className="w-3.5 h-3.5" />
              Jump right in
            </div>
            <p className="text-sm sm:text-base font-bold text-pastel-textMain leading-relaxed">
              "{data.question}"
            </p>
          </div>

          <div>
            <div className="text-xs text-pastel-textMuted font-semibold mb-2">
              Tap one to reply easily:
            </div>
            <div className="flex flex-wrap gap-2">
              {data.suggestedReplies.map((reply, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectReply(reply)}
                  className="text-xs sm:text-sm bg-white hover:bg-brand-500 hover:text-white text-pastel-textMain px-3.5 py-2 rounded-2xl border border-pastel-border hover:border-brand-500 transition-all duration-150 text-left font-medium shadow-xs active:scale-95"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3.5 pt-3 border-t border-pastel-borderLight flex items-center justify-between text-xs text-pastel-textMuted">
            <span className="flex items-center gap-1.5">
              {data.repliedTo ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-pastel-sageText font-bold">Ice broken — chat away! 🎉</span>
                </>
              ) : (
                <span>Zero pressure — answer whenever you feel like it</span>
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
