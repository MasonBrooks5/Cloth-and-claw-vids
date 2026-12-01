import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, DISPLAY, onTwos } from "./theme";

const LINES = ["BUILT FOR THE", "NIGHT SHIFT."];

/** Kinetic clay-stamped headline in the upper-third safe zone. */
export const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = onTwos(frame);
  const start = 144;

  const out = interpolate(frame, [234, 248], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.quad),
  });

  let g = 0;
  return (
    <div
      style={{
        position: "absolute",
        top: 128,
        left: 80,
        right: 80,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        opacity: out,
        filter: "url(#clayType) drop-shadow(0px 10px 0px #0B0D11) drop-shadow(0 0 24px rgba(0,0,0,0.6))",
      }}
    >
      {LINES.map((line, li) => (
        <div key={li} style={{ display: "flex", whiteSpace: "pre" }}>
          {line.split("").map((ch, ci) => {
            const idx = g++;
            const appear = start + idx * 1.6;
            const s = spring({
              frame: f - appear,
              fps,
              config: { damping: 11, stiffness: 180, mass: 0.6 },
            });
            const jitterKey = `${idx}-${Math.floor(f / 2)}`;
            const rot = (random(`jr-${jitterKey}`) - 0.5) * 5;
            const dy = (random(`jy-${jitterKey}`) - 0.5) * 5;
            return (
              <span
                key={ci}
                style={{
                  display: "inline-block",
                  fontFamily: DISPLAY,
                  fontSize: li === 0 ? 92 : 112,
                  lineHeight: 1.05,
                  color: li === 0 ? C.offWhite : C.amber,
                  opacity: interpolate(f - appear, [0, 2], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                  scale: String(interpolate(s, [0, 1], [1.6, 1])),
                  rotate: `${rot}deg`,
                  translate: `0px ${dy}px`,
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
