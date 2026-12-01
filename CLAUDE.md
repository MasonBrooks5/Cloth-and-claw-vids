# Cloth and Claw video studio

Remotion + Three.js + FFmpeg studio for Cloth and Claw vertical videos (1080x1920, 30 fps).

- When asked for a video in one of the six styles, follow `STYLE_GUIDE.md` exactly, including its standard workflow: build, render at CRF 16, audit 3 frames, then commit and push the MP4.
- Put compositions in `src/compositions/<video-name>/` and register them in `src/Root.tsx`.
- Shared helpers live in `src/shared/` (`fonts.ts` for local fonts, `format.ts` for size and safe zones).
- Renders go to `out/<video-name>.mp4`. MP4s in `out/` are committed on purpose.
- 3D uses `@remotion/three`. `remotion.config.ts` sets software WebGL (`swangle`) because the cloud container has no GPU.
- Use deterministic animation only: no `Math.random()`, no CSS animations, no `useFrame()`.
- Remotion agent skills are in `.agents/skills/` (symlinked from `.claude/skills`).
- Reference screenshots for the quality bar are in `docs/style-references/`.
- When the user attaches 8-10 scene images with a script, follow `IMAGE_PIPELINE.md` (run `scripts/image-story/setup.sh` first).
- Read `BRAND.md` before any script or caption. It holds all brand facts and claim guardrails. Never invent product details.
- Every Cloth & Claw dog-toy video follows `VIRAL_FORMULA.md` (user-supplied 3D images, bait-and-switch deadpan script, twist at ~20-24s, looping last line). Do not hand-draw characters for these.
