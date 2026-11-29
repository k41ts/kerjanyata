# KerjaNyata

**Verified micro-tasks between local UMKM and student freelancers.**
Team *Firas Suka Ninja* · GDG Bandung ITB STACK 2026 · Case 2: Stronger Communities and Everyday Services.

**Live prototype:** https://kerjanyata.vercel.app (simulated data; pick a demo persona on the first screen; works on phone and desktop)

Owners of small businesses near campus pick a task template (price list, promo poster, Google Business Profile, WhatsApp catalog, Instagram feed pack). KerjaNyata generates a brief with acceptance criteria and a mandatory minimum fee. A campus-verified student claims and delivers the task, the owner confirms it against a rubric, and the student receives a public **verified proof card**.

## Status (semifinal prototype)

| Part | Status |
|---|---|
| Templates → generated brief with acceptance criteria, minimum-fee validation | Working |
| Publish → claim → submit → rubric review → one revision → confirm (state machine) | Working, unit-tested |
| Public proof card `/p/[slug]` with owner-controlled business-name visibility | Working (seeded cards everywhere; new cards only in the browser that created them) |
| Login and campus-email verification | **Simulated** (persona picker) |
| File upload | **Simulated** (sample files) |
| Payment | **Simulated** ("mark as paid"); off-platform during the pilot |
| Shared database (Supabase Auth, PostgreSQL, Storage) | Planned for the Final |
| AI brief helper | Not built (roadmap, optional; never ranks students) |

All people, businesses and data in the prototype are fictional demo data.

## Run locally

```bash
cd web
npm install --legacy-peer-deps
npm run dev      # http://localhost:3000
npx vitest run   # domain unit tests
```

## Project layout

```
docs/                 PRD, user flows, templates, tech spec, plan, video script, research, validation kit
web/src/lib/domain/   pure domain logic: templates, brief generator, task state machine (+ tests)
web/src/lib/repo/     local repository (browser storage) — swapped for Supabase in the target build
web/src/app/          Next.js pages: owner, student, public proof card
```

## AI-use disclosure

Claude (Anthropic), used through Claude Code, helped draft the project documents (PRD, technical spec, survey questions), summarise secondary research, and write parts of the prototype code. The team chose the problem, scope, templates and fees, runs the survey and interviews, and reviewed and edited all generated text and code. The prototype itself uses no AI.
