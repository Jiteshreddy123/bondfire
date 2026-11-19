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

// Built-in intelligent curation library tailored to Indian social contexts
const CURATED_SHARED_TOPICS = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi/i.test(x)) && c2.some(x => /coffee|kaapi/i.test(x))),
    headline: "☕ The Chikmagalur Single-Estate Revolution",
    summary: "Artisan roasters across South India are finding that shade-grown Arabica beans from Baba Budangiri extract sweeter jaggery and chocolate notes when brewed at 88°C.",
    question: "Are you a purist for thick, frothy steel-tumbler filter kaapi, or do you love slow pour-overs on lazy Sunday mornings?",
    category: "shared",
    tags: ["Filter Kaapi", "Chikmagalur", "Coffee Culture"],
    suggestedReplies: [
      "Steel-tumbler filter kaapi forever!",
      "Light roast pour-overs with subtle fruity notes",
      "I need a strong morning brew just to open my eyes haha"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /music|coke studio|rahman|song/i.test(x)) && c2.some(x => /music|coke studio|rahman|song/i.test(x))),
    headline: "🎧 Why 90s A.R. Rahman & Coke Studio Still Hit Differently",
    summary: "Acoustic researchers noticed that early Rahman productions uniquely blend traditional Carnatic raagas with analog synths, creating a deep sense of late-night nostalgia.",
    question: "What's the one timeless soundtrack or Coke Studio track you put on when you want the world to just pause?",
    category: "shared",
    tags: ["A.R. Rahman", "Coke Studio", "Indie Music"],
    suggestedReplies: [
      "Roja or Dil Se on loop anytime",
      "Coke Studio Pakistan classics like Chaap Tilak",
      "Prateek Kuhad and acoustic indie melodies"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cinema|film|movie/i.test(x)) && c2.some(x => /cinema|film|movie/i.test(x))),
    headline: "🎬 The Masterclass of Grounded Indian Cinema",
    summary: "From classic Mani Ratnam frames to modern Malayalam cinema (like Manjummel Boys & Kumbalangi Nights), audiences are falling in love with realistic, character-driven storytelling.",
    question: "What's one movie you watched recently that stayed in your thoughts for days after the credits rolled?",
    category: "shared",
    tags: ["Indian Cinema", "Storytelling"],
    suggestedReplies: [
      "Kumbalangi Nights was pure poetry",
      "Mani Ratnam's Iruvar and Nayakan",
      "Interstellar and Nolan's mind-benders"
    ]
  }
];

// Option B: Disjoint bridging (introducing one person's world to the other gently)
const CURATED_BRIDGES = [
  {
    matcher: (c1, c2) => (c1.some(x => /coffee|kaapi|tech/i.test(x)) && c2.some(x => /chai|tea|trek|cricket/i.test(x))),
    headline: "☕ vs 🫖 The Great Debate: Degree Filter Kaapi vs. Tapri Masala Chai",
    summary: "Both decoction-steeped filter kaapi and slow-simmered adrak-elaichi chai require exact timing and milk emulsification to hit that perfect comforting froth.",
    question: "If you're at a railway station at 6 AM on a chilly morning, are you grabbing a piping hot kulhad of chai or a tumbler of kaapi?",
    category: "bridge",
    tags: ["Chai vs Kaapi", "Morning Rituals"],
    suggestedReplies: [
      "Hot cutting chai with extra adrak, no question!",
      "Frothy filter kaapi in a brass dabarah",
      "Depends on the city—Delhi chai, Bangalore kaapi!"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /cricket|ipl/i.test(x)) && c2.some(x => /tech|board game|strategy/i.test(x))),
    headline: "🏏 How Data Analytics & Chess Strategy Quietly Reshaped the IPL",
    summary: "Modern cricket captains now use algorithmic match-ups and field placements inspired by grandmaster chess openings to anticipate batsman strike rates in the death overs.",
    question: "Do you prefer the tense, slow-burn psychological battle of Test cricket, or the wild unpredictable thrill of a last-over IPL chase?",
    category: "bridge",
    tags: ["Cricket Strategy", "Mind Games"],
    suggestedReplies: [
      "Nothing beats Day 5 of a thrilling Test match",
      "Last-ball T20 finishes with everyone screaming",
      "I just love watching the match with friends and chai"
    ]
  },
  {
    matcher: (c1, c2) => (c1.some(x => /trek|himalaya/i.test(x)) && c2.some(x => /tech|work|indoor/i.test(x))),
    headline: "🏔️ Sprints vs. Summits: What Himalayan Treks Teach Us About Life",
    summary: "Trek leaders say reaching high Himalayan passes like Hampta or Kedarkantha isn't about rushing—it's about finding an unhurried, rhythmic breathing pace that lasts for hours.",
    question: "If you could disconnect completely and disappear into the mountains or coastal hills for 5 days, where would you head?",
    category: "bridge",
    tags: ["Mountain Escape", "Himalayas"],
    suggestedReplies: [
      "Old pine forests in Himachal or Uttarakhand",
      "Western Ghats mist and coffee plantations in Coorg",
      "Quiet beaches in Gokarna"
    ]
  }
];

// Option C: Universal dilemmas & warm nostalgic Indian icebreakers
const UNIVERSAL_DILEMMAS = [
  {
    headline: "🚂 The Sleeper-Class Window Seat Nostalgia",
    summary: "Almost everyone carries a vivid memory of an Indian Railways train journey—the sound of chaiwallahs at dusk, the breeze from the window, and reading novels while stations drift past.",
    question: "What was the most memorable train journey or road trip you ever took with family or friends?",
    category: "universal",
    tags: ["Indian Railways", "Road Trips", "Nostalgia"],
    suggestedReplies: [
      "College trip to Goa on the Konkan Railway!",
      "Overnight train journeys waking up to misty hills",
      "Spontaneous road trip where we got lost and found great food"
    ]
  },
  {
    headline: "🌧️ The Monsoon Chai & Samosa Dilemma",
    summary: "Meteorologists call it 'petrichor'—the earthy smell of first rain on dry soil. In India, it's an unspoken law to stop everything and grab something warm to snack on.",
    question: "When it suddenly pours outside in the evening, what's your ultimate comfort food or track?",
    category: "universal",
    tags: ["Monsoon Magic", "Comfort Food"],
    suggestedReplies: [
      "Crispy onion pakodas with spicy green chutney",
      "Hot samosas and masala chai with retro Bollywood songs",
      "Standing in the balcony watching the rain with quiet music"
    ]
  },
  {
    headline: "⏳ The Late-Night Canteen / Rooftop Memory",
    summary: "Psychologists find that the closest lifelong friendships are forged not during big planned events, but during unstructured late-night conversations on balconies and college canteens.",
    question: "What's one topic or memory from college or school that you and your friends still burst out laughing about?",
    category: "universal",
    tags: ["Old Friends", "Unfiltered Memories"],
    suggestedReplies: [
      "That one disastrous exam we all somehow cleared",
      "Hostel room late-night conspiracy theories at 3 AM",
      "Sneaking out for midnight parathas and chai"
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
You are Bondfire AI, a warm, observant, and respectful conversation bridge for Indian friends.
Your mission: Help two friends reconnect gently without awkwardness or pressure.

User A's private traits (DO NOT EXPOSE DIRECTLY):
${charsA.map(c => '- ' + c).join('\n')}

User B's private traits (DO NOT EXPOSE DIRECTLY):
${charsB.map(c => '- ' + c).join('\n')}

Recent chat history (if any):
${chatHistory.slice(-4).map(m => `${m.senderId}: ${m.content}`).join('\n') || 'None'}

Goal:
1. Determine if they have overlapping passions (e.g. coffee, music, cinema).
2. If YES: Find a fascinating recent development, culturally resonant fact, or thought-provoking question.
3. If NO (disjoint interests):
   - Option B: Create a bridge by gently connecting one person's world to the other (e.g. filter kaapi vs cutting chai, cricket analytics vs tech, mountain trekking vs work sprints).
   - Option C: Pose a fun, nostalgic Indian universal dilemma (train journeys, monsoon memories, late-night canteen chats).
4. Tone: Warm, relatable, friendly, culturally natural (Indian English, gentle, zero pressure).

Respond ONLY with valid JSON in this exact structure:
{
  "headline": "Short emoji-prefixed catchy headline",
  "summary": "1-2 sentences of interesting fact, culturally relatable insight, or trending development",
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
          "That's so true!",
          "I actually have a funny memory about this!",
          "Haha tell me more!"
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
