# KerjaNyata — User Flows & Screens

## 1. End-to-end flow

```mermaid
sequenceDiagram
    actor O as UMKM owner
    participant K as KerjaNyata
    actor S as Student (campus-verified)
    actor V as Future client (public)
    O->>K: Pick template + answer short form
    K->>O: Brief preview (deliverables, acceptance criteria, min. fee, deadline)
    O->>K: Publish task
    S->>K: Browse open tasks (campus area)
    S->>K: Claim task
    K-->>O: "Task claimed by Dimas"
    S->>K: Submit result (file + note)
    K-->>O: "Result ready for review"
    O->>K: Check rubric items
    alt All required items met
        O->>K: Confirm + mark fee paid
        K->>S: Proof card issued (public link)
        S->>V: Shares proof card link
    else Something missing
        O->>K: Request revision (comment)
        S->>K: Resubmit (1 revision included)
    end
```

## 2. Task status (state machine)

```mermaid
stateDiagram-v2
    [*] --> OPEN: owner publishes
    OPEN --> CLAIMED: student claims
    OPEN --> CANCELLED: owner cancels
    CLAIMED --> OPEN: claim released / expired
    CLAIMED --> SUBMITTED: student submits
    SUBMITTED --> REVISION_REQUESTED: owner requests revision (max 1)
    REVISION_REQUESTED --> SUBMITTED: student resubmits
    SUBMITTED --> CONFIRMED: owner confirms (all required rubric items)
    CONFIRMED --> [*]: proof card issued
```

Rules: only the owner can publish, cancel, request revision, confirm. Only the claiming student can submit. Only one active claim per task. CONFIRMED is final.

## 3. Owner flow (mobile)

| # | Screen | Key elements | Empty / error states |
|---|---|---|---|
| O1 | Owner home | My tasks grouped by status; "New task" button | No tasks yet → big "Post your first task" card with the 5 templates |
| O2 | Choose template | 5 cards: name, example image, min. fee, est. time | — |
| O3 | Task form | Template-specific fields; fee input prefilled with minimum; deadline | Fee below minimum → inline error "Minimum fee for this task is Rp75.000" |
| O4 | Brief preview | Generated brief: deliverables, acceptance criteria, fee, deadline; "Publish" | — |
| O5 | Task detail | Status timeline; claimed-by student (name, campus, verified badge, past proof cards) | Waiting for a claim → "Usually claimed within a day ⚠️" (shown only once we have data) |
| O6 | Review | Submission preview; rubric checklist; "Confirm" (enabled only when all [R] checked); "Request revision" with comment | Second revision → disabled, explanation |
| O7 | Confirmed | Mark fee paid; proof card preview; share/permission toggle "show my business name" | — |

## 4. Student flow (mobile)

| # | Screen | Key elements | Empty / error states |
|---|---|---|---|
| S1 | Task board | Open tasks near campus; fee, deadline, est. hours, template tag | No open tasks → "No tasks right now" + notify toggle (planned) |
| S2 | Task detail | Full brief + acceptance criteria; "Claim this task" | Already claimed by someone else → "This task was just claimed" |
| S3 | My tasks | Claimed / submitted / revision / confirmed | — |
| S4 | Submit | File (simulated in prototype), note; checklist self-check against criteria | Missing file → error |
| S5 | My proof cards | List of proof cards with copy-link buttons | No cards yet → "Finish your first task to earn a proof card" |

## 5. Public flow

| # | Screen | Key elements |
|---|---|---|
| P1 | Proof card `/p/[slug]` | Student name + campus (verified), work preview, template, rubric result (✔ per criterion), "Confirmed by [business or 'a local UMKM'] on [date]", fee band, KerjaNyata verification footer. No login required. |
| L1 | Landing `/` | Value proposition for both sides; "Try the demo as owner / as student"; clear "Prototype — simulated data" banner |

## 6. Demo personas (prototype)

| Persona | Role | Notes |
|---|---|---|
| Bu Sari — "Warung Bu Sari" (fictional) | Owner | Food stall, has 1 open task and 1 task awaiting review |
| Pak Joko — "Laundry Kilat" (fictional) | Owner | Has 1 confirmed task (proof card exists) |
| Dimas Pratama (fictional) | Student, year 2 | 0 proof cards at start → earns the first one in the demo |
| Nadia Putri (fictional) | Student, year 3 | 2 proof cards (showcase) |

All personas and businesses are fictional and labelled as demo data in the UI.
