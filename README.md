# 🔥 LUFFY AI — Elite Student Intelligence System

A futuristic, production-grade AI study assistant for students. JARVIS-style AI chat with
memory, role-based dashboards, study tools, task management with Pomodoro focus, analytics,
and gamification — wrapped in an Apple-level, cyberpunk + glassmorphism UI.

> Runs out-of-the-box in **Demo Mode** (no keys needed) and flips to full production by
> filling in three `.env` files (Firebase, MongoDB Atlas, OpenAI).

---

## ✨ Features

- **Luffy AI Chat** — ChatGPT-style interface, per-user memory (MongoDB), Homework / Exam modes, typing animation, and a **rule-based fallback** when no OpenAI key is set.
- **Auth** — Firebase Authentication (Google + GitHub), persistent sessions, protected routes, backend token verification via Firebase Admin SDK.
- **Role-based system** — `student` / `teacher` / `admin` with tailored navigation and an Admin panel (user management, AI logs, leaderboard).
- **Study tools** — Notes generator, text/PDF summariser, flashcards, AI study planner.
- **Task manager** — Priorities, deadlines, and a built-in **Pomodoro focus mode** (awards XP).
- **Analytics** — Weekly interaction charts, task completion, study minutes, AI suggestions.
- **Gamification** — XP, levels (`Student → Learner → Genius → Elite → Luffy Master`), streaks, badges.
- **UI/UX** — Framer Motion transitions, GSAP scroll reveals, neon glow, glassmorphism, fully responsive + PWA-ready.

---

## 🧱 Tech Stack

| Layer    | Tech |
| -------- | ---- |
| Frontend | React (Vite), Tailwind CSS, Framer Motion, GSAP, React Router DOM, Lucide, Recharts |
| Backend  | Node.js, Express.js, Firebase Admin SDK, Mongoose |
| Database | MongoDB Atlas |
| Auth     | Firebase Authentication (Google + GitHub) |
| AI       | OpenAI API (`gpt-4o-mini` by default) with rule-based fallback |
| Deploy   | Frontend → Vercel · Backend → Render/Railway · DB → MongoDB Atlas |

---

## 📁 Project Structure

```
luffy-ai/
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/        # UI: layout, cards, XP bar, Pomodoro, background
│   │   ├── pages/             # Landing, Login, Dashboard, Chat, StudyTools, Tasks, Analytics, Admin
│   │   ├── auth/             # ProtectedRoute (role-aware)
│   │   ├── context/         # AuthContext (Firebase + Demo Mode)
│   │   ├── animations/       # Framer page transitions, GSAP reveal hook
│   │   ├── hooks/
│   │   ├── lib/             # api client, firebase init
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── backend/                  # Express API
│   ├── config/              # env, db (Mongo), firebase admin
│   ├── controllers/         # auth, chat, tasks, admin, analytics
│   ├── models/             # User, Chat, Task (Mongoose)
│   ├── middleware/          # auth (token verify + dev fallback), error
│   ├── routes/             # /api/auth /api/chat /api/tasks /api/admin /api/analytics
│   ├── utils/ai.js          # OpenAI + rule-based fallback
│   └── server.js
│
├── docs/DEPLOYMENT.md        # Vercel + Render + Atlas + Firebase setup
└── README.md
```

---

## 🚀 Quick Start (local, Demo Mode)

No external accounts required — uses mock auth + in-memory data.

```bash
# 1) Backend
cd backend
cp .env.example .env          # defaults are fine for demo
npm install
npm run dev                   # http://localhost:5000

# 2) Frontend (new terminal)
cd frontend
cp .env.example .env          # leave Firebase blank for Demo Mode
npm install
npm run dev                   # http://localhost:5173
```

Open http://localhost:5173 → **Launch** → sign in (Demo Mode) → explore everything.

> In Demo Mode the backend uses an **in-memory MongoDB** if `mongodb-memory-server` is
> installed (it's an optional dependency), otherwise it runs degraded (routes return empty
> data). Set `MONGODB_URI` for persistence.

---

## 🔑 Going to Production

Fill in real credentials to unlock Google/GitHub login, persistence, and full AI.

### Backend `backend/.env`
```ini
MONGODB_URI=mongodb+srv://...            # MongoDB Atlas
FIREBASE_PROJECT_ID=...                  # Firebase service account
FIREBASE_CLIENT_EMAIL=...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
OPENAI_API_KEY=sk-...                    # optional (fallback used if empty)
CLIENT_ORIGIN=https://your-frontend.vercel.app
ALLOW_DEV_AUTH=false                     # IMPORTANT: disable in production
ADMIN_EMAILS=you@example.com             # auto-promote to admin
```

### Frontend `frontend/.env`
```ini
VITE_API_URL=https://your-backend.onrender.com
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Full step-by-step (Firebase providers, Atlas, Vercel, Render) → [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
| ------ | -------- | ---- | ----------- |
| GET  | `/api/health` | — | Service + config status |
| POST | `/api/auth/verify` | ✅ | Verify token, upsert user, return profile |
| GET  | `/api/auth/me` | ✅ | Current profile |
| PATCH| `/api/auth/study` | ✅ | Log study minutes (awards XP) |
| POST | `/api/chat` | ✅ | Send message, get AI reply (with memory) |
| GET  | `/api/chat/history/:uid` | ✅ | Conversation history |
| DELETE | `/api/chat/history/:uid` | ✅ | Clear memory |
| POST | `/api/tasks` | ✅ | Create task |
| GET  | `/api/tasks/:uid` | ✅ | List tasks |
| PATCH | `/api/tasks/:id` | ✅ | Update / complete task |
| DELETE | `/api/tasks/:id` | ✅ | Delete task |
| GET  | `/api/analytics/:uid` | ✅ | Personal analytics |
| GET  | `/api/admin/users` | 👑 admin | List users |
| PATCH | `/api/admin/users/:uid/role` | 👑 admin | Change role |
| GET  | `/api/admin/analytics` | 👑 admin | System analytics |
| GET  | `/api/admin/logs` | 👑 admin | AI logs |

Auth header: `Authorization: Bearer <Firebase ID token>` (or a base64 dev token in Demo Mode).

---

## 🗄️ Data Models

```js
User  { uid, name, email, role, xp, level, streak, badges, studyMinutes, createdAt }
Chat  { uid, message, response, mode, source, timestamp }
Task  { uid, title, notes, priority, status, deadline, completedAt }
```

---

## 🧪 Scripts

```bash
# backend
npm run dev      # nodemon
npm start        # production
npm run lint

# frontend
npm run dev
npm run build
npm run preview
npm run lint
```

---

## 🛡️ Security Notes

- Never commit `.env` or Firebase service-account JSON (already in `.gitignore`).
- Set `ALLOW_DEV_AUTH=false` in production so only verified Firebase tokens are accepted.
- API is rate-limited and hardened with Helmet + CORS allow-list.

---

Built as an IEEE-final-year-grade, startup-ready reference implementation.
