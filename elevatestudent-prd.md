# ElevateStudent — Hackathon PRD & Build Plan

**Project Name:** ElevateStudent
**Format:** Hackathon (days), small mixed-skill team
**Core Philosophy:** Human-centered AI. We don't give answers — we scaffold the learning process, build executive function, and reduce cognitive overload. The AI acts as an elite peer mentor.

---

## Handoff Prompt for Claude Code

> Acting as a full-stack developer, use this PRD to build the ElevateStudent web app. Stack: **Next.js (App Router) + TypeScript + Tailwind CSS + PostgreSQL (via Prisma) + Anthropic Claude API**. Start by scaffolding the Next.js project, setting up the Prisma schema below, and building the MVP flow in this exact order: (1) Google sign-in, (2) manual assignment + grade entry, (3) AI-generated weekly schedule, (4) schedule view with reasoning. Stretch goals come after MVP is fully working: screenshot parsing first, then Socratic tutor. Build clean, parallelizable components so a mixed-skill team can split work without merge hell.

---

## 1. The Pitch Narrative (Open With This)

### The Problem
Teen academic stress is at an all-time high. Studies consistently show high schoolers spending 17+ hours a week on homework while juggling 5-7 classes, extracurriculars, and college prep. Procrastination is the visible symptom, but the root cause isn't laziness — **it's a planning problem**.

When a student opens their planner and sees "AP History DBQ, Java lab, Chem problem set, English essay, all due this week," they don't know what to do first. So they freeze. They scroll TikTok. They start the easiest thing instead of the most important thing. Existing planners (Notion, Todoist, Apple Reminders) just list tasks — they don't *think*.

### The Solution
**ElevateStudent is an AI planner that actually understands YOUR situation.** It looks at your real grades, your real deadlines, and your real capacity, and tells you exactly what to work on, when, and why. It's the difference between a to-do list and a coach.

### The Wedge
We're not competing with Notion. We're replacing the moment of paralysis where a student stares at their planner and doesn't know where to start.

---

## 2. MVP Scope (What We Build in the Hackathon)

> **The litmus test for MVP:** Can the demo flow run end-to-end without a single bug? If yes, ship it. If no, cut features until yes.

### MVP Demo Flow (the "aha moment")
1. User signs in with Google
2. User inputs their courses with current grades (manual entry — fast form)
3. User inputs upcoming assignments with due dates, estimated hours, and points
4. User clicks **"Generate My Week"**
5. **The aha moment:** Claude generates a personalized weekly schedule explaining what to do each day and *why*, weighted by grade impact + deadline pressure + workload balance
6. User can click any item to see Claude's reasoning ("Why is this first?")
7. User can regenerate or adjust

### MVP Features (Build These)
- **F1: Google Sign-In** — NextAuth with Google provider. No real LMS sync needed.
- **F2: Course + Grade Entry** — simple form to add courses with current grade percentage.
- **F3: Assignment Entry** — form to add assignments with title, course, due date, estimated hours, points possible.
- **F4: AI Schedule Generator** — the core feature. Sends user's data to Claude API, returns a weekly schedule with reasoning.
- **F5: Weekly Schedule View** — primary view. Day-by-day cards with assignment blocks.
- **F6: "Why This Order?" Explainer** — click any item, get Claude's reasoning.

### Out of Scope for MVP (Pitch Only, Don't Build)
- Real Canvas/Google Classroom OAuth integration (mention as roadmap)
- Daily hour-by-hour calendar view (mention as roadmap, mock in slides)
- Priority-ranked task list view (mention as roadmap, mock in slides)
- Socratic Tutor (stretch goal — see below)
- Screenshot parsing (stretch goal — see below)
- Burnout predictor
- Procrastination Circuit-Breaker / Focus mode
- RAG / Project Workspaces
- Discord/Push notifications

### Stretch Goals (Only If MVP Is Bulletproof)

**Stretch 1: Screenshot Upload + Parsing** (easier, do first)
- User uploads a screenshot of Aeries/PowerSchool/Canvas gradebook
- Claude vision API parses it into courses + assignments + grades
- Auto-populates the database, skipping manual entry
- *Why this first:* One API call, big wow factor, low risk of breaking.

**Stretch 2: Socratic Tutor** (harder, do second)
- Chat panel where students can ask for help on a specific assignment
- AI refuses to give answers, asks Socratic questions instead
- Lives as a slide-out panel from the right of the dashboard
- *Why this second:* Needs careful prompt engineering and a polished UI to feel right.

---

## 3. User Flow & Wireframe Descriptions

### Screen 1: Landing / Sign-In
- Clean hero with the tagline: **"Stop staring at your planner. Start knowing what to do."**
- Single big button: "Sign in with Google"
- Below the fold: 3-step explainer ("Add your classes" → "Add your assignments" → "Get your AI-generated week")

### Screen 2: Onboarding (Add Courses + Grades)
- Form with rows: `Course Name | Current Grade %`
- Add-row button. Minimum 1 course to continue.
- Save → moves to assignment entry.

### Screen 3: Add Assignments
- Form with: `Title | Course (dropdown) | Due Date | Estimated Hours | Points Possible`
- Add multiple, then a big **"Generate My Week"** button.

### Screen 4: The Dashboard (Main Screen)
- **Top widget — "Your Vitals"**: Current grades, color-coded (green 90+, yellow 80-89, red <80). Low grades visually highlighted as "Academic Recovery" zone.
- **Center — "This Week"**: Day-by-day cards (Mon-Sun). Each day shows the assignments scheduled for that day with estimated hours.
- **Each assignment card shows**:
  - Title + course
  - Estimated hours
  - "Why this day?" expand button → reveals Claude's reasoning
- **Top-right action**: "Regenerate" button to re-run the AI scheduler.
- **Top-left action**: "Add assignment" to add new tasks anytime.

### Screen 5 (Stretch): Upload Screenshot
- Big drop zone "Drag your gradebook screenshot here"
- After upload, shows "Claude is reading your gradebook…" loading state
- Then displays parsed data for user confirmation before saving

### Screen 6 (Stretch): Tutor Panel
- Slide-out from right side when user clicks "Need help on this?"
- Chat interface
- Pinned context: which assignment they're asking about

---

## 4. Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| **Frontend + Backend** | Next.js 14 (App Router) + TypeScript | One codebase, runs in browser, API routes built in. Perfect for hackathon. |
| **Styling** | Tailwind CSS + shadcn/ui | Fast, looks polished by default, no design debate. |
| **Database** | PostgreSQL (Supabase hosted, free tier) | Free, hosted, no setup. Use Prisma as ORM. |
| **Auth** | NextAuth.js + Google Provider | Drop-in Google sign-in in ~20 minutes. |
| **AI** | Anthropic Claude API (`claude-sonnet-4-5` for scheduling, `claude-haiku-4-5` for parsing) | Per user choice. Sonnet for reasoning-heavy schedule generation; Haiku for fast/cheap tasks. |
| **Hosting** | Vercel (free tier) | One-click deploy from GitHub, free SSL, fast. |
| **File uploads (stretch)** | Vercel Blob or base64 directly to Claude vision | Skip S3 setup for hackathon. |

### API Key Setup (Action Item)
1. Sign up at console.anthropic.com
2. Add billing ($5-10 covers entire hackathon)
3. Check if your hackathon offers sponsor credits
4. Store API key in `.env.local` as `ANTHROPIC_API_KEY`
5. **NEVER commit `.env.local` to git** — add to `.gitignore` immediately

---

## 5. Database Schema (Prisma / PostgreSQL)

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id              String     @id @default(uuid())
  email           String     @unique
  name            String?
  image           String?
  createdAt       DateTime   @default(now())

  // Personalization (filled in onboarding or over time)
  peakProductivity String?   // "Morning" | "Afternoon" | "Evening" | "Night"
  stressBaseline   Int?      // 1-10 self-reported

  courses          Course[]
  assignments      Assignment[]
  schedules        Schedule[]
}

model Course {
  id           String       @id @default(uuid())
  userId       String
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  name         String       // "AP World History"
  currentGrade Decimal      @db.Decimal(5, 2) // 88.50
  createdAt    DateTime     @default(now())
  updatedAt    DateTime     @updatedAt

  assignments  Assignment[]
}

model Assignment {
  id                String     @id @default(uuid())
  userId            String
  user              User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  courseId          String
  course            Course     @relation(fields: [courseId], references: [id], onDelete: Cascade)

  title             String
  description       String?
  dueDate           DateTime
  estimatedMinutes  Int        // user's estimate, in minutes
  pointsPossible    Int        @default(100)

  // Computed / tracked
  urgencyScore      Float      @default(0)
  rescheduleCount   Int        @default(0)
  completed         Boolean    @default(false)
  completedAt       DateTime?

  createdAt         DateTime   @default(now())
  updatedAt         DateTime   @updatedAt
}

model Schedule {
  id          String          @id @default(uuid())
  userId      String
  user        User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  weekStart   DateTime        // Monday of the week this schedule covers
  generatedAt DateTime        @default(now())

  // Stored as JSON: array of { dayOfWeek, assignmentId, estimatedMinutes, reasoning }
  blocks      Json
}
```

---

## 6. The Urgency Score Formula (Used by the AI Scheduler)

The scheduler computes an urgency score for every assignment and feeds it to Claude as context. Claude does the final scheduling, but the score gives it a strong prior.

```
urgencyScore = baseTimeUrgency × gradeWeight × pointsWeight + procrastinationPenalty
```

Where:
- **baseTimeUrgency** = `estimatedMinutes / max(hoursUntilDue × 60, 60)` *(floored at 60 min to avoid divide-by-zero on overdue items; overdue items get score = 999 directly)*
- **gradeWeight** = `1 + (90 - currentGrade) / 100` *(student with 70% gets 1.20 multiplier; 95% gets 0.95)*
- **pointsWeight** = `1 + (pointsPossible / 200)` *(100-point assignment = 1.5x; 50-point = 1.25x)*
- **procrastinationPenalty** = `rescheduleCount × 0.5`

### Edge cases (handle these explicitly in code)
- Overdue → score = 999 (always top of list)
- < 60 minutes until due → clamp denominator to 60
- Missing grade → assume 85 as default
- Negative time → score = 999

---

## 7. API Routes (Next.js App Router)

```
/api/auth/[...nextauth]      // NextAuth handles Google sign-in
/api/courses                  // GET: list user's courses, POST: create new
/api/courses/[id]             // PATCH: update grade, DELETE: remove
/api/assignments              // GET: list user's, POST: create new
/api/assignments/[id]         // PATCH: update, DELETE
/api/schedule/generate        // POST: triggers Claude to generate a week
/api/schedule/current         // GET: returns the latest schedule for this week
/api/schedule/explain         // POST: { blockId } → returns Claude's reasoning for one item

// Stretch endpoints
/api/parse/screenshot         // POST: image upload → parsed courses + assignments
/api/tutor/chat               // POST: { assignmentId, message, history } → Socratic response
```

---

## 8. The AI Scheduling Prompt (The Magic Sauce)

This is the prompt that powers the "aha moment." Send this to `claude-sonnet-4-5` via the Anthropic API in `/api/schedule/generate`.

```typescript
const buildSchedulerPrompt = (user, courses, assignments) => `You are an elite academic strategist helping a high school student plan their week. Your goal is to generate a realistic, balanced weekly schedule that maximizes their grade outcomes while preventing burnout.

STUDENT CONTEXT:
- Name: ${user.name}
- Peak productivity time: ${user.peakProductivity || "Unknown"}
- Self-reported stress baseline: ${user.stressBaseline || "Unknown"}/10

CURRENT GRADES:
${courses.map(c => `- ${c.name}: ${c.currentGrade}%`).join("\n")}

UPCOMING ASSIGNMENTS (next 7 days):
${assignments.map(a => `- "${a.title}" (${a.course.name}) — due ${a.dueDate.toISOString()}, est. ${a.estimatedMinutes} min, ${a.pointsPossible} pts, urgency score: ${a.urgencyScore.toFixed(2)}`).join("\n")}

SCHEDULING PRINCIPLES:
1. Prioritize assignments that protect borderline grades (anything under 85% gets extra attention).
2. Spread work across days — never schedule more than 4 hours of work on a single weekday, or more than 6 on weekends.
3. Schedule subjects the student is weakest in (lowest grades) during their peak productivity time.
4. Never schedule an assignment to be worked on AFTER its due date.
5. Leave at least one half-day buffer before every major deadline.
6. If total workload exceeds reasonable capacity (>20 hours in 7 days), flag this in your reasoning and recommend the student drop or defer something.

OUTPUT FORMAT — respond ONLY with valid JSON matching this shape:
{
  "weekSummary": "1-2 sentence overview of the week (e.g., 'Heavy History week — protect that 78%').",
  "capacityWarning": null | "Warning message if overloaded",
  "blocks": [
    {
      "dayOfWeek": "Monday" | "Tuesday" | ... | "Sunday",
      "assignmentId": "uuid-from-input",
      "minutesScheduled": 90,
      "reasoning": "One sentence explaining WHY this assignment goes on this day, referencing grade, deadline, or capacity."
    }
  ]
}

Be direct. No filler language. The student is smart and busy — get to the point.`;
```

---

## 9. The Demo Script (60-90 seconds)

**Opening (10s — hook with stats):**
> "70% of US high schoolers report extreme stress about school. The average AP student has 6 classes and spends 17 hours a week on homework. And what tool do they use to manage it? A paper planner, or Notion, or nothing."

**Problem (15s):**
> "We talked to 20 students. Every single one said the same thing: 'I open my planner, I see ten things, and I freeze.' Procrastination isn't a willpower problem — it's a planning problem. Students don't know what to do first, so they do nothing."

**Solution intro (10s):**
> "ElevateStudent is the first AI planner that actually thinks. It looks at your real grades, your real deadlines, and your real capacity, and tells you exactly what to do, when, and why."

**Live demo (40s — the aha moment):**
1. *(Sign in with Google, already done)* "Here's our demo student, Maya. She's a junior with 6 classes — AP World, AP CS, Pre-Calc, English, Bio, Spanish."
2. *(Show grades dashboard)* "You can see she's strong in CS — 96 — but she's struggling in World History at a 78."
3. *(Show assignments)* "She just dumped in this week's work. Five assignments, all due by Friday."
4. *(Click "Generate My Week")* "Watch this."
5. *(Schedule appears)* "Claude built her week in 4 seconds. Notice it put the History DBQ on Monday — her peak productivity day — because protecting that 78 matters more than perfecting the CS lab where she has a 96."
6. *(Click "Why this order?")* "And she can ask why. Every recommendation is explained."

**Close (10s — vision):**
> "We're starting with scheduling, but ElevateStudent's roadmap includes a Socratic tutor that refuses to give answers, automatic Canvas sync, and a burnout predictor. We're not building another to-do list. We're building the executive function students don't have yet."

---

## 10. Build Timeline (For a 48-Hour Hackathon)

### Hour 0-4: Setup
- One person: scaffold Next.js, set up Vercel, deploy a hello-world
- One person: set up Supabase, write Prisma schema, push migrations
- One person: set up NextAuth with Google
- One person: design wireframes in Figma or on paper

### Hour 4-12: MVP Core
- Build course entry form + API
- Build assignment entry form + API
- Build dashboard skeleton (no AI yet)
- Test the Claude API with a hardcoded prompt to make sure key works

### Hour 12-24: The AI Magic
- Wire up `/api/schedule/generate` with the prompt above
- Display the schedule on the dashboard
- Build the "Why this order?" explainer
- **Critical:** seed demo data for "Maya" so you can show it without typing live

### Hour 24-36: Polish + Stretch
- Polish UI (this is where shadcn/ui pays off)
- Add screenshot upload (stretch 1) if time
- Test demo flow end-to-end at least 3 times

### Hour 36-44: Demo Prep
- Record a backup video of the full flow in case live demo fails
- Write the pitch script and time it
- One person practices the pitch out loud at least 5 times

### Hour 44-48: Buffer + Submission
- Buffer for last-minute bugs
- Submit to hackathon platform with link, video, repo

---

## 11. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Claude API is slow on demo day | Pre-generate Maya's schedule and cache it. Hit "regenerate" only if confident. |
| Wifi fails during demo | Record a 90-second backup video of the full flow. |
| Google OAuth misconfigured | Have a "demo user" pre-authenticated. Bypass sign-in for the pitch. |
| Schedule looks bad / Claude refuses | Tune the prompt early (Hour 12) — don't leave it for the end. Have 2-3 sample outputs you've verified look good. |
| Team gets stuck on screenshot parsing | It's a STRETCH goal. Cut it if MVP isn't bulletproof by Hour 30. |
| Database migration issues | Use Supabase's UI to inspect tables directly if Prisma acts up. |

---

## 12. Future Roadmap (Pitch Slide Only — Don't Build)

After the hackathon, the product expands into:
- **Real LMS Integration** — Canvas OAuth + Google Classroom API for auto-sync
- **The Socratic Tutor** — subject-aware AI tutor that scaffolds, never solves
- **Project Workspaces (RAG)** — upload rubrics and sources, AI grounds advice in your specific project
- **Burnout Predictor** — capacity tracking + extension email drafting
- **Procrastination Circuit-Breaker** — micro-step breakdowns and focus mode
- **Smart Notifications** — Discord webhooks + browser push, tuned to your peak hours
- **Continuous Learning Loop** — AI adapts to each student over time based on what teaching styles work for them

---

## Appendix A: Initial Setup Commands

```bash
# Create the Next.js app
npx create-next-app@latest elevatestudent --typescript --tailwind --app

cd elevatestudent

# Install dependencies
npm install @prisma/client @anthropic-ai/sdk next-auth @auth/prisma-adapter
npm install -D prisma

# Initialize Prisma
npx prisma init

# After pasting the schema:
npx prisma generate
npx prisma db push

# shadcn/ui setup
npx shadcn-ui@latest init
npx shadcn-ui@latest add button card form input dialog

# Run dev server
npm run dev
```

### Environment Variables (`.env.local`)
```
DATABASE_URL="postgresql://..."          # from Supabase
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="..."                    # generate with: openssl rand -base64 32
GOOGLE_CLIENT_ID="..."                   # from Google Cloud Console
GOOGLE_CLIENT_SECRET="..."               # from Google Cloud Console
ANTHROPIC_API_KEY="sk-ant-..."           # from console.anthropic.com
```

---

**End of PRD. Hand this file to Claude Code with the prompt at the top. Good luck.**
