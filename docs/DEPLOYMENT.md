# 🚀 LUFFY AI — Deployment & Setup Guide

This guide takes you from zero to a fully deployed production app:
**MongoDB Atlas** (database) → **Firebase** (auth) → **OpenAI** (AI) →
**Render** (backend) → **Vercel** (frontend).

---

## 1. MongoDB Atlas (Database)

1. Create a free cluster at <https://cloud.mongodb.com>.
2. **Database Access** → add a database user (username + password).
3. **Network Access** → add IP `0.0.0.0/0` (or your host's IPs).
4. **Database → Connect → Drivers** → copy the connection string:
   ```
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/luffy_ai?retryWrites=true&w=majority
   ```
5. Use it as `MONGODB_URI` in the backend env.

---

## 2. Firebase (Authentication)

### Create the project
1. <https://console.firebase.google.com> → **Add project**.
2. **Build → Authentication → Get started**.
3. **Sign-in method** → enable **Google** and **GitHub**.
   - GitHub requires an OAuth App: <https://github.com/settings/developers> →
     *New OAuth App*. Set the **Authorization callback URL** to the value Firebase
     shows (e.g. `https://<project>.firebaseapp.com/__/auth/handler`). Copy the
     Client ID + Secret back into Firebase.
4. **Authentication → Settings → Authorized domains** → add your Vercel domain
   (e.g. `your-app.vercel.app`) and `localhost`.

### Frontend Web config
**Project Settings → General → Your apps → Web app** → copy the config into
`frontend/.env`:
```ini
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=<project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<project>
VITE_FIREBASE_STORAGE_BUCKET=<project>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### Backend Admin config (service account)
**Project Settings → Service Accounts → Generate new private key** → download the JSON.
Then either:

- **Option A (recommended on hosts):** paste the whole JSON as one line into
  `FIREBASE_SERVICE_ACCOUNT`, **or**
- **Option B:** set the three fields individually:
  ```ini
  FIREBASE_PROJECT_ID=...
  FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxx@<project>.iam.gserviceaccount.com
  FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
  ```
  > Keep the literal `\n` sequences in the private key when pasting into env UIs.

---

## 3. OpenAI (AI) — optional

1. <https://platform.openai.com/api-keys> → create a key.
2. Set `OPENAI_API_KEY=sk-...` and optionally `OPENAI_MODEL=gpt-4o-mini`.
3. If omitted, the app uses a built-in **rule-based fallback** so chat still works.

---

## 4. Deploy the Backend → Render

1. Push this repo to GitHub.
2. <https://render.com> → **New → Web Service** → connect the repo.
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node
4. Add **Environment Variables** (from `backend/.env.example`):
   `MONGODB_URI`, `FIREBASE_*`, `OPENAI_API_KEY`, `OPENAI_MODEL`,
   `CLIENT_ORIGIN=https://<your-vercel-domain>`, `ALLOW_DEV_AUTH=false`,
   `ADMIN_EMAILS=you@example.com`, `NODE_ENV=production`.
5. Deploy → note the URL, e.g. `https://luffy-ai.onrender.com`.
6. Verify: open `https://luffy-ai.onrender.com/api/health`.

> **Railway alternative:** New Project → Deploy from repo → set root to `backend`,
> start command `npm start`, add the same env vars.

A ready-made [`render.yaml`](../render.yaml) blueprint is included.

---

## 5. Deploy the Frontend → Vercel

1. <https://vercel.com> → **Add New → Project** → import the repo.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variables** (from `frontend/.env.example`), including
   `VITE_API_URL=https://<your-render-backend>` and all `VITE_FIREBASE_*`.
4. Deploy → note the domain, e.g. `https://luffy-ai.vercel.app`.
5. Go back and set the backend's `CLIENT_ORIGIN` to this domain, and add the
   domain to Firebase **Authorized domains**.

The included [`frontend/vercel.json`](../frontend/vercel.json) handles SPA routing.

---

## 6. Post-deploy checklist

- [ ] `GET /api/health` returns `{ firebase: true, ai: true|false }`.
- [ ] Google + GitHub login work on the live domain.
- [ ] `ALLOW_DEV_AUTH=false` in production.
- [ ] `CLIENT_ORIGIN` matches the Vercel domain (CORS).
- [ ] Your email is in `ADMIN_EMAILS` → you can reach `/admin`.
- [ ] Chats, tasks, and analytics persist (Atlas connected).

---

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| CORS error in browser | Set backend `CLIENT_ORIGIN` to the exact frontend origin. |
| `auth/unauthorized-domain` | Add the domain in Firebase → Auth → Settings → Authorized domains. |
| 401 on API calls in prod | Ensure Firebase web config is correct and `ALLOW_DEV_AUTH=false` is intended. |
| Private key parse error | Wrap `FIREBASE_PRIVATE_KEY` in quotes and keep `\n` escapes. |
| Chat replies look generic | `OPENAI_API_KEY` missing/invalid → fallback in use. |
| Render free instance slow first hit | Free dynos cold-start; first request wakes it. |
