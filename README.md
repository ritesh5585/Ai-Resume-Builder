# Vitae

**An ATS-first resume builder where the AI never makes up your numbers.**

Build a clean, recruiter-friendly resume in seven short steps. AI helps where you get stuck, but it only *suggests*. It never overwrites your text, and it never invents metrics.

**Live demo:** `[add your Vercel URL]`

---

## Features

- **Guided builder:** Personal info → Experience → Projects → Education → Skills → Summary → Review
- **Live A4 preview** that updates as you type, with Classic and Modern templates
- **Autosave** with a debounced, ordered write queue and a visible save status
- **AI assistance** (Gemini): experience bullets, project descriptions, skill suggestions, summaries, and "improve my text"
- **Honest AI:** prompts forbid invented metrics and use placeholders like `[X%]` for you to fill in with real numbers
- **ATS score:** keyword match, action verbs and measurable results, with missing keywords and suggestions (optional job description)
- **Single-column, text-based PDF** (real selectable text, so ATS parsers can read it)
- **Auth:** email + password and Google sign-in, with a blur-modal flow that resumes your action after login
- **Dashboard** with resume thumbnails, per-resume progress and "continue where you left off"

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS |
| Database | MongoDB + Mongoose |
| Auth | JWT in an httpOnly cookie, Google Identity Services (`@react-oauth/google`, `google-auth-library`) |
| AI | Google Gemini |
| Rate limiting | Upstash Redis + `@upstash/ratelimit` (sliding window) |
| Hosting | Vercel |

## Architecture

```mermaid
flowchart LR
  UI[Page / Component] --> Hook[Hook<br/>loading, error, guards]
  Hook --> Service[Service<br/>fetch only]
  Service --> Route[API Route<br/>auth, validation, rate limit]
  Route --> DB[(MongoDB)]
  Route --> AI[Gemini]
  Route --> Redis[(Upstash Redis)]
```

Each layer has one job. Changing an endpoint touches only a service. Changing how loading is shown touches only a hook.

```
src/
├─ app/
│  ├─ dashboard/[resumeId]/      layout (server: loads resume) → steps → download
│  └─ api/                       auth/, resume/, ai/
├─ components/                   builder, dashboard, resume (preview), auth
├─ context/                      AuthContext, ResumeContext (state + autosave)
├─ hooks/                        useResumes, useCreateResume, useAI, useListKeys
├─ services/                     http, auth, resume, ai
├─ lib/                          database, jwt, getUser, ratelimit, gemini, steps
├─ models/                       User, Resume
└─ types/
```

## Engineering decisions

- **AI is a suggestion box, not an editor.** Output appears next to your text with "Use this / Dismiss", so a model response can never destroy what you wrote.
- **One source of truth for the resume.** A context holds the resume; steps call `update(patch)`. The preview redraws instantly and only the changed section is sent to the server.
- **Ordered autosave.** Saves go through a promise queue so two PATCH requests can't race. A failed save is re-queued, with a retry control and an unload warning.
- **Server-side data loading.** The resume layout reads from the database directly (no extra client round-trip or spinner) and checks ownership by `user_id`.
- **Ownership and mass-assignment safety.** Every resume query filters by the authenticated user, and PATCH accepts only a whitelist of fields.
- **Rate limiting in Redis, not memory.** Serverless instances don't share memory, so per-user counters live in Upstash. This protects the AI quota from abuse.
- **ATS-friendly output.** Templates are single-column and the PDF is generated through print CSS, so the text stays real and selectable.

## Getting started

```bash
git clone [your-repo-url]
cd [your-repo]
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign session tokens |
| `GEMINI_API_KEY` | Gemini API key |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID (server verifies the ID token with it) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Same value, used by the browser button |
| `UPSTASH_REDIS_REST_URL` | Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token |

### Google sign-in setup

Create a **Web application** OAuth client. Under **Authorized JavaScript origins** add `http://localhost:3000` (and your production URL). Leave redirect URIs empty; this app uses the Google button flow, not redirects.

## Deployment (Vercel)

1. Push to GitHub and import the repo in Vercel.
2. Add every variable from the table above in **Project → Settings → Environment Variables**.
3. In MongoDB Atlas, allow access from Vercel (Network Access).
4. Add the production URL to the Google client's **Authorized JavaScript origins**, and publish the OAuth consent screen.
5. Redeploy.

## Roadmap

- [ ] Resume delete, rename and duplicate
- [ ] **Numbers guard:** flag leftover `[X%]` placeholders before download
- [ ] **Tailor to job:** paste a JD, see keyword gaps, save a tailored copy
- [ ] **Robot view:** preview how an ATS parser reads the resume
- [ ] Public share link
- [ ] AI response streaming

## License

Add a license of your choice.