import React from "react";
import { AMBER, CHARCOAL, INK } from "./timeline";

const GOLD = "#E8B04B";
const GOLD_DARK = "#C98A2E";
const CREAM = "#F7E3C0";

/** Side-view cartoon crocodile facing right. jaw = open angle (deg). Origin: jaw hinge. */
export const Croc: React.FC<{ jaw: number }> = ({ jaw }) => (
  <g>
    {/* tail + body */}
    <path
      d="M-120 40 Q-420 10 -640 120 Q-500 60 -330 120 Q-200 160 -60 140 Z"
      fill="#3E9B4F"
      stroke={INK}
      strokeWidth={7}
      strokeLinejoin="round"
    />
    <ellipse cx={-180} cy={90} rx={230} ry={95} fill="#3E9B4F" stroke={INK} strokeWidth={7} />
    {[-360, -300, -240, -180, -120].map((x) => (
      <path key={x} d={`M${x - 20} ${2 + (x < -250 ? 14 : 0)} L${x} ${-28 + (x < -250 ? 14 : 0)} L${x + 20} ${2 + (x < -250 ? 14 : 0)} Z`} fill="#2E7A3C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    ))}
    <ellipse cx={-180} cy={130} rx={170} ry={40} fill="#B8D98A" />
    {/* legs */}
    {[-300, -90].map((x) => (
      <path key={x} d={`M${x - 30} 150 L${x - 40} 215 L${x + 20} 215 L${x + 20} 150 Z`} fill="#3E9B4F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    ))}
    {/* lower jaw */}
    <g transform={`rotate(${jaw * 0.35} 0 0)`}>
      <path d="M-20 30 L330 40 Q360 44 350 70 L-20 90 Z" fill="#3E9B4F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[40, 90, 140, 190, 240, 290].map((x) => (
        <path key={x} d={`M${x} 40 L${x + 12} 18 L${x + 24} 41 Z`} fill="#fff" stroke={INK} strokeWidth={3} />
      ))}
    </g>
    {/* upper jaw + head */}
    <g transform={`rotate(${-jaw} 0 0)`}>
      <path d="M-80 -70 Q0 -110 120 -60 L360 -10 Q392 0 372 30 L-40 30 Z" fill="#3E9B4F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[30, 80, 130, 180, 230, 280, 330].map((x) => (
        <path key={x} d={`M${x} 28 L${x + 12} 52 L${x + 24} 28 Z`} fill="#fff" stroke={INK} strokeWidth={3} />
      ))}
      <ellipse cx={20} cy={-88} rx={34} ry={30} fill="#3E9B4F" stroke={INK} strokeWidth={6} />
      <circle cx={26} cy={-90} r={17} fill="#FFE066" stroke={INK} strokeWidth={4} />
      <rect x={22} y={-104} width={8} height={28} rx={4} fill={INK} />
      <path d="M2 -112 L46 -100" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle cx={345} cy={-6} r={6} fill={INK} />
    </g>
  </g>
);

/** Cast-iron skillet. split: 0 intact .. 1 halves flung apart. Origin: pan centre. */
export const Skillet: React.FC<{ split: number }> = ({ split }) => {
  const crack = "M0 -110 L-14 -60 L12 -20 L-10 20 L14 60 L0 110";
  const half = (side: -1 | 1) => (
    <g
      transform={`translate(${side * split * 160} ${side * -split * 120 + split * split * 260}) rotate(${side * split * 50})`}
    >
      <clipPath id={`pan-${side}`}>
        <path d={side < 0 ? `M-200 -200 L0 -200 ${crack.replace("M0 -110", "L0 -110")} L0 200 L-200 200 Z` : `M200 -200 L0 -200 ${crack.replace("M0 -110", "L0 -110")} L0 200 L200 200 Z`} />
      </clipPath>
      <g clipPath={`url(#pan-${side})`}>
        <circle r={112} fill="#2B2D33" stroke={INK} strokeWidth={8} />
        <circle r={86} fill="#3A3D45" />
        <path d="M-50 -50 Q-20 -70 20 -60" stroke="#5A5E68" strokeWidth={8} fill="none" strokeLinecap="round" />
        {side > 0 ? <rect x={104} y={-18} width={170} height={36} rx={18} fill="#2B2D33" stroke={INK} strokeWidth={7} /> : null}
      </g>
    </g>
  );
  return (
    <g>
      {half(-1)}
      {half(1)}
      {split < 0.05 ? <path d={crack} stroke="#FFE066" strokeWidth={6} fill="none" opacity={split * 20} /> : null}
    </g>
  );
};

/** Fluffy pet-store plush (pink unicorn). Origin: centre. */
export const Plush: React.FC<{ flop: number }> = ({ flop }) => {
  const bumps = Array.from({ length: 16 }).map((_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${Math.cos(a) * 120} ${Math.sin(a) * 62}`;
  });
  return (
    <g transform={`rotate(${flop})`}>
      <path
        d={`M${bumps[0]} ${bumps.map((b, i) => `Q${Math.cos(((i + 0.5) / 16) * Math.PI * 2) * 140} ${Math.sin(((i + 0.5) / 16) * Math.PI * 2) * 78} ${bumps[(i + 1) % 16]}`).join(" ")} Z`}
        fill="#FF9EC7"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M100 -48 L150 -118 L124 -40 Z" fill="#FFE066" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={92} cy={-10} r={8} fill={INK} />
      <path d="M-120 -20 Q-170 -60 -150 10" stroke="#C86FA3" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Rugged Cloth & Claw tug toy (ripstop + double stitch). length = stretched length. Origin: left end. */
export const RuggedToy: React.FC<{ length: number }> = ({ length }) => {
  const grid: React.ReactNode[] = [];
  for (let x = 20; x < length - 10; x += 22) grid.push(<path key={`v${x}`} d={`M${x} -34 L${x} 34`} stroke={AMBER} strokeOpacity={0.35} strokeWidth={2.5} />);
  for (let y = -24; y <= 24; y += 16) grid.push(<path key={`h${y}`} d={`M10 ${y} L${length - 10} ${y}`} stroke={AMBER} strokeOpacity={0.35} strokeWidth={2.5} />);
  return (
    <g>
      <rect x={0} y={-42} width={length} height={84} rx={30} fill={CHARCOAL} stroke={INK} strokeWidth={7} />
      {grid}
      <rect x={10} y={-32} width={length - 20} height={64} rx={22} fill="none" stroke={AMBER} strokeWidth={4} strokeDasharray="10 7" />
      <rect x={18} y={-24} width={length - 36} height={48} rx={16} fill="none" stroke={AMBER} strokeWidth={4} strokeDasharray="10 7" />
      <rect x={length / 2 - 52} y={-20} width={104} height={40} rx={8} fill={AMBER} stroke={INK} strokeWidth={4} />
      <text x={length / 2} y={10} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={28} fill={INK}>
        C&amp;C
      </text>
    </g>
  );
};

/**
 * Front-facing cartoon golden retriever. Origin: head centre.
 * glow = red eye glow 0..1; shake = head rotation; mouthItem rendered in the mouth.
 */
export const Dog: React.FC<{
  glow?: number;
  shake?: number;
  tail?: number;
  angry?: boolean;
  mouthItem?: React.ReactNode;
  body?: boolean;
}> = ({ glow = 0, shake = 0, tail = 0, angry, mouthItem, body = true }) => (
  <g>
    {body ? (
      <g>
        <path d={`M40 300 Q${120 + tail} 240 ${150 + tail * 1.6} 170`} stroke={GOLD_DARK} strokeWidth={34} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={290} rx={140} ry={160} fill={GOLD} stroke={INK} strokeWidth={7} />
        <ellipse cx={0} cy={250} rx={80} ry={110} fill={CREAM} />
        {[-60, 60].map((x) => (
          <g key={x}>
            <rect x={x - 32} y={330} width={64} height={130} rx={30} fill={GOLD} stroke={INK} strokeWidth={7} />
            <ellipse cx={x} cy={458} rx={42} ry={22} fill={CREAM} stroke={INK} strokeWidth={6} />
          </g>
        ))}
      </g>
    ) : null}
    <g transform={`rotate(${shake} 0 60)`}>
      <ellipse cx={-128} cy={30} rx={52} ry={110} fill={GOLD_DARK} stroke={INK} strokeWidth={7} transform={`rotate(${14 + shake * 0.8} -128 -40)`} />
      <ellipse cx={128} cy={30} rx={52} ry={110} fill={GOLD_DARK} stroke={INK} strokeWidth={7} transform={`rotate(${-14 + shake * 0.8} 128 -40)`} />
      <ellipse cx={0} cy={0} rx={140} ry={128} fill={GOLD} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={66} rx={84} ry={60} fill={CREAM} stroke={INK} strokeWidth={5} />
      <path d="M-24 30 Q0 18 24 30 Q20 52 0 56 Q-20 52 -24 30 Z" fill={INK} />
      <circle cx={-8} cy={34} r={5} fill="#fff" opacity={0.7} />
      {mouthItem ? <g transform="translate(0 96)">{mouthItem}</g> : <path d="M-30 82 Q0 104 30 82" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {[-56, 56].map((x) => (
        <g key={x}>
          {glow > 0 ? <circle cx={x} cy={-22} r={34 + glow * 14} fill="#FF2A2A" opacity={0.35 * glow} /> : null}
          <circle cx={x} cy={-22} r={20} fill={glow > 0.5 ? "#FF2A2A" : INK} />
          <circle cx={x - 6} cy={-28} r={6} fill="#fff" opacity={glow > 0.5 ? 0.9 : 1} />
        </g>
      ))}
      {angry ? (
        <path d="M-90 -66 L-30 -46 M90 -66 L30 -46" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      ) : (
        <path d="M-80 -62 Q-56 -72 -32 -62 M32 -62 Q56 -72 80 -62" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
      )}
    </g>
  </g>
);
