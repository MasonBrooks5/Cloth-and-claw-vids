# Cloth and Claw videos

Free local animation studio: Remotion + Three.js (`@remotion/three`) + FFmpeg. Visual presets and the standard workflow live in `STYLE_GUIDE.md`.

Remotion project for Cloth and Claw social videos. Everything is drawn in code: SVG filters, canvas rain, and local fonts. No paid APIs.

## Claymation night-shift spot

- Composition: `ClothAndClaw`. 1080x1920, 30 fps, 360 frames.
- Final render: `out/cloth-and-claw-claymation.mp4`.
- Source: `src/compositions/claymation-night-shift/`.

Preview it:

```
npm install
npm run dev
```

Render it:

```
npx remotion render ClothAndClaw out/cloth-and-claw-claymation.mp4 --crf=16 --pixel-format=yuv420p
```
