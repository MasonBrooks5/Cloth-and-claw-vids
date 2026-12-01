import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { T } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const AMBER = "#F4A261";

/** Final Style 2 overlay on the map: one passenger left + brand payoff. */
export const SurvivedPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - (T.arrive + 4), fps, config: { damping: 15, stiffness: 130 } });
  const solid = spring({ frame: frame - T.survived, fps, config: { damping: 9, stiffness: 220 } });
  const line1 = spring({ frame: frame - (T.survived + 8), fps, config: { damping: 16 } });
  const line2 = spring({ frame: frame - (T.survived + 14), fps, config: { damping: 13, stiffness: 180 } });
  const brand = spring({ frame: frame - T.brand, fps, config: { damping: 11, stiffness: 220 } });
  const D = 92;

  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        right: 80,
        top: 1080,
        height: 470,
        borderRadius: 44,
        background: "#F7F7F8",
        boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        translate: `0px ${interpolate(enter, [0, 1], [700, 0])}px`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 42,
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", gap: 34 }}>
        {[0, 1, 2, 3].map((i) => {
          const isHero = i === 3;
          return (
            <div
              key={i}
              style={{
                width: D,
                height: D,
                borderRadius: D,
                border: "4px solid #CFCFD3",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
              }}
            >
              {isHero ? (
                <div
                  style={{
                    width: D - 14,
                    height: D - 14,
                    borderRadius: D,
                    background: "#000",
                    scale: String(solid),
                  }}
                />
              ) : null}
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 30,
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 46,
          color: "#8A8A8E",
          opacity: line1,
          translate: `0px ${interpolate(line1, [0, 1], [20, 0])}px`,
        }}
      >
        Survived in
      </div>
      <div
        style={{
          marginTop: 2,
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 84,
          letterSpacing: "-0.035em",
          color: "#000",
          lineHeight: 1.05,
          opacity: interpolate(line2, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(line2, [0, 1], [1.2, 1])),
        }}
      >
        500GSM COTTON
      </div>
      <div
        style={{
          marginTop: 26,
          display: "flex",
          alignItems: "center",
          gap: 18,
          opacity: interpolate(brand, [0, 0.3], [0, 1], clamp),
          scale: String(interpolate(brand, [0, 1], [1.4, 1])),
        }}
      >
        <div style={{ width: 70, height: 4, background: "#000" }} />
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 52, letterSpacing: "0.14em", color: "#000" }}>
          CLOTH <span style={{ color: AMBER }}>&amp;</span> CLAW
        </div>
        <div style={{ width: 70, height: 4, background: "#000" }} />
      </div>
    </div>
  );
};
