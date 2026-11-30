# KerjaNyata — explanatory video

Output: `out/kerjanyata-video.mp4` (1920×1080, 30 fps, H.264, English narration + burned-in English subtitles, under 2:00).

- `record.js` records the prototype demo from the live site (four clips, `public/clips/a–d.webm`) following the Figma storyboard (A owner posts, B student claims & submits, C owner reviews, D proof card).
- `src/script.json` is the narration, one line per file. `public/voice/<id>.wav` is the audio for each line.
- Scene lengths are computed from the audio files, so new recordings re-time the whole video automatically.

## Replacing the temporary voice with the team's own voice

The current voice is the offline Windows voice (Zira), only as a guide for pace. Record each line below as its own file, in English, and save it over the file with the same name in `public/voice/` (WAV, mono or stereo, 44.1 or 48 kHz).

| File | Line | Guide length |
|---|---|---|
| `intro.wav` | Hi, we're Firas Suka Ninja: Zaidan, Agra, Ezra and Firas. This is KerjaNyata: verified micro-tasks between small businesses and student freelancers. | 10.7 s |
| `problem1.wav` | Small businesses near campus need simple digital work, like a price list, a poster or a Google Maps listing. Agencies cost too much, and strangers are hard to trust. | 10.7 s |
| `problem2.wav` | Students have the skills, but no track record. In our quick survey, nine of twelve students had never been paid by a client they didn't already know. | 8.6 s |
| `solution.wav` | KerjaNyata turns that work into small, fixed-scope tasks. The owner picks a template and gets a ready brief, with clear criteria and a minimum fee. A campus-verified student claims and delivers it. The owner confirms against a rubric, and the student earns a public proof card. | 16.9 s |
| `demoA.wav` | Here's our working prototype. Bu Sari picks a printed price list and types her menu, and the brief updates live. A fee below the minimum is rejected, so she sets a fair one and posts. | 11.8 s |
| `demoB.wav` | Dimas, a second-year student, finds the task, claims it, and submits his design. | 6.1 s |
| `demoC.wav` | Bu Sari ticks every required criterion, confirms the work, and marks it paid. | 5.5 s |
| `demoD.wav` | Dimas now has a verified proof card for his next client. | 3.5 s |
| `status.wav` | Working today: templates, briefs, claiming, submission, rubric review and proof cards, live on the web. Login, uploads and payment are still simulated. Next: campus-email login with Supabase, and a pilot with three to five local businesses. | 16.7 s |
| `outro.wav` | KerjaNyata. Small tasks, real clients, proof that counts. | 5.4 s |

Tips: quiet room, phone close to the mouth, one file per line, trim silence at the start and end. Different members can read different lines (e.g. each member says their own scene). The guide total is about 96 s; the video must stay under 2:00, so keep the total of your recordings under about 100 s.

Recorded on a phone as .m4a? Convert each with ffmpeg:

```powershell
ffmpeg -i intro.m4a -ar 48000 -ac 1 public\voice\intro.wav
```

If you change the words, also update `src/script.json` so the subtitles match.

## Render

```powershell
cd video
npm install --legacy-peer-deps
npx remotion render src/index.ts KerjaNyata out/kerjanyata-video.mp4 --codec=h264 --crf=18
```

Preview and scrub in the browser with `npx remotion studio src/index.ts`. Re-record the demo with `node record.js` (needs Chrome; uses the live site).
