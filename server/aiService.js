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

// Built-in intelligent curation library: short, natural, human & clean (no emoji clutter)
const CURATED_SHARED_TOPICS = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi/i.test(x)) && c2.some(x => /coffee|kaapi/i.test(x))),
    headline: "Quick question: Coffee addict or casual drinker?",
    summary: "Most people say they drink it for the taste, but really it is just morning survival.",
    question: "How many cups do you actually need in a day to function normally?",
    category: "shared",
    tags: ["Coffee", "Daily Routine"],
    suggestedReplies: [
      "At least two cups, no question",
      "Just one strong morning cup is enough",
      "I can survive without it honestly"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /music|coke studio|rahman|song/i.test(x)) && c2.some(x => /music|coke studio|rahman|song/i.test(x))),
    headline: "What is currently on repeat for you?",
    summary: "Everyone has that one song they keep replaying until they get completely tired of it.",
    question: "What track or artist have you been listening to the most this week?",
    category: "shared",
    tags: ["Music", "Current Favorites"],
    suggestedReplies: [
      "Mostly acoustic indie tracks",
      "Old Rahman melodies on loop",
      "Whatever random playlist Spotify throws at me"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cinema|film|movie/i.test(x)) && c2.some(x => /cinema|film|movie/i.test(x))),
    headline: "Watched anything good lately?",
    summary: "Finding something genuinely worth watching these days takes longer than actually watching it.",
    question: "Seen any movie or show recently that was actually worth your time?",
    category: "shared",
    tags: ["Movies", "Watchlist"],
    suggestedReplies: [
      "Rewatched an old comfort favorite",
      "Found a solid thriller recently",
      "Nothing long, just random videos lately"
    ]
  }
];

// Option B: Disjoint bridging (natural, short curiosity bridge)
const CURATED_BRIDGES = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi|tech/i.test(x)) && c2.some(x => /chai|tea|trek|cricket/i.test(x))),
    headline: "Chai or filter coffee?",
    summary: "People usually have a very strong side on this one.",
    question: "If you had to pick one for your everyday morning, which one are you choosing?",
    category: "bridge",
    tags: ["Chai vs Coffee", "Preferences"],
    suggestedReplies: [
      "Strong ginger chai every single day",
      "Proper filter coffee, nothing else comes close",
      "Honestly fine with either"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cricket|ipl/i.test(x)) && c2.some(x => /tech|board game|strategy/i.test(x))),
    headline: "Do you follow matches closely or just check scores?",
    summary: "Some people watch every single ball, while others just check the score in the last few overs.",
    question: "Are you glued to the screen during close games, or do you just check updates occasionally?",
    category: "bridge",
    tags: ["Sports", "Watch Habits"],
    suggestedReplies: [
      "I watch the whole game if it is a close match",
      "Just check the final overs usually",
      "Only watch when friends are around"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /trek|himalaya/i.test(x)) && c2.some(x => /tech|work|indoor/i.test(x))),
    headline: "Weekend plans: Out exploring or staying home?",
    summary: "Some weekends you want to get out of the city, and other weekends you just want zero plans.",
    question: "How do your ideal weekends usually look—heading out or staying in and resting?",
    category: "bridge",
    tags: ["Weekends", "Downtime"],
    suggestedReplies: [
      "Staying home and catching up on sleep",
      "Heading out for a drive or meeting friends",
      "Usually a mix of both"
    ]
  }
];

// Option C: Universal dilemmas & natural conversations
const UNIVERSAL_DILEMMAS = [
  {
    headline: "Best spot in town for quick food?",
    summary: "Everyone has that one small, reliable place they swear by when they don't want to cook.",
    question: "What is your go-to place when you just want good comfort food without overthinking?",
    category: "universal",
    tags: ["Food", "Local Spots"],
    suggestedReplies: [
      "A quiet local spot down the street",
      "A regular cafe nearby",
      "Whatever gets delivered fastest"
    ]
  },
  {
    headline: "Spontaneous trips vs planned itineraries?",
    summary: "Some people plan every hour of a trip, and others just book a ticket and figure it out on arrival.",
    question: "Which travel style do you lean towards more—planned or completely spontaneous?",
    category: "universal",
    tags: ["Travel", "Habits"],
    suggestedReplies: [
      "Spontaneous, best things happen unplanned",
      "Need a basic plan so there is no stress",
      "As long as the stay is good, anything works"
    ]
  },
  {
    headline: "Old friends catch-up",
    summary: "It is funny how you can not talk to someone for months, but when you do, it feels like no time passed.",
    question: "How has your week been going so far? Busy or manageable?",
    category: "universal",
    tags: ["Catch Up", "Life Update"],
    suggestedReplies: [
      "Pretty hectic with work lately",
      "Fairly relaxed this week actually",
      "Just moving along, the usual routine"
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
You are Bondfire AI, a natural, low-pressure conversation starter between two friends.
STRICT STYLE GUIDELINES:
- Keep the text SHORT, SIMPLE, and NATURAL.
- Do NOT use multiple emojis. Avoid emoji spam completely (0 to max 1 simple emoji).
- Speak like a normal, down-to-earth human friend—warm, simple English, no essay writing, no forced jokes.
- Headline should be 1 short sentence or question (under 8 words).
- Summary should be 1 brief natural sentence.
- Question should be 1 easy, direct question that is simple to answer.

User A's private traits:
${charsA.map(c => '- ' + c).join('\n')}

User B's private traits:
${charsB.map(c => '- ' + c).join('\n')}

Recent chat:
${chatHistory.slice(-4).map(m => `${m.senderId}: ${m.content}`).join('\n') || 'None'}

Respond ONLY with valid JSON in this exact structure:
{
  "headline": "Short clean headline without emoji spam",
  "summary": "1 brief natural sentence",
  "question": "1 simple, easy question",
  "category": "shared" | "bridge" | "universal",
  "tags": ["Tag1", "Tag2"],
  "suggestedReplies": ["Short reply 1", "Short reply 2", "Short reply 3"]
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
        tags: parsed.tags || ['Bondfire'],
        suggestedReplies: parsed.suggestedReplies || [
          "Pretty much agree with that",
          "A bit different for me actually",
          "Tell me your take on it"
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
