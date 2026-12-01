# The Viral Formula (Cloth & Claw dog toys)

The creative brief behind every Cloth & Claw video. It explains why our AI-animated TikToks and Reels work. `IMAGE_PIPELINE.md` is how we build them.

Cloth & Claw makes heavy-duty, double-stitched dog toys.

---

## 1. Claude is the director and editor, not the paintbrush

- Never hand-draw complex characters, animals or 3D environments from scratch with basic 2D SVG or primitive CSS shapes. That looks like a flat corporate infographic.
- The user supplies **8 to 10 rich, pre-generated 3D, Pixar or blocky-style vertical images** (`cut01.png` … `cut10.png`) for every 30-second video.
- Claude's job is to bring those still scenes to life with aggressive camera motion, punch-ins, shakes, sound effects, voiceover and captions.
- Code-drawn graphics are limited to overlays: captions, badges, stamps, meters, arrows, grain and vignette.

## 2. The 3-second visual reset (zero static frames)

- Viewers swipe the moment a frame sits still.
- Every image cut lasts **2.5 to 3.5 s max**, so 10 cuts come to about 30 s.
- Every cut has active motion, driven by `interpolate()` and `spring()`:
  - fast punch-in zooms (`1.0x → 1.18x`), or subtle drift and pans
  - impact shakes (`Math.sin(frame * 1.8) * 6` px) on comedic or dramatic beats
  - snappy hard cuts or whip-pans between scenes

## 3. Bait-and-switch plus deadpan sarcasm

- Never sound like a commercial.
- Spend the first ~20 s hooking the viewer with an unrelated, absurd or overly serious premise, told by a fast, deadpan narrator. Examples:
  - true-crime witness protection for stuffed animals
  - a dog's 3 AM brain scan
  - a local news report on an indoor cotton blizzard
- **Cloth & Claw enters at about 20 to 24 s** as the deadpan plot twist, around cut 7 or 8 of 10.
- **The final line loops seamlessly back into the opening sentence.** Write the last line so it leads straight into line 1, for example by ending mid-thought on the words that open the video.

## 4. Audio and caption punch

- Voiceover: `edge-tts` with `en-US-AndrewNeural` (or `en-US-ChristopherNeural`) at `rate="+20%"`. Trim dead silence between sentences with `ffmpeg`.
- Sound gags sit underneath the voice: whooshes on cuts, bass thuds on impacts, dings on twists.
- Captions: bold and high-contrast, in the centre-lower safe zone, **2 to 4 words at a time**, with a thick black outline and highlighted keywords, synced tightly to the spoken words.

---

## The deal

1. The user provides 8 to 10 3D scene images and a script.
2. Claude follows `IMAGE_PIPELINE.md`: ingest the images, voice them, design the sound, add camera motion and captions, render the 1080x1920 30 fps MP4, audit 3 frames, then push to GitHub for iPad download.

### Script checklist (before generating the voiceover)
- [ ] 8 to 10 lines, one per image, each 2.5 to 3.5 s spoken at +20% (about 8 to 12 words).
- [ ] Lines 1 to 6: an absurd or serious premise, told deadpan, with no product mention.
- [ ] Line 7 or 8 (~20 to 24 s): Cloth & Claw lands as the twist (tag it `[twist]`).
- [ ] The last line loops back into line 1.
- [ ] Comedic or dramatic beats are tagged `[impact]`, and caption keywords are wrapped in `*asterisks*`.
