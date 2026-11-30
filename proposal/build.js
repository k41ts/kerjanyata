// Builds KerjaNyata_Semifinal_Proposal.docx. Run: node build.js
// Inline markup in strings: **bold**, [[TO FILL]] (yellow highlight placeholder), ^n^ (citation, plain).
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, ImageRun, Footer, PageNumber, LevelFormat, PageBreak,
  SectionType, VerticalAlign,
} = require("docx");

// Set to true only once REAL survey/UMKM results (Google Form export with timestamps, owner notes) are filled into §2.3.
const HAVE_PRIMARY_DATA = true;

const FONT = "Arial";
const INK = "1D2621", GREEN = "1F6B4F", MUTED = "5F6B64", LINE = "D9D2C4", HEAD_BG = "E3EFE8", ALT_BG = "F8F6F1";
const CONTENT_W = 9072; // A4 width 11906 - 2 x 1417 (2.5 cm margins)

// ---------- inline helpers ----------
function runs(text, base = {}) {
  const parts = String(text).split(/(\*\*.+?\*\*|\[\[.+?\]\])/g).filter(Boolean);
  return parts.map((p) => {
    if (p.startsWith("**")) return new TextRun({ text: p.slice(2, -2), bold: true, font: FONT, ...base });
    if (p.startsWith("[[")) return new TextRun({ text: `[${p.slice(2, -2)}]`, highlight: "yellow", font: FONT, ...base });
    return new TextRun({ text: p, font: FONT, ...base });
  });
}
const P = (text, opts = {}) =>
  new Paragraph({ children: runs(text, opts.run), spacing: { after: 100, ...(opts.spacing || {}) }, alignment: opts.align, keepNext: opts.keepNext });
const H1 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: FONT })] });
const H2 = (text) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT })] });
const B = (text, level = 0) => new Paragraph({ numbering: { reference: "bullets", level }, children: runs(text), spacing: { after: 50 } });
const Caption = (text) =>
  new Paragraph({ children: runs(text, { size: 18, color: MUTED, italics: true }), alignment: AlignmentType.CENTER, spacing: { before: 60, after: 160 } });

function Fig(file, widthPx, caption) {
  const buf = fs.readFileSync(path.join(__dirname, "figures", file));
  // PNG size from IHDR
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 80, after: 0 },
      children: [new ImageRun({ type: "png", data: buf, transformation: { width: widthPx, height: Math.round((widthPx * h) / w) } })],
    }),
    Caption(caption),
  ];
}

const border = { style: BorderStyle.SINGLE, size: 4, color: LINE };
const borders = { top: border, bottom: border, left: border, right: border };

function T(headers, rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const scale = CONTENT_W / total;
  const ws = widths.map((w) => Math.floor(w * scale));
  ws[ws.length - 1] += CONTENT_W - ws.reduce((a, b) => a + b, 0);
  const size = opts.size || 18; // 9 pt in tables
  const cell = (text, i, isHead, rowIdx) =>
    new TableCell({
      borders,
      width: { size: ws[i], type: WidthType.DXA },
      verticalAlign: VerticalAlign.TOP,
      shading: isHead ? { fill: HEAD_BG, type: ShadingType.CLEAR, color: "auto" } : rowIdx % 2 ? { fill: ALT_BG, type: ShadingType.CLEAR, color: "auto" } : undefined,
      margins: { top: 50, bottom: 50, left: 90, right: 90 },
      children: String(text).split("\n").map((line) =>
        new Paragraph({ children: runs(line, { size, bold: isHead || undefined, color: isHead ? GREEN : INK }), spacing: { after: 0, line: 240 } })),
    });
  return [
    new Table({
      width: { size: CONTENT_W, type: WidthType.DXA },
      columnWidths: ws,
      rows: [
        ...(opts.noHeader ? [] : [new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((h, i) => cell(h, i, true, 0)) })]),
        ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false, ri + 1)) })),
      ],
    }),
    new Paragraph({ children: [], spacing: { after: 80 } }),
  ];
}

// ---------- content ----------
const cover = [
  new Paragraph({ spacing: { before: 2200, after: 200 }, children: [new TextRun({ text: "STACK 2026 · GDG Bandung Institute of Technology", font: FONT, size: 22, color: MUTED })] }),
  new Paragraph({ spacing: { after: 120 }, children: [new TextRun({ text: "KerjaNyata", font: FONT, size: 72, bold: true, color: GREEN })] }),
  new Paragraph({ spacing: { after: 600 }, children: [new TextRun({ text: "Verified Micro-Tasks Between Local UMKM and Student Freelancers", font: FONT, size: 32, color: INK })] }),
  new Paragraph({ spacing: { after: 400 }, children: [new TextRun({ text: "Semifinal Detailed Proposal", font: FONT, size: 26, bold: true })] }),
  ...T(["", ""], [
    ["Team", "Firas Suka Ninja"],
    ["Selected case", "Case 2: Stronger Communities and Everyday Services"],
    ["Members", "Ezra Mathias Haholongan Hutagaol\nZaidan Ikram\nDzawq Firas Sonojoyo\nAgra Raditya Bintang Tarigan"],
    ["Live prototype", "https://kerjanyata.vercel.app (fictional demo data)"],
    ["Date", "30 November 2026"],
  ], [2600, 6472], { size: 21, noHeader: true }),
  new Paragraph({ spacing: { before: 600 }, children: runs("Content pages are numbered in the footer (limit: 10). The cover, references, AI-use disclosure and the appendix (signed Declaration of Originality) are not counted.", { size: 18, color: MUTED, italics: true }) }),
];

const body = [
  // 1
  H1("1. Project Overview and Team"),
  P("**KerjaNyata** is a mobile-first web application that lets owners of micro and small businesses (UMKM) near a campus post small, fixed-scope digital tasks from templates, such as a printed price list or a Google Maps listing. Campus-verified students complete them for a mandatory minimum fee. The owner confirms the result against an explicit rubric, and the student receives a public **verified proof card** that shows the work and the confirmation. The first version covers one campus area (around Binus University, Jakarta) and five task templates."),
  ...T(["Member", "Role", "Main responsibilities in this project"], [
    ["Zaidan Ikram", "Tech Lead, Software Engineering", "Architecture, domain logic and prototype code; technical decisions"],
    ["Agra Raditya Bintang Tarigan", "QA, Project Management", "Schedule and submission checklist; testing the prototype flows; coordinating validation"],
    ["Ezra Mathias Haholongan Hutagaol", "Infrastructure", "Deployment and hosting, repository, planned database and storage setup"],
    ["Dzawq Firas Sonojoyo", "UI/UX", "User flows, screen design and usability of the prototype"],
  ], [3000, 1700, 4372]),

  // 2
  H1("2. Problem Background and Evidence"),
  H2("2.1 The problem"),
  P("**Small businesses lack someone to set up their basic digital presence.** A food stall, laundry or print shop needs small, recurring digital work: a readable price list, a promo poster, an accurate Google Maps listing with opening hours, a WhatsApp Business catalog. Owners skip these or do them hastily. Agencies are too expensive for a one-off job, unknown freelancers are hard to trust, and owners do not know how to write a brief."),
  P("**Beginner students cannot win a first paying client.** First- to third-year students with basic design or web skills compete on open marketplaces against sellers who already have reviews. Without a first job they have no review, and without a review they do not get a first job. Course projects and practice briefs build skills but leave no proof that a real business accepted the work."),
  P("Both groups are within walking distance of each other, but there is no low-risk, standardized way to transact a small task and leave behind verifiable proof that it happened."),
  H2("2.2 Secondary evidence"),
  P("Our preliminary abstract relied on team observations. For this proposal we collected published evidence. Every figure below was checked on the cited page, and where definitions differ (e.g., all UMKM vs. QRIS registrants) we quote each figure on its own terms."),
  ...T(["Evidence", "What it shows for KerjaNyata"], [
    ["The government reported reaching its target of 30 million digitized UMKM in 2024, but the count is based on about 32 million **QRIS** (payment QR) registrants, most of whom have no marketplace account [1].", "“Digitized” often means a payment code, not a usable digital presence."],
    ["A 2022 Kemenkop UKM survey found only **20%** of UMKM had adopted digital technology; **30%** named limited resources as a barrier [2].", "Owners lack time and staff, not only devices."],
    ["**97%** of micro and ultra-micro owners already have a device, internet and social media, yet their e-commerce-use index scored only **20.50**, attributed to inadequate skills (n = 402) [3]. A separate survey of 206 UMKM cites limited knowledge (23.8%) and an unprepared workforce (19.9%) [3].", "The gap is skills and set-up, which students can supply."],
    ["Among Indonesian e-commerce businesses, **95.33%** sell through instant messaging and **33.29%** through social media; only **1.77%** have their own website [5], [6].", "Supports WhatsApp-catalog and Instagram templates instead of websites."],
    ["West Java has the largest number of non-agricultural UMKM: **5.43 million (17.97%)** of 30.21 million nationally (end of 2025) [4].", "Large UMKM base; Greater Jakarta includes West Java cities (Bekasi, Depok, Bogor)."],
    ["In a field experiment with **952** novices on an online labor market, being hired and receiving a detailed public evaluation substantially improved their later employment; firms under-hire novices because first-job information is a public good [9]. An intermediary’s endorsement had a similar effect [10].", "Academic basis for the verified proof card and the campus-verification signal."],
    ["Open unemployment for ages 15–24 was **16.16%** in February 2025, the highest of any age group [11]; people aged 20–25 take **9–13 months** on average to enter work [12].", "Students need early, real work experience."],
    ["An established Indonesian design platform lists UMKM logo design and Instagram feed design from **Rp99,000** [7], [8].", "Anchors our minimum fees of Rp75,000–100,000 for beginners."],
  ], [5900, 3172]),
  ...(HAVE_PRIMARY_DATA ? [
  H2("2.3 Primary evidence (quick survey, 29 November 2026)"),
  P("To move beyond anecdotes we ran two one-minute online forms, shared through the team’s own networks. These are small convenience samples, not limited to one campus, so they show direction, not prevalence. Figures are as of 29 November; both forms stayed open until 30 November, 12:00."),
  ...T(["Students (n = 12; 10 in year 1–3)", "Result"], [
    ["Never paid by a client they did not already know", "9 of 12 (75%)"],
    ["No work for a real client in their portfolio", "7 of 12 (58%); none has three or more"],
    ["Top barriers to a first client (up to 3 each)", "Not knowing where to start 8 (67%); no real-work portfolio 7 (58%); no time 4 (33%). Losing on price and unclear briefs: 1 each"],
    ["Interest in small paid tasks from nearby UMKM with a clear brief and owner-verified proof", "9 of 12 rated 4–5 of 5 (mean 3.9); nobody rated 1–2"],
    ["Fair fee for one promo poster", "Most common: Rp100–150k (6 of 12); 3 of 12 chose under Rp50k"],
    ["Left contact details for the December pilot", "4"],
  ], [5200, 3872], { size: 19 }),
  B("**UMKM owner** (n = 1, a food stall running 3–5 years): has a printed menu, a Google Maps listing and Instagram, all made by the owner; has no promo poster or WhatsApp catalog because there was **no time**; would “maybe” try a fixed-price task confirmed with a checklist; considers **under Rp50k** fair for a price list. This is a single response and we treat it as a prompt for interviews, not as a finding."),
  P("**What this tells us.** The student side matches our problem statement: the main barriers are a missing real-work portfolio and not knowing where to start, which are exactly what templates and proof cards address, while price competition and unclear briefs were rarely chosen. The single owner response raises a **price risk**: the stated fair price is below our Rp75k minimum fee (Section 8.3)."),
  ] : [
  H2("2.3 Primary evidence (in progress)"),
  P("We prepared an 8-question student survey (one-minute online form) and a 7-question conversation script for UMKM owners; both are in our validation kit. At the time of submission we did not yet have enough responses to report, so this proposal states **no primary figures** rather than present numbers we cannot stand behind. Our problem statement therefore rests on the published evidence in Section 2.2 and on the team observation below."),
  ]),
  B("**Team observation:** one member has handled digital work for a family-run small business since August, an example of owners relying on informal help from relatives; the same member opened a freelance marketplace profile in October 2026, where a new profile has no reviews for clients to judge. We report this as context, not as evidence of prevalence."),
  P("**Still unknown:** how many UMKM around the Binus campus lack a Google Business Profile, how much they would pay, and how many students already freelance. Structured interviews and a usability test before the Final (Section 9) address these gaps."),

  // 3
  H1("3. Target Users and Existing Alternatives"),
  ...T(["", "UMKM owner (e.g., “Bu Sari”, food stall)", "Student contributor (e.g., “Dimas”, 2nd year)"], [
    ["Who", "Owner of a micro business near campus, 0–5 staff, uses WhatsApp daily, nobody handles digital work", "1st–3rd-year student with basic Canva/Figma or web skills and no client history"],
    ["Job to be done", "Get a clean price list or appear on Google Maps without spending much or supervising someone", "Get a first real paid client and something credible to show the next client"],
    ["Pains", "Agency prices; unreliable informal help; cannot write a brief; fear of paying for poor work", "No reviews; competes with seniors on price; vague briefs; risk of unpaid “portfolio” work"],
    ["What they need", "Fixed price, clear checklist, pay only after confirming", "Clear brief, guaranteed minimum fee, verifiable proof of work"],
  ], [1500, 3786, 3786]),
  ...T(["Alternative", "Strength", "Gap that KerjaNyata fills"], [
    ["Open marketplaces (Fastwork [14], Upwork [15])", "Large demand, ratings", "Beginners lose to reviewed sellers; clients write free-text briefs; prices negotiated"],
    ["Design platforms / agencies (e.g., Sribu [7])", "Professional quality", "Price and process are heavy for a Rp75k task; no student pathway"],
    ["Practice briefs (Frontend Mentor [16])", "Realistic briefs", "No real client, no payment, no external confirmation"],
    ["Kampus Merdeka programs [13]", "Large scale, credits", "Semester-long cohorts; not suited to a two-day task for a nearby shop"],
    ["Informal help (relatives, friends)", "Trust, free", "Often unpaid, unreliable, leaves no proof for the student"],
  ], [2700, 2000, 4372]),

  // 4
  H1("4. Proposed Solution and Value Proposition"),
  P("KerjaNyata standardizes the small digital task so that both sides take little risk. **Templates** replace free-text briefs, **acceptance criteria** replace vague expectations, a **minimum fee** replaces negotiation, and an **owner-confirmed proof card** replaces a platform-bound star rating."),
  B("**For owners:** post a task in about three minutes, know the price in advance, and confirm only when every required criterion is met (one revision included)."),
  B("**For students:** claim real paid tasks without competing against reviewed sellers, and keep a portable, verifiable record of each confirmed job that can be shared on any platform, CV or portfolio."),
  B("**For the neighbourhood (Case 2):** money and skills circulate within one campus area; everyday services become easier to use (correct opening hours, readable prices, reachable catalogs); trust grows through explicit, checkable agreements instead of personal connections only."),
  P("**Scope of version 1:** one campus area, five templates (printed price list/menu, promotional poster, Google Business Profile, WhatsApp Business catalog, three-post Instagram feed pack), campus-email verification for students, rubric review, proof cards. **Out of scope:** bidding, in-app escrow payment, large projects (full websites, branding), and any ranking of students."),

  // 5
  H1("5. Features and User Journey"),
  ...Fig("fig1-journey.png", 600, "Figure 1. Core user journey: the owner’s steps (top) and the student’s steps (bottom) end in a public proof card."),
  ...T(["Core feature", "What it does", "Why it matters"], [
    ["Task templates and brief generator", "Turns 3–5 owner answers into a brief with deliverables, acceptance criteria, fee and deadline", "Owners do not need to know how to write a brief"],
    ["Minimum fee", "Rejects any fee below the template minimum (owners may pay more)", "Prevents unpaid labor; predictable cost"],
    ["Single claim", "A task can be claimed by one verified student; double claims are rejected", "No bidding wars; clear responsibility"],
    ["Rubric review", "Owner checks each criterion; confirm is enabled only when all required items are met; one revision", "Replaces subjective ratings with explicit agreement"],
    ["Verified proof card", "Public page with the work, brief, rubric result, owner confirmation and date; business name shown only with owner consent; fee shown as a band", "Portable proof that solves the first-client problem"],
    ["On-site safety rules", "Google Business Profile and WhatsApp tasks are done on the owner’s account, with the owner present; no passwords are shared", "Protects owners’ accounts"],
  ], [2200, 3900, 2972]),
  ...T(["Template", "Main deliverable", "Min. fee*", "Effort"], [
    ["T1 Printed price list / menu", "Print-ready PDF (A4/A5) + PNG + editable source", "Rp75,000", "2–4 h"],
    ["T2 Promotional poster", "One design in up to two sizes + source", "Rp75,000", "2–3 h"],
    ["T3 Google Business Profile", "Listing completed under the owner’s account, ≥3 photos", "Rp100,000", "2–4 h"],
    ["T4 WhatsApp Business catalog", "Catalog, profile and greeting set up on the owner’s phone", "Rp75,000", "2–3 h"],
    ["T5 Instagram feed pack", "Three 1080×1350 posts with captions", "Rp100,000", "3–5 h"],
  ], [2700, 4000, 1300, 1072]),
  P("*Fees are initial values anchored just below a known platform entry price [7], [8]; early survey answers already diverge (students: mostly Rp100–150k for a poster; one owner: under Rp50k for a price list), and fees will be revised after the owner interviews.", { run: { size: 18, color: MUTED } }),

  // 6
  H1("6. Technical Design"),
  H2("6.1 Architecture"),
  ...Fig("fig2-architecture.png", 600, "Figure 2. Architecture. The domain core is shared; only the repository behind it changes from the prototype (A) to the target (B)."),
  P("All business rules live in a small, framework-independent **domain core**: a pure **task state machine** (OPEN → CLAIMED → SUBMITTED → [REVISION_REQUESTED → SUBMITTED] → CONFIRMED, plus CANCELLED) and a deterministic **brief generator**. Pages call the core through a **repository interface**. In the semifinal prototype the repository stores data in the browser; for the Final it becomes Next.js server actions backed by Supabase, without rewriting screens or rules."),
  H2("6.2 Technology stack and data"),
  ...T(["Layer", "Choice", "Reason"], [
    ["Front end", "Next.js (App Router), TypeScript, Tailwind CSS", "Mobile-first UI and server logic in one codebase; type safety for the state machine"],
    ["Domain logic", "Pure TypeScript modules + Vitest unit tests", "Rules are testable and reused unchanged in the target backend"],
    ["Prototype data", "Seeded fictional fixtures + browser storage (Zustand)", "Zero setup for demos and user tests; clearly labelled as simulated"],
    ["Target backend", "Supabase: Auth (email magic link restricted to campus domains), PostgreSQL with row-level security, Storage", "Credible identity check at low cost; free tier fits a pilot"],
    ["Hosting", "Vercel", "Free tier, simple deployment"],
    ["AI", "None in the prototype. Optional later: a model such as Gemini turns an owner’s free text into template fields, with templates as fallback", "Core flow stays deterministic; AI never ranks or scores students"],
  ], [1600, 3900, 3572]),
  P("**Data model (target).** Six tables: profiles, task_templates, tasks, submissions, reviews and proof_cards. Claiming is one atomic update that succeeds only if the task is still OPEN. The minimum fee is enforced in the database as well as in the application. Only proof_cards is readable without login, and it stores a frozen, privacy-filtered snapshot."),
  P("**Data sources.** Template content, criteria and fees are written by the team from the evidence in Section 2. All other data is created by users (task inputs, submissions, reviews). The prototype uses only fictional demo data. No external personal data is collected or purchased."),

  // 7
  H1("7. Development Progress and Team Contributions"),
  ...Fig("fig3-prototype.png", 600, "Figure 3. Working prototype (fictional demo data). Every screen carries a “prototype · simulated data” label."),
  ...T(["Status", "Items"], [
    ["**Working**", "Five templates with generated briefs; minimum-fee validation; publish → claim → submit → rubric review → one revision → confirm; paid status; public proof card with owner-controlled business-name visibility; responsive layout for phone and desktop; deployed at **https://kerjanyata.vercel.app**"],
    ["**Simulated (labelled in the app)**", "Login and campus-email verification (persona picker); file upload (sample files); payment (owner marks “paid”, money moves outside the app); data stored only in the browser, so a newly created proof card opens only on that device"],
    ["**Planned**", "Supabase Auth, database and storage; claim expiry; dispute reporting; student portfolio page; optional AI brief helper"],
    ["**Tested**", "10 unit tests on the state machine and brief generator (fee below minimum, double claim, second revision, confirming with an unchecked required item, etc.); manual end-to-end walkthrough at 375, 768 and 1440 px width, locally and on the live deployment"],
  ], [2300, 6772]),
  ...T(["Member", "Contribution to the semifinal (fill in by each member)"], [
    ["Zaidan Ikram", "Led the technical design and built the prototype with AI assistance: domain core (task state machine, brief generator, 10 unit tests), owner and student flows, proof card; reviewed all generated code"],
    ["Agra Raditya Bintang Tarigan", "Ran the semifinal schedule and submission checklist; tested the end-to-end flow on phone and desktop; coordinated the student survey and owner outreach"],
    ["Ezra Mathias Haholongan Hutagaol", "Set up the GitHub repository and the live deployment (kerjanyata.vercel.app); prepared the target database, auth and storage architecture for the Final"],
    ["Dzawq Firas Sonojoyo", "Designed the user flows and the demo storyboard in Figma; shaped the five task templates and the responsive phone and desktop layout"],
  ], [3000, 6072]),
  P("AI assistance used in this work is disclosed in the AI-use disclosure after the references."),

  // 8
  H1("8. Validation, Impact, Risks, Privacy and Sustainability"),
  H2("8.1 Validation plan and success metrics"),
  B("**Before the Final (1–13 Dec):** structured interviews with 5–8 owners and 5–8 students; usability test of the prototype with 3 owners and 3 students (task success, time on task, confusion points)."),
  B("**Pilot (4 weeks, 3–5 UMKM near campus):** first real tasks with owners the team already knows."),
  ...T(["Metric", "Definition", "Pilot target"], [
    ["Confirmed tasks", "Tasks reaching CONFIRMED", "≥ 10"],
    ["Time to confirmation", "Median time from publish to confirm", "≤ 5 days"],
    ["First-pass acceptance", "Confirmed without revision", "≥ 60%"],
    ["Owner repeat rate", "Owners who post a second task", "≥ 50%"],
    ["Unpaid confirmed tasks", "Confirmed but not marked paid after 7 days", "0"],
    ["Student outcome", "Students who win a paid client elsewhere within 2 months, self-reported", "Tracked"],
  ], [2400, 4900, 1772]),
  P("Targets are initial assumptions and will be revised after the interviews.", { run: { size: 18, color: MUTED } }),
  H2("8.2 Expected impact"),
  P("Owners get small digital work done at a known cost and keep control of their accounts. Students gain paid experience and verifiable proof, which the evidence in Section 2.2 suggests is what employers lack when judging novices. The neighbourhood benefits from more usable everyday services and from money that stays local."),
  H2("8.3 Risks and mitigations"),
  ...T(["Risk", "Mitigation"], [
    ["Too few tasks (demand cold start)", "Start with UMKM the team already knows; templates make posting cheap; team members help owners post the first task in person"],
    ["Unpaid or underpaid work", "Mandatory minimum fee; paid-status tracking; owners with unpaid confirmed tasks cannot post again"],
    ["Owners find the minimum fee too high (our one owner response said under Rp50k is fair for a price list)", "Test price acceptance in the owner interviews before the Final; consider a lighter, cheaper variant per template rather than lowering pay for the same scope"],
    ["Low-quality work hurts trust", "Small scope, explicit criteria, one revision, verified students only"],
    ["Disputes", "Rubric makes expectations explicit; the team mediates during the pilot"],
    ["Account security (T3/T4)", "Work under the owner’s account with the owner present; no credential sharing (an acceptance criterion)"],
  ], [2800, 6272]),
  H2("8.4 Privacy and ethics"),
  P("We collect the minimum: name, campus and campus email for students; name, business name and WhatsApp number for owners. Emails and phone numbers are never public. Proof cards hide the business name unless the owner opts in, and show a fee band instead of the exact fee. Designs must use the owner’s photos or free-licensed images. Survey and interview data are reported only in aggregate and quotes are used only with permission. Demo data in the prototype is fictional."),
  H2("8.5 Sustainability"),
  P("Running costs fit free tiers during the pilot. Templates and rubrics are content, not code, so a campus organization (a student association or career center) can curate them after the competition. A small optional fee on top of the minimum, or sponsorship by local business associations, can be tested after the pilot; the minimum fee always goes in full to the student."),

  // 9
  H1("9. Development Roadmap to the Final"),
  ...T(["Dates", "Milestone", "Output"], [
    ["1–6 Dec", "Interviews (5–8 owners, 5–8 students) and usability test (3 + 3)", "Validated fees, templates and pain points"],
    ["7 Dec", "Top 10 announcement", "—"],
    ["7–10 Dec", "Supabase Auth with campus-email link, PostgreSQL + RLS, Storage", "Shared data; proof cards open on any device"],
    ["10–13 Dec", "Claim expiry, dispute report, consent settings; deployment", "Pilot-ready build"],
    ["13–15 Dec", "Mini pilot with UMKM the team knows", "First real confirmed tasks and metrics"],
    ["16 Dec", "Final presentation", "Results from the mini pilot"],
  ], [1500, 4600, 2972]),
];

const refs = [
  "Katadata, “Pemerintah Klaim Berhasil Capai Target Digitalisasi 30 Juta UMKM Tahun Ini,” 14 Oct. 2024. https://katadata.co.id/amp/berita/industri/670d0255f27a5/",
  "A. Wicaksono, “Adopsi digital perlu dilakukan pelaku UMKM,” Medcom.id, 15 Aug. 2023. https://www.medcom.id/ekonomi/ekonomi-digital/GbmM1zyb-adopsi-digital-perlu-dilakukan-pelaku-umkm",
  "Fortune IDN, “Riset: UMKM Sudah Melek Keuangan tapi Belum Cakap Digital,” 18 Apr. 2022. https://www.fortuneidn.com/finance/riset-umkm-sudah-melek-keuangan-tapi-belum-cakap-digital-00-65c21-6tfn7b",
  "Databoks/Katadata, “Sebaran UMKM Non-Pertanian di Provinsi RI pada 2025, Jawa Barat Terbesar,” 21 Apr. 2026. https://databoks.katadata.co.id/ekonomi-makro/statistik/69e6dbacc1d8e/",
  "A. Z. Yonatan, “Mayoritas Usaha E-Commerce Berjualan Lewat Aplikasi Pesan Instan,” GoodStats, 28 Feb. 2025. https://goodstats.id/article/mayoritas-usaha-e-commerce-berjualan-lewat-aplikasi-pesan-instan-HmFph",
  "Badan Pusat Statistik, Statistik E-Commerce 2023, cat. 8101004, 30 Jan. 2025. https://www.bps.go.id/en/publication/2025/01/30/d52af11843aee401403ecfa6/statistik-e-commerce-2023.html",
  "Sribu, “MSME Branding Logo Design Services.” https://www.sribu.com/en/logo-design/umkm (accessed 28 Nov. 2026).",
  "Sribu, “Instagram Feed Design Services.” https://www.sribu.com/en/social-media-design (accessed 28 Nov. 2026).",
  "A. Pallais, “Inefficient Hiring in Entry-Level Labor Markets,” American Economic Review, vol. 104, no. 11, pp. 3565–3599, 2014, doi:10.1257/aer.104.11.3565.",
  "C. T. Stanton and C. Thomas, “Landing the First Job: The Value of Intermediaries in Online Hiring,” Review of Economic Studies, vol. 83, no. 2, pp. 810–854, 2016, doi:10.1093/restud/rdv042.",
  "detikEdu, “Survei: Gen Z Sumbang Angka Pengangguran Tertinggi di Indonesia,” 12 Sep. 2025. https://www.detik.com/edu/detikpedia/d-8107734/",
  "Kompas.com, “Kenapa Gen Z Makin Sulit Cari Kerja Setelah Lulus,” 24 Feb. 2026. https://lestari.kompas.com/read/2026/02/24/122218886/",
  "Antara Jogja, “Program Kampus Merdeka diikuti 760 ribu mahasiswa,” 26 Aug. 2023. https://jogja.antaranews.com/berita/631554/program-kampus-merdeka-diikuti-760-ribu-mahasiswa",
  "Fastwork. https://fastwork.id",
  "Upwork. https://www.upwork.com",
  "Frontend Mentor. https://www.frontendmentor.io",
];

const back = [
  H1("References"),
  ...refs.map((r, i) => new Paragraph({ spacing: { after: 60 }, indent: { left: 480, hanging: 480 }, children: [new TextRun({ text: `[${i + 1}]\t${r}`, font: FONT, size: 18 })] })),
  P("All web sources accessed 28 November 2026.", { run: { size: 18, color: MUTED, italics: true }, spacing: { before: 100 } }),
  H1("AI-Use Disclosure"),
  P("**Tool:** Claude (Anthropic), used through Claude Code. **Role:** helped draft project documents (product requirements, technical specification, survey and interview questions, this proposal’s first draft), summarise and check secondary sources, produce diagrams, and write parts of the prototype code. **Human responsibility:** the team chose the problem, scope, templates, fees and design decisions; ran the survey and interviews; reviewed, edited and tested all generated text and code; and is accountable for every claim in this proposal. The prototype itself contains no AI features. The same disclosure appears in the project README."),
  new Paragraph({ children: [new PageBreak()] }),
  H1("Appendix A. Signed Declaration of Originality"),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 240 }, children: [new TextRun({ text: "Declaration of Originality", font: FONT, size: 26, bold: true })] }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 360, line: 276 }, children: [new TextRun({ font: FONT, size: 22, text: "I, the undersigned, as the Team Leader of Firas Suka Ninja, hereby declare on behalf of all registered team members that the project entitled “KerjaNyata: Verified Micro-Tasks Between Local UMKM and Student Freelancers”, submitted to STACK 2026 organized by GDGoC ITB, is our original work, developed specifically for this competition. We affirm that this project is not copied from, adapted from, or repackaged from any existing project or previous competition submission. All substantive aspects of the proposed solution and its development have been carried out by the registered team members. Any third-party resources, including frameworks, libraries, APIs, datasets, or general-purpose templates, have been used with appropriate permissions and acknowledgments. Furthermore, any material AI assistance has been properly disclosed in the proposal and product README, including the tools used and their respective roles. We also confirm that all information regarding research, testing, development progress, and individual contributions is presented accurately and truthfully." })] }),
  P("Jakarta, 30 November 2026"),
  P("Team Leader,"),
  new Paragraph({ spacing: { before: 1400 }, children: [new TextRun({ text: "Zaidan Ikram", font: FONT, size: 22 })] }),
  P("[Student ID] – Binus University"),
];

// ---------- document ----------
const heading = (size, before, after, color = INK) => ({
  run: { font: FONT, size, bold: true, color },
  paragraph: { spacing: { before, after }, keepNext: true, keepLines: true },
});

const page = { size: { width: 11906, height: 16838 }, margin: { top: 1417, bottom: 1417, left: 1417, right: 1417 } };
const footer = new Footer({
  children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: ["KerjaNyata · Firas Suka Ninja · page ", PageNumber.CURRENT], font: FONT, size: 16, color: MUTED })] })],
});

const doc = new Document({
  creator: "Firas Suka Ninja",
  title: "KerjaNyata — Semifinal Detailed Proposal",
  styles: {
    default: { document: { run: { font: FONT, size: 22, color: INK }, paragraph: { spacing: { line: 276 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, ...heading(28, 280, 120, GREEN), paragraph: { spacing: { before: 280, after: 120 }, keepNext: true, keepLines: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, ...heading(23, 180, 80), paragraph: { spacing: { before: 180, after: 80 }, keepNext: true, keepLines: true, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 260 } } } }] }],
  },
  sections: [
    { properties: { page }, children: cover },
    { properties: { page: { ...page, pageNumbers: { start: 1 } }, type: SectionType.NEXT_PAGE }, footers: { default: footer }, children: body },
    { properties: { page, type: SectionType.NEXT_PAGE }, footers: { default: new Footer({ children: [new Paragraph({ children: [] })] }) }, children: back },
  ],
});

const out = path.join(__dirname, "KerjaNyata_Semifinal_Proposal.docx");
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(out, buf); console.log("wrote", out); });
