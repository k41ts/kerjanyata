# KerjaNyata — Project Docs Index

**One line:** a mobile-friendly web app where local UMKM post small, fixed-scope digital tasks from templates, campus-verified students complete them, and owners confirm against a rubric so students earn a public, verified proof card.

| Doc | What it covers |
|---|---|
| [01-PRD.md](01-PRD.md) | Problem, personas, goals, functional requirements (FR-xx), metrics, risks |
| [02-user-flows.md](02-user-flows.md) | End-to-end flow, task state machine, screens per role |
| [03-task-templates.md](03-task-templates.md) | The 5 templates: inputs, deliverables, acceptance criteria, minimum fees |
| [04-tech-spec.md](04-tech-spec.md) | Stack, architecture, data model + SQL, state machine, routes, privacy, real vs simulated |
| [05-plan-semifinal.md](05-plan-semifinal.md) | Submission requirements, schedule to 30 Nov, checklist, roadmap to the Final, roles, AI disclosure |
| [06-video-script.md](06-video-script.md) | 2-minute explanatory video script |
| [validation/validation-kit.md](validation/validation-kit.md) | Student survey, UMKM conversation script, results template |
| [research/secondary-evidence.md](research/secondary-evidence.md) | Secondary evidence with citations (verified / unverified / gaps) |
| [source/abstrak-kerjanyata.pdf](source/abstrak-kerjanyata.pdf) | Preliminary abstract (scored 76/100) |

## Status (28 Nov 2026)
- Docs: draft v1, audited with graphify (added §6b "Fit to Case 2" to the PRD after the audit).
- Prototype: working end-to-end in `web/` (Next.js, simulated data); 10 domain unit tests pass. Responsive (phone + desktop) since 29 Nov. Live at https://kerjanyata.vercel.app (Vercel project `kerjanyata`, team account zaidanikram). See root README for real vs simulated.
- Evidence: secondary research done (17 sources); student survey and 3 UMKM conversations running until 30 Nov 12:00.
- Next: proposal draft (.docx), video recording.
