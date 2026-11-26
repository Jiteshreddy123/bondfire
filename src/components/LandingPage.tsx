import React, { useState } from 'react';
import {
  Flame,
  ArrowRight,
  Shield,
  Sparkles,
  MessageCircle,
  Clock,
  Heart,
  Users,
  CheckCircle2,
  RefreshCw,
  Coffee,
  Compass,
  Film
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
}

const SAMPLE_BRIDGES = [
  {
    category: "Shared Passion",
    personaA: "Arjun (Filter Kaapi & Sci-Fi)",
    personaB: "Ananya (Degree Coffee & Indie Music)",
    headline: "Quick question: Coffee addict or casual drinker?",
    summary: "Most people say they drink it for the taste, but really it is just morning survival.",
    question: "How many cups do you actually need in a day to function normally?",
    reply: "At least two cups, no question!",
    tag: "Coffee Culture"
  },
  {
    category: "Curiosity Bridge (Clash of Worlds)",
    personaA: "Arjun (Tech & Filter Kaapi)",
    personaB: "Rohan (Masala Chai & Himalayan Treks)",
    headline: "Chai or filter coffee?",
    summary: "People usually have a very strong side on this one.",
    question: "If you had to pick one for your everyday morning, which one are you choosing?",
    reply: "Strong ginger chai every single day!",
    tag: "The Big Debate"
  },
  {
    category: "Universal Dilemma",
    personaA: "Any Friend",
    personaB: "Old College Buddy",
    headline: "Best spot in town for quick food?",
    summary: "Everyone has that one small, reliable place they swear by when they don't want to cook.",
    question: "What is your go-to place when you just want good comfort food without overthinking?",
    reply: "A quiet local spot down the street",
    tag: "Comfort Food"
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp }) => {
  const [activeSampleIndex, setActiveSampleIndex] = useState(0);
  const sample = SAMPLE_BRIDGES[activeSampleIndex];

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-pastel-textMain flex flex-col font-['Plus_Jakarta_Sans',sans-serif] selection:bg-brand-100 selection:text-brand-900 overflow-x-hidden">
      {/* Navigation Header */}
      <nav className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between border-b border-pastel-border/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-amber-400 flex items-center justify-center shadow-soft">
            <Flame className="w-5 h-5 text-white animate-flame-pulse" />
          </div>
          <span className="font-['Outfit'] font-extrabold text-xl tracking-tight text-pastel-textMain">
            Bondfire
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onEnterApp}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-bold text-sm transition-all shadow-soft hover:shadow-medium active:scale-95"
          >
            <span>Open Chat App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-16 pb-20 max-w-5xl mx-auto text-center flex flex-col items-center">
        {/* Ambient Warm Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-200/40 rounded-full blur-3xl pointer-events-none -z-10" />

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder text-xs font-bold mb-6 shadow-xs animate-fade-in">
          <Flame className="w-3.5 h-3.5 text-brand-500" />
          <span>Keeping Connections Alive Without The Awkwardness</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-pastel-textMain font-['Outfit'] tracking-tight leading-[1.15] mb-6 max-w-4xl">
          Never let a good friendship fade just because nobody knows{' '}
          <span className="flame-text underline decoration-brand-300 decoration-wavy decoration-2">
            what to say.
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-pastel-textMuted max-w-2xl leading-relaxed mb-9">
          You haven't texted in months. You want to reach out, but reaching out out of nowhere feels weird.
          Bondfire's AI acts as a quiet mutual bridge—automatically dropping easy conversation starters into dormant chats so nobody feels the embarrassment of initiating.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3.5 mb-14">
          <button
            onClick={onEnterApp}
            className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-500 hover:from-brand-600 hover:to-amber-600 text-white font-bold text-base transition-all shadow-medium hover:shadow-peach-glow active:scale-95"
          >
            <span>Launch Web App</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#interactive-demo"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white hover:bg-stone-50 border border-pastel-border text-pastel-textMain font-semibold text-base transition shadow-soft text-center"
          >
            See Live Demo Below
          </a>
        </div>

        {/* Quick Trust Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl text-left">
          <div className="p-4 rounded-2xl bg-white/80 border border-pastel-border shadow-soft flex items-start gap-3">
            <Shield className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-pastel-textMain">100% Confidential</div>
              <div className="text-[11px] text-pastel-textMuted leading-normal">
                Your private traits are never visible to your friends.
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 border border-pastel-border shadow-soft flex items-start gap-3">
            <Clock className="w-5 h-5 text-brand-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-pastel-textMain">Inactivity-Aware</div>
              <div className="text-[11px] text-pastel-textMuted leading-normal">
                Only steps in when a chat is naturally quiet. Never interrupts.
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/80 border border-pastel-border shadow-soft flex items-start gap-3">
            <Heart className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-bold text-pastel-textMain">Zero Rejection Shame</div>
              <div className="text-[11px] text-pastel-textMuted leading-normal">
                The bot initiated, not you. If nobody replies, no one loses face.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Demonstration Section */}
      <section id="interactive-demo" className="px-6 py-16 bg-pastel-canvas/40 border-y border-pastel-border">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <div className="text-xs uppercase tracking-wider text-brand-600 font-bold mb-2">
              How Bondfire Breaks The Ice
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-pastel-textMain font-['Outfit']">
              The AI Bridge in Action
            </h2>
            <p className="text-xs sm:text-sm text-pastel-textMuted mt-1.5 max-w-md mx-auto">
              Select a scenario below to see how Bondfire naturally sparks conversation between friends.
            </p>

            {/* Scenario Switcher Tabs */}
            <div className="flex flex-wrap justify-center gap-2 mt-6">
              {SAMPLE_BRIDGES.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSampleIndex(idx)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
                    activeSampleIndex === idx
                      ? 'bg-brand-500 text-white shadow-soft'
                      : 'bg-white text-pastel-textMuted hover:text-pastel-textMain border border-pastel-border'
                  }`}
                >
                  {s.category}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Card Mockup */}
          <div className="bg-white rounded-3xl border border-pastel-border shadow-medium p-6 sm:p-8 max-w-2xl mx-auto">
            {/* Personas Header */}
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-pastel-border/60 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-pastel-textMuted font-medium">Friend A:</span>
                <span className="font-bold text-pastel-textMain">{sample.personaA}</span>
              </div>
              <div className="text-brand-500 font-extrabold">↔</div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-pastel-textMuted font-medium">Friend B:</span>
                <span className="font-bold text-pastel-textMain">{sample.personaB}</span>
              </div>
            </div>

            {/* Simulated Silence Notice */}
            <div className="text-center my-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pastel-canvas text-[11px] font-semibold text-pastel-textMuted border border-pastel-border">
                <Clock className="w-3 h-3 text-brand-500" />
                Chat quiet for 7 days • Bondfire automatically drops a bridge:
              </span>
            </div>

            {/* The Actual Icebreaker Prompt Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#FFFDF9] via-[#FFF9F3] to-[#FFF4EC] border border-brand-200 p-5 my-4 shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-pastel-peach text-pastel-peachText border border-pastel-peachBorder">
                  {sample.category}
                </span>
                <span className="text-[11px] text-pastel-textLight">Automatic Cadence</span>
              </div>

              <h4 className="text-base font-bold text-pastel-textMain mb-1.5">
                {sample.headline}
              </h4>
              <p className="text-xs text-stone-700 leading-relaxed bg-white/90 p-3 rounded-xl border border-stone-200/60 mb-3">
                {sample.summary}
              </p>

              <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/90 rounded-xl p-3 mb-3">
                <div className="text-[10px] uppercase tracking-wider text-amber-800 font-bold mb-0.5">
                  Conversation Starter
                </div>
                <div className="text-sm font-semibold text-amber-950 italic">
                  "{sample.question}"
                </div>
              </div>

              {/* Sample Quick Reply */}
              <div className="text-xs text-pastel-textMuted font-semibold mb-1.5">
                Either friend can tap to respond:
              </div>
              <div className="inline-block px-3.5 py-1.5 rounded-xl bg-brand-500 text-white text-xs font-semibold shadow-xs">
                "{sample.reply}"
              </div>
            </div>

            {/* Conversation Reignited Result */}
            <div className="pt-3 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-bold bg-pastel-sage px-3.5 py-1.5 rounded-full border border-pastel-sageBorder">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Conversation effortlessly restarted. Nobody had to feel awkward!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Core Problem & Solution Grid */}
      <section className="px-6 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-14">
          <div className="text-xs uppercase tracking-wider text-brand-600 font-bold mb-2">
            Why We Built Bondfire
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-pastel-textMain font-['Outfit']">
            Normal messaging apps make reconnecting terrifying.
          </h2>
          <p className="text-sm sm:text-base text-pastel-textMuted mt-2 max-w-xl mx-auto">
            Relationships don't end because people fall out. They fade because of simple inertia.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional Way */}
          <div className="p-6 sm:p-7 rounded-3xl bg-white border border-red-200/70 shadow-soft relative overflow-hidden">
            <div className="text-xs font-bold text-red-600 uppercase tracking-wider mb-2">
              The Old WhatsApp / iMessage Way
            </div>
            <h3 className="text-lg font-bold text-pastel-textMain mb-3">
              "It's been 5 months... will I look weird if I text now?"
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-pastel-textMuted leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold shrink-0">✕</span>
                <span>You overthink what to say: "Hey what's up" feels boring, but a life update feels intense.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold shrink-0">✕</span>
                <span>Fear of being left on read or looking desperate makes you put it off indefinitely.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold shrink-0">✕</span>
                <span>Eventually, years pass, and an amazing friendship is completely lost.</span>
              </li>
            </ul>
          </div>

          {/* The Bondfire Way */}
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-white to-amber-50/60 border-2 border-brand-300 shadow-medium relative overflow-hidden">
            <div className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-2">
              The Bondfire Experience
            </div>
            <h3 className="text-lg font-bold text-pastel-textMain mb-3">
              "Neither of us had to initiate. The bot gave us an easy reason to talk."
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-stone-700 leading-relaxed">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>AI monitors dormancy based on your agreed cadence (e.g. Every 7 days).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>Drops a tailored, natural question that both of you genuinely find easy to reply to.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>If either person taps reply, chat flows. If busy, the prompt updates next cycle with zero guilt.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="px-6 py-16 text-center max-w-4xl mx-auto mb-12">
        <div className="rounded-3xl bg-gradient-to-br from-brand-500 to-amber-500 text-white p-8 sm:p-12 shadow-peach-glow relative overflow-hidden">
          <div className="relative z-10 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-4">
              <Flame className="w-6 h-6 text-white animate-flame-pulse" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold font-['Outfit'] mb-3">
              Keep your inner circle close.
            </h2>
            <p className="text-sm sm:text-base text-amber-100 leading-relaxed mb-8">
              Try the live demo right now with pre-seeded friends, secret characteristics, and real-time AI bridges.
            </p>
            <button
              onClick={onEnterApp}
              className="px-8 py-3.5 rounded-2xl bg-white hover:bg-stone-50 text-brand-700 font-extrabold text-base transition-all shadow-medium active:scale-95 inline-flex items-center gap-2"
            >
              <span>Launch Bondfire App</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="mt-auto py-6 border-t border-pastel-border/60 text-center text-xs text-pastel-textMuted">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Flame className="w-3.5 h-3.5 text-brand-500" />
          <span className="font-bold text-pastel-textMain">Bondfire</span>
          <span>— Keeping connections alive without the awkwardness & embarrassment</span>
        </div>
        <div>Built for real friendships. 100% confidential & shame-free.</div>
      </footer>
    </div>
  );
};
