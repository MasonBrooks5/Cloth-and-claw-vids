# Cloth and Claw Video Style Guide

Six visual presets for Cloth and Claw vertical videos. When a request names a style, follow its blueprint exactly: visuals, lighting, camera, motion and typography. Anything a blueprint leaves open falls back to the house rules below.

---

## Reference quality bar

The target is the polish of the reference screenshots in `docs/style-references/`. These are approved targets, not reach goals.

- `style1-exploded-smartphone.png` is the bar for Styles 1 and 6 hard-surface 3D. It uses soft matte pastel materials, rounded bevels on every edge, smooth environment reflections, a soft drop shadow under the stack, no hard black outlines and no visible polygons.
- `style2-compound-interest.png` is the bar for Style 2. It uses a near-white background, one huge black number, thin grey outlined circles that fill solid black, a grey subheadline and a small legend.
- `style6-mosquito-closeup.png` is the bar for Style 6 framing and captions. It uses a hero subject in close-up with a soft gradient sky, shallow depth of field, a sentence-case caption in the middle and a single uppercase word below it.

Ignore the Instagram player UI in the screenshots (avatar, timer bar, mute icon). It is not part of the video.

### How to hit it in code (3D)
- Always render `<StudioSetup />` and `<StudioLights />` from `src/shared/three.tsx` inside `<ThreeCanvas>`. They give ACES filmic tone mapping, sRGB output, soft PCF shadows (2048 px map) and procedural `RoomEnvironment` reflections with no HDRI download. Aim the camera with `<LookAt />`.
- Never use raw `boxGeometry` for products. Use `RoundedBoxGeometry` (bevel radius about 3 to 5 % of the size), `ExtrudeGeometry` with `bevelEnabled`, or `LatheGeometry`.
- Use `meshPhysicalMaterial` everywhere. Fabric: roughness 0.8 to 0.9 with a low `sheen` (0.3 to 0.4) tinted to the fabric colour. Metal: metalness 0.9 with roughness 0.25 to 0.35. Plastic and paint: roughness 0.45 to 0.6.
- Keep colours muted and pastel. Pure saturated colours look cheap under tone mapping.
- Ground the object with a `shadowMaterial` plane (opacity 0.35 to 0.5) instead of a visible floor.
- Use a long lens: fov 20 to 28, camera pulled back. Never use wide-angle distortion on products.
- Reference test scene: `src/compositions/_studio-check/StudioCheck.tsx`.

### Known limits (be upfront)
- Hard-surface products, garments built from panels, layers, hardware, data and charts can all match the reference quality in code.
- Photoreal organic close-ups like the mosquito (fine hair, skin pores, subsurface veins) are beyond procedural Three.js on a software renderer. For those, get as close as possible with stylised clean 3D in the same framing, lighting and captions. Use a free `.glb` model in `public/` when one is supplied, for example from a CC0 library.

---

## Pacing rules (mandatory, every style)

These override any slower timing in a style blueprint. Our videos must never feel slow.

1. **3-Second Camera Cut Rule.** Never hold one static camera framing for more than 90 frames (3 s). Every 3 to 4 s must land a hard camera cut, a macro punch-in zoom, an X-ray or cross-section reveal, or a scene switch. A scene longer than 90 frames needs an internal punch-in or reframe at or before its 90th frame. Slow drift alone does not count.
2. **Immediate Frame-1 Motion.** Every cut starts mid-action. On the first frame of a cut, the main subject is already moving and its key labels are already on screen or slamming in (landed within 6 frames). Never wait for labels or characters to fade in one by one, and never stagger reveals across seconds.
3. **Snappy voiceover.** Always generate `edge-tts` at `rate="+22%"`, then trim silence so each line starts and stops tight on its cut. Place each line 0 to 3 frames after its cut, and make sure it ends before the next cut. If a line overruns its cut, rewrite it shorter. Do not slow the picture down to fit it.
   ```
   python3 -m edge_tts --voice en-US-AndrewNeural --rate=+22% --text "<line>" --write-media raw.mp3
   ffmpeg -i raw.mp3 -af "silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_duration=0.12:stop_threshold=-45dB:stop_silence=0.06" line.mp3
   ```
   In the cloud container, run edge-tts with `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt` and `--proxy "$HTTPS_PROXY"`, and retry when the service drops the connection.

---

## House rules (every style)

### Format
- 1080x1920, 30 fps, vertical 9:16. Use `VIDEO` from `src/shared/format.ts`.
- Default length 10 to 15 s unless the request says otherwise.
- Zero dead frames. Something meaningful moves in every second of the video.

### Safe zones (TikTok / Reels UI)
Use `SAFE` from `src/shared/format.ts`.
- Sides: keep text at least 80 px from the left and right edges.
- Top: keep text at least 120 px from the top.
- Bottom: keep key text and logos above y = 1560 (360 px clear at the bottom for captions and buttons). Style 6 subtitles sit at y ≈ 1280 to 1500.
- Right rail: avoid important content in x > 940 between y = 900 and 1600 (like, comment and share buttons).

### Typography
All fonts live in `public/fonts/` and load through `src/shared/fonts.ts`, so renders need no network.
- `Inter` 400 / 600 / 800 / 900: default sans for headlines, labels, callouts and subtitles.
- `Bowlby One`: chunky stamped display, used only where a style calls for a stamped or tactile look.
- `Space Mono` 700: tags, specs, numbers on labels.
- Minimum sizes at 1080 wide: headline 84 px, supporting text 44 px, callout labels 36 px.
- Headlines are at most 2 lines. Measure long text and shrink it rather than letting it clip.

### Brand
- Brand name in text: `CLOTH & CLAW`. Sign-off tag: `EST. HEAVYWEIGHT`.
- Brand palette, used wherever a style does not set its own: asphalt `#14171C`, amber `#F4A261`, teal `#2A9D8F`, off-white garment `#E9E3D6`, charcoal garment `#2A2C31`.
- Cloth & Claw also makes rugged dog toys: ripstop cloth, double stitching, built to survive power chewers like Barnaby (45 lb golden retriever).
- Garments are heavyweight: thick fleece, structured drape, visible stitching, ribbed cuffs and hems, metal hardware (aglets, eyelets, zips).

### Motion and determinism (hard rules)
- Drive everything from `useCurrentFrame()` with `interpolate()`, `spring()` and `Easing`.
- Never use `Math.random()`. Use `random(seed)` from `remotion`.
- No CSS transitions or animations. No `useFrame()` from React Three Fiber.
- Wrap 3D in `<ThreeCanvas width height>` from `@remotion/three`. Any `<Sequence>` inside it uses `layout="none"`.
- `<Sequence>` resets `useCurrentFrame()` to 0. Write child timings relative to the sequence start.

### 3D rendering notes
- `remotion.config.ts` sets `Config.setChromiumOpenGlRenderer("swangle")` (software WebGL, because the cloud container has no GPU). On a machine with a GPU, `"angle"` is faster.
- Build garments from Three.js primitives and custom `BufferGeometry` / `ExtrudeGeometry` / `LatheGeometry` / `TubeGeometry`, or load a free `.glb` from `public/` when one is supplied.
- Use `meshStandardMaterial` or `meshPhysicalMaterial` (with `sheen` for fleece and `metalness` for hardware). Generate fabric normal or roughness textures procedurally with a `DataTexture` or `CanvasTexture` built from seeded noise.
- Turn on shadows (`shadows` on the canvas, `castShadow` / `receiveShadow` on meshes).

---

## Style 1: 3D Exploded Product Breakdown
Isometric hardware and garment anatomy.

**Visuals**
- Background: dark slate studio `#121418`, with a subtle radial lift behind the product (`#1C2027` at the centre).
- Product or garment centred in frame, seen from an isometric view: an orthographic camera, or a perspective camera with fov ≤ 25 at about 35° elevation and 45° azimuth.
- Lighting: soft key from the upper front-left, two cool white rim lights behind left and right that outline every layer edge, and low ambient light (0.25 to 0.35). No coloured gels unless the brand calls for amber accents.
- Layers are distinct real materials, for example the outer heavyweight shell (fleece with sheen), reinforced stitching (a thin tube or dashed line ring), custom metal hardware (brushed metal with metalness 0.9 and roughness 0.3) and the inner fleece lining (brighter and fuzzier).

**Animation**
- 0 to 1 s: the assembled product does a slow isometric turntable (5 to 10°) while the headline drops in.
- Separation: layers pull apart vertically one at a time with `spring({ damping: 14, stiffness: 120 })`, staggered 8 to 12 frames apart. Final spacing is about 1.2 to 1.6 layer heights.
- Callouts: once a layer settles, a crisp white 3 px horizontal pointer line draws out from the layer edge (12 frames), then the label snaps in with a 4 to 6 frame fade and 20 px slide. Callouts alternate left and right, and each line ends in a small white dot at the layer.
- Hold the exploded view for at least 1.5 s, then optionally re-assemble with a reverse spring and finish on the logo.
- Camera: a slow, smooth orbit or dolly (at most 15° over the whole video). Never cut.

**Typography**
- Headline: white Inter 800, 96 to 110 px, sentence case, tight tracking (`letterSpacing: "-0.035em"`, line height 1.0), top centred inside the safe zone. Example: `Inside a heavyweight hoodie`. The layered model may tuck slightly behind the headline's lower edge, as in the reference.
- Callouts: Inter 600 at 36 to 44 px in white, with an optional second line in Inter 400 at 30 px and 70 % white for the spec (`480 GSM`, `Double-needle`).

---

## Style 2: Minimalist Geometric Explainer
High-contrast studio grid.

**Visuals**
- Background: off-white `#F7F7F8`, with an optional faint dot grid (`#000` at 6 to 8 % opacity, 40 px pitch).
- Shapes: pure black `#000000` circles, squares, lines, dot matrices and pills. One accent colour at most (brand amber `#F4A261`), used sparingly to highlight the key number.
- Typography: black Inter 800 headline in sentence case (96 to 110 px, tracking -0.03em), a grey `#8A8A8E` Inter 700 subheadline (48 to 56 px) directly under it, and a soft white-to-grey fade behind the top band. The hero number is huge (Inter 900, 200 to 240 px, tabular numerals).
- Dot grid look: thin grey outlined circles (`#CFCFD3`, 3 px stroke, about 86 px diameter, 116 px pitch) that fill solid black as the value grows. Add a legend under the grid (`● = $1,000`, Inter 700, 48 px, grey).
- Lots of negative space.

**Animation**
- Explains one concept, comparison or calculation, for example cost-per-wear (`$120 ÷ 300 wears = $0.40`).
- Morphing dot matrices: a grid of dots regroups into counts, bars or shapes. Each dot moves with `spring()` and a small per-dot stagger based on its index.
- Live ticking counters: numbers count up with `interpolate()` and `Math.round`, formatted with `toLocaleString` and a fixed-width layout (`fontVariantNumeric: "tabular-nums"`) so digits don't jitter.
- Bottom pill progress bar: a black rounded pill outline at about y = 1500 (inside the safe zone), filling left to right across the whole video, with an optional step label.
- Transitions: shapes morph, slide or scale between beats. No crossfades to blank.

---

## Style 3: 2D Stick-Figure Story
Cartoon scenario explainer.

**Visuals**
- Background: soft sky-blue vertical gradient from `#5FA8E8` (top) to `#B8DCF8` (bottom).
- Fluffy white vector clouds built from overlapping circles, drifting slowly (parallax).
- A dark grey asphalt ground strip `#3A3D42` across the bottom (about y 1450 to 1920), with an optional dashed lane line.
- Characters: expressive black-line stick figures (6 to 8 px strokes, round caps) with round white heads outlined in black and simple dot eyes and mouths. Expressions change between beats.
- Props are simple flat shapes (a coffee cup, an alarm clock, a hoodie on a hanger). Cloth and Claw garments may appear in brand colours.
- Speech bubbles: white comic bubbles with a black outline and a tail, holding short words (`Yaaawn`, `Brrr`, `Ohh`, `Wait…`) in Inter 800.

**Animation**
- A 3-beat story: setup (relatable problem), turn (the product shows up), payoff (the reaction).
- Pose-to-pose limb animation with `spring()`, small idle bobs, and squash and stretch on jumps and reactions.
- Speech bubbles pop in with an overshoot spring (scale 0 → 1.1 → 1).
- Bold black top headline (Inter 900, 84 to 96 px) plus a subheadline (Inter 600, 44 px), both inside the top safe zone.

---

## Style 4: 3D Isometric Map Route
City path and distance tracker.

**Visuals**
- Clean monochrome white and light-grey 3D extruded city blocks (`#FFFFFF` to `#DADDE2`) with varied building heights, on a light-grey ground `#EEF0F3`.
- Soft ambient-occlusion look: a big soft directional shadow plus a hemisphere light. Fake contact shadows with dark blurred planes under the blocks if needed.
- A floating rounded white card at the top (radius 36, soft drop shadow) showing `Start → Destination` in Inter 800, plus distance and walk or drive time in Inter 600 with small icons.
- Location pins: glowing blue (start, `#2F6BFF`) and red (destination, `#FF3B3B`) with a pulsing halo ring.
- Route line: bright cobalt blue `#1F4BFF` with an emissive glow (an emissive tube plus a wider transparent glow tube), raised slightly above the street.

**Animation**
- The route draws itself street by street from start to destination, advancing the visible length of the tube or line with `interpolate()`.
- The camera orbits smoothly and follows the head of the route (a lerped target, with damping from `spring()` or eased interpolation). The isometric tilt stays at about 45 to 55°.
- Pins drop in with a bounce spring. The destination pin pulses when the route arrives.
- The card's counters (distance and time) tick up in sync with the route progress.

---

## Style 5: Dark Gradient Data Graph
Animated bar or line chart.

**Visuals**
- Background: deep charcoal and navy gradient, from `#0F1015` to `#161A26`.
- A bold white top title (Inter 900, 84 to 96 px), with an optional subtitle in Inter 600 at 44 px and 70 % white.
- Subtle horizontal gridlines (white at 8 % opacity, 2 px) with small axis labels (Inter 600 at 32 px and 50 % white).
- Bars: glowing coral-to-amber vertical gradient from `#FF6B4A` (bottom) to `#FFB347` (top), with rounded top corners and an outer glow (blur shadow in `#FF8A4A` at about 40 %).
- Line-chart variant: the same gradient on the stroke, with a soft gradient area fill under the line.

**Animation**
- Bars spring upward one after another (`spring({ damping: 12 })`, staggered 6 to 10 frames).
- A live counting number above each bar tracks the bar's current height, in tabular numerals.
- Highlight the winning bar or Cloth and Claw bar at the end with a brighter glow and a label.
- Gridlines and axis fade in first (within 10 frames), so there are no dead frames.

---

## Style 6: 3D Fast-Paced Scenario / Explainer
Studio 3D close-up.

**Visuals**
- A dramatic studio-lit 3D scene: a near-black background (`#0A0B0E`), a strong key light and high-contrast rim lights (cool white, plus a brand amber kicker if wanted).
- Tactile surface materials: fleece with sheen and a procedural normal map, denim twill, brushed metal hardware, water droplets (physical material with transmission).
- Kinetic subtitles in two tiers, as in the reference. The phrase tier sits mid-frame (y ≈ 900 to 1000) in white Inter 800, 88 to 100 px, sentence case, 2 to 4 words at a time. The punch tier sits below it (y ≈ 1230 to 1300) as one uppercase word in white Inter 900, 80 to 96 px. Both carry a soft dark drop shadow (`0 4px 12px rgba(0,0,0,0.45)`) and stay clear of the right-rail UI.
- Backgrounds: a soft gradient sky or seamless studio sweep, with depth of field on the background (a blurred backdrop plane, or the background rendered as a CSS gradient behind a transparent canvas).

**Animation**
- Fast, punchy camera push-ins (8 to 15 frame eased moves, `Easing.bezier(0.2, 0.8, 0.2, 1)`) and a new angle or reframe every 1 to 2 s.
- Cross-section reveals (clipping planes or split meshes showing fabric layers) and physics-style demos (a deterministic stretch test, water beading off, a weight drop), all computed from the frame number.
- Each subtitle word pops in with a scale spring (1.25 → 1), and the next group replaces it on the beat.
- Zero dead frames. Some element moves in every frame.

---

## Standard workflow (every video request)

1. **Build.** Create the composition in `src/compositions/<video-name>/` and register it in `src/Root.tsx` at 1080x1920 and 30 fps. Use deterministic frame math only (`useCurrentFrame()`, `interpolate()`, `spring()`).
2. **Render.** Render at high quality to `out/<video-name>.mp4`:
   ```
   npx remotion render <CompositionId> out/<video-name>.mp4 --codec=h264 --crf=16 --pixel-format=yuv420p
   ```
3. **Audit.** Pull 3 still frames (beginning, middle, end beats) with FFmpeg and inspect each one. Check that no text is clipped, no UI overlaps, the 3D lighting and shadows are intact, and the safe zones are respected. Fix any problem, re-render, then delete the temporary frames.
   ```
   ffmpeg -v error -i out/<video-name>.mp4 -vf "select=eq(n\,FRAME)" -vframes 1 /tmp/frame.png
   ```
4. **Pacing check.** Before rendering, list every cut with its frame range. Confirm none holds a static framing longer than 90 frames, every cut opens mid-action, and every voiceover line fits inside its cut.
5. **Ship.** Commit the source and `out/<video-name>.mp4`, then push to the working branch so the MP4 can be downloaded on an iPad. `.gitignore` keeps `out/*.mp4` tracked.
