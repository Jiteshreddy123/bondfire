import { GoogleGenerativeAI } from '@google/generative-ai';
import { v4 as uuidv4 } from 'uuid';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
let genAI = null;
if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch (err) {
    console.warn('Could not initialize GoogleGenerativeAI with key:', err.message);
  }
}

// Built-in intelligent curation library with simple, human, witty & playful Indian banter
const CURATED_SHARED_TOPICS = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi/i.test(x)) && c2.some(x => /coffee|kaapi/i.test(x))),
    headline: "☕ Honest confession: Are we coffee snobs or just caffeine addicts?",
    summary: "People pretend they drink fancy coffee for the 'subtle nutty aroma'. Be real: we just need it so we don't accidentally bite someone's head off before 10 AM.",
    question: "Be totally honest: on a scale of 1 to 'don't even look in my direction', how badly do you need your first cup to act like a normal human?",
    category: "shared",
    tags: ["Coffee Addicts", "Daily Survival"],
    suggestedReplies: [
      "I run on 10% blood and 90% caffeine honestly 😂",
      "I pretend to be classy, but I just need the morning kick!",
      "If anyone talks to me before my coffee, it's over for them."
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /music|coke studio|rahman|song/i.test(x)) && c2.some(x => /music|coke studio|rahman|song/i.test(x))),
    headline: "🎧 Time to expose your guilty music playlist",
    summary: "Everyone shows off a fancy, intellectual Spotify Wrapped to friends. But we all know what actually plays at 2 AM when nobody's watching.",
    question: "What's that one embarrassing or cheesy song you secretly love and blast in your room when you're alone?",
    category: "shared",
    tags: ["Guilty Pleasures", "Midnight Tunes"],
    suggestedReplies: [
      "Crying to 90s Bollywood sad songs at 2 AM, no regrets!",
      "Cheesy pop and item songs with terrible lyrics 😂",
      "Singing A.R. Rahman completely off-key in the shower"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cinema|film|movie/i.test(x)) && c2.some(x => /cinema|film|movie/i.test(x))),
    headline: "🎬 The 'just one episode' lie we tell ourselves",
    summary: "It starts with 'I'll sleep early today by 11 PM', and then suddenly it's 3:45 AM, you're deep into random movie trailers, and you have work in 4 hours.",
    question: "What's the absolute trashiest or most ridiculous movie that you secretly love and will defend with your life?",
    category: "shared",
    tags: ["Late Night Cinema", "No Regrets"],
    suggestedReplies: [
      "Any mindless action movie where physics doesn't exist!",
      "Cheesy romance movies that make zero sense haha",
      "I rewatch the same 3 comfort movies every single year"
    ]
  }
];

// Option B: Disjoint bridging (friendly teasing & playful clash of worlds)
const CURATED_BRIDGES = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi|tech/i.test(x)) && c2.some(x => /chai|tea|trek|cricket/i.test(x))),
    headline: "☕ vs 🫖 The ultimate friendship test: Kadak Chai or Frothy Kaapi?",
    summary: "Wars have started over smaller things. Chai people say coffee is bitter burnt water; kaapi purists say tea is just hot sugary milk with leaves.",
    question: "If you're at a chilly roadside tapri at 6 AM, which one are you ordering without hesitation?",
    category: "bridge",
    tags: ["Chai vs Kaapi", "The Big Debate"],
    suggestedReplies: [
      "Cutting chai with extra adrak, don't even play with me!",
      "Steel-tumbler filter kaapi or I'm walking away.",
      "Honestly? Whichever one comes with hot samosas first 😂"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cricket|ipl/i.test(x)) && c2.some(x => /tech|board game|strategy/i.test(x))),
    headline: "🏏 The armchair cricket expert syndrome",
    summary: "Sitting on the couch in boxers with a bowl of chips, screaming at international athletes: 'Arre what a terrible shot, I would have smashed that for six!'",
    question: "When a close match is in the last over, are you the calm watcher or the person screaming at the TV screen?",
    category: "bridge",
    tags: ["Cricket Fever", "Match Day Chaos"],
    suggestedReplies: [
      "I scream so loud my neighbors think an emergency happened!",
      "Full silent tension, holding my breath the whole over",
      "I'm just there for the snacks and the memes afterwards 😂"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /trek|himalaya/i.test(x)) && c2.some(x => /tech|work|indoor/i.test(x))),
    headline: "🏔️ Sunday dilemma: Climb a mountain or become a blanket burrito?",
    summary: "Some wild humans wake up at 5 AM on a Sunday to hike uphill in the cold. Normal people consider walking from bed to the fridge an extreme sport.",
    question: "Be honest: what does your dream Sunday look like—outdoors exploring, or rotting in bed watching videos?",
    category: "bridge",
    tags: ["Sunday Vibes", "Burrito Mode"],
    suggestedReplies: [
      "Blanket burrito all day with zero human contact please!",
      "I actually get restless if I don't go outside for a drive/trek",
      "I make ambitious plans to be active, then sleep till 1 PM 😴"
    ]
  }
];

// Option C: Universal dilemmas & funny nostalgic memories
const UNIVERSAL_DILEMMAS = [
  {
    headline: "🚂 The classic sleeper class train drama",
    summary: "There's always that one uncle on the lower berth who falls asleep at 7:30 PM and snores like a tractor, and that one family that opens 6 tiffins of parathas at 9 PM.",
    question: "What's the funniest, most chaotic, or most random thing that ever happened to you on a train journey?",
    category: "universal",
    tags: ["Train Memories", "Desi Chaos"],
    suggestedReplies: [
      "Some uncle stole my lower berth and pretended to be asleep!",
      "A complete stranger fed me snacks and told me their life story",
      "Woke up in panic thinking I missed my station at 4 AM 😂"
    ]
  },
  {
    headline: "🌧️ The sudden monsoon craving trap",
    summary: "It starts raining for five minutes, and suddenly everyone in the house is possessed by the urge to eat hot pakodas and drink chai.",
    question: "When it suddenly pours outside in the evening, what's your go-to cheat food that you cannot resist?",
    category: "universal",
    tags: ["Rainy Day Cravings", "Comfort Food"],
    suggestedReplies: [
      "Piping hot onion pakodas with spicy chutney!",
      "A steaming plate of Maggi with extra cheese and chilli",
      "Samosas from the corner shop and a big cup of chai"
    ]
  },
  {
    headline: "🤫 The dumb stuff we used to do that still makes us laugh",
    summary: "True friendship is basically looking back at all the terrible decisions, bad hair phases, and chaotic lies we told back in school or college and laughing till our stomachs hurt.",
    question: "What's one stupid, chaotic thing you did years ago that you would totally do again for the fun of it?",
    category: "universal",
    tags: ["Old Shenanigans", "No Regrets"],
    suggestedReplies: [
      "Sneaking out late at night with friends for roadside food",
      "A ridiculously bad excuse we gave a teacher that actually worked!",
      "Buying something completely useless just because it looked cool"
    ]
  }
];

/**
 * Generate a personalized icebreaker using Gemini AI or fallback synthesis
 */
export async function generateIcebreaker({ userA, userB, chatHistory = [] }) {
  const charsA = userA.characteristics || [];
  const charsB = userB.characteristics || [];

  // Try real Gemini AI if API key is present
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
You are Bondfire AI, a funny, warm, relatable mutual friend breaking the silence between two Indian friends.
IMPORTANT VOICE & TONE GUIDELINES:
- Use simple, everyday, human English. NO robotic jargon, NO university-essay phrasing.
- Be playful, witty, and slightly cheeky ("a little naughty banter"). Friendly teasing is encouraged!
- Keep it lighthearted and genuinely fun—like friends chatting over chai or a casual WhatsApp banter.
- Zero pressure: the goal is to make both people smile, chuckle, and reply in 5 seconds.

User A's private traits (keep confidential):
${charsA.map(c => '- ' + c).join('\n')}

User B's private traits (keep confidential):
${charsB.map(c => '- ' + c).join('\n')}

Recent chat history:
${chatHistory.slice(-4).map(m => `${m.senderId}: ${m.content}`).join('\n') || 'None'}

Rules:
1. If they have shared interests: find a fun, cheeky, relatable take (e.g. coffee addiction, late-night movie bingeing, music guilty pleasures).
2. If disjoint (Option B): playful clash of worlds (chai vs coffee, bed burrito vs gym/trekking, sports fanatic vs chilled-out).
3. Universal (Option C): funny Indian nostalgia (train journeys, rain cravings, dumb college memories).

Respond ONLY with valid JSON in this exact structure:
{
  "headline": "Short emoji-prefixed catchy & cheeky headline",
  "summary": "1-2 short, funny, relatable sentences that sound like a witty human friend talking",
  "question": "A simple, teasing, or funny question that's impossible not to answer",
  "category": "shared" | "bridge" | "universal",
  "tags": ["Tag1", "Tag2"],
  "suggestedReplies": ["Cheeky reply 1", "Funny reply 2", "Relatable reply 3"]
}
`;
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned);

      return {
        id: 'ice_' + uuidv4().slice(0, 8),
        headline: parsed.headline,
        summary: parsed.summary,
        question: parsed.question,
        category: parsed.category || 'shared',
        tags: parsed.tags || ['Bondfire Banter'],
        suggestedReplies: parsed.suggestedReplies || [
          "Haha so accurate!",
          "I feel personally attacked by this 😂",
          "Can't even argue with that!"
        ],
        replaced: false,
        repliedTo: false
      };
    } catch (err) {
      console.warn('Gemini API call failed, using intelligent built-in synthesizer:', err.message);
    }
  }

  // Fallback Intelligent Synthesizer
  let chosen = null;

  // 1. Look for shared match
  for (const topic of CURATED_SHARED_TOPICS) {
    if (topic.matcher(charsA, charsB) || topic.matcher(charsB, charsA)) {
      chosen = topic;
      break;
    }
  }

  // 2. Look for bridge match (Option B)
  if (!chosen) {
    for (const bridge of CURATED_BRIDGES) {
      if (bridge.matcher(charsA, charsB) || bridge.matcher(charsB, charsA)) {
        chosen = bridge;
        break;
      }
    }
  }

  // 3. Fallback to Option C (Universal Dilemma)
  if (!chosen) {
    const randomIndex = Math.floor(Math.random() * UNIVERSAL_DILEMMAS.length);
    chosen = UNIVERSAL_DILEMMAS[randomIndex];
  }

  return {
    id: 'ice_' + uuidv4().slice(0, 8),
    headline: chosen.headline,
    summary: chosen.summary,
    question: chosen.question,
    category: chosen.category,
    tags: chosen.tags,
    suggestedReplies: chosen.suggestedReplies,
    replaced: false,
    repliedTo: false
  };
}
