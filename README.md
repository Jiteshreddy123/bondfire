# 🔥 Bondfire

> [!IMPORTANT]
> ### 🏷️ Off Campus Code: `Z6PVB8`

<p align="center">
  <img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1200&auto=format&fit=crop&q=80" alt="Bondfire Banner" width="100%" style="border-radius: 12px; max-height: 380px; object-fit: cover;" />
</p>

<p align="center">
  <strong>Keeping connections alive without the awkwardness, hesitation, or embarrassment.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Off%20Campus%20Code-Z6PVB8-8A2BE2?style=for-the-badge&logo=codeforces&logoColor=white" alt="Off Campus Code: Z6PVB8" />
  <a href="https://bondfire-app.embarko.app"><img src="https://img.shields.io/badge/Live%20Demo-bondfire--app.embarko.app-orange?style=for-the-badge&logo=rocket" alt="Live Demo" /></a>
  <a href="https://github.com/Jiteshreddy123/bondfire"><img src="https://img.shields.io/badge/GitHub-Repository-blue?style=for-the-badge&logo=github" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License: MIT" />
</p>

---

## 🌐 Live Application

Experience Bondfire directly in your browser:
👉 **[https://bondfire-app.embarko.app]((https://bondfire-app.embarko.app/))**

---

## 💡 The Problem: Reconnection Inertia

We all have that one friend we haven't spoken to in six months. Or a driven, growth-minded peer we met at a conference, hackathon, or meetup. Nobody fought. Everyone just got busy with work and life.

Then weeks turn into months, and suddenly reaching out out of the blue feels awkward:
- *"What if they think I need a favor?"*
- *"Will 'Hey, long time!' sound superficial?"*
- *"What if they don't reply?"*

As a result, high-value friendships and promising professional relationships quietly drift away.

---

## ✨ The Solution: How Bondfire Works

**Bondfire** is a conversational catalyst and neutral bridge that removes the emotional vulnerability of reaching out first.

```
       [ Person A ]                                          [ Person B ]
  (Secret Hobbies & Goals)                              (Secret Hobbies & Goals)
            │                                                      │
            │                       🔒 PRIVACY SHIELD              │
            └───────────────► [ AI Synthesis Engine ] ◄────────────┘
                                     │
                     ┌───────────────┴───────────────┐
                     ▼                               ▼
       [ Option A: Shared Passion ]     [ Option B: Curiosity Bridge ]
       "Chai or Filter Coffee?"         "Trekking vs Marathon prep"
                     │                               │
                     └───────────────┬───────────────┘
                                     │
                                     ▼
                      ✨ Neutral In-Chat Prompt Drop
               (Neither person loses face; silence broken!)
```

### 1. 🛡️ Absolute Privacy Shield
Each user inputs their secret hobbies, goals, and interests (e.g. *Filter coffee, Christopher Nolan films, Weekend Himalayan treks*). These characteristics are **never disclosed or visible** to the other person. Bondfire’s AI reads both profiles behind an encrypted curtain to synthesize relevant conversation starters without leaking raw data.

### 2. 🤝 Zero-Shame Initiation
The AI initiates the conversation bridge into dormant chats. 
- If either person taps a suggested reply or texts back: **conversation ignites naturally.**
- If life gets busy and neither replies: **neither person loses face or feels rejected.**

### 3. ⏱️ Intelligent Inactivity Cadence
Chats track mutual check-in intervals (e.g., *every 7 days, 14 days, or 30 days*). 
- **Active chats pause the timer:** As long as you are chatting, Bondfire stays invisible.
- **Dormancy triggers the spark:** Prompts only arrive when a conversation goes silent past the agreed cadence.

### 4. 🧠 Adaptive 3-Tier Icebreaker Matrix
- **Option A — Shared Passion:** Identifies mutual interests (e.g. specialty coffee brewing or indie movies) and serves up thought-provoking debates.
- **Option B — Curiosity Bridge (Zero-Overlap):** When two people share completely different pursuits (e.g., high-altitude trekking vs. product design), the AI draws unexpected analogies between their worlds.
- **Option C — Universal Dilemmas:** Fun, low-friction dilemmas anyone can answer in 5 seconds.

### 5. 🧹 Auto-Cleaning (Zero Bot Spam)
If an icebreaker goes unanswered and the cadence expires, Bondfire **silently replaces** the card instead of spamming or cluttering the chat history.

---

## 📱 User Interface & Design

- **Vibrant Landing Page:** An engaging introduction to Bondfire’s core mission with direct redirection into the live app.
- **Human-Centric Typography & Sizing:** Clean, high-legibility interface built with *Plus Jakarta Sans* and *Outfit* typography.
- **Natural Tone:** Realistic, humane, and culturally grounded Indian personas (Bangalore tech, Old Delhi street food, Chennai arts).
- **Interactive Confetti:** Rewarding celebratory animations upon breaking silence and engaging with prompts.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Tailwind CSS, Vite, Lucide Icons, Canvas-Confetti |
| **Backend** | Node.js, Express, Socket.IO, UUID, Dotenv |
| **AI Integration** | Google Gemini API (`@google/generative-ai`) + Contextual Client-Side Synthesis Engine (runs 100% offline without API keys) |
| **State & Storage** | Real-time WebSockets, In-Memory Seed Store, Reactive `localStorage` Client Store Fallback |
| **Deployment** | Embarko Cloud ([https://bondfire-app.embarko.app](https://bondfire-app.embarko.app)) |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18 or higher)
- npm or pnpm

### 1. Clone the Repository
```bash
git clone https://github.com/Jiteshreddy123/bondfire.git
cd bondfire
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup (Optional)
```bash
cp .env.example .env
```
> **Note:** Bondfire includes an intelligent built-in synthesis matrix. It runs out of the box even without adding a Gemini API key!

### 4. Start Development Server
```bash
npm run dev
```
- **Web App:** [http://localhost:5173](http://localhost:5173)
- **API & Socket Server:** [http://localhost:3001](http://localhost:3001)

### 5. Build for Production
```bash
npm run build
npm run preview
```

---

## 🎭 Pre-Configured Personas

Test chatting between different perspectives using the **"View as"** switcher in the top bar:

1. **Arjun Sharma (`@arjun`):**
   - Bangalore tech builder & filter coffee enthusiast.
   - *Passions:* South Indian Filter Kaapi, Sci-Fi Cinema, Weekend Badminton, Mechanical Keyboards.
2. **Ananya Iyer (`@ananya`):**
   - Product designer in Indiranagar.
   - *Passions:* Authentic Degree Kaapi, Mani Ratnam & Malayalam cinema, Clay Pottery, Board games.
   - *Dynamic with Arjun:* High overlap &rarr; triggers **Shared Passion** dialogues.
3. **Rohan Verma (`@rohan`):**
   - Old Delhi street food explorer & Himalayan trekker.
   - *Passions:* High-altitude Himalayan treks, Street food walks, Test cricket, 90s Bollywood music.
   - *Dynamic with Arjun:* Zero overlap &rarr; triggers **Curiosity Bridge** & **Universal Dilemmas**.

---

## 🧪 Interactive Testing Shortcuts

- **Switch Personas:** Click **"View as: Arjun / Ananya / Rohan"** to simulate real-time conversations across both sides of the screen.
- **Spark Icebreaker:** Click the 🔥 **"Spark Icebreaker"** button in any chat to trigger an immediate contextual prompt.
- **Fast-Forward Inactivity:** Click **"Simulate +7d Inactivity"** to advance time and watch the dormancy detector activate.
- **Adjust Cadence:** Click the cadence pill (e.g. *Every 7 days*) to negotiate check-in intervals.
- **Edit Secret Tags:** Click **"Characteristics"** in the sidebar to modify your private interests.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with ❤️ to keep friendships and growth-minded networks thriving.
</p>
