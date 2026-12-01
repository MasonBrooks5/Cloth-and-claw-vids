import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { C, H, W, onTwos } from "./theme";

const mirror = (d: string) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${1080 - Number(x)} ${y}`);

const SLEEVE_L =
  "M418 928 C370 936 334 962 318 1010 C300 1070 286 1160 276 1262 L356 1268 C358 1180 364 1100 372 1040 Z";
const CUFF_L = "M281 1214 L361 1218 L356 1268 L276 1262 Z";
const BODY =
  "M418 925 Q540 905 662 925 L732 978 L728 1258 Q540 1272 352 1258 L348 978 Z";
const HEM = "M352 1248 Q540 1262 728 1248 L730 1300 Q540 1314 350 1300 Z";
const POCKET = "M446 1110 L634 1110 L668 1214 L412 1214 Z";
const LEG_L =
  "M378 1268 L540 1268 L536 1440 L530 1612 Q440 1624 352 1612 Q356 1440 378 1268 Z";
const LEG_R =
  "M540 1268 L702 1268 Q724 1440 728 1612 Q640 1624 550 1612 L544 1440 Z";

const SHAKE_START = 138;
const SHAKE_FREQ = 0.42;
export const BURSTS = [7, 15, 22, 30, 37];

/** Damped head-shake angle (degrees) for a given on-twos frame. */
export const shakeAngle = (f: number) => {
  const local = f - SHAKE_START;
  if (local < 0 || local > 80) return 0;
  const ramp = Math.min(1, local / 6);
  return 12 * ramp * Math.sin(local * SHAKE_FREQ) * Math.exp(-local / 30);
};

const BLINKS = [34, 92, 212, 226];

const Stitch: React.FC<{ d: string; color?: string; w?: number; o?: number }> = ({
  d,
  color = C.charcoal,
  w = 3,
  o = 0.55,
}) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={w}
    strokeDasharray="9 7"
    strokeLinecap="round"
    opacity={o}
  />
);

const RibLines: React.FC<{ x0: number; x1: number; y0: number; y1: number; step?: number }> = ({
  x0,
  x1,
  y0,
  y1,
  step = 11,
}) => {
  const lines: React.ReactNode[] = [];
  for (let x = x0; x <= x1; x += step) {
    lines.push(
      <line key={x} x1={x} y1={y0} x2={x} y2={y1} stroke={C.offWhiteShade} strokeWidth={3} opacity={0.75} />,
    );
  }
  return <g>{lines}</g>;
};

type Drop = { x: number; y: number; vx: number; vy: number; r: number; spawn: number };

const buildDrops = (): Drop[] => {
  const drops: Drop[] = [];
  const counts = [18, 16, 12, 9, 6];
  BURSTS.forEach((b, bi) => {
    const dir = bi % 2 === 0 ? -1 : 1;
    for (let i = 0; i < counts[bi]; i++) {
      const k = `${bi}-${i}`;
      const onHood = random(`dh-${k}`) < 0.65;
      let x: number;
      let y: number;
      if (onHood) {
        const a = (-165 + random(`da-${k}`) * 150) * (Math.PI / 180);
        x = 540 + 170 * Math.cos(a);
        y = 790 + 180 * Math.sin(a);
      } else {
        const side = random(`ds-${k}`) < 0.5 ? -1 : 1;
        x = 540 + side * (130 + random(`dx-${k}`) * 110);
        y = 930 + random(`dy-${k}`) * 40;
      }
      drops.push({
        x,
        y,
        vx: dir * (5 + random(`dvx-${k}`) * 9) + (x - 540) * 0.012,
        vy: -(3 + random(`dvy-${k}`) * 8),
        r: 5 + random(`dr-${k}`) * 9,
        spawn: SHAKE_START + b,
      });
    }
  });
  return drops;
};
const DROPS = buildDrops();

const BEADS: { x: number; y: number; r: number; head: boolean; gone: number }[] = [
  { x: 470, y: 650, r: 9, head: true, gone: 0 },
  { x: 612, y: 664, r: 7, head: true, gone: 1 },
  { x: 404, y: 742, r: 8, head: true, gone: 0 },
  { x: 680, y: 760, r: 10, head: true, gone: 1 },
  { x: 548, y: 628, r: 6, head: true, gone: 2 },
  { x: 650, y: 700, r: 6, head: true, gone: 2 },
  { x: 440, y: 950, r: 8, head: false, gone: 0 },
  { x: 655, y: 945, r: 7, head: false, gone: 1 },
  { x: 712, y: 1000, r: 6, head: false, gone: 3 },
  { x: 372, y: 1004, r: 7, head: false, gone: 2 },
  { x: 600, y: 1150, r: 5, head: false, gone: 3 },
];

const Bead: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
  <g>
    <ellipse cx={x} cy={y + r * 0.25} rx={r * 1.05} ry={r * 0.95} fill="#000" opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill="url(#dropGloss)" />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.3} fill="#fff" opacity={0.9} />
  </g>
);

type Props = {
  /** 0..1 opacity of everything except the hoodie (used in the lockup crossfade). */
  bodyOpacity?: number;
  hoodieOpacity?: number;
};

export const Character: React.FC<Props> = ({ bodyOpacity = 1, hoodieOpacity = 1 }) => {
  const frame = useCurrentFrame();
  const f = onTwos(frame);

  // Idle breathing (~3s cycle)
  const breathe = Math.sin((f / 90) * Math.PI * 2);
  // Anticipation dip before the shake, then the damped shake.
  const dip = interpolate(f, [124, 134, 140, 150], [0, 10, 10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const head = shakeAngle(f);
  const torso = -0.35 * shakeAngle(f - 2);
  const sleeve = 0.6 * shakeAngle(f - 4);
  const hop = Math.abs(head) * 0.6;

  const blink = BLINKS.some((b) => f >= b && f < b + 4);
  const halfBlink = BLINKS.some((b) => f === b - 2 || f === b + 4);
  const eyeScale = blink ? 0.08 : halfBlink ? 0.55 : 1;

  // Eyes squeeze shut during the hardest part of the shake.
  const squint = f > SHAKE_START + 2 && f < SHAKE_START + 30 ? 0.12 : eyeScale;

  const burstsDone = BURSTS.filter((b) => f >= SHAKE_START + b).length;

  const headTransform = `translate(0 ${-breathe * 4 + dip - hop}) rotate(${head} 540 960)`;
  const torsoTransform = `rotate(${torso} 540 1300) translate(0 ${dip * 0.4}) translate(540 1300) scale(1 ${
    1 + breathe * 0.012
  }) translate(-540 -1300)`;

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="twill" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line x1={0} y1={0} x2={0} y2={9} stroke={C.denimLight} strokeWidth={3} opacity={0.5} />
        </pattern>
        <radialGradient id="dropGloss" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#F4FCFF" />
          <stop offset="0.5" stopColor="#B9DCE6" stopOpacity={0.9} />
          <stop offset="1" stopColor="#5F8FA0" stopOpacity={0.85} />
        </radialGradient>
        <radialGradient id="faceShade" cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#D99A6A" />
          <stop offset="1" stopColor={C.skinShade} />
        </radialGradient>
        <linearGradient id="fleeceShade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F3E2C8" />
          <stop offset="0.5" stopColor={C.offWhite} />
          <stop offset="1" stopColor="#C9D6D2" />
        </linearGradient>
      </defs>

      {/* Contact shadow */}
      <ellipse cx={540} cy={1650} rx={270} ry={30} fill="#000" opacity={0.55 * bodyOpacity} />

      <g opacity={bodyOpacity}>
        {/* Shoes */}
        <g filter="url(#clay)">
          {[445, 635].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={1648} rx={100} ry={18} fill={C.charcoalDeep} />
              <ellipse cx={x} cy={1628} rx={92} ry={32} fill={C.offWhite} />
              <path d={`M${x - 60} 1622 Q${x} 1604 ${x + 60} 1622`} stroke={C.charcoal} strokeWidth={4} fill="none" opacity={0.5} />
            </g>
          ))}
        </g>

        {/* Wide-leg denim */}
        <path d="M528 1440 L552 1440 L556 1616 L524 1616 Z" fill="#07080A" />
        <g filter="url(#denim)">
          <path d={LEG_L} fill={C.denim} />
          <path d={LEG_R} fill={C.denim} />
          <path d={LEG_L} fill="url(#twill)" />
          <path d={LEG_R} fill="url(#twill)" />
          {/* Rolled hems */}
          <path d="M353 1574 Q440 1584 531 1574 L530 1612 Q440 1624 352 1612 Z" fill={C.denimLight} />
          <path d="M549 1574 Q640 1584 727 1574 L728 1612 Q640 1624 550 1612 Z" fill={C.denimLight} />
          {/* Creases where the heavy denim stacks */}
          <path d="M395 1500 Q440 1525 500 1505" stroke={C.denimShade} strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d="M585 1515 Q640 1540 690 1512" stroke={C.denimShade} strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d="M400 1380 Q420 1450 410 1540" stroke={C.denimShade} strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
          <path d="M680 1380 Q660 1450 670 1540" stroke={C.denimShade} strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
          {/* Amber topstitching (double-needle outseams, hems, fly) */}
          <Stitch d="M386 1300 Q366 1440 362 1572" color={C.amber} o={0.9} />
          <Stitch d="M397 1300 Q377 1440 374 1572" color={C.amber} o={0.9} />
          <Stitch d="M694 1300 Q714 1440 718 1572" color={C.amber} o={0.9} />
          <Stitch d="M683 1300 Q703 1440 706 1572" color={C.amber} o={0.9} />
          <Stitch d="M356 1584 Q440 1594 528 1584" color={C.amber} o={0.9} />
          <Stitch d="M552 1584 Q640 1594 724 1584" color={C.amber} o={0.9} />
          <Stitch d="M512 1306 L512 1380 Q512 1410 538 1420" color={C.amber} o={0.9} />
          <Stitch d="M534 1440 L528 1572" color={C.amber} o={0.7} />
          <Stitch d="M546 1440 L552 1572" color={C.amber} o={0.7} />
        </g>

        {/* Mitten hands */}
        <g filter="url(#clay)">
          {[316, 764].map((x, i) => (
            <g key={x} transform={`rotate(${sleeve * (i === 0 ? 1 : -1)} ${x} 1000)`}>
              <ellipse cx={x} cy={1296} rx={33} ry={40} fill={C.skin} />
              <ellipse cx={x + (i === 0 ? 26 : -26)} cy={1284} rx={12} ry={18} fill={C.skin} />
            </g>
          ))}
        </g>
      </g>

      {/* Hoodie torso + sleeves */}
      <g opacity={hoodieOpacity} transform={torsoTransform}>
        <g filter="url(#fleece)">
          <path d={BODY} fill="url(#fleeceShade)" />
          {/* Folds / drape weight */}
          <path d="M392 1060 Q410 1150 396 1240" stroke={C.offWhiteShade} strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
          <path d="M688 1060 Q670 1150 684 1240" stroke={C.offWhiteShade} strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" />
          <path d="M470 1222 Q540 1238 610 1222" stroke={C.offWhiteShade} strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
          {/* Kangaroo pocket */}
          <path d={POCKET} fill="#DDD5C6" />
          <path d="M446 1110 Q430 1160 412 1214" stroke={C.offWhiteShade} strokeWidth={7} fill="none" />
          <path d="M634 1110 Q650 1160 668 1214" stroke={C.offWhiteShade} strokeWidth={7} fill="none" />
          <Stitch d="M452 1120 L628 1120" />
          <Stitch d="M424 1206 L656 1206" />
          {/* Chest claw embroidery */}
          <g fill={C.charcoal}>
            <path d="M500 1060 Q512 1010 532 978 Q518 1022 508 1062 Z" />
            <path d="M528 1064 Q542 1012 562 980 Q548 1024 536 1066 Z" />
            <path d="M556 1062 Q570 1014 590 984 Q576 1026 564 1064 Z" />
          </g>
          {/* Hem rib */}
          <path d={HEM} fill="#DCD4C4" />
          <RibLines x0={362} x1={720} y0={1258} y1={1300} />
          <Stitch d="M354 1252 Q540 1266 726 1252" />
          {/* Side seams */}
          <Stitch d="M354 990 L356 1246" />
          <Stitch d="M726 990 L724 1246" />
        </g>

        {/* Sleeves (drop shoulders) */}
        {[false, true].map((right) => (
          <g
            key={String(right)}
            filter="url(#fleece)"
            transform={`rotate(${right ? -sleeve : sleeve} ${right ? 662 : 418} 930)`}
          >
            <path d={right ? mirror(SLEEVE_L) : SLEEVE_L} fill="url(#fleeceShade)" />
            <path
              d={right ? mirror("M330 1050 Q350 1120 344 1200") : "M330 1050 Q350 1120 344 1200"}
              stroke={C.offWhiteShade}
              strokeWidth={8}
              fill="none"
              opacity={0.6}
              strokeLinecap="round"
            />
            <path d={right ? mirror(CUFF_L) : CUFF_L} fill="#DCD4C4" />
            {right ? <RibLines x0={728} x1={796} y0={1222} y1={1262} step={10} /> : <RibLines x0={284} x1={352} y0={1222} y1={1262} step={10} />}
            <Stitch d={right ? mirror("M282 1212 L360 1216") : "M282 1212 L360 1216"} />
            <Stitch d={right ? mirror("M412 934 C372 948 340 975 326 1016") : "M412 934 C372 948 340 975 326 1016"} />
          </g>
        ))}

        {/* Drawstrings */}
        <g filter="url(#clay)">
          <path d={`M512 948 Q${506 + head * 1.2} 1010 ${504 + head * 2} 1068`} stroke="#D3CAB9" strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d={`M568 948 Q${574 + head * 1.2} 1010 ${578 + head * 2} 1064`} stroke="#D3CAB9" strokeWidth={10} fill="none" strokeLinecap="round" />
          <rect x={496 + head * 2} y={1062} width={16} height={26} rx={5} fill={C.charcoal} />
          <rect x={570 + head * 2} y={1058} width={16} height={26} rx={5} fill={C.charcoal} />
        </g>
        {BEADS.filter((b) => !b.head && b.gone >= burstsDone).map((b, i) => (
          <Bead key={i} x={b.x} y={b.y} r={b.r} />
        ))}
      </g>

      {/* Head + hood */}
      <g transform={headTransform}>
        <g opacity={hoodieOpacity} filter="url(#fleece)">
          <ellipse cx={540} cy={790} rx={168} ry={178} fill="url(#fleeceShade)" />
          <path d="M540 616 Q548 700 540 668" stroke={C.offWhiteShade} strokeWidth={4} fill="none" />
          <Stitch d="M540 618 L540 676" />
          <ellipse cx={540} cy={816} rx={124} ry={134} fill="#5E584F" />
        </g>
        <g opacity={bodyOpacity} filter="url(#clay)">
          <ellipse cx={540} cy={824} rx={106} ry={116} fill="url(#faceShade)" />
          <ellipse cx={540} cy={846} rx={16} ry={13} fill="#D99C6F" />
          <ellipse cx={486} cy={856} rx={18} ry={11} fill="#E07E5A" opacity={0.35} />
          <ellipse cx={594} cy={856} rx={18} ry={11} fill="#E07E5A" opacity={0.35} />
          <path d="M522 884 Q540 893 558 884" stroke="#5A2E1E" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M478 774 Q500 764 520 772" stroke="#3B2216" strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M560 772 Q580 764 602 774" stroke="#3B2216" strokeWidth={7} fill="none" strokeLinecap="round" />
          {[500, 580].map((x) => (
            <g key={x} transform={`translate(${x} 806) scale(1 ${squint}) translate(${-x} -806)`}>
              <ellipse cx={x} cy={806} rx={19} ry={23} fill="#F7F1E6" />
              <circle cx={x + 3} cy={810} r={10.5} fill="#15110E" />
              <circle cx={x - 1} cy={805} r={3.5} fill="#fff" />
            </g>
          ))}
        </g>
        <g opacity={hoodieOpacity} filter="url(#fleece)">
          <ellipse cx={540} cy={816} rx={118} ry={128} fill="none" stroke={C.offWhite} strokeWidth={26} />
        </g>
        <g opacity={hoodieOpacity}>
          <ellipse cx={540} cy={816} rx={134} ry={144} fill="none" stroke={C.charcoal} strokeWidth={3} strokeDasharray="9 7" opacity={0.45} />
          {BEADS.filter((b) => b.head && b.gone >= burstsDone).map((b, i) => (
            <Bead key={i} x={b.x} y={b.y} r={b.r} />
          ))}
        </g>
      </g>

      {/* Flung droplets: slow-motion ballistic arcs, on twos */}
      <g opacity={bodyOpacity}>
        {DROPS.map((d, i) => {
          if (f < d.spawn) return null;
          const a = (f - d.spawn) * 0.55; // slow motion
          if (a > 32) return null;
          const x = d.x + d.vx * a;
          const y = d.y + d.vy * a + 0.5 * 0.42 * a * a;
          const vy = d.vy + 0.42 * a;
          const ang = (Math.atan2(vy, d.vx) * 180) / Math.PI;
          const fade = interpolate(a, [22, 32], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <g key={i} opacity={fade} transform={`rotate(${ang} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx={d.r * 1.5} ry={d.r} fill="url(#dropGloss)" />
              <circle cx={x + d.r * 0.4} cy={y - d.r * 0.35} r={d.r * 0.3} fill="#fff" opacity={0.9} />
            </g>
          );
        })}
      </g>
    </svg>
  );
};

/** Outline of the hoodie (hood + sleeves + body), clockwise from the top of the hood. */
export const HOODIE_OUTLINE: [number, number][] = [
  [540, 612], [624, 636], [685, 701], [708, 790], [698, 851], [672, 920], [730, 950],
  [762, 1010], [782, 1090], [796, 1180], [804, 1262], [724, 1268], [728, 1300], [540, 1314],
  [352, 1300], [356, 1268], [276, 1262], [284, 1180], [298, 1090], [318, 1010], [350, 950],
  [408, 920], [382, 851], [372, 790], [395, 701], [456, 636],
];
