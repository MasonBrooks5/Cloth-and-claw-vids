import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { INTER } from "../../shared/fonts";
import {
  DEST,
  START,
  T,
  TOTAL_MILES,
  clockMinute,
  project,
  routeProgress,
  streetX,
  streetZ,
} from "./timeline";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INK = "#0E1116";
const GREY = "#8A8F98";

const Dot: React.FC<{ color: string; size?: number }> = ({ color, size = 22 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size,
      background: color,
      boxShadow: `0 0 14px ${color}`,
      flexShrink: 0,
    }}
  />
);

const Stat: React.FC<{ value: string; label: string; align: "flex-start" | "center" | "flex-end"; big?: boolean }> = ({
  value,
  label,
  align,
  big,
}) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: align, gap: 4, flex: 1 }}>
    <div
      style={{
        fontFamily: INTER,
        fontWeight: 900,
        fontSize: big ? 66 : 58,
        letterSpacing: "-0.03em",
        color: INK,
        fontVariantNumeric: "tabular-nums",
        lineHeight: 1,
      }}
    >
      {value}
    </div>
    <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: GREY, letterSpacing: "0.04em" }}>{label}</div>
  </div>
);

/** Floating Style 4 route card. */
export const RouteCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = routeProgress(frame);
  const enter = spring({ frame: frame - 2, fps, config: { damping: 16, stiffness: 140 } });
  const min = clockMinute(p);
  const left = (TOTAL_MILES * (1 - p)).toFixed(1);
  const arrived = frame >= T.arrive;
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 80,
        right: 80,
        background: "#FFFFFF",
        borderRadius: 40,
        padding: "34px 40px 32px",
        boxShadow: "0 24px 70px rgba(0,0,0,0.55), 0 2px 0 rgba(255,255,255,0.6) inset",
        translate: `0px ${interpolate(enter, [0, 1], [-420, 0])}px`,
        display: "flex",
        flexDirection: "column",
        gap: 22,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Dot color="#2F6BFF" />
          <div style={{ width: 4, height: 30, background: "repeating-linear-gradient(#C9CDD4 0 6px, transparent 6px 11px)" }} />
          <Dot color="#FF3B3B" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1 }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: "-0.02em", lineHeight: 1 }}>
            BROKEN HONDA CIVIC
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: INK, letterSpacing: "-0.02em", lineHeight: 1 }}>
            24HR TACO BELL
          </div>
        </div>
        <div
          style={{
            alignSelf: "flex-end",
            background: arrived ? "#1F4BFF" : "#EEF1F6",
            color: arrived ? "#FFFFFF" : INK,
            borderRadius: 999,
            padding: "10px 22px",
            fontFamily: INTER,
            fontWeight: 800,
            fontSize: 34,
          }}
        >
          {arrived ? "ARRIVED" : `${TOTAL_MILES} MI`}
        </div>
      </div>
      <div style={{ height: 2, background: "#ECEEF2" }} />
      <div style={{ display: "flex" }}>
        <Stat value={`2:${min} AM`} label="LOCAL TIME" align="flex-start" big />
        <Stat value={`${left}`} label="MILES LEFT" align="center" />
        <Stat value={`${60 - min} MIN`} label="TILL CLOSE" align="flex-end" />
      </div>
    </div>
  );
};

/** Red warning chip that foreshadows the heater failure at the end of scene 1. */
export const HeaterWarning: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 372, fps, config: { damping: 12, stiffness: 200 } });
  const blink = Math.floor((frame - 372) / 6) % 2 === 0 ? 1 : 0.55;
  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        opacity: interpolate(s, [0, 0.2], [0, 1], clamp) * blink,
        scale: String(interpolate(s, [0, 1], [0.6, 1])),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          background: "#FF3B30",
          color: "#fff",
          borderRadius: 999,
          padding: "16px 34px",
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 40,
          letterSpacing: "0.02em",
          boxShadow: "0 0 40px rgba(255,59,48,0.6)",
        }}
      >
        <svg width={40} height={36} viewBox="0 0 40 36">
          <path d="M20 2 L38 34 L2 34 Z" fill="#fff" />
          <rect x={18} y={12} width={4} height={12} rx={2} fill="#FF3B30" />
          <circle cx={20} cy={29} r={2.4} fill="#FF3B30" />
        </svg>
        HEATER WARNING
      </div>
    </div>
  );
};

const PinLabel: React.FC<{ world: THREE.Vector3; text: string; color: string; showAt: number }> = ({
  world,
  text,
  color,
  showAt,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const s = spring({ frame: frame - showAt, fps, config: { damping: 14, stiffness: 180 } });
  const pt = project(world, frame, width, height);
  if (pt.y < 505 || pt.y > 1700) return null;
  const x = Math.min(Math.max(pt.x, 300), width - 300);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: pt.y,
        translate: "-50% -100%",
        opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        scale: String(interpolate(s, [0, 1], [0.7, 1])),
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(255,255,255,0.96)",
          borderRadius: 999,
          padding: "12px 24px",
          fontFamily: INTER,
          fontWeight: 800,
          fontSize: 34,
          color: INK,
          whiteSpace: "nowrap",
          boxShadow: "0 10px 30px rgba(0,0,0,0.45)",
        }}
      >
        <Dot color={color} size={18} />
        {text}
      </div>
    </div>
  );
};

export const PinLabels: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeStart = interpolate(frame, [120, 150], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <>
      <div style={{ opacity: fadeStart }}>
        <PinLabel world={new THREE.Vector3(streetX(START[0]), 2.6, streetZ(START[1]))} text="BROKEN HONDA CIVIC" color="#2F6BFF" showAt={20} />
      </div>
      {frame >= T.finalStart ? (
        <PinLabel world={new THREE.Vector3(streetX(DEST[0]), 2.6, streetZ(DEST[1]))} text="24HR TACO BELL" color="#FF3B3B" showAt={T.finalStart + 40} />
      ) : null}
    </>
  );
};
