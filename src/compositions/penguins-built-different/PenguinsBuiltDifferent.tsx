import { Audio } from "@remotion/media";
import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { ParkingScene } from "./ParkingScene";
import { PenguinScene } from "./PenguinScene";
import { XrayScene } from "./XrayScene";
import { AMBER, INK, T, clamp } from "./timeline";

const a = (f: string) => staticFile(`audio/penguin/${f}`);

const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

const SUBS: { from: number; text: string }[] = [
  { from: 0, text: "Emperor penguin vs. a blizzard" },
  { from: T.s2, text: "4 overlapping feather layers" },
  { from: T.s3, text: "You vs. a light breeze" },
  { from: T.everest, text: "Basically summiting Everest" },
  { from: T.s4, text: "Meanwhile, him:" },
];

/** Bold top headline + swapping subheadline, then the payoff lockup. */
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dark = frame >= T.s2 && frame < T.s3;
  const color = dark ? "#FFFFFF" : INK;
  const shadow = dark ? "0 4px 0 rgba(0,0,0,0.4)" : "none";
  const intro = spring({ frame: frame - 2, fps, config: { damping: 14 } });
  const leave = interpolate(frame, [T.payoffHead - 8, T.payoffHead], [0, 1], clamp);
  const sub = [...SUBS].reverse().find((s) => frame >= s.from)!;
  const subS = spring({ frame: frame - sub.from - 2, fps, config: { damping: 14, stiffness: 200 } });

  const pay = spring({ frame: frame - T.payoffHead, fps, config: { damping: 10, stiffness: 200 } });
  const pay2 = spring({ frame: frame - T.payoffSub, fps, config: { damping: 10, stiffness: 200 } });
  const brand = spring({ frame: frame - T.brand, fps, config: { damping: 9, stiffness: 220 } });

  const headStyle: React.CSSProperties = {
    fontFamily: INTER,
    fontWeight: 900,
    fontSize: 88,
    letterSpacing: "-0.035em",
    lineHeight: 1.0,
    textAlign: "center",
    color,
    textShadow: shadow,
  };

  return (
    <>
      {frame < T.payoffHead ? (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 60,
            right: 60,
            opacity: intro * (1 - leave),
            translate: `0px ${interpolate(intro, [0, 1], [-60, 0]) - leave * 80}px`,
          }}
        >
          <div style={headStyle}>
            WHY PENGUINS ARE
            <br />
            BUILT DIFFERENT
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: INTER,
              fontWeight: 600,
              fontSize: 46,
              textAlign: "center",
              color,
              textShadow: shadow,
              opacity: subS,
              translate: `0px ${interpolate(subS, [0, 1], [16, 0])}px`,
            }}
          >
            {sub.text}
          </div>
        </div>
      ) : (
        <div style={{ position: "absolute", top: 120, left: 60, right: 60, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ ...headStyle, fontSize: 100, scale: String(interpolate(pay, [0, 1], [1.3, 1])), opacity: interpolate(pay, [0, 0.2], [0, 1], clamp) }}>
            YOU AREN&apos;T
            <br />A PENGUIN.
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 74,
              letterSpacing: "-0.03em",
              color: INK,
              scale: String(interpolate(pay2, [0, 1], [1.4, 1])),
              opacity: interpolate(pay2, [0, 0.2], [0, 1], clamp),
            }}
          >
            WEAR 500GSM
          </div>
          <div
            style={{
              marginTop: 24,
              background: INK,
              color: "#fff",
              borderRadius: 999,
              padding: "16px 46px",
              fontFamily: INTER,
              fontWeight: 900,
              fontSize: 56,
              letterSpacing: "0.12em",
              scale: String(interpolate(brand, [0, 1], [0.3, 1])),
              opacity: interpolate(brand, [0, 0.2], [0, 1], clamp),
            }}
          >
            CLOTH <span style={{ color: AMBER }}>&amp;</span> CLAW
          </div>
        </div>
      )}
    </>
  );
};

const Sfx: React.FC<{ at: number; src: string; volume?: number; dur?: number; name: string }> = ({ at, src, volume = 0.5, dur, name }) => (
  <Sequence from={at} durationInFrames={dur} name={name} layout="none">
    <Audio src={a(src)} volume={volume} />
  </Sequence>
);

const Soundtrack: React.FC = () => (
  <>
    <Sfx at={T.vo1} src="vo1.mp3" volume={1} name="VO 1 hook" />
    <Sfx at={T.vo2} src="vo2.mp3" volume={1} name="VO 2 feathers" />
    <Sfx at={T.vo3} src="vo3.mp3" volume={1} name="VO 3 pivot" />
    <Sfx at={T.vo4} src="vo4.mp3" volume={1} name="VO 4 payoff" />
    <Sfx at={0} src="wind-storm.wav" volume={0.22} dur={T.s3} name="Blizzard wind" />
    <Sfx at={T.s3} src="wind-mild.wav" volume={0.14} dur={T.end - T.s3} name="Mild wind" />
    <Sfx at={T.s2 - 2} src="whoosh.wav" volume={0.4} name="Zoom whoosh" />
    {[22, T.bubble1, T.dayCount[0] - 6, T.layersChip, T.warmAir, T.wifi, T.posture, T.s3 + 8, T.s3 + 16, T.thinChip, T.bubble2, T.heavyChip, T.payoffHead, T.payoffSub].map((f) => (
      <Sfx key={f} at={f} src="pop.wav" volume={0.35} name="Pop" />
    ))}
    <Sfx at={T.brand} src="chime.wav" volume={0.45} name="Brand chime" />
  </>
);

export const PenguinsBuiltDifferent: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#5FA8E8", overflow: "hidden" }}>
      <Between from={0} to={T.s3}>
        <PenguinScene />
      </Between>
      <Between from={T.s2} to={T.s3}>
        <XrayScene />
      </Between>
      <Between from={T.s3} to={T.end}>
        <ParkingScene />
      </Between>
      <Headline />
      <Soundtrack />
    </AbsoluteFill>
  );
};
