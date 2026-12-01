# Image-to-Video Pipeline

Creative rules (story structure, twist timing, looping): see `VIRAL_FORMULA.md`. Check the script against its checklist before step 2.

**Trigger:** the user attaches a batch of 8 to 10 sequential scene images (`cut01.png` … `cut10.png`, or images attached in order) together with a cut-by-cut script.

**Output:** a ~30 s, 1080x1920, 30 fps MP4 at `out/<slug>.mp4`, committed and pushed for iPad download.

The pacing rules in `STYLE_GUIDE.md` also apply here: no static framing over 90 frames, mid-action on frame 1, and tight voiceover.

---

## Tooling (already in the repo)

| Piece | Location |
|---|---|
| Setup and dependency check (installs edge-tts and builds the SFX if missing) | `scripts/image-story/setup.sh` |
| Voiceover and timeline builder | `scripts/image-story/voiceover.py` |
| Shared SFX library (whoosh, thud, ding, pop) | `public/audio/sfx/` |
| Remotion composition (camera motion, whips, grain, captions, mix) | `src/compositions/image-story/ImageStory.tsx`, registered as `ImageStory` |

Dependencies: Remotion 4, `@remotion/captions`, `@remotion/media`, `@remotion/media-utils`, Python `edge-tts`, `ffmpeg`.

---

## Steps

### 0. Setup
```
bash scripts/image-story/setup.sh
```
Run this first in every new session. Cloud containers start fresh, so edge-tts may need reinstalling.

### 1. Ingest images
- Pick a short kebab-case `<slug>` for the video.
- Copy the attached images into `public/scenes/<slug>/` in exact numerical order, named `cut01.png` … `cut10.png`. Keep the original extension if it isn't PNG (`.jpg` and `.webp` are fine).
- Each video gets its own folder so older videos stay re-renderable.
- Images of any aspect ratio are centre-cropped to 9:16 (`objectFit: cover`). Keep important content away from the outer 10 %, because motion zooms past it.

### 2. Script and snappy voiceover (edge-tts)
- Write the script to a text file, **one line per cut, in cut order**. Aim for 2.5 to 3.5 s per line, or about 8 to 12 words at +20 %.
- Per-line tags at the end of a line:
  - `[impact]` adds handheld shake, a scale hit and a bass thud.
  - `[twist]` adds a ding sting.
  - `[cut]` forces a hard cut into this scene instead of a whip-pan.
- Wrap caption keywords in `*asterisks*` to highlight them in coral. The asterisks are stripped before TTS.
- Run:
  ```
  python3 scripts/image-story/voiceover.py <slug> <script.txt> --voice en-US-AndrewNeural --rate +20%
  ```
  `en-US-ChristopherNeural` is the alternate voice.
- The script:
  - synthesizes each line with **word-boundary timestamps**
  - trims dead air before and after every sentence with `ffmpeg`, cutting at the measured word timestamps (a timing-safe form of `silenceremove`)
  - gives each image its duration from its line: the line length plus a small tail, with a 2.5 s minimum, and warns above 3.5 s
  - writes `public/scenes/<slug>/vo/cutNN.mp3` and `public/scenes/<slug>/timeline.json`
- If a cut warns above 3.5 s, rewrite the line shorter and re-run. Don't stretch the picture.
- `timeline.json` is the per-video config. Edit it by hand to change any cut's `motion`, `impact`, `transitionIn` or `sfx`, or the `keywords` list.

### 3. Dynamic camera motion (zero static images)
`ImageStory` animates every cut with deterministic frame math (`useCurrentFrame()`, `interpolate()`, `spring()`). It rotates through these motions:
- punch-in zoom, `1.0x → 1.18x`
- pan left, pan up and pan right at 1.14x
- punch-out, `1.18x → 1.0x`

On `[impact]` cuts it adds handheld shake (`Math.sin(frame * 1.8) * 6` px on x, plus a matching cosine on y) and a 1.08x scale hit on the first frames.

Transitions alternate between hard cuts and fast whip-pans. In a whip-pan, the old and new images slide together with motion blur over 6 frames.

A subtle vignette and per-frame film grain sit over everything, so the images blend like one animated film.

### 4. Procedural SFX (ffmpeg)
- `setup.sh` synthesizes whoosh, thud, ding and pop with `ffmpeg` lavfi into `public/audio/sfx/`.
- Each cut plays its `sfx` list on the cut. A whoosh lands 4 frames early so it leads the whip.
- SFX play at volume 0.2, about **-14 dB under the voice** (thud slightly hotter).

### 5. Word-by-word captions
- Captions are built with `@remotion/captions` (`createTikTokStyleCaptions`) from the edge-tts word timestamps. Pages hold 2 to 4 words and never straddle two cuts.
- Style: Inter 900, about 92 px, uppercase, white, `WebkitTextStroke: "4px black"` with a heavy black shadow, centred in the lower safe zone at y ≈ 1220.
- The word being spoken turns **yellow** `#FFE14D` with a small pop. Script keywords show in **coral** `#FF6B4A`.

### 6. Render and ship
```
npx remotion render ImageStory out/<slug>.mp4 --props='{"slug":"<slug>","timeline":null}' --crf=16 --pixel-format=yuv420p
```
- Extract 3 frames (early, middle, late, each with a caption on screen) with `ffmpeg`. Check caption legibility, clipping and overlaps, plus the motion and grain. Fix any problem, re-render, then delete the temp frames.
- Confirm the frame count and that audio is present (`ffprobe`). Check that peaks stay below 0 dB (`volumedetect`).
- Commit `public/scenes/<slug>/` (images, voiceover, timeline) and `out/<slug>.mp4`, then push to the working branch.
- Reply with the GitHub download link.
