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

const CURATED_SHARED_TOPICS = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi|chai|tea/i.test(x)) && c2.some(x => /coffee|kaapi|chai|tea/i.test(x))),
    headline: "Morning fuel check ☕",
    summary: "Half of us say we drink it for the taste, the other half just need it to look awake.",
    question: "How many cups does your day actually run on?",
    category: "shared",
    tags: ["Coffee & Chai", "Morning"],
    suggestedReplies: [
      "Two strong cups minimum ☕",
      "Just one good morning cup",
      "Honestly switching between chai and coffee"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /music|song|playlist|indie|rahman/i.test(x)) && c2.some(x => /music|song|playlist|indie|rahman/i.test(x))),
    headline: "What's been on repeat lately? 🎧",
    summary: "Everyone gets stuck on one track for a whole week until they overplay it.",
    question: "Which song or artist has been carrying your week?",
    category: "shared",
    tags: ["Music", "On Repeat"],
    suggestedReplies: [
      "Old nostalgic tracks on loop",
      "Chill indie acoustic stuff 🎶",
      "Whatever upbeat mix helps me focus"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cinema|film|movie|show|series/i.test(x)) && c2.some(x => /cinema|film|movie|show|series/i.test(x))),
    headline: "Worth-it watch lately? 🎬",
    summary: "Scrolling for 30 minutes to pick a movie is basically a full-time hobby now.",
    question: "Seen anything recently you'd genuinely recommend?",
    category: "shared",
    tags: ["Movies", "Watchlist"],
    suggestedReplies: [
      "Rewatched an old comfort movie",
      "Found a really gripping thriller recently",
      "Mostly short clips and comfort shows lately"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /tech|startup|build|code|growth|design/i.test(x)) && c2.some(x => /tech|startup|build|code|growth|design/i.test(x))),
    headline: "What's keeping your brain busy? 💡",
    summary: "Between side ideas and daily work, there is always one rabbit hole calling our name.",
    question: "Working on anything fun or learning something new right now?",
    category: "shared",
    tags: ["Building", "Ideas"],
    suggestedReplies: [
      "Tinkering with a small side project 🛠️",
      "Deep in work, trying to ship cleanly",
      "Taking a breather before starting the next thing"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /food|cook|bake|biryani|street/i.test(x)) && c2.some(x => /food|cook|bake|biryani|street/i.test(x))),
    headline: "Comfort food craving check 🍜",
    summary: "No fancy plating—just that one meal that instantly fixes a long day.",
    question: "If good food showed up at your door right now, what are you picking?",
    category: "shared",
    tags: ["Food", "Comfort"],
    suggestedReplies: [
      "Warm homemade comfort meal",
      "Crispy street food with spicy chutney",
      "A solid bowl of biryani, zero hesitation"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /travel|trek|trip|mountain|beach|walk/i.test(x)) && c2.some(x => /travel|trek|trip|mountain|beach|walk/i.test(x))),
    headline: "Next mini escape? 🌿",
    summary: "Sometimes even a 48-hour change of scenery feels like a full reset.",
    question: "Where would you go right now for a quick two-day break?",
    category: "shared",
    tags: ["Travel", "Getaway"],
    suggestedReplies: [
      "Quiet hills and cold breeze 🏔️",
      "Coastal town with good seafood",
      "Honest staycation with zero alarms"
    ]
  }
];

const CURATED_BRIDGES = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi/i.test(x)) && c2.some(x => /chai|tea/i.test(x))),
    headline: "The classic morning debate ☕",
    summary: "Every group has one loyal chai person and one loyal coffee person.",
    question: "Rainy evening outside—are you reaching for ginger chai or filter coffee?",
    category: "bridge",
    tags: ["Chai vs Coffee", "Cozy"],
    suggestedReplies: [
      "Ginger chai, unbeatable in the rain 🌧️",
      "Hot filter coffee all day",
      "Whichever lands in my cup first"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /trek|walk|sport|gym|badminton|cricket/i.test(x)) && c2.some(x => /book|film|music|design|tech|game/i.test(x))),
    headline: "Outdoors vs cozy indoors ✨",
    summary: "Half of a good weekend is moving around, the other half is doing absolutely nothing.",
    question: "What does your ideal Sunday evening look like?",
    category: "bridge",
    tags: ["Sundays", "Vibe"],
    suggestedReplies: [
      "Long evening walk then a quiet dinner",
      "Sticking to cozy blankets and a good playlist",
      "Catching up with a friend somewhere relaxed"
    ]
  }
];

const UNIVERSAL_STARTERS = [
  {
    headline: "Quick vibe check 👋",
    summary: "Funny how weeks fly by when everyone gets caught up in their own lane.",
    question: "How's life treating you this week—chill or pure chaos?",
    category: "universal",
    tags: ["Catch Up"],
    suggestedReplies: [
      "Pretty busy, honestly 😅",
      "Surprisingly peaceful this week!",
      "Somewhere right in the middle"
    ]
  },
  {
    headline: "Tiny win of the week 🌟",
    summary: "Doesn't have to be huge—sometimes finishing laundry or finding great food counts.",
    question: "What's one small thing that made you smile recently?",
    category: "universal",
    tags: ["Good Vibes"],
    suggestedReplies: [
      "Had really good food with zero plans",
      "Finally ticked off something I kept putting off",
      "Just got a genuinely good night of sleep"
    ]
  },
  {
    headline: "Spontaneous or planner? 🗺️",
    summary: "Some people color-code every hour of a trip, others just pack a bag and see what happens.",
    question: "Which side do you naturally lean toward?",
    category: "universal",
    tags: ["Travel Style"],
    suggestedReplies: [
      "Completely spontaneous, best stories happen that way",
      "Need a light plan so nobody panics",
      "Spontaneous food, planned sleep!"
    ]
  },
  {
    headline: "Go-to local food spot? 🥟",
    summary: "Everyone guards at least one underrated neighborhood spot they swear by.",
    question: "Where do you go when you want comfort food without overthinking?",
    category: "universal",
    tags: ["Comfort Food"],
    suggestedReplies: [
      "A tiny spot around the corner",
      "My trusted regular café",
      "Home kitchen hits different honestly"
    ]
  }
];

export async function generateIcebreaker({ userA, userB, chatHistory = [] }) {
  const charsA = userA?.characteristics || [];
  const charsB = userB?.characteristics || [];

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = `
You are helping two real friends or peers pick up a warm, natural conversation after some quiet time.
Write like an authentic, thoughtful human—never robotic, never cheesy, never corporate.
RULES:
- Short, simple everyday English.
- Max 1 subtle emoji per field (no emoji overload).
- Headline: under 7 words.
- Summary: 1 short warm sentence.
- Question: 1 super easy question anyone can answer in 5 seconds.
- NEVER reveal or explicitly mention the secret list of interests directly as "User A likes X".

Person A interests: ${charsA.join(', ') || 'General everyday life'}
Person B interests: ${charsB.join(', ') || 'General everyday life'}
Recent messages: ${chatHistory.slice(-4).map(m => m.content).join(' | ') || 'None'}

Respond ONLY with valid JSON:
{
  "headline": "...",
  "summary": "...",
  "question": "...",
  "category": "shared" | "bridge" | "universal",
  "tags": ["Tag1", "Tag2"],
  "suggestedReplies": ["Reply 1", "Reply 2", "Reply 3"]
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
        tags: parsed.tags || ['Catch Up'],
        suggestedReplies: parsed.suggestedReplies || [
          "Totally feel that",
          "Wait, tell me your take!",
          "Been a minute—let's catch up"
        ],
        replaced: false,
        repliedTo: false
      };
    } catch (err) {
      console.warn('Gemini API fallback triggered:', err.message);
    }
  }

  const matchingShared = CURATED_SHARED_TOPICS.filter(
    t => t.matcher(charsA, charsB) || t.matcher(charsB, charsA)
  );
  const matchingBridges = CURATED_BRIDGES.filter(
    b => b.matcher(charsA, charsB) || b.matcher(charsB, charsA)
  );

  // Rotate naturally so clicking multiple times feels fresh
  const recentHeadlines = new Set(
    chatHistory.filter(m => m.type === 'icebreaker').map(m => m.icebreakerData?.headline)
  );

  const pool = [...matchingShared, ...matchingBridges, ...UNIVERSAL_STARTERS];
  const freshPool = pool.filter(item => !recentHeadlines.has(item.headline));
  const candidates = freshPool.length > 0 ? freshPool : pool;

  // Prefer shared/bridge first when fresh
  let chosen = candidates[0];
  if (matchingShared.some(m => candidates.includes(m))) {
    const sharedCandidates = candidates.filter(c => matchingShared.includes(c));
    chosen = sharedCandidates[Math.floor(Math.random() * sharedCandidates.length)];
  } else if (matchingBridges.some(m => candidates.includes(m))) {
    const bridgeCandidates = candidates.filter(c => matchingBridges.includes(c));
    chosen = bridgeCandidates[Math.floor(Math.random() * bridgeCandidates.length)];
  } else {
    chosen = candidates[Math.floor(Math.random() * candidates.length)];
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
