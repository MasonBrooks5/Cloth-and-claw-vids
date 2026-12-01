import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { HEATER_MILE, T, TOTAL_MILES } from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#000000";
const GREY = "#8A8A8E";
const RED = "#FF3B30";
const OUTLINE = "#CFCFD3";

const D = 150;
const GAP = 56;
const ROW_Y = 1000;
const LABELS = ["ARCHIVE", "ARCHIVE", "DRIVER", "500GSM"];

/** Style 2 minimalist HUD: cabin temperature crash + passengers eliminated. */
export const HeaterHud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // Circular wipe in/out from screen centre.
  const rIn = interpolate(frame, [T.hudStart, T.hudStart + 12], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const rOut = interpolate(frame, [T.hudEnd - 12, T.hudEnd], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const radius = Math.hypot(width, height) * 0.6 * Math.min(rIn, rOut);

  const temp = Math.round(
    interpolate(frame, [T.hudStart + 10, T.heaterDies], [68, 36], { ...clamp, easing: Easing.out(Easing.quad) }),
  );
  const failed = frame >= T.heaterDies;
  const failS = spring({ frame: frame - T.heaterDies, fps, config: { damping: 10, stiffness: 220 } });
  const failBlink = failed && frame < T.heaterDies + 30 ? (Math.floor((frame - T.heaterDies) / 4) % 2 === 0 ? 1 : 0.35) : 1;

  const head = spring({ frame: frame - T.hudStart - 6, fps, config: { damping: 16 } });
  const rowX0 = width / 2 - (4 * D + 3 * GAP) / 2;

  const elimLabel = spring({ frame: frame - (T.eliminate + 26), fps, config: { damping: 14, stiffness: 200 } });
  const cause = spring({ frame: frame - T.cause, fps, config: { damping: 16, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ clipPath: `circle(${radius}px at 50% 50%)`, backgroundColor: "#F7F7F8" }}>
      {/* Faint dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(circle, rgba(0,0,0,0.07) 2.5px, transparent 3px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 170,
          width: "100%",
          textAlign: "center",
          opacity: head,
          translate: `0px ${interpolate(head, [0, 1], [40, 0])}px`,
        }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 108, letterSpacing: "-0.035em", color: INK, lineHeight: 1 }}>
          Cabin temp
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: INTER,
            fontWeight: 800,
            fontSize: 54,
            letterSpacing: failed ? "0.04em" : "-0.01em",
            color: failed ? RED : GREY,
            opacity: failBlink,
            scale: failed ? String(interpolate(failS, [0, 1], [1.25, 1])) : "1",
          }}
        >
          {failed ? "HEATER FAILED" : `mile ${HEATER_MILE.toFixed(1)} of ${TOTAL_MILES}`}
        </div>
      </div>

      {/* Hero counter */}
      <div
        style={{
          position: "absolute",
          top: 430,
          width: "100%",
          textAlign: "center",
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 280,
          letterSpacing: "-0.05em",
          color: INK,
          fontVariantNumeric: "tabular-nums",
          lineHeight: 1,
        }}
      >
        {temp}°F
      </div>

      {/* Passenger dots */}
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {LABELS.map((label, i) => {
          const cx = rowX0 + D / 2 + i * (D + GAP);
          const appear = spring({ frame: frame - (T.hudStart + 24 + i * 5), fps, config: { damping: 12, stiffness: 200 } });
          const fill = spring({ frame: frame - (T.hudStart + 40 + i * 4), fps, config: { damping: 18 } });
          const doomed = i < 2;
          const flash = doomed && frame >= T.eliminate && frame < T.eliminate + 22 && Math.floor((frame - T.eliminate) / 3) % 2 === 0;
          const fallT = doomed ? Math.max(0, frame - (T.eliminate + 22 + i * 3)) : 0;
          const dy = 0.9 * fallT * fallT;
          const fade = interpolate(fallT, [0, 22], [1, 0], clamp);
          const color = doomed && frame >= T.eliminate ? RED : INK;
          return (
            <g key={i}>
              <circle cx={cx} cy={ROW_Y} r={(D / 2 - 2) * appear} fill="none" stroke={OUTLINE} strokeWidth={4} />
              <g opacity={fade} transform={`translate(0 ${dy})`}>
                <circle
                  cx={cx}
                  cy={ROW_Y}
                  r={(D / 2 - 8) * fill * appear}
                  fill={flash ? RED : color}
                  opacity={flash || !doomed || frame < T.eliminate ? 1 : 0.9}
                />
              </g>
              <text
                x={cx}
                y={ROW_Y + D / 2 + 58}
                textAnchor="middle"
                fontFamily={INTER}
                fontWeight={700}
                fontSize={34}
                fill={GREY}
                opacity={appear * (doomed ? interpolate(frame, [T.eliminate + 20, T.eliminate + 30], [1, 0], clamp) : 1)}
              >
                {label}
              </text>
            </g>
          );
        })}
        {/* ELIMINATED bracket under the first two seats */}
        <g opacity={elimLabel}>
          <path
            d={`M${rowX0 + 10} ${ROW_Y + D / 2 + 30} L${rowX0 + 10} ${ROW_Y + D / 2 + 46} L${rowX0 + 2 * D + GAP - 10} ${ROW_Y + D / 2 + 46} L${rowX0 + 2 * D + GAP - 10} ${ROW_Y + D / 2 + 30}`}
            stroke={RED}
            strokeWidth={4}
            fill="none"
          />
          <text
            x={rowX0 + D + GAP / 2}
            y={ROW_Y + D / 2 + 104}
            textAnchor="middle"
            fontFamily={INTER}
            fontWeight={900}
            fontSize={44}
            letterSpacing={3}
            fill={RED}
          >
            ELIMINATED
          </text>
        </g>
      </svg>

      {/* Legend + cause */}
      <div style={{ position: "absolute", top: 1250, width: "100%", textAlign: "center" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 16, fontFamily: INTER, fontWeight: 700, fontSize: 46, color: GREY }}>
          <span style={{ width: 34, height: 34, borderRadius: 34, background: INK, display: "inline-block" }} />= 1 passenger
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: INTER,
            fontWeight: 800,
            fontSize: 50,
            letterSpacing: "-0.02em",
            color: INK,
            opacity: cause,
            translate: `0px ${interpolate(cause, [0, 1], [24, 0])}px`,
          }}
        >
          Cause: thin “archive” hoodies
        </div>
      </div>

      {/* Bottom pill progress bar */}
      <div
        style={{
          position: "absolute",
          left: 120,
          right: 120,
          top: 1440,
          height: 108,
          borderRadius: 999,
          background: INK,
          display: "flex",
          alignItems: "center",
          padding: "0 40px",
          gap: 28,
        }}
      >
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "#fff", whiteSpace: "nowrap" }}>
          MILE {HEATER_MILE.toFixed(1)}
        </div>
        <div style={{ flex: 1, height: 18, borderRadius: 18, background: "#3A3A3E", overflow: "hidden" }}>
          <div
            style={{
              width: `${interpolate(frame, [T.hudStart + 10, T.hudStart + 40], [0, (HEATER_MILE / TOTAL_MILES) * 100], {
                ...clamp,
                easing: Easing.out(Easing.cubic),
              })}%`,
              height: "100%",
              background: "#fff",
              borderRadius: 18,
            }}
          />
        </div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "#8A8A8E", whiteSpace: "nowrap" }}>
          {TOTAL_MILES}
        </div>
      </div>
    </AbsoluteFill>
  );
};
