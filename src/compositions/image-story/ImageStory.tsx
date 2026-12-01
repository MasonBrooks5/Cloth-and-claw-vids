import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import { Audio } from "@remotion/media";
import React, { useMemo } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { INTER } from "../../shared/fonts";

/* ---------- timeline.json schema (written by scripts/image-story/voiceover.py) ---------- */
type Word = { text: string; startMs: number; endMs: number };
type Cut = {
  image: string;
  audio: string;
  text: string;
  startFrame: number;
  durationFrames: number;
  voiceOffsetFrames: number;
  motion: "punchIn" | "punchOut" | "panLeft" | "panRight" | "panUp";
  impact: boolean;
  transitionIn: "whip" | "cut";
  sfx: ("whoosh" | "thud" | "ding" | "pop")[];
  words: Word[];
};
export type Timeline = { slug: string; fps: number; totalFrames: number; keywords: string[]; cuts: Cut[] };

export type ImageStoryProps = { slug: string; timeline: Timeline | null };

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SFX_VOLUME = 0.2; // ≈ -14 dB under the voice
const YELLOW = "#FFE14D";
const CORAL = "#FF6B4A";
const WHIP = 6; // frames

export const calculateImageStoryMetadata: CalculateMetadataFunction<ImageStoryProps> = async ({ props }) => {
  try {
    const res = await fetch(staticFile(`scenes/${props.slug}/timeline.json`));
    if (!res.ok) throw new Error(String(res.status));
    const timeline = (await res.json()) as Timeline;
    return { durationInFrames: timeline.totalFrames, fps: timeline.fps, props: { ...props, timeline } };
  } catch {
    return { durationInFrames: 90, props: { ...props, timeline: null } };
  }
};

/** One scene image with deterministic camera motion + whip transitions. */
const Scene: React.FC<{ cut: Cut; slug: string; offsetX?: number; blur?: number }> = ({ cut, slug, offsetX = 0, blur = 0 }) => {
  const frame = useCurrentFrame();
  const local = frame - cut.startFrame;
  const dur = cut.durationFrames;
  const ease = { ...clamp, easing: Easing.out(Easing.quad) };

  let scale = 1;
  let tx = 0;
  let ty = 0;
  switch (cut.motion) {
    case "punchIn":
      scale = interpolate(local, [0, dur], [1.0, 1.18], ease);
      break;
    case "punchOut":
      scale = interpolate(local, [0, dur], [1.18, 1.0], ease);
      break;
    case "panLeft":
      scale = 1.14;
      tx = interpolate(local, [0, dur], [50, -50], ease);
      break;
    case "panRight":
      scale = 1.14;
      tx = interpolate(local, [0, dur], [-50, 50], ease);
      break;
    case "panUp":
      scale = 1.14;
      ty = interpolate(local, [0, dur], [50, -50], ease);
      break;
  }
  if (cut.impact) {
    tx += Math.sin(frame * 1.8) * 6;
    ty += Math.cos(frame * 2.3) * 6;
    scale *= interpolate(local, [0, 6], [1.08, 1], ease);
  }

  return (
    <AbsoluteFill style={{ translate: `${offsetX}px 0px`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>
      <AbsoluteFill style={{ scale: String(scale), translate: `${tx}px ${ty}px` }}>
        <Img src={staticFile(`scenes/${slug}/${cut.image}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.16 }}>
      <filter id="isGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={(frame % 30) + 1} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={1080} height={1920} filter="url(#isGrain)" />
    </svg>
  );
};

/** Word-by-word captions in the centre-lower safe zone. */
const Captions: React.FC<{ timeline: Timeline }> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const pages = useMemo(() => {
    // Pages never straddle two cuts.
    return timeline.cuts.flatMap((c) => {
      const caps: Caption[] = c.words.map((w, i) => ({
        text: (i === 0 ? "" : " ") + w.text,
        startMs: w.startMs,
        endMs: w.endMs,
        timestampMs: (w.startMs + w.endMs) / 2,
        confidence: 1,
      }));
      const pages = createTikTokStyleCaptions({ captions: caps, combineTokensWithinMilliseconds: 750 }).pages;
      // Max 4 words on screen at once.
      return pages.flatMap((pg) => {
        const out: typeof pages = [];
        for (let k = 0; k < pg.tokens.length; k += 4) {
          const tokens = pg.tokens.slice(k, k + 4);
          out.push({ ...pg, tokens, text: tokens.map((t) => t.text).join(""), startMs: tokens[0].fromMs, durationMs: tokens[tokens.length - 1].toMs - tokens[0].fromMs });
        }
        return out;
      });
    });
  }, [timeline]);
  const keywords = useMemo(() => new Set(timeline.keywords.flatMap((k) => k.toLowerCase().split(/\s+/))), [timeline]);

  const page = pages.find((p) => ms >= p.startMs && ms < p.startMs + p.durationMs);
  if (!page) return null;
  const pageFrame = Math.round((page.startMs / 1000) * fps);
  const enter = spring({ frame: frame - pageFrame, fps, config: { damping: 12, stiffness: 260 } });

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1220,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 28px",
        scale: String(interpolate(enter, [0, 1], [0.85, 1])),
      }}
    >
      {page.tokens.map((t, i) => {
        const word = t.text.trim();
        const active = ms >= t.fromMs && ms < t.toMs;
        const key = keywords.has(word.toLowerCase().replace(/[^a-z0-9'-]/g, ""));
        const pop = spring({ frame: frame - Math.round((t.fromMs / 1000) * fps), fps, config: { damping: 10, stiffness: 300 } });
        return (
          <span
            key={i}
            style={{
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 92,
              lineHeight: 1.08,
              textTransform: "uppercase",
              letterSpacing: "-0.02em",
              color: active ? YELLOW : key ? CORAL : "#FFFFFF",
              WebkitTextStroke: "4px black",
              paintOrder: "stroke fill",
              textShadow: "0 6px 0 #000, 0 0 24px rgba(0,0,0,0.55)",
              scale: active ? String(interpolate(pop, [0, 1], [1.14, 1.05])) : "1",
              display: "inline-block",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

const Soundtrack: React.FC<{ timeline: Timeline; slug: string }> = ({ timeline, slug }) => (
  <>
    {timeline.cuts.map((c, i) => (
      <React.Fragment key={i}>
        <Sequence from={c.startFrame + c.voiceOffsetFrames} name={`VO ${i + 1}`} layout="none">
          <Audio src={staticFile(`scenes/${slug}/${c.audio}`)} />
        </Sequence>
        {c.sfx.map((s) => (
          <Sequence key={s} from={Math.max(0, c.startFrame - (s === "whoosh" ? 4 : 0))} name={`SFX ${s}`} layout="none">
            <Audio src={staticFile(`audio/sfx/${s}.wav`)} volume={SFX_VOLUME * (s === "thud" ? 1.4 : 1)} />
          </Sequence>
        ))}
      </React.Fragment>
    ))}
  </>
);

export const ImageStory: React.FC<ImageStoryProps> = ({ slug, timeline }) => {
  const frame = useCurrentFrame();
  if (!timeline) {
    return (
      <AbsoluteFill style={{ background: "#111", color: "#fff", fontFamily: INTER, fontSize: 48, padding: 80, justifyContent: "center", textAlign: "center" }}>
        No timeline for &quot;{slug}&quot;. Run scripts/image-story/voiceover.py first (see IMAGE_PIPELINE.md).
      </AbsoluteFill>
    );
  }
  const idx = timeline.cuts.findIndex((c) => frame >= c.startFrame && frame < c.startFrame + c.durationFrames);
  const i = Math.max(0, idx);
  const cut = timeline.cuts[i];
  const prev = timeline.cuts[i - 1];
  const local = frame - cut.startFrame;
  const whipping = cut.transitionIn === "whip" && prev && local < WHIP;
  const dir = i % 2 === 0 ? 1 : -1;
  const p = whipping ? interpolate(local, [0, WHIP], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const blur = 30 * Math.sin(Math.PI * Math.min(1, p * 1.2));
  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      {whipping ? <Scene cut={prev} slug={slug} offsetX={dir * 1080 * p - dir * 1080} blur={blur} /> : null}
      <Scene key={i} cut={cut} slug={slug} offsetX={dir * 1080 * p} blur={blur} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.6) 100%)" }} />
      <Grain />
      <Captions timeline={timeline} />
      <Soundtrack timeline={timeline} slug={slug} />
    </AbsoluteFill>
  );
};
