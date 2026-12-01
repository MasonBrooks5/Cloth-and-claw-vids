import React from "react";
import { random, useCurrentFrame } from "remotion";
import { C, DISPLAY, H, MONO, W, onTwos } from "./theme";

const Bricks: React.FC<{ x: number; y: number; w: number; h: number }> = ({
  x,
  y,
  w,
  h,
}) => {
  const rows: React.ReactNode[] = [];
  const bh = 34;
  const bw = 92;
  for (let r = 0; r * bh < h; r++) {
    const off = r % 2 === 0 ? 0 : bw / 2;
    for (let c = -1; c * bw < w + bw; c++) {
      const bx = x + c * bw + off;
      const shade = random(`brick-${r}-${c}`);
      rows.push(
        <rect
          key={`${r}-${c}`}
          x={bx + 3}
          y={y + r * bh + 3}
          width={bw - 6}
          height={bh - 6}
          rx={6}
          fill={shade > 0.82 ? "#4A332A" : shade < 0.2 ? "#2E211C" : C.brick}
        />,
      );
    }
  }
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.mortar} />
      <svg x={x} y={y} width={w} height={h} overflow="hidden">
        <g transform={`translate(${-x} ${-y})`}>{rows}</g>
      </svg>
    </g>
  );
};

const Shelves: React.FC<{ x: number; y: number; w: number; h: number }> = ({
  x,
  y,
  w,
  h,
}) => {
  const items: React.ReactNode[] = [];
  const shelfCount = 4;
  const gap = h / shelfCount;
  for (let s = 0; s < shelfCount; s++) {
    const sy = y + gap * (s + 1) - 10;
    items.push(
      <rect key={`s${s}`} x={x} y={sy} width={w} height={10} rx={3} fill="#6B3E1E" opacity={0.85} />,
    );
    let cx = x + 10;
    let i = 0;
    while (cx < x + w - 30) {
      const r = random(`item-${s}-${i}`);
      const iw = 22 + r * 34;
      const ih = 40 + random(`ih-${s}-${i}`) * (gap - 60);
      const hue = random(`hue-${s}-${i}`);
      const fill = hue < 0.33 ? "#8C4A23" : hue < 0.66 ? "#5E3A22" : "#3F5A55";
      items.push(
        <rect
          key={`i${s}-${i}`}
          x={cx}
          y={sy - ih}
          width={iw}
          height={ih}
          rx={hue > 0.5 ? iw / 2.5 : 4}
          fill={fill}
          opacity={0.75}
        />,
      );
      cx += iw + 6;
      i++;
    }
  }
  return <g>{items}</g>;
};

/** Background set: night sky, bodega facade, streetlamp. Lives on the slow parallax plane. */
export const Bodega: React.FC = () => {
  const frame = useCurrentFrame();
  const t = onTwos(frame);
  // Deterministic neon flicker, on twos.
  const flick = random(`flick-${Math.floor(t / 2)}`);
  const neonOn = flick < 0.07 ? 0.35 : flick < 0.12 ? 0.75 : 1;
  const open = random(`open-${Math.floor(t / 2)}`) < 0.05 ? 0.4 : 1;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07080B" />
          <stop offset="0.55" stopColor={C.asphalt} />
          <stop offset="1" stopColor="#1A2026" />
        </linearGradient>
        <radialGradient id="windowGlow" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#FFC98F" />
          <stop offset="0.55" stopColor={C.amber} />
          <stop offset="1" stopColor="#B4602A" />
        </radialGradient>
        <radialGradient id="lampGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.tealGlow} stopOpacity={0.9} />
          <stop offset="0.4" stopColor={C.teal} stopOpacity={0.45} />
          <stop offset="1" stopColor={C.teal} stopOpacity={0} />
        </radialGradient>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.teal} stopOpacity={0.42} />
          <stop offset="1" stopColor={C.teal} stopOpacity={0} />
        </linearGradient>
        <linearGradient id="awning" x1="0" y1="0" x2="1" y2="0">
          {Array.from({ length: 16 }).map((_, i) => (
            <React.Fragment key={i}>
              <stop offset={i / 16} stopColor={i % 2 === 0 ? "#C9773C" : C.charcoal} />
              <stop offset={(i + 1) / 16} stopColor={i % 2 === 0 ? "#C9773C" : C.charcoal} />
            </React.Fragment>
          ))}
        </linearGradient>
      </defs>

      <rect x={0} y={0} width={W} height={H} fill="url(#sky)" />

      <g filter="url(#setTexture)">
        {/* Distant skyline across the street */}
        <path
          d="M760 520 L760 300 L840 300 L840 230 L930 230 L930 360 L1010 360 L1010 180 L1100 180 L1100 1500 L760 1500 Z"
          fill="#1C2229"
        />
        {[
          [790, 340],
          [860, 270],
          [960, 400],
          [1030, 220],
          [1030, 300],
          [790, 430],
          [960, 480],
        ].map(([x, y], i) => (
          <rect
            key={i}
            x={x}
            y={y}
            width={26}
            height={34}
            rx={4}
            fill={i % 3 === 0 ? C.teal : C.amber}
            opacity={0.35 + random(`win-${i}`) * 0.4}
          />
        ))}

        {/* Bodega building */}
        <Bricks x={-20} y={110} w={800} h={1500} />
        {/* Upper windows */}
        {[90, 420].map((x, i) => (
          <g key={x}>
            <rect x={x} y={200} width={230} height={200} rx={10} fill="#0E1114" />
            <rect x={x + 12} y={212} width={206} height={176} rx={6} fill={i === 0 ? "#3A2A1C" : "#152227"} />
            <rect x={x + 12} y={212} width={206} height={176} rx={6} fill={i === 0 ? C.amber : C.teal} opacity={0.18} />
            <rect x={x + 113} y={212} width={6} height={176} fill="#0E1114" />
            <rect x={x - 10} y={400} width={250} height={18} rx={4} fill="#2B2422" />
          </g>
        ))}

        {/* Sign band */}
        <rect x={-20} y={468} width={800} height={130} rx={12} fill="#162320" />
        <rect x={-6} y={480} width={772} height={106} rx={8} fill="none" stroke={C.amber} strokeOpacity={0.5} strokeWidth={4} strokeDasharray="14 10" />
        <text
          x={380}
          y={556}
          textAnchor="middle"
          fontFamily={DISPLAY}
          fontSize={62}
          letterSpacing={6}
          fill={C.amber}
          opacity={0.92}
        >
          DELI · GROCERY
        </text>

        {/* Awning with scalloped edge */}
        <path d="M-20 598 L780 598 L800 690 L-40 690 Z" fill="url(#awning)" />
        <path
          d={`M-40 690 ${Array.from({ length: 14 })
            .map((_, i) => `Q ${-40 + i * 60 + 30} 732 ${-40 + (i + 1) * 60} 690`)
            .join(" ")} L800 690 Z`}
          fill="url(#awning)"
        />
        <rect x={-40} y={684} width={840} height={10} fill="#000" opacity={0.25} />

        {/* Storefront frame */}
        <rect x={-20} y={720} width={800} height={900} fill="#15181B" />
        {/* Big window */}
        <rect x={20} y={760} width={410} height={600} rx={10} fill="url(#windowGlow)" />
        <Shelves x={34} y={890} w={382} h={460} />
        <rect x={20} y={760} width={410} height={600} rx={10} fill="none" stroke="#0C0E10" strokeWidth={16} />
        <rect x={220} y={760} width={10} height={600} fill="#0C0E10" />
        {/* Door */}
        <rect x={455} y={760} width={250} height={700} rx={8} fill="#0C0E10" />
        <rect x={472} y={776} width={216} height={560} rx={6} fill="url(#windowGlow)" opacity={0.9} />
        <rect x={472} y={1350} width={216} height={96} rx={6} fill="#1C1F23" />
        <rect x={660} y={1060} width={14} height={70} rx={6} fill="#C7C2B8" />
        {/* Window sill / bulkhead */}
        <rect x={10} y={1360} width={430} height={100} fill="#1F2327" />
        <rect x={-20} y={1460} width={800} height={180} fill="#121417" />
      </g>

      {/* Light spill from the bodega onto the street */}
      <ellipse cx={330} cy={1080} rx={520} ry={520} fill={C.amber} opacity={0.16} filter="url(#softGlow)" />

      {/* Neon: 24 HR + OPEN */}
      <g filter="url(#neon)" opacity={neonOn}>
        <rect x={52} y={790} width={348} height={118} rx={26} fill="none" stroke={C.amberHot} strokeWidth={8} />
        <text
          x={226}
          y={878}
          textAnchor="middle"
          fontFamily={DISPLAY}
          fontSize={86}
          fill="none"
          stroke="#FFE8CC"
          strokeWidth={5}
          letterSpacing={4}
        >
          24 HR
        </text>
      </g>
      <g filter="url(#neon)" opacity={open}>
        <text
          x={580}
          y={850}
          textAnchor="middle"
          fontFamily={MONO}
          fontWeight={700}
          fontSize={52}
          fill="none"
          stroke="#BDF3EA"
          strokeWidth={4}
          letterSpacing={6}
        >
          OPEN
        </text>
      </g>

      {/* Streetlamp */}
      <g filter="url(#setTexture)">
        <rect x={918} y={250} width={22} height={1400} rx={8} fill="#22282E" />
        <path d="M929 260 Q929 200 870 200 L840 200" stroke="#22282E" strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M800 196 L880 196 L866 226 L814 226 Z" fill="#2C343B" />
      </g>
      <polygon points="814,226 866,226 1010,1500 640,1500" fill="url(#cone)" />
      <circle cx={840} cy={230} r={150} fill="url(#lampGlow)" />
      <ellipse cx={840} cy={228} rx={30} ry={10} fill="#E8FFFB" />
    </svg>
  );
};
