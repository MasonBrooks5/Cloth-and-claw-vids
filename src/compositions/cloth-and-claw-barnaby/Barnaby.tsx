import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { Cut1, Cut2, Cut3, Cut4, Cut5, Cut6 } from "./Cuts";
import { AMBER, CUTS, INK, PUNCH, VO, clamp, slam } from "./timeline";

const a = (f: string) => staticFile(`audio/barnaby/${f}`);

const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

const SUBS: { from: number; text: string }[] = [
  { from: CUTS.c1[0], text: "Nature's strongest bite" },
  { from: CUTS.c2[0], text: "Meet Barnaby" },
  { from: CUTS.c3[0], text: "Pet-store plush, 42 seconds later" },
  { from: CUTS.c4[0], text: "Why it died" },
  { from: CUTS.c5[0], text: "The Cloth & Claw build" },
  { from: CUTS.c6[0], text: "Round 1. Barnaby vs. a real toy" },
];

const LOCKUP = PUNCH.c6;

const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dark = frame >= CUTS.c4[0] && frame < CUTS.c6[0];
  const color = dark ? "#fff" : INK;
  const sub = [...SUBS].reverse().find((s) => frame >= s.from)!;
  const lock = spring({ frame: frame - LOCKUP, fps, config: { damping: 10, stiffness: 220 } });
  const brand = spring({ frame: frame - (LOCKUP + 10), fps, config: { damping: 9, stiffness: 240 } });
  const head: React.CSSProperties = {
    fontFamily: INTER,
    fontWeight: 900,
    fontSize: 100,
    letterSpacing: "-0.035em",
    lineHeight: 1,
    textAlign: "center",
    color,
    textShadow: dark ? "0 4px 0 rgba(0,0,0,0.5)" : "0 4px 0 rgba(255,255,255,0.35)",
  };

  if (frame >= LOCKUP) {
    return (
      <div style={{ position: "absolute", top: 120, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...head, fontSize: 92, scale: String(interpolate(lock, [0, 1], [1.35, 1])), opacity: interpolate(lock, [0, 0.15], [0, 1], clamp) }}>
          GIVE BARNABY A
          <br />
          REAL OPPONENT
        </div>
        <div
          style={{
            marginTop: 26,
            background: INK,
            color: "#fff",
            borderRadius: 999,
            padding: "16px 48px",
            fontFamily: INTER,
            fontWeight: 900,
            fontSize: 60,
            letterSpacing: "0.12em",
            scale: String(interpolate(brand, [0, 1], [0.3, 1])),
            opacity: interpolate(brand, [0, 0.15], [0, 1], clamp),
          }}
        >
          CLOTH <span style={{ color: AMBER }}>&amp;</span> CLAW
        </div>
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", top: 120, left: 60, right: 60, scale: String(slam(frame, 0, 1.15)) }}>
      <div style={head}>
        WHY CROCODILES
        <br />
        NEED TOYS
      </div>
      <div
        style={{
          marginTop: 16,
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 46,
          textAlign: "center",
          color,
          scale: String(slam(frame, sub.from, 1.25)),
        }}
      >
        {sub.text}
      </div>
    </div>
  );
};

const Sfx: React.FC<{ at: number; src: string; volume?: number; name: string }> = ({ at, src, volume = 0.5, name }) => (
  <Sequence from={at} name={name} layout="none">
    <Audio src={a(src)} volume={volume} />
  </Sequence>
);

const Soundtrack: React.FC = () => (
  <>
    {VO.map((f, i) => (
      <Sfx key={`vo${i}`} at={f} src={`vo${i + 1}.mp3`} volume={1} name={`VO ${i + 1}`} />
    ))}
    {[CUTS.c2[0], CUTS.c3[0], CUTS.c4[0], CUTS.c5[0], CUTS.c6[0], PUNCH.c1, PUNCH.c2, PUNCH.c3, PUNCH.c4, PUNCH.c5].map((f) => (
      <Sfx key={`w${f}`} at={f - 2} src="whoosh.wav" volume={0.3} name="Cut whoosh" />
    ))}
    <Sfx at={10} src="crunch.wav" volume={0.55} name="Skillet crunch" />
    <Sfx at={CUTS.c3[0] + 2} src="squeak.wav" volume={0.35} name="Dead squeaker" />
    <Sfx at={CUTS.c3[0] + 14} src="stamp.wav" volume={0.7} name="Wasted stamp" />
    <Sfx at={CUTS.c4[0] + 10} src="snap.wav" volume={0.3} name="Fray" />
    <Sfx at={CUTS.c4[0] + 78} src="snap.wav" volume={0.7} name="Thread snap" />
    {Array.from({ length: 6 }).map((_, i) => (
      <Sfx key={`k${i}`} at={CUTS.c5[0] + 19 + i * 22} src="clank.wav" volume={0.35} name="Tooth bounce" />
    ))}
    <Sfx at={LOCKUP} src="stamp.wav" volume={0.5} name="Lockup slam" />
    <Sfx at={LOCKUP + 10} src="chime.wav" volume={0.45} name="Brand chime" />
  </>
);

export const ClothAndClawBarnaby: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#5FA8E8", overflow: "hidden" }}>
    <Between from={CUTS.c1[0]} to={CUTS.c1[1]}>
      <Cut1 />
    </Between>
    <Between from={CUTS.c2[0]} to={CUTS.c2[1]}>
      <Cut2 />
    </Between>
    <Between from={CUTS.c3[0]} to={CUTS.c3[1]}>
      <Cut3 />
    </Between>
    <Between from={CUTS.c4[0]} to={CUTS.c4[1]}>
      <Cut4 />
    </Between>
    <Between from={CUTS.c5[0]} to={CUTS.c5[1]}>
      <Cut5 />
    </Between>
    <Between from={CUTS.c6[0]} to={CUTS.c6[1]}>
      <Cut6 />
    </Between>
    <Headline />
    <Soundtrack />
  </AbsoluteFill>
);
