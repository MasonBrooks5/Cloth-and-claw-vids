import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, H, W, onTwos } from "./theme";

const PUDDLES = [
  { cx: 215, cy: 1735, rx: 175, ry: 34 },
  { cx: 880, cy: 1700, rx: 150, ry: 28 },
  { cx: 620, cy: 1850, rx: 230, ry: 38 },
];

const Ripples: React.FC<{ p: (typeof PUDDLES)[number]; idx: number; t: number }> = ({
  p,
  idx,
  t,
}) => {
  const rings: React.ReactNode[] = [];
  const slots = 4;
  const life = 26;
  for (let s = 0; s < slots; s++) {
    const offset = (s * life) / slots + idx * 7;
    const local = t + offset;
    const cycle = Math.floor(local / life);
    const age = (local % life) / life;
    const rx = random(`rx-${idx}-${s}-${cycle}`);
    const ry = random(`ry-${idx}-${s}-${cycle}`);
    const cx = p.cx + (rx - 0.5) * p.rx * 1.3;
    const cy = p.cy + (ry - 0.5) * p.ry * 0.9;
    const r = 6 + age * 54;
    rings.push(
      <g key={s} opacity={(1 - age) * 0.75}>
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.24} fill="none" stroke="#CFE6EC" strokeWidth={3} />
        {age > 0.25 ? (
          <ellipse
            cx={cx}
            cy={cy}
            rx={r * 0.55}
            ry={r * 0.13}
            fill="none"
            stroke="#CFE6EC"
            strokeWidth={2}
          />
        ) : null}
      </g>,
    );
  }
  return <g>{rings}</g>;
};

/** Midground: wet sidewalk, curb, puddles. Shares the character's camera plane. */
export const Street: React.FC = () => {
  const frame = useCurrentFrame();
  const t = onTwos(frame);

  // Little splash crowns where drops hit the pavement.
  const splashes: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const life = 10;
    const local = t + i * 3;
    const cycle = Math.floor(local / life);
    const age = (local % life) / life;
    const x = random(`spx-${i}-${cycle}`) * W;
    const y = 1470 + random(`spy-${i}-${cycle}`) * 420;
    splashes.push(
      <g key={i} opacity={(1 - age) * 0.7}>
        <path
          d={`M${x - 10 - age * 10} ${y} Q${x} ${y - 14 - age * 10} ${x + 10 + age * 10} ${y}`}
          stroke="#D5E6EA"
          strokeWidth={2.5}
          fill="none"
        />
      </g>,
    );
  }

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="walk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1E2228" />
          <stop offset="1" stopColor={C.asphalt} />
        </linearGradient>
        <linearGradient id="reflA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.amber} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.amber} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="reflT" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.teal} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.teal} stopOpacity={0} />
        </linearGradient>
      </defs>

      <g filter="url(#setTexture)">
        <rect x={-100} y={1450} width={W + 200} height={H} fill="url(#walk)" />
        {/* Sidewalk slab joints */}
        {[120, 420, 760, 1040].map((x, i) => (
          <path key={i} d={`M${x} 1450 L${x - 60 + i * 30} 1920`} stroke="#0D0F12" strokeWidth={6} opacity={0.7} />
        ))}
        <path d="M-100 1600 L1180 1590" stroke="#0D0F12" strokeWidth={5} opacity={0.5} />
        <rect x={-100} y={1446} width={W + 200} height={14} fill="#2A2F36" />
      </g>

      {/* Wet reflections (smeared vertical streaks) */}
      <g filter="url(#blur8)">
        <rect x={40} y={1462} width={370} height={420} fill="url(#reflA)" opacity={0.75} />
        <rect x={478} y={1462} width={204} height={300} fill="url(#reflA)" opacity={0.6} />
        <rect x={800} y={1462} width={120} height={440} fill="url(#reflT)" opacity={0.85} />
        <rect x={100} y={1462} width={220} height={120} fill={C.amberHot} opacity={0.18} />
      </g>

      {/* Puddles */}
      {PUDDLES.map((p, i) => (
        <g key={i}>
          <ellipse cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} fill="#0A0C0F" opacity={0.85} />
          <ellipse
            cx={p.cx - p.rx * 0.2}
            cy={p.cy - p.ry * 0.2}
            rx={p.rx * 0.6}
            ry={p.ry * 0.4}
            fill={i === 1 ? C.teal : C.amber}
            opacity={0.28}
            filter="url(#blur3)"
          />
          <svg overflow="visible">
            <clipPath id={`pclip-${i}`}>
              <ellipse cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} />
            </clipPath>
            <g clipPath={`url(#pclip-${i})`}>
              <Ripples p={p} idx={i} t={t} />
            </g>
          </svg>
        </g>
      ))}
      {splashes}
    </svg>
  );
};
