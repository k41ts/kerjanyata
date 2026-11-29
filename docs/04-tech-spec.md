# KerjaNyata — Technical Specification

Two architectures are described:
- **A. Semifinal prototype (now):** a real Next.js app whose data is **simulated** (seeded fixtures + browser storage). Used for the explanatory video and user testing.
- **B. Target architecture (by the Final, 16 Dec):** same UI, data moved to Supabase (Auth, PostgreSQL, Storage).

The UI talks to data only through a **repository interface**, so moving from A to B swaps one module instead of rewriting screens.

---

## 1. Stack

| Layer | Prototype (A) | Target (B) | Why |
|---|---|---|---|
| Framework | Next.js (App Router) + TypeScript | same | One codebase for pages and server logic; strong typing for the task state machine |
| UI | Tailwind CSS + shadcn/ui components | same | Fast, accessible, mobile-first components |
| Data | TypeScript seed fixtures + Zustand store persisted to `localStorage` | Supabase PostgreSQL via server actions | A: zero setup, works offline for demos. B: real persistence and sharing |
| Auth | Persona picker (simulated login) | Supabase Auth, email magic link restricted to campus domain(s) for students; email/WhatsApp-number login for owners | Campus email = cheap, credible identity check |
| Files | Sample images bundled in `/public/samples` | Supabase Storage (bucket `submissions`, private; signed URLs; public copy only for confirmed proof cards) | |
| Hosting | Vercel (optional for the semifinal) | Vercel + Supabase (free tiers) | Low cost for a student pilot |
| AI | None | Optional (P2): Gemini turns owner free text into template fields; template fallback; never ranks students | Keeps the core flow deterministic |

## 2. Architecture

```mermaid
flowchart LR
    subgraph Client["Browser (mobile)"]
      UI["Next.js pages\n(owner, student, public proof card)"]
    end
    subgraph Server["Next.js server (Vercel)"]
      SA["Server actions\n(publish, claim, submit, review, confirm)"]
      SM["Task state machine\n+ fee & rubric validation"]
      BG["Brief generator\n(template → brief)"]
    end
    subgraph Supabase["Supabase (target)"]
      AUTH["Auth (campus email)"]
      DB[("PostgreSQL + RLS")]
      ST[("Storage: submissions")]
    end
    UI --> SA --> SM --> DB
    SA --> BG
    UI --> AUTH
    SA --> ST
    PUB["Public /p/[slug]"] --> DB
```

In the **prototype**, `Server actions + Supabase` are replaced by a client-side repository (`lib/repo/local.ts`) that implements the same interface and the same state machine (`lib/domain/task-machine.ts`).

## 3. Domain model

```mermaid
erDiagram
    PROFILE ||--o{ TASK : "owns (owner)"
    PROFILE ||--o{ TASK : "claims (student)"
    TASK_TEMPLATE ||--o{ TASK : "instantiates"
    TASK ||--o{ SUBMISSION : has
    SUBMISSION ||--o| REVIEW : "reviewed by"
    TASK ||--o| PROOF_CARD : issues
```

### Target SQL (Supabase / PostgreSQL)

```sql
create type user_role as enum ('owner', 'student', 'admin');
create type task_status as enum ('OPEN','CLAIMED','SUBMITTED','REVISION_REQUESTED','CONFIRMED','CANCELLED');
create type review_decision as enum ('CONFIRM','REVISE');

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  role user_role not null,
  display_name text not null,
  business_name text,                -- owners
  campus text,                       -- students
  campus_email_verified_at timestamptz,
  handle text unique,                -- students, used in public URLs
  created_at timestamptz default now()
);

create table task_templates (
  id text primary key,               -- 't1-price-list', ...
  title text not null,
  description text not null,
  fields jsonb not null,             -- form schema for owner input
  deliverables jsonb not null,
  acceptance_criteria jsonb not null,-- [{id, text, required}]
  min_fee integer not null check (min_fee > 0),
  est_hours_min int, est_hours_max int,
  default_deadline_days int not null
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id),
  template_id text not null references task_templates(id),
  inputs jsonb not null,             -- owner answers
  brief jsonb not null,              -- generated snapshot (deliverables, criteria)
  fee integer not null,
  deadline date not null,
  status task_status not null default 'OPEN',
  student_id uuid references profiles(id),
  claimed_at timestamptz,
  paid_at timestamptz,
  revision_count int not null default 0 check (revision_count <= 1),
  created_at timestamptz default now()
);
-- fee >= template minimum is enforced by a trigger (min_fee lives in task_templates)

create table submissions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references tasks(id),
  student_id uuid not null references profiles(id),
  file_paths text[] not null,
  note text,
  version int not null,
  created_at timestamptz default now()
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references submissions(id),
  rubric_result jsonb not null,      -- {criterion_id: boolean}
  decision review_decision not null,
  comment text,
  created_at timestamptz default now()
);

create table proof_cards (
  slug text primary key,             -- short random id
  task_id uuid not null unique references tasks(id),
  student_id uuid not null references profiles(id),
  show_business_name boolean not null default false,
  snapshot jsonb not null,           -- frozen copy shown publicly
  confirmed_at timestamptz not null
);
```

### Row-level security (target)
- `tasks`: owners read/write their own; verified students read `OPEN` tasks and tasks they claimed.
- Claim is an atomic update: `update tasks set status='CLAIMED', student_id=$me, claimed_at=now() where id=$id and status='OPEN'` → 0 rows = already claimed.
- `proof_cards`: public `select` (anon) — the only table readable without login. Snapshot holds only public-safe fields.
- `submissions` storage bucket private; public preview copied into the proof card only after confirmation.

## 4. Task state machine (shared by prototype and target)

`lib/domain/task-machine.ts` exports `transition(task, action, actor) → task | Error`:

| From | Action | Actor | To | Guards |
|---|---|---|---|---|
| — | publish | owner | OPEN | fee ≥ template.min_fee; deadline ≥ today + 1 |
| OPEN | claim | verified student | CLAIMED | no other active claim |
| OPEN | cancel | owner | CANCELLED | — |
| CLAIMED | release | student / expiry | OPEN | — |
| CLAIMED, REVISION_REQUESTED | submit | claiming student | SUBMITTED | ≥ 1 file |
| SUBMITTED | requestRevision | owner | REVISION_REQUESTED | revision_count = 0; comment required |
| SUBMITTED | confirm | owner | CONFIRMED | all required criteria checked → issues proof card |

## 5. Brief generator

`lib/domain/brief.ts`: `buildBrief(template, inputs, fee, deadline) → Brief` — a pure function that fills the template's deliverables and acceptance criteria with the owner's inputs (e.g., "All **24** items and prices match the owner's list"). Deterministic, unit-testable, no AI.

## 6. Routes

| Route | Who | Purpose |
|---|---|---|
| `/` | everyone | Landing + "Try as owner / student" persona picker + prototype banner |
| `/owner` | owner | My tasks |
| `/owner/new` | owner | Choose template → form → brief preview → publish |
| `/owner/tasks/[id]` | owner | Task detail, review with rubric, confirm / revise, mark paid |
| `/student` | student | Open task board |
| `/student/tasks/[id]` | student | Brief, claim, submit |
| `/student/me` | student | My tasks + my proof cards |
| `/p/[slug]` | public | Verified proof card |

## 7. Security & privacy

- Collect the minimum: name, campus, campus email (students); name, business name, WhatsApp (owners).
- Student emails and owner phone numbers are never shown publicly.
- Proof cards hide the business name unless the owner opts in; exact fee hidden (fee band only).
- Templates T3/T4 forbid credential sharing; students work under the owner's account with the owner present.
- Images in submissions: owner's own photos or free-licensed sources only (acceptance criterion).
- Data retention for the pilot: delete inactive accounts on request; pilot data used only in aggregate for evaluation.

## 8. Real vs simulated (semifinal prototype)

| Part | Status in prototype |
|---|---|
| Template → brief with acceptance criteria and min. fee validation | **Working** |
| Publish, claim, submit, rubric review, revision, confirm (state machine) | **Working**, data stored in the browser |
| Proof card page | **Working** for seeded cards and for cards created in the same browser |
| Login / campus email verification | **Simulated** (persona picker, "verified" badge) |
| File upload | **Simulated** (choose from sample files) |
| Payment | **Simulated** (owner toggles "paid"); real payment off-platform in the pilot |
| Shared database across devices | **Not yet** (target: Supabase) |
| AI brief helper | **Not built** (roadmap) |

## 9. Testing

- Unit tests (Vitest) for `task-machine.ts` and `brief.ts`: every allowed and forbidden transition; fee below minimum; double claim; second revision; confirm with an unchecked required item.
- Manual end-to-end walkthrough at 375 px width before recording the video.
- Usability tests with 3 owners + 3 students before the Final (task success, time on task, issues).
