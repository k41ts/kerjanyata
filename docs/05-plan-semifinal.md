# KerjaNyata — Semifinal Plan (28–30 Nov 2026) & Roadmap to the Final

## What must be submitted (deadline Mon 30 Nov 2026, 23:59 WIB)
1. **Detailed proposal (PDF, English)** — max 10 content pages; cover, references and the signed Declaration of Originality (appendix) are not counted. A4, 11–12 pt, 1.15 spacing, 2.5 cm margins.
2. **Explanatory video (English)** — max 2:00, ≥ 1080p, clear audio, English narration or subtitles: team intro, problem & solution, prototype/user flow, what is done vs planned.

The prototype, repo and live link are **not** required deliverables, but the prototype is what we show in the video, and its progress counts for *Feasibility* and *Development Plan*.

## Lessons from the preliminary score (76/100)
| Criterion | Score | What we do now |
|---|---|---|
| P1 Problem clarity (30%) | **2/5** | Secondary evidence with real citations + quick student survey + 3 UMKM conversations; state sample sizes and limitations honestly |
| P2 Fit to case (20%) | 4/5 | Spell out the community angle: money and skills stay in the campus neighbourhood; everyday services get better |
| P3 Value & originality (25%) | 5/5 | Keep the comparison table; show the proof card in the video |
| P4 Feasibility (15%) | 5/5 | Show a working prototype + architecture + realistic roadmap |
| P5 Clarity (10%) | 4/5 | Tight structure, figures and tables, no filler |

## Schedule

### Sat 28 Nov (evening)
- [x] Project docs (PRD, flows, templates, tech spec, this plan, video script)
- [x] Validation kit (student form + UMKM script) → **team starts sharing tonight**
- [x] Secondary research with citations
- [x] graphify knowledge graph of docs → consistency audit
- [x] Prototype built early (Sat night) — Sunday morning is free for polish + proposal

### Sun 29 Nov — build + draft
| Time | Work | Owner |
|---|---|---|
| 08–09 | Scaffold Next.js + Tailwind + shadcn; domain module (state machine, brief generator) + unit tests | [DEV] |
| 09–12 | Owner flow: templates → form → brief preview → publish | [DEV] |
| 13–15 | Student flow: board → claim → submit (sample files) | [DEV] |
| 15–17 | Review rubric → confirm/revise → proof card page | [DEV] |
| 17–18 | Landing, prototype banner, mobile polish | [DEV] |
| 13–18 (parallel) | UMKM conversations A–C; chase survey responses | [MEMBERS] |
| 19–22 | Proposal draft v1 (.docx) from docs + research | Claude + [WRITER] |
| 22 | **Cut line:** if the build is late, drop revision flow and student "my tasks" page; keep publish → claim → submit → confirm → proof card | |

### Mon 30 Nov — finalize + video + submit
| Time | Work |
|---|---|
| 08–10 | Close survey (12:00 at the latest); fill results into proposal §Validation; graphify `--update` |
| 10–12 | Proposal v2: team review, member roles & contributions filled by each member, AI-use disclosure |
| 12–14 | Record screen demo (1080p, phone viewport) + team intro clip; record English narration |
| 14–16 | Edit video to ≤ 2:00, add English subtitles; export 1080p |
| 16–18 | Insert signed Declaration (official template), export PDF, check page count (≤ 10 content pages) |
| 18–20 | Final checklist below; upload; test links in a logged-out browser |
| **20:00** | **Target submission** (4 h buffer) |

## Submission checklist
- [ ] Proposal in English
- [ ] Title, team name, case, all members & roles
- [ ] Problem + target users + evidence (secondary + survey + conversations, with n and limitations)
- [ ] Existing alternatives
- [ ] Value proposition + user journey
- [ ] Core features + architecture
- [ ] Tech stack + data sources
- [ ] Honest current progress (built / simulated / planned)
- [ ] Milestones to the Final
- [ ] Contribution of each member
- [ ] Testing / validation
- [ ] Impact, risks, privacy, sustainability
- [ ] References + AI-assistance disclosure (tools and their role)
- [ ] Signed Declaration of Originality (official template) in appendix
- [ ] PDF, ≤ 10 content pages
- [ ] Video ≤ 2:00, 1080p, English
- [ ] Video shows prototype/user flow + done vs planned
- [ ] Links, sharing permissions, and a backup copy checked

## Roadmap to the Final (16 Dec)
| Dates | Milestone |
|---|---|
| 1–6 Dec | Structured interviews (5–8 owners, 5–8 students); usability test of the prototype (3 + 3) |
| 7 Dec | Top 10 announcement |
| 7–10 Dec | Supabase: auth with campus email, database + RLS, storage; claim atomicity |
| 10–13 Dec | Revision flow, paid status, claim expiry, owner consent for business name; deploy |
| 13–15 Dec | Mini pilot: first real tasks with UMKM the team knows; collect metrics |
| 16 Dec | Final presentation with pilot results |

After the competition: 4-week pilot with 3–5 UMKM (original plan weeks 4–7), then decide on payment integration and a second campus.

## Team roles (fill in — must reflect real contributions)
| Member | Role | Contributions to the semifinal |
|---|---|---|
| Zaidan Ikram | Tech Lead, Software Engineering | Technical design; prototype (domain core, 10 unit tests, flows, proof card) built with AI assistance; code review |
| Agra Raditya Bintang Tarigan | QA, Project Management | Schedule and checklist; end-to-end testing on phone and desktop; survey and owner outreach |
| Ezra Mathias Haholongan Hutagaol | Infrastructure | GitHub repo and live deployment; target Supabase architecture |
| Dzawq Firas Sonojoyo | UI/UX | User flows and Figma demo storyboard; templates; responsive layout |

## AI-use disclosure (draft, for proposal & README)
Claude (Anthropic), used through Claude Code, helped draft project documents (PRD, technical spec, survey questions), summarise secondary research, and write parts of the prototype code. The team chose the problem, the scope, the templates and fees, ran the survey and interviews, reviewed and edited all generated text and code, and is responsible for every decision. The prototype itself uses no AI.
