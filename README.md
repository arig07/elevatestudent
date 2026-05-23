# ElevateStudent

> **Stop staring at your planner. Start knowing what to do.**

ElevateStudent is an AI academic planner built for high schoolers. It takes your real grades, real deadlines, and real capacity — then generates a personalized weekly schedule with Claude explaining *why* each assignment goes where it does.

Built for a 48-hour hackathon. Stack: **Next.js 15 · TypeScript · Tailwind CSS · Prisma · PostgreSQL · Anthropic Claude API · NextAuth**.

---

## The Problem

Teen academic stress is at an all-time high. High schoolers juggle 5–7 classes, extracurriculars, and college prep — averaging 17+ hours of homework per week. The root cause of procrastination isn't laziness: **it's a planning problem**. Students open their planner, see ten things, and freeze. Existing tools (Notion, Todoist) just list tasks. They don't *think*.

## The Solution

ElevateStudent tells you exactly what to work on, when, and why. It's the difference between a to-do list and a coach.

---

## Demo Flow (the "aha moment")

1. Sign in with Google
2. Enter courses + current grade %
3. Enter upcoming assignments (title, due date, estimated hours, points)
4. Click **"Generate My Week"**
5. Claude builds a day-by-day schedule weighted by grade impact, deadline pressure, and workload balance
6. Click any assignment → "Why this day?" shows Claude's reasoning
7. Regenerate or adjust anytime

---

## Project Structure

```
elevatestudent/
├── prisma/
│   └── schema.prisma          # User, Course, Assignment, Schedule models
├── src/
│   ├── app/
│   │   ├── page.tsx            # Landing page
│   │   ├── sign-in/            # Google sign-in screen
│   │   ├── courses/new/        # Onboarding: add courses + grades
│   │   ├── assignments/new/    # Onboarding: add assignments
│   │   ├── dashboard/          # Main screen (Vitals + Week view)
│   │   └── api/
│   │       ├── auth/[...nextauth]/   # NextAuth handler
│   │       ├── courses/              # GET, POST, PATCH, DELETE
│   │       ├── assignments/          # GET, POST, PATCH, DELETE
│   │       ├── schedule/
│   │       │   ├── generate/         # POST → calls Claude, saves schedule
│   │       │   ├── current/          # GET → latest schedule
│   │       │   └── explain/          # POST → Claude expands on reasoning
│   │       ├── parse/screenshot/     # POST → Claude vision parses gradebook (stretch)
│   │       └── tutor/chat/           # POST → Socratic tutor (stretch)
│   ├── components/
│   │   ├── dashboard/VitalsWidget.tsx
│   │   ├── schedule/
│   │   │   ├── WeekView.tsx
│   │   │   ├── DayCard.tsx
│   │   │   └── AssignmentBlock.tsx   # "Why this day?" expand + Claude explain
│   │   ├── courses/CourseForm.tsx
│   │   └── assignments/AssignmentForm.tsx
│   ├── lib/
│   │   ├── prisma.ts            # Singleton Prisma client
│   │   ├── auth.ts              # NextAuth config (Google provider)
│   │   ├── anthropic.ts         # Anthropic client + model constants
│   │   ├── urgency.ts           # Urgency score formula
│   │   ├── scheduler-prompt.ts  # Claude scheduling prompt builder
│   │   └── utils.ts             # cn() helper
│   └── types/
│       └── index.ts             # Shared TypeScript types
└── .env.local.example
```

---

## Tech Stack

| Layer | Choice |
|---|---|
| Frontend + Backend | Next.js 15 (App Router) + TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL via Prisma (hosted on Supabase) |
| Auth | NextAuth.js + Google Provider |
| AI | Anthropic Claude API (`claude-sonnet-4-5` for scheduling, `claude-haiku-4-5` for parsing) |
| Hosting | Vercel |

---

## Urgency Score Formula

Every assignment gets a score before Claude sees it — giving the AI a strong prior:

```
urgencyScore = baseTimeUrgency × gradeWeight × pointsWeight + procrastinationPenalty
```

- **baseTimeUrgency** = `estimatedMinutes / max(hoursUntilDue × 60, 60)`
- **gradeWeight** = `1 + (90 - currentGrade) / 100` — students at 70% get a 1.2× multiplier
- **pointsWeight** = `1 + (pointsPossible / 200)` — 100-pt assignment = 1.5×
- **procrastinationPenalty** = `rescheduleCount × 0.5`
- Overdue assignments → score = 999 (always top of list)

See [`src/lib/urgency.ts`](src/lib/urgency.ts).

---

## API Routes

| Method | Route | Description |
|---|---|---|
| GET/POST | `/api/courses` | List / create courses |
| PATCH/DELETE | `/api/courses/[id]` | Update grade / remove course |
| GET/POST | `/api/assignments` | List / create assignments |
| PATCH/DELETE | `/api/assignments/[id]` | Update / remove assignment |
| POST | `/api/schedule/generate` | Calls Claude, saves schedule |
| GET | `/api/schedule/current` | Latest schedule for user |
| POST | `/api/schedule/explain` | Claude expands on one block's reasoning |
| POST | `/api/parse/screenshot` | (Stretch) Vision API parses gradebook screenshot |
| POST | `/api/tutor/chat` | (Stretch) Socratic tutor chat |

---

## Local Setup

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/elevatestudent.git
cd elevatestudent
npm install
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
# Fill in the values — see comments in the file
```

You need:
- **Supabase** — free PostgreSQL DB. Copy the connection string from Settings → Database.
- **Google OAuth** — [console.cloud.google.com](https://console.cloud.google.com) → APIs & Services → Credentials → OAuth 2.0 Client ID. Add `http://localhost:3000/api/auth/callback/google` as an authorized redirect URI.
- **Anthropic API key** — [console.anthropic.com](https://console.anthropic.com). $5–10 covers the entire hackathon.
- **NEXTAUTH_SECRET** — run `openssl rand -base64 32`

### 3. Database

```bash
npm run db:generate   # generates Prisma client
npm run db:push       # pushes schema to Supabase (no migration files)
```

### 4. Run

```bash
npm run dev
# → http://localhost:3000
```

### shadcn/ui (optional, for extra components)

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card form input dialog
```

---

## Deploy to Vercel

```bash
# One-time
npm i -g vercel
vercel

# Set env vars in Vercel dashboard (same as .env.local)
# Add your Vercel URL to Google OAuth redirect URIs
```

---

## Hackathon Build Order

Follow the PRD timeline exactly:

| Hours | What to build |
|---|---|
| 0–4 | Next.js scaffold, Supabase setup, NextAuth, Prisma migrations |
| 4–12 | Course form + API, Assignment form + API, dashboard skeleton |
| 12–24 | Wire `/api/schedule/generate`, display schedule, "Why this day?" |
| 24–36 | Polish UI, screenshot parsing (stretch), seed Maya demo data |
| 36–44 | Demo prep, pitch practice, record backup video |
| 44–48 | Buffer, submit |

**Critical:** Seed a "Maya" demo user by Hour 24. Don't type live during the pitch.

---

## Stretch Goals (only if MVP is bulletproof)

1. **Screenshot Upload** — drag a PowerSchool/Aeries/Canvas screenshot → Claude vision parses it into courses + grades automatically. See `/api/parse/screenshot/route.ts`.
2. **Socratic Tutor** — slide-out chat panel. Claude refuses to give answers, asks guiding questions instead. See `/api/tutor/chat/route.ts`.

---

## Roadmap (post-hackathon)

- Real LMS integration (Canvas OAuth, Google Classroom API)
- Burnout predictor — capacity tracking + extension email drafting
- Procrastination Circuit-Breaker — micro-step breakdowns + focus mode
- Project Workspaces (RAG) — upload rubrics, AI grounds advice in your specific assignment
- Smart Notifications — Discord webhooks + browser push tuned to peak hours
- Continuous Learning Loop — AI adapts to each student over time

---

## Contributing

This is a hackathon project. Components are designed to be parallelizable — minimal shared state between routes and components means the team can split work without merge conflicts.

- Each API route is self-contained (auth check → DB query → Claude call → response)
- Components are either server (data fetching) or client (interactivity) — not mixed
- The `urgency.ts` and `scheduler-prompt.ts` lib files are the core logic — keep them clean

---

## License

MIT
