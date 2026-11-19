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

// Built-in intelligent curation library for zero-setup instant demo
const CURATED_SHARED_TOPICS = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee/i.test(x)) && c2.some(x => /coffee/i.test(x))),
    headline: "☕ The 2026 Slow-Extraction Revolution",
    summary: "New research from baristas in Zurich suggests that ultra-low temperature pour-overs actually extract sweeter aromatic aldehydes without the bitter chlorogenic acids.",
    question: "Are you more of a fruit-forward light roast fan, or do you still crave that deep chocolatey body in the morning?",
    category: "shared",
    tags: ["Specialty Coffee", "Brewing Science"],
    suggestedReplies: [
      "Definitely light roast with bright floral notes!",
      "I need bold, chocolatey espresso to survive",
      "I tried cold drip recently and it changed my mind"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /synthwave|lo-fi|music/i.test(x)) && c2.some(x => /synthwave|lo-fi|music/i.test(x))),
    headline: "🎧 The 2 AM Lo-Fi Nostalgia Mystery",
    summary: "Neuromusicologists discovered that low-fidelity tape hiss and vinyl crackle activate parasympathetic calm in the brain faster than pure silence.",
    question: "Do you have a go-to record or soundscape you put on when you want the rest of the world to just fade out?",
    category: "shared",
    tags: ["Synthwave", "Soundscapes"],
    suggestedReplies: [
      "Endless chillwave playlists while working",
      "Japanese 80s city pop when it's raining",
      "Game soundtracks like Hyper Light Drifter"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cinema|sci-fi|film/i.test(x)) && c2.some(x => /cinema|sci-fi|film/i.test(x))),
    headline: "🎬 Practical Effects vs. Generative VFX in Modern Cinema",
    summary: "Filmmakers are staging a massive comeback for physical miniature sets, noting that actors react with 40% more micro-expressions when lighting is real.",
    question: "What's the one movie scene that blew your mind simply because you knew they built it for real without green screens?",
    category: "shared",
    tags: ["Cinema", "Sci-Fi Film"],
    suggestedReplies: [
      "The rotating hallway in Inception",
      "Blade Runner 2049's miniature city sets",
      "Interstellar's black hole visual physics"
    ]
  }
];

// Option B: Disjoint bridging (introducing one person's world to the other)
const CURATED_BRIDGES = [
  {
    matcher: (c1, c2) => (c1.some(x => /tech|coffee|code/i.test(x)) && c2.some(x => /bread|baking|gardening|history/i.test(x))),
    headline: "🍞 Did You Know Fermentation is Basically Slow-Motion Debugging?",
    summary: "Wild yeast sourdough and complex system design both depend on unseen micro-variables—hydration, ambient temperature, and patience. One small change shifts the entire outcome.",
    question: "If you had to master one old-world, hands-on craft with zero screens allowed, what would you pick?",
    category: "bridge",
    tags: ["Cross-Pollination", "Craft & Science"],
    suggestedReplies: [
      "Sourdough or wood carving for sure",
      "Restoring vintage watches or mechanics",
      "Ceramics or building analog synthesizers"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /history|roman/i.test(x)) && c2.some(x => /tech|game/i.test(x))),
    headline: "🏛️ Ancient Concrete Just Stunned Modern Engineers Again",
    summary: "Scientists confirmed that Roman seawalls used quicklime 'lime clasts' that self-heal micro-cracks whenever seawater touches them. It's essentially self-repairing architecture.",
    question: "What ancient civilization or era would you visit for 24 hours if you had guaranteed return tickets?",
    category: "bridge",
    tags: ["Ancient Engineering", "History Bridge"],
    suggestedReplies: [
      "Rome at the height of the Pax Romana",
      "Alexandria and its legendary library",
      "Kyoto during the Edo period"
    ]
  }
];

// Option C: Universal dilemmas & deep conversational curiosities
const UNIVERSAL_DILEMMAS = [
  {
    headline: "⏳ The 10-Year Time Capsule Dilemma",
    summary: "If you were asked to bury a single physical, non-digital object that summarizes your life and mind over the past decade, what item would make the cut?",
    question: "What's one tangible souvenir, tool, or object you own that carries the most memories?",
    category: "universal",
    tags: ["Life Reflection", "Memory"],
    suggestedReplies: [
      "An old worn-out notebook full of sketches and ideas",
      "A concert ticket or train pass from a spontaneous trip",
      "My favorite coffee grinder that survived 4 moves"
    ]
  },
  {
    headline: "🚀 The Interstellar Message Problem",
    summary: "Astronomers recently simulated what humanity should transmit if we ever detect an extraterrestrial signal: mathematical equations, music, or a simple greeting?",
    question: "If you had to pick one human song to send out into deep space to represent what being alive feels like, what track is playing?",
    category: "universal",
    tags: ["Hypothetical", "Music & Wonder"],
    suggestedReplies: [
      "Something acoustic and raw like Nick Drake",
      "A massive orchestral symphony like Beethoven's 9th",
      "Ambient electronic beats like Brian Eno"
    ]
  },
  {
    headline: "🗺️ The Spontaneous Weekend Escapade",
    summary: "Psychologists found that the most restorative weekends are often the ones with zero advance itineraries—just a train ticket in an unfamiliar direction.",
    question: "What was the most unplanned, spontaneous day or trip you ever took that turned out unforgettable?",
    category: "universal",
    tags: ["Wanderlust", "Spontaneity"],
    suggestedReplies: [
      "Missed a train and spent the day in a cozy mountain village",
      "Drove out to the coast at 3 AM just to catch sunrise",
      "Walked 15 miles across a city with no phone navigation"
    ]
  }
];

/**
 * Generate a personalized icebreaker using Gemini AI or fallback synthesis
 */
export async function generateIcebreaker({ userA, userB, chatHistory = [], forceCategory = null }) {
  const charsA = userA.characteristics || [];
  const charsB = userB.characteristics || [];

  // Try real Gemini AI if API key is present
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
You are Bondfire AI, a warm, observant, and respectful conversation bridge.
Your mission: Help two friends reconnect gently without awkwardness or pressure.

User A's private traits (DO NOT EXPOSE DIRECTLY):
${charsA.map(c => '- ' + c).join('\n')}

User B's private traits (DO NOT EXPOSE DIRECTLY):
${charsB.map(c => '- ' + c).join('\n')}

Recent chat history (if any):
${chatHistory.slice(-4).map(m => `${m.senderId}: ${m.content}`).join('\n') || 'None'}

Goal:
1. Determine if they have strong overlapping interests.
2. If YES: Find a fascinating recent trend, curious insight, or fact that intersects their mutual passion.
3. If NO (disjoint interests):
   - Option B: Create a bridge by gently introducing an intriguing angle from one person's world to the other, or
   - Option C: Pose a fun, thought-provoking universal dilemma.
4. Craft an easy, low-pressure question that makes it effortless for either person to chime in.

Respond ONLY with valid JSON in this exact structure:
{
  "headline": "Short emoji-prefixed catchy headline",
  "summary": "1-2 sentences of interesting fact, trending development, or curious thought",
  "question": "A friendly, open-ended question that sparks natural dialogue",
  "category": "shared" | "bridge" | "universal",
  "tags": ["Tag1", "Tag2"],
  "suggestedReplies": ["Quick reply 1", "Quick reply 2", "Quick reply 3"]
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
        tags: parsed.tags || ['Bondfire AI'],
        suggestedReplies: parsed.suggestedReplies || [
          "That's so fascinating!",
          "I actually have a strong opinion on this!",
          "Tell me more!"
        ],
        replaced: false,
        repliedTo: false
      };
    } catch (err) {
      console.warn('Gemini API call failed, using intelligent built-in synthesizer:', err.message);
    }
  }

  // Fallback Intelligent Synthesizer (Option B, C & Shared detection)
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
