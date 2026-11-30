import React from "react";
import {
  AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

const { fontFamily } = loadFont("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });

const C = {
  cream: "#f8f4ec", paper: "#fffdf8", ink: "#1d2621", muted: "#5f6b64", line: "#e6dfd2",
  green: "#1f6b4f", greenSoft: "#e3efe8", marigold: "#e9a23b", marigoldSoft: "#fbecd2", red: "#b4432f",
};

export type Line = { id: string; text: string; start: number; dur: number };
export type Timeline = { scenes: { id: string; start: number; dur: number; lines: Line[] }[]; total: number };

// ---------- helpers ----------
const useAppear = (delay = 0, dur = 18) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - delay, fps, config: { damping: 200 }, durationInFrames: dur });
  return { opacity: p, transform: `translateY(${(1 - p) * 24}px)` };
};
const Appear: React.FC<{ delay?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ delay = 0, style, children }) => (
  <div style={{ ...useAppear(delay), ...style }}>{children}</div>
);
const Fade: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, frames - 8, frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const Wordmark: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ fontSize: size, fontWeight: 800, letterSpacing: "-0.03em", color: C.ink }}>Kerja<span style={{ color: C.green }}>Nyata</span></span>
);
const Icon: React.FC<{ d: string; size?: number; color?: string }> = ({ d, size = 40, color = C.green }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"><path d={d} stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const I = {
  list: "M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4M10 16h2",
  brief: "M6 3h9l3 3v15H6zM9 10h6M9 14h6M9 18h3",
  hand: "M8 13V6.5a1.5 1.5 0 013 0V12M11 11V5a1.5 1.5 0 013 0v6M14 11V6.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L3 15a1.5 1.5 0 012.4-1.8L8 15",
  check: "M4 6h3M4 12h3M4 18h3M10 6l1.5 1.5L14 5M10 12l1.5 1.5L14 11M10 18h10M17 6h3M17 12h3",
  badge: "M12 2l2.4 2.1 3.2-.3.8 3.1 2.7 1.8-1.3 2.9 1.3 2.9-2.7 1.8-.8 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.8-3.1-2.7-1.8L4.2 12 2.9 9.1l2.7-1.8.8-3.1 3.2.3zM8.5 12.3l2.4 2.4 4.6-5",
  store: "M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6",
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
};

// ---------- captions (burned-in English subtitles) ----------
function chunks(text: string) {
  const parts = text.match(/[^.!?]+[.!?]?/g)!.map((s) => s.trim()).filter(Boolean);
  const out: string[] = [];
  // Up to two caption lines (~120 chars); longer sentences split at the comma nearest the middle.
  const split = (p: string): string[] => {
    if (p.length <= 120) return [p];
    const commas = [...p.matchAll(/, /g)].map((m) => m.index!);
    const mid = p.length / 2;
    const at = commas.length ? commas.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : p.lastIndexOf(" ", mid);
    return [...split(p.slice(0, at + 1).trim()), ...split(p.slice(at + 1).trim())];
  };
  for (const p of parts) out.push(...split(p));
  return out;
}
const Captions: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const line = timeline.scenes.flatMap((s) => s.lines).find((l) => t >= l.start && t < l.start + l.dur + 0.3);
  if (!line) return null;
  const cs = chunks(line.text);
  const total = cs.reduce((n, c) => n + c.length, 0);
  let acc = 0, current = cs[cs.length - 1];
  for (const c of cs) { const end = line.start + ((acc + c.length) / total) * line.dur; if (t < end) { current = c; break; } acc += c.length; }
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 46, pointerEvents: "none" }}>
      <div style={{ background: "rgba(29,38,33,0.88)", color: "#fffdf8", fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: "14px 30px", borderRadius: 14, maxWidth: 1500, textAlign: "center" }}>
        {current}
      </div>
    </AbsoluteFill>
  );
};

// ---------- scenes ----------
const TEAM = [
  { n: "Zaidan Ikram", r: "Tech Lead · Software Engineering", i: "ZI", tone: C.green },
  { n: "Agra Raditya Bintang Tarigan", r: "QA · Project Management", i: "AR", tone: C.marigold },
  { n: "Ezra Mathias H. Hutagaol", r: "Infrastructure", i: "EH", tone: C.green },
  { n: "Dzawq Firas Sonojoyo", r: "UI/UX", i: "DF", tone: C.marigold },
];
const Intro = () => (
  <AbsoluteFill style={{ padding: "120px 150px", flexDirection: "row", gap: 110, alignItems: "center" }}>
    <div style={{ flex: 1.05 }}>
      <Appear><Wordmark size={150} /></Appear>
      <Appear delay={8}><p style={{ fontSize: 46, lineHeight: 1.2, fontWeight: 600, margin: "28px 0 0", maxWidth: 780 }}>Verified micro-tasks between local small businesses (UMKM) and student freelancers</p></Appear>
      <Appear delay={16}><p style={{ fontSize: 28, color: C.muted, marginTop: 34, lineHeight: 1.5 }}>Team <b style={{ color: C.ink }}>Firas Suka Ninja</b> · STACK 2026, GDG Bandung ITB<br />Case 2: Stronger Communities and Everyday Services</p></Appear>
    </div>
    <div style={{ flex: 0.95, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
      {TEAM.map((m, k) => (
        <Appear key={m.n} delay={30 + k * 10} style={{ background: C.paper, border: `2px solid ${C.line}`, borderRadius: 24, padding: "30px 28px", minHeight: 230 }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: m.tone, color: m.tone === C.green ? "#fff" : C.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800 }}>{m.i}</div>
          <p style={{ fontSize: 29, fontWeight: 800, margin: "22px 0 6px", lineHeight: 1.2 }}>{m.n}</p>
          <p style={{ fontSize: 23, color: C.green, fontWeight: 600, margin: 0 }}>{m.r}</p>
        </Appear>
      ))}
    </div>
  </AbsoluteFill>
);

const Side: React.FC<{ icon: string; title: string; items: string[]; tone: string; delay: number }> = ({ icon, title, items, tone, delay }) => (
  <Appear delay={delay} style={{ flex: 1, background: C.paper, border: `2px solid ${C.line}`, borderRadius: 28, padding: "40px 44px" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}><Icon d={icon} size={54} color={tone} /><p style={{ fontSize: 40, fontWeight: 800, margin: 0 }}>{title}</p></div>
    <ul style={{ margin: "26px 0 0", padding: 0, listStyle: "none" }}>
      {items.map((t, k) => (
        <Appear key={t} delay={delay + 10 + k * 10}><li style={{ fontSize: 31, lineHeight: 1.35, margin: "14px 0", display: "flex", gap: 16 }}><span style={{ color: tone, fontWeight: 800 }}>—</span>{t}</li></Appear>
      ))}
    </ul>
  </Appear>
);
const Problem: React.FC<{ statAt: number }> = ({ statAt }) => {
  const f = useCurrentFrame();
  const show = f >= statAt;
  return (
    <AbsoluteFill style={{ padding: "100px 150px 170px" }}>
      <Appear><p style={{ fontSize: 30, fontWeight: 700, color: C.green, margin: 0 }}>The problem</p></Appear>
      <Appear delay={6}><p style={{ fontSize: 62, fontWeight: 800, letterSpacing: "-0.02em", margin: "8px 0 40px" }}>Both sides need each other, but cannot start safely</p></Appear>
      <div style={{ display: "flex", gap: 40 }}>
        <Side icon={I.store} tone={C.marigold} delay={14} title="Small businesses" items={["Need a price list, poster or Google Maps listing", "Agencies cost too much", "Unknown freelancers are hard to trust"]} />
        <Side icon={I.cap} tone={C.green} delay={24} title="Beginner students" items={["Have basic design and web skills", "No reviews, no real-client portfolio", "Cannot win a first paying client"]} />
      </div>
      {show && (
        <Sequence from={statAt} layout="none">
          <Appear style={{ marginTop: 34, background: C.green, color: "#fff", borderRadius: 26, padding: "26px 40px", display: "flex", alignItems: "center", gap: 36 }}>
            <span style={{ fontSize: 88, fontWeight: 800, letterSpacing: "-0.03em", whiteSpace: "nowrap" }}>9 of 12</span>
            <span style={{ fontSize: 31, lineHeight: 1.35 }}>students had <b>never been paid by a client they did not already know</b><br /><span style={{ fontSize: 23, color: "#cfe6da" }}>Our quick online survey, n = 12, 29 Nov 2026 · small convenience sample</span></span>
          </Appear>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const STEPS = [
  { d: I.list, t: "Owner picks a template", s: "price list, poster, Maps…" },
  { d: I.brief, t: "Brief is generated", s: "criteria + minimum fee" },
  { d: I.hand, t: "Verified student claims", s: "campus email" },
  { d: I.check, t: "Owner checks a rubric", s: "then confirms" },
  { d: I.badge, t: "Public proof card", s: "verified by the owner" },
];
const Solution: React.FC<{ frames: number }> = ({ frames }) => {
  const step = Math.floor(frames / (STEPS.length + 1));
  return (
    <AbsoluteFill style={{ padding: "110px 120px 170px" }}>
      <Appear><p style={{ fontSize: 30, fontWeight: 700, color: C.green, margin: 0 }}>The solution</p></Appear>
      <Appear delay={6}><p style={{ fontSize: 62, fontWeight: 800, letterSpacing: "-0.02em", margin: "8px 0 0" }}>One small, fixed-scope task, from template to proof</p></Appear>
      <div style={{ display: "flex", alignItems: "stretch", marginTop: 80 }}>
        {STEPS.map((x, k) => (
          <React.Fragment key={x.t}>
            <Appear delay={18 + k * step} style={{ flex: 1, background: k === 4 ? C.green : C.paper, color: k === 4 ? "#fff" : C.ink, border: `2px solid ${k === 4 ? C.green : C.line}`, borderRadius: 26, padding: "36px 26px", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center" }}><Icon d={x.d} size={72} color={k === 4 ? C.marigold : C.green} /></div>
              <p style={{ fontSize: 30, fontWeight: 800, margin: "22px 0 8px", lineHeight: 1.2 }}>{x.t}</p>
              <p style={{ fontSize: 23, margin: 0, color: k === 4 ? "#cfe6da" : C.muted }}>{x.s}</p>
            </Appear>
            {k < 4 && <Appear delay={22 + k * step} style={{ width: 54, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d="M5 12h14M13 6l6 6-6 6" size={38} color={C.muted} /></Appear>}
          </React.Fragment>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const CLIP_SEC: Record<string, number> = { a: 32.2, b: 22.3, c: 28.4, d: 6.6 };
const Demo: React.FC<{ clip: "a" | "b" | "c" | "d"; frames: number; label: string; step: number }> = ({ clip, frames, label, step }) => {
  const { fps } = useVideoConfig();
  const rate = Math.max(1, CLIP_SEC[clip] / (frames / fps));
  const f = useCurrentFrame();
  const pill = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {/* label strip above the recording, so nothing covers the app's own header */}
      <div style={{ height: 76, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", opacity: pill }}>
        <span style={{ color: C.paper, fontSize: 28, fontWeight: 700 }}>
          <span style={{ color: C.marigold }}>Prototype demo {step}/4</span> · {label}
        </span>
        <span style={{ color: "#c9d3cd", fontSize: 22, fontWeight: 500 }}>
          kerjanyata.vercel.app · fictional demo data{rate > 1.05 ? ` · ${rate.toFixed(1)}× speed` : ""}
        </span>
      </div>
      <div style={{ position: "absolute", top: 76, left: (1920 - 1004 * 16 / 9) / 2, width: 1004 * 16 / 9, height: 1004, overflow: "hidden", borderRadius: "14px 14px 0 0" }}>
        <OffthreadVideo src={staticFile(`clips/${clip}.webm`)} playbackRate={rate} muted style={{ width: "100%", height: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

const Col: React.FC<{ title: string; tone: string; bg: string; items: string[]; delay: number; mark: string }> = ({ title, tone, bg, items, delay, mark }) => (
  <Appear delay={delay} style={{ flex: 1, background: bg, borderRadius: 28, padding: "38px 40px", border: `2px solid ${C.line}` }}>
    <p style={{ fontSize: 36, fontWeight: 800, margin: 0, color: tone }}>{title}</p>
    <ul style={{ listStyle: "none", padding: 0, margin: "22px 0 0" }}>
      {items.map((t, k) => (
        <Appear key={t} delay={delay + 8 + k * 6}><li style={{ fontSize: 29, lineHeight: 1.3, margin: "13px 0", display: "flex", gap: 14 }}><span style={{ color: tone, fontWeight: 800, width: 26 }}>{mark}</span>{t}</li></Appear>
      ))}
    </ul>
  </Appear>
);
const Status = () => (
  <AbsoluteFill style={{ padding: "100px 120px 170px" }}>
    <Appear><p style={{ fontSize: 30, fontWeight: 700, color: C.green, margin: 0 }}>Where we are</p></Appear>
    <Appear delay={6}><p style={{ fontSize: 62, fontWeight: 800, letterSpacing: "-0.02em", margin: "8px 0 40px" }}>Done, simulated, and next</p></Appear>
    <div style={{ display: "flex", gap: 32 }}>
      <Col delay={12} title="Working now" tone={C.green} bg={C.greenSoft} mark="✓" items={["5 task templates, generated briefs", "Minimum-fee check", "Claim → submit → rubric → confirm", "Public proof cards", "Live on the web, phone + desktop", "10 unit tests (state machine)"]} />
      <Col delay={60} title="Simulated (labelled)" tone="#7a4d0e" bg={C.marigoldSoft} mark="~" items={["Login & campus-email check", "File upload (sample files)", "Payment (marked as paid)", "Data kept in the browser"]} />
      <Col delay={130} title="Next, before the Final" tone={C.ink} bg={C.paper} mark="→" items={["Supabase: campus-email login, database, storage", "Interviews: 5–8 owners, 5–8 students", "Pilot with 3–5 businesses near campus"]} />
    </div>
  </AbsoluteFill>
);

const Outro = () => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", paddingBottom: 90 }}>
    <Appear><Wordmark size={170} /></Appear>
    <Appear delay={10}><p style={{ fontSize: 56, fontWeight: 700, margin: "18px 0 0" }}>Small tasks. Real clients. <span style={{ color: C.green }}>Proof that counts.</span></p></Appear>
    <Appear delay={22}><p style={{ fontSize: 30, color: C.muted, marginTop: 44, lineHeight: 1.6 }}>Live prototype: <b style={{ color: C.ink }}>kerjanyata.vercel.app</b> · Code: <b style={{ color: C.ink }}>github.com/k41ts/kerjanyata</b><br />Team Firas Suka Ninja · STACK 2026</p></Appear>
  </AbsoluteFill>
);

// ---------- root ----------
export const KerjaNyataVideo: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const { fps } = useVideoConfig();
  const fr = (s: number) => Math.round(s * fps);
  const scene = (id: string) => timeline.scenes.find((s) => s.id === id)!;
  const render = (id: string, frames: number) => {
    const s = scene(id);
    switch (id) {
      case "intro": return <Intro />;
      case "problem": return <Problem statAt={fr(s.lines[1].start - s.start)} />;
      case "solution": return <Solution frames={frames} />;
      case "demoA": return <Demo clip="a" frames={frames} step={1} label="Owner posts a task" />;
      case "demoB": return <Demo clip="b" frames={frames} step={2} label="Student claims and submits" />;
      case "demoC": return <Demo clip="c" frames={frames} step={3} label="Owner checks the rubric" />;
      case "demoD": return <Demo clip="d" frames={frames} step={4} label="Public proof card" />;
      case "status": return <Status />;
      default: return <Outro />;
    }
  };
  return (
    <AbsoluteFill style={{ background: C.cream, fontFamily, color: C.ink }}>
      {timeline.scenes.map((s) => {
        const frames = fr(s.dur);
        return (
          <Sequence key={s.id} from={fr(s.start)} durationInFrames={frames} name={s.id}>
            <Fade frames={frames}>{render(s.id, frames)}</Fade>
          </Sequence>
        );
      })}
      {timeline.scenes.flatMap((s) => s.lines).map((l) => (
        <Sequence key={l.id} from={fr(l.start)} durationInFrames={fr(l.dur) + 2} name={`voice:${l.id}`}>
          <Audio src={staticFile(`voice/${l.id}.wav`)} />
        </Sequence>
      ))}
      <Captions timeline={timeline} />
    </AbsoluteFill>
  );
};
