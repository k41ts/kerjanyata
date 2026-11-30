import { Composition, staticFile } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { KerjaNyataVideo, type Timeline } from "./Video";
import script from "./script.json";

export const FPS = 30;
const MAX_SECONDS = 119.5; // competition limit is 2:00

// Scene order; demo scenes have a minimum length so the screen recording stays readable.
const SCENES: { id: string; minSec?: number }[] = [
  { id: "intro" }, { id: "problem" }, { id: "solution" },
  { id: "demoA", minSec: 15 }, { id: "demoB", minSec: 7.5 }, { id: "demoC", minSec: 9.5 }, { id: "demoD", minSec: 5.5 },
  { id: "status" }, { id: "outro", minSec: 4.5 },
];
const LEAD = 0.3, GAP = 0.3, TAIL = 0.4;

async function buildTimeline(): Promise<Timeline> {
  const scenes: Timeline["scenes"] = [];
  let t = 0;
  for (const s of SCENES) {
    const lines = script.filter((l) => l.scene === s.id);
    const start = t;
    let cursor = start + LEAD;
    const placed = [];
    for (const l of lines) {
      // A line without a recording is left silent and uncaptioned (the scene still shows its on-screen text).
      const dur = await getAudioDurationInSeconds(staticFile(`voice/${l.id}.wav`)).catch(() => null);
      if (dur === null) continue;
      placed.push({ id: l.id, text: l.text, start: cursor, dur });
      cursor += dur + GAP;
    }
    const end = Math.max(cursor - GAP + TAIL, start + (s.minSec ?? 0));
    scenes.push({ id: s.id, start, dur: end - start, lines: placed });
    t = end;
  }
  if (t > MAX_SECONDS) console.warn(`WARNING: video is ${t.toFixed(1)}s, over the 2:00 limit`);
  return { scenes, total: t };
}

export const RemotionRoot = () => (
  <Composition
    id="KerjaNyata"
    component={KerjaNyataVideo}
    fps={FPS}
    width={1920}
    height={1080}
    durationInFrames={FPS * 115}
    defaultProps={{ timeline: { scenes: [], total: 115 } as Timeline }}
    calculateMetadata={async () => {
      const timeline = await buildTimeline();
      return { durationInFrames: Math.ceil(timeline.total * FPS), props: { timeline } };
    }}
  />
);
