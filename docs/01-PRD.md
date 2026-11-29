# KerjaNyata — Product Requirements Document (PRD)

| | |
|---|---|
| Product | KerjaNyata: Verified Micro-Tasks Between Local UMKM and Student Freelancers |
| Team | Firas Suka Ninja (GDG Bandung ITB — STACK 2026, Case 2: Stronger Communities and Everyday Services) |
| Stage | Semifinal (proposal + prototype). Final on 16 Dec 2026 |
| Status | Draft v1 — 28 Nov 2026 |
| Owner | [PRODUCT LEAD] |

> **Evidence status.** The size of the problem is still a **hypothesis**. Evidence so far: (a) team observations, (b) secondary sources (see `docs/research/secondary-evidence.md`), (c) a quick student survey and 3 UMKM conversations run 28–30 Nov 2026 (see `docs/validation/`). Numbers in this PRD that are not yet backed by those sources are marked **⚠️ ASSUMPTION**.

---

## 1. Problem

**UMKM side.** Micro and small businesses near campuses (food stalls, laundries, print shops, small cafés) need small, recurring digital tasks: a printed price list or menu, a promotional poster, a Google Business Profile listing, a WhatsApp Business catalog, a few Instagram posts. Owners often skip these or do them hastily because:
- agencies are too expensive for a one-off small job,
- unknown freelancers are hard to trust (quality, deadline, price creep),
- owners do not know how to write a brief, so results miss what they wanted.

**Student side.** First- to third-year students with basic design or web skills cannot win a first paying client. On open marketplaces a new profile has no reviews, so clients choose sellers who already have them (the *cold-start* problem). Course projects and practice briefs (e.g., Frontend Mentor) give skills but no real client and no proof that a real business accepted the work.

**The gap.** Both sides already exist within walking distance of each other, but there is no low-risk, standardized way for them to transact a *small* task and leave behind *verifiable* proof that it happened.

## 2. Target users & personas

| Persona | Who | Job to be done | Pains | Gains |
|---|---|---|---|---|
| **Bu Sari** (UMKM owner) | Runs a food stall near campus, 2 staff, uses WhatsApp daily, no one handles "digital" | "Get a clean printed price list and appear on Google Maps without spending much or babysitting someone." | Agency quotes are high; nephew helps but is unreliable; does not know what to ask for | Predictable fixed price, clear checklist, pays only after confirming |
| **Dimas** (student contributor) | 2nd-year student, can use Canva/Figma, zero client history | "Get my first real paid client and something I can show the next client." | No reviews, competes with seniors on price, vague briefs, fear of not being paid | Clear brief, guaranteed minimum fee, a public verified proof card |

Primary scope: **one campus area** (around ITB, Bandung ⚠️ ASSUMPTION: configurable) and **five task templates**.

## 3. Goals and non-goals

**Goals (pilot, Dec 2026 – Jan 2027)**
- G1. UMKM can post a well-specified small digital task in under 3 minutes without writing a brief from scratch.
- G2. Students without a track record can claim real paid tasks and earn verifiable proof of work.
- G3. Every completed task is confirmed by the owner against an explicit rubric, not a vague star rating.
- G4. No unpaid labor: every task carries a fixed minimum fee.

**Non-goals (for now)**
- An open marketplace with bidding, price negotiation, or ranking of students.
- In-app payment escrow (payment happens outside the app during the pilot; the app records it).
- AI ranking or AI scoring of students. AI is not part of the semifinal prototype; an optional "free text → structured brief" helper is on the roadmap, always with templates as fallback, and AI never ranks students.
- Large projects (full websites, branding packages).

## 4. Core user journey

1. **Owner picks a template** (e.g., "Printed price list").
2. **Owner fills a short form** (business name, items and prices, preferred colors, deadline). The system **builds a brief** with deliverables, **acceptance criteria**, and a **fixed minimum fee** (owner may pay more, never less).
3. **Student (verified by campus email)** browses open tasks and **claims** one. A task can be claimed by only one student at a time.
4. **Student submits** the result (file + short note).
5. **Owner reviews against the rubric** (the acceptance criteria as a checklist). All required items met → **Confirm**; otherwise → **Request revision** with comments (one revision included).
6. On confirmation, the owner marks the fee as paid and the system issues a **verified proof card**: a public link showing the work, the brief, the rubric result, the owner's confirmation and the date.
7. The student shares the proof card link with future clients (on Fastwork, Instagram, CV, LinkedIn).

## 5. Functional requirements

Priority: **P0** = must exist in the semifinal prototype; **P1** = should exist by the Final; **P2** = later.

| ID | Requirement | Priority | Semifinal prototype (target) |
|---|---|---|---|
| FR-01 | Owner can choose one of 5 task templates | P0 | In prototype |
| FR-02 | Owner fills template fields; system generates a brief with deliverables, acceptance criteria, fee and deadline | P0 | In prototype |
| FR-03 | Fee cannot be lower than the template's minimum fee (validated) | P0 | In prototype |
| FR-04 | Owner publishes a task; it appears on the student task board | P0 | In prototype |
| FR-05 | Student sees open tasks filtered to their campus area, with fee, deadline, estimated hours | P0 | In prototype |
| FR-06 | Student claims a task; claimed tasks disappear from the board; double claims are rejected | P0 | In prototype |
| FR-07 | Student submits a result (file + note) | P0 | In prototype (file upload simulated with sample files) |
| FR-08 | Owner reviews the submission against the rubric checklist | P0 | In prototype |
| FR-09 | Owner confirms or requests one revision with comments | P0 (confirm) / P1 (revision) | In prototype |
| FR-10 | On confirmation, a public proof card is generated with a shareable link | P0 | In prototype |
| FR-11 | Proof card shows work preview, template, rubric result, owner confirmation, date, fee band (not exact fee unless owner allows) | P0 | In prototype |
| FR-12 | Student profile lists all their proof cards | P1 | In prototype (basic) |
| FR-13 | Student verification via campus email domain (magic link) | P1 | **Simulated** (badge only) |
| FR-14 | Owner marks fee as paid; unpaid confirmed tasks are flagged | P1 | **Simulated** (toggle) |
| FR-15 | Persistent accounts and data (Supabase Auth + PostgreSQL + Storage) | P1 | **Planned** (prototype uses seeded local data) |
| FR-16 | Claim expiry: claim auto-released if not submitted by deadline | P1 | Planned |
| FR-17 | Owner can report a problem; admin (team) mediates | P1 | Planned |
| FR-18 | Optional AI helper turns owner free text into a structured brief; template fallback | P2 | Planned |
| FR-19 | Public student portfolio page aggregating proof cards | P2 | Planned |
| FR-20 | Pilot metrics dashboard for the team | P2 | Planned |

## 6. Non-functional requirements

- **Mobile first:** usable on a 360–414 px phone screen; owners mainly use phones.
- **Bahasa Indonesia UI** for users; English for competition documents.
- **Low data:** no heavy media on lists; images compressed.
- **Privacy:** proof cards show only what the owner allowed (business name optional, exact fee hidden by default); student email never public. See tech spec §Security & privacy.
- **Honest labelling:** any simulated data or feature in the prototype carries a visible "Demo / simulated" label.

## 6b. Fit to Case 2 — Stronger Communities and Everyday Services

*(Added after the graphify audit showed the case and the campus-area scope were not linked to any feature.)*

| Case theme | How KerjaNyata serves it | Feature / rule |
|---|---|---|
| **Stronger communities** | Money and skills circulate inside one campus neighbourhood: students earn from the shops they already eat and print at; owners get help from people they can meet in person | Campus-area scope (FR-05); campus-verified students (FR-13); T3/T4 done on-site with the owner |
| **Everyday services** | The tasks are the small things that make a neighbourhood shop easier to use: a readable price list, a correct Google Maps pin and opening hours, a WhatsApp catalog | Templates T1–T5 |
| **Trust between strangers** | Explicit acceptance criteria and owner confirmation replace "trust me" | Rubric review (FR-08/09), proof card (FR-10/11) |
| **Fairness** | No unpaid "portfolio work" for students; predictable cost for owners | Fixed minimum fee (FR-03), paid status (FR-14) |
| **Local ownership & sustainability** | Templates and rubrics are content that campus organizations (himpunan, career center) can curate after the team | §9 Risks: dependence on the team |

## 7. Differentiation

| | Fastwork / Upwork (marketplaces) | Frontend Mentor (practice briefs) | Informal help (relatives, friends) | **KerjaNyata** |
|---|---|---|---|---|
| Real client | Yes | No | Yes | **Yes, local UMKM** |
| Who writes the brief | Client, free text | Platform | Nobody | **Template generates it, with acceptance criteria** |
| Beginner chance | Low (competes with reviewed sellers) | n/a | n/a | **High (small tasks, campus-verified students only)** |
| Price | Negotiated | Free | Often unpaid | **Fixed minimum fee** |
| Proof of work | Star review on that platform | Certificate of practice | None | **Portable public proof card with rubric confirmation** |

## 8. Success metrics

| Metric | Definition | Pilot target ⚠️ ASSUMPTION |
|---|---|---|
| Confirmed tasks | Tasks reaching CONFIRMED | ≥ 10 across 3–5 UMKM |
| Time to confirmation | Publish → confirm, median | ≤ 5 days |
| First-pass acceptance | Confirmed without revision | ≥ 60% |
| Owner repeat rate | Owners posting a 2nd task | ≥ 50% |
| Student outcome | Students who win a paid client elsewhere within 2 months, self-reported, using the proof card | Tracked, no target yet |
| Unpaid confirmed tasks | Confirmed but not marked paid after 7 days | 0 |

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Too few tasks (demand side cold start) | Start with UMKM the team already knows; templates make posting cheap; team members seed first tasks with owners in person |
| Unpaid or underpaid labor | Mandatory minimum fee per template; paid-status tracking; owners who do not pay are blocked |
| Low quality hurts owner trust | Acceptance criteria up front, one revision, small scope; only verified students |
| Disputes | Rubric makes expectations explicit; team mediates during the pilot |
| Privacy of owners and students | Minimal public data on proof cards; owner consent for business name; no student contact data public |
| Dependence on the team | Templates and rubric are content, not code; campus organizations (himpunan, career center) can take over curation |

## 10. Validation plan

1. **Now (28–30 Nov):** secondary research + quick student survey (≥ 20) + 3 UMKM conversations → `docs/validation/`.
2. **Before the Final (Dec):** structured interviews with 5–8 owners and 5–8 students; usability test of the prototype with 3 owners and 3 students (task completion, time on task, confusion points).
3. **Pilot (4 weeks, 3–5 UMKM near campus):** measure §8 metrics.

## 11. Open decisions

- ⚠️ ASSUMPTION: 5th template = "Instagram feed pack (3 posts)". Alternative: "Simple product photos".
- ⚠️ ASSUMPTION: minimum fees (see `03-task-templates.md`) to be checked against survey Q9 and owner answers.
- Payment: keep off-platform for the pilot, or add a payment gateway after it.
