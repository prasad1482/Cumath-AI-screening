# Cuemath Aria — AI Tutor Screener

> An AI-powered voice interview platform for screening Cuemath tutor candidates. Built for the Cuemath Build Challenge 2026.

**Live Demo:** [your-vercel-url.vercel.app](https://your-vercel-url.vercel.app)

---

## What It Does

**Aria** is an AI interviewer that conducts structured 10-minute voice screening interviews with tutor candidates. Recruiters issue one-time passkeys to selected candidates. Candidates speak naturally with Aria, and the system generates a 5-dimension assessment with a hire/no-hire recommendation — all automatically.

### Flow
```
Recruiter selects candidate → Generates passkey in admin dashboard
→ System auto-emails passkey to candidate
→ Candidate enters passkey on landing page → Interview begins
→ Aria conducts 5-stage voice interview (auto voice detection)
→ AI generates structured assessment → Stored in Supabase
→ Recruiter reviews assessment in admin dashboard
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router) |
| **Styling** | Tailwind CSS + Framer Motion |
| **Speech-to-Text** | Groq Whisper API (`whisper-large-v3`) |
| **AI Conversation** | Groq LLaMA (`llama-3.3-70b-versatile`) |
| **Text-to-Speech** | Web Speech Synthesis API (browser-native) |
| **Email** | Nodemailer + Gmail SMTP |
| **Database** | Supabase (PostgreSQL) |
| **Auth** | Supabase Auth (admin dashboard) |
| **Deployment** | Vercel |

---

## Assessment Dimensions (scored 1–5)

| Dimension | What It Measures |
|---|---|
| Communication Clarity | Clear structure, no filler words |
| Patience & Empathy | Handling frustrated/struggling students |
| Ability to Simplify | Quality of "explain fractions" answer |
| Warmth & Encouragement | Tone, positivity, child-friendliness |
| English Fluency | Grammar, vocabulary, confidence |

**Recommendation thresholds:** 23–25 = Strong Yes · 18–22 = Yes · 13–17 = Maybe · ≤12 = No

---

## Local Development

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/cuemath-aria-tutor-screener.git
cd cuemath-aria-tutor-screener/app
npm install
```

### 2. Set Up Supabase

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor → New Query**, paste the contents of `supabase/schema.sql` and run
3. Go to **Authentication → Users → Add user** — create your admin account

### 3. Configure Environment Variables

Copy `.env.local` and fill in your values:

```env
GROQ_API_KEY=gsk_...

NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

SMTP_EMAIL=your-gmail@gmail.com
SMTP_APP_PASSWORD=your-16-char-app-password   # Gmail App Password

NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Gmail App Password:** Google Account → Security → 2-Step Verification → App passwords

### 4. Run

```bash
npm run dev
# Open http://localhost:3000
```

---

## Pages

| Route | Description |
|---|---|
| `/` | Candidate landing page — enter passkey to begin |
| `/interview/[id]` | Voice interview with Aria |
| `/complete/[id]` | Thank-you page after interview |
| `/admin` | Recruiter login |
| `/admin/dashboard` | Candidate assessments + passkey generator |

---

## Deploying to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "feat: Aria AI Tutor Screener"
git push origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Set **Root Directory** to `app`
4. Add all environment variables (same as `.env.local` but with your production Vercel URL for `NEXT_PUBLIC_APP_URL`)
5. Click **Deploy**

### 3. Post-Deploy

Update `NEXT_PUBLIC_APP_URL` in Vercel environment variables to your live URL, e.g.:
```
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

Then **Redeploy** once (Vercel → Deployments → Redeploy).

---

## Admin Login

After deploying, go to `/admin` on your live URL and sign in with the credentials you created in **Supabase → Authentication → Users**.

> The admin account is managed entirely by Supabase Auth — create it once in the Supabase dashboard, and use those same credentials anywhere (local or production).

---

## Key Design Decisions

- **Groq Whisper** for STT — sub-1s transcription latency
- **Groq LLaMA-3.3-70b** for conversation — JSON-structured stage-aware responses
- **Web Speech Synthesis** for TTS — zero cost, zero latency, works in all browsers
- **Auto VAD** (Web Audio AnalyserNode) — hands-free, natural conversation flow
- **Passkey gate** — prevents duplicate interviews, ensures only selected candidates proceed
- **Nodemailer + Gmail** — instant passkey delivery via email on recruiter action
- **Supabase** — full persistence of transcripts + assessments for admin review

---

*Built by [Your Name] · Cuemath Build Challenge 2026*
