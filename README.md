# 🔥 Bondfire

> **"Keeping connections alive without the awkwardness & embarrassment."**

Bondfire is a modern, real-time messaging web app designed to eliminate **reconnection inertia** and conversational anxiety. Instead of letting relationships fade because nobody knows how to break weeks of silence, Bondfire's AI acts as a neutral conversational mediator that drops engaging, personalized icebreaker bridges into dormant chats.

---

## 🌟 The Core Philosophy & Solutions

1. **Zero-Shame Reconnection:** Neither person has to feel vulnerable or embarrassed about initiating contact after weeks of silence. The bot initiates the bridge; if either friend replies, conversation flows naturally. If neither replies, no one loses face.
2. **Strict Privacy Shield:** Each user fills out their secret **characteristics, hobbies, and interests**. These are **never** visible to the other person. Bondfire's AI synthesizes topics behind the scenes without leaking raw data.
3. **Smart Inactivity Awareness:** The interval timer **only advances during silence**. If two friends are chatting actively, the timer resets and the AI stays quiet.
4. **Clean Updates (No Bot Spam):** If an icebreaker was not engaged with and the interval expires, the bot **replaces/updates** the previous prompt rather than stacking multiple unread cards.
5. **Zero-Overlap Bridging (Option B & C):**
   - **Shared Passion:** If both users share interests (e.g. Specialty Coffee & Indie Cinema), the AI finds trending discoveries or debate questions.
   - **Option B (Curiosity Bridge):** If users share zero interests (e.g. Sourdough Baking vs. Software Engineering), the AI gently bridges their worlds (*"Did you know wild fermentation and coding share the exact same debugging mindset?"*).
   - **Option C (Universal Dilemma):** Provocative, fun hypothetical questions that anyone can answer effortlessly.
6. **Mutual Cadence Agreement:** Both parties configure their preferred check-in cadence (Every 3 Days, 1 Week, 2 Weeks, or 1 Month).

---

## 🛠️ Architecture & Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide Icons, Canvas-Confetti, Vite.
- **Backend & Real-Time:** Node.js, Express, Socket.IO, dotenv, uuid.
- **AI Synthesis Engine:** Google Gemini AI integration (`@google/generative-ai`) paired with a robust fallback contextual synthesis engine that works 100% offline without API keys.
- **Scheduler & Simulator:** Live dormancy evaluator with interactive fast-forward capabilities for real-time testing.

---

## 🚀 Quick Start Guide

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
*(Optional: add `GEMINI_API_KEY=your_key`. If not provided, Bondfire's built-in intelligent synthesis matrix will run automatically!)*

### 3. Run the App

#### Single-Command Dev (Frontend + Backend with Hot Reload):
```bash
npm run dev
```
- **Web App UI:** http://localhost:5173
- **Backend API & WebSocket Server:** http://localhost:3001

#### Production Mode:
```bash
npm run build
npm start
```
- Open http://localhost:3001

---

## 🎭 Pre-seeded Demo Personas

Bondfire includes 3 pre-seeded demo accounts with one-click persona switching in the top bar:

1. **Alex Rivera (`@alex`):**
   - *Characteristics:* Specialty Coffee Brewing, Sci-Fi Cinema (Interstellar, Arrival), Board Games, Synthwave, Mechanical Keyboards.
2. **Samira Chen (`@samira`):**
   - *Characteristics:* Single-Origin Coffee, Indie Game Dev, Bouldering, Japanese Cinema, Lo-Fi.
   - *Relation to Alex:* High Overlap &rarr; Triggers **Shared Passion** icebreakers.
3. **Marcus Vance (`@marcus`):**
   - *Characteristics:* Wild Yeast Sourdough Baking, Ancient Roman History, Gardening, 80s Hard Rock.
   - *Relation to Alex:* Zero Overlap &rarr; Triggers **Option B (Cross-Pollination Bridge)** and **Option C (Universal Dilemmas)**.

### Testing Features:
- Click **"View as: Alex / Samira / Marcus"** in the top navigation bar to test chatting between accounts in real time.
- Click **"Spark Icebreaker"** in any chat to trigger an instant AI icebreaker bridge.
- Click **"Simulate +7d Inactivity"** to advance dormancy and watch the automated scheduler kick in.
- Click **"Cadence: Every 7d"** to test proposing and agreeing on intervals.
- Click **"Characteristics"** in the bottom-left sidebar to view and edit your private tags and see the Privacy Shield in action.
