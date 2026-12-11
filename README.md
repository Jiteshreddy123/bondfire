# 🪵 Bondfire

> [!IMPORTANT]
> ### 🏷️ Off Campus Code: `Z6PVB8`

<p align="center">
  <strong>Stay close to the people who matter — without the awkwardness or hesitation.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Off%20Campus%20Code-Z6PVB8-8A2BE2?style=for-the-badge&logo=codeforces&logoColor=white" alt="Off Campus Code: Z6PVB8" />
  <a href="https://bondfire-app.embarko.app"><img src="https://img.shields.io/badge/Live%20App-bondfire--app.embarko.app-orange?style=for-the-badge&logo=rocket" alt="Live App" /></a>
  <a href="https://github.com/Jiteshreddy123/bondfire"><img src="https://img.shields.io/badge/GitHub-Repository-blue?style=for-the-badge&logo=github" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
</p>

---

## 🌐 Live Web App (Zero Installs Required)

Open Bondfire directly in your desktop or phone browser:
👉 **[https://bondfire-app.embarko.app](https://bondfire-app.embarko.app)**

---

## ✨ What Makes Bondfire Real & Simple

1. **QR Code Web Sign-In (No Downloads):** Scan the QR code with any phone camera to open Bondfire straight in your browser — or sign in with your name, phone number, and a cute pastel badge. You can also generate a quick-login QR to transfer your active session from desktop to mobile.
2. **Connect Person-to-Person via QR or Phone Number:**
   - **My QR Code & In-Chat QR:** Share your personal Connect QR inside the chat interface or sidebar so a friend can scan and jump directly into a 1-on-1 chat with you.
   - **Built-in Browser QR Scanner:** Scan another person's Bondfire QR right from your browser camera (`jsQR`).
   - **Phone Number Connect:** Add anyone by phone number; if they haven't joined yet, Bondfire creates a pending chat invite & QR code for them to claim automatically when they open the link.
3. **Private Vibes & Gentle Nudges:** Pick a few interests you enjoy (kept 100% hidden from contacts). When a conversation goes quiet past your agreed check-in rhythm (3d, 7d, 14d, or 30d), Bondfire drops a light, natural conversation starter so neither person feels awkward saying hi.
4. **Cozy Pastel Design:** Warm oat-cream tones, terracotta coral & sage accents, custom illustrations, and smooth mobile + desktop responsiveness.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Tailwind CSS, Vite, `qrcode.react`, `jsqr`, `canvas-confetti`, Lucide Icons |
| **Backend** | Node.js, Express, persistent `DATA_DIR` storage, HTTP real-time sync + Socket.IO |
| **AI Prompts** | Google Gemini API (`@google/generative-ai`) with built-in natural prompt synthesizer |
| **Hosting** | Embarko ([https://bondfire-app.embarko.app](https://bondfire-app.embarko.app)) |

---

## 🚀 Run Locally

```bash
git clone https://github.com/Jiteshreddy123/bondfire.git
cd bondfire
npm install
npm run dev
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend Server:** [http://localhost:3001](http://localhost:3001)

Production build & start:
```bash
npm run build
npm start
```
