import React from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { INK, SKY_BOTTOM, SKY_TOP, clamp } from "./timeline";

/** Overshoot pop (0 -> 1.1 -> 1) used for bubbles, badges and chips. */
export const usePop = (at: number, stiffness = 220) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 9, stiffness, mass: 0.7 } });
};

export const Sky: React.FC<{ haze?: number }> = ({ haze = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `linear-gradient(180deg, ${SKY_TOP} 0%, ${SKY_BOTTOM} 100%)`,
    }}
  >
    <div style={{ position: "absolute", inset: 0, background: "#E9F1F8", opacity: haze }} />
  </div>
);

const Cloud: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[
      [0, 0, 60],
      [55, -25, 72],
      [120, -5, 58],
      [170, 12, 44],
      [-50, 14, 44],
    ].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill={color} />
    ))}
    <rect x={-80} y={10} width={290} height={50} rx={25} fill={color} />
  </g>
);

/** Drifting fluffy clouds. speed in px/frame. */
export const Clouds: React.FC<{ speed: number; color?: string; seed: string; count?: number }> = ({
  speed,
  color = "#FFFFFF",
  seed,
  count = 5,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: count }).map((_, i) => {
        const span = 1080 + 700;
        const x0 = random(`${seed}-x-${i}`) * span;
        const y = 470 + random(`${seed}-y-${i}`) * 560;
        const s = 0.7 + random(`${seed}-s-${i}`) * 0.8;
        const x = ((x0 + frame * speed * (0.7 + s * 0.4)) % span) - 350;
        return <Cloud key={i} x={x} y={y} s={s} color={color} />;
      })}
    </svg>
  );
};

/** White comic speech bubble with tail. (x, y) is the bubble's top-left corner. */
export const Bubble: React.FC<{
  x: number;
  y: number;
  lines: string[];
  at: number;
  tailTo: [number, number];
  out?: number;
  size?: number;
}> = ({ x, y, lines, at, tailTo, out = 99999, size = 54 }) => {
  const frame = useCurrentFrame();
  const s = usePop(at);
  if (frame < at || frame >= out) return null;
  const lineH = size * 1.15;
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.56 + 80;
  const h = lines.length * lineH + 56;
  const cx = x + w / 2;
  const by = y + h;
  const [tx, ty] = tailTo;
  return (
    <svg
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0, overflow: "visible" }}
    >
      <g
        transform={`translate(${tx} ${ty}) scale(${interpolate(s, [0, 1], [0.2, 1])}) translate(${-tx} ${-ty})`}
        opacity={interpolate(s, [0, 0.2], [0, 1], clamp)}
      >
        <path
          d={`M${cx - 34} ${by - 4} L${tx} ${ty} L${cx + 26} ${by - 4} Z`}
          fill="#fff"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <rect x={x} y={y} width={w} height={h} rx={44} fill="#fff" stroke={INK} strokeWidth={6} />
        <rect x={cx - 31} y={by - 12} width={54} height={14} fill="#fff" />
        {lines.map((l, i) => (
          <text
            key={i}
            x={cx}
            y={y + 28 + size * 0.92 + i * lineH}
            textAnchor="middle"
            fontFamily={INTER}
            fontWeight={800}
            fontSize={size}
            fill={INK}
          >
            {l}
          </text>
        ))}
      </g>
    </svg>
  );
};

/** Rounded white badge/chip with optional icon. */
export const Badge: React.FC<{
  at: number;
  out?: number;
  style: React.CSSProperties;
  icon?: React.ReactNode;
  children: React.ReactNode;
  fontSize?: number;
  dark?: boolean;
}> = ({ at, out = 99999, style, icon, children, fontSize = 56, dark }) => {
  const frame = useCurrentFrame();
  const s = usePop(at);
  const o = usePop(out, 260);
  if (frame < at) return null;
  const gone = frame >= out ? o : 0;
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "14px 30px",
        borderRadius: 999,
        background: dark ? INK : "#FFFFFF",
        color: dark ? "#fff" : INK,
        border: `6px solid ${INK}`,
        fontFamily: INTER,
        fontWeight: 900,
        fontSize,
        letterSpacing: "-0.02em",
        whiteSpace: "nowrap",
        boxShadow: "0 8px 0 rgba(0,0,0,0.18)",
        scale: String(interpolate(s, [0, 1], [0.3, 1]) * (1 - gone)),
        opacity: interpolate(s, [0, 0.2], [0, 1], clamp) * (1 - gone),
        ...style,
      }}
    >
      {icon}
      {children}
    </div>
  );
};

export const Thermometer: React.FC<{ fill: number; color: string }> = ({ fill, color }) => (
  <svg width={30} height={64} viewBox="0 0 30 64">
    <rect x={9} y={3} width={12} height={44} rx={6} fill="#fff" stroke={INK} strokeWidth={4} />
    <circle cx={15} cy={50} r={11} fill={color} stroke={INK} strokeWidth={4} />
    <rect x={12} y={6 + 40 * (1 - fill)} width={6} height={40 * fill + 2} fill={color} />
  </svg>
);
