import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HOODIE_OUTLINE } from "./Character";
import { CAM_ORIGIN, C, DISPLAY, H, MONO, W, onTwos } from "./theme";

type Pt = [number, number];
const N = 200;

const resample = (pts: Pt[], n: number): Pt[] => {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push(l);
    total += l;
  }
  const out: Pt[] = [];
  let seg = 0;
  let acc = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (acc + segs[seg] < target) {
      acc += segs[seg];
      seg++;
    }
    const a = pts[seg];
    const b = pts[(seg + 1) % pts.length];
    const u = segs[seg] === 0 ? 0 : (target - acc) / segs[seg];
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]);
  }
  return out;
};

const LABEL = { x0: 110, x1: 970, y0: 580, y1: 1300, r: 70 };

/** Rounded-rect label outline, clockwise from top centre (matches hoodie outline start). */
const labelOutline = (): Pt[] => {
  const { x0, x1, y0, y1, r } = LABEL;
  const pts: Pt[] = [];
  const cx = (x0 + x1) / 2;
  const arc = (ox: number, oy: number, a0: number) => {
    for (let i = 0; i <= 12; i++) {
      const a = ((a0 + (i / 12) * 90) * Math.PI) / 180;
      pts.push([ox + r * Math.cos(a), oy + r * Math.sin(a)]);
    }
  };
  pts.push([cx, y0]);
  arc(x1 - r, y0 + r, -90);
  arc(x1 - r, y1 - r, 0);
  arc(x0 + r, y1 - r, 90);
  arc(x0 + r, y0 + r, 180);
  return pts;
};

const FROM = resample(HOODIE_OUTLINE, N);
const TO = resample(labelOutline(), N);

const toPath = (pts: Pt[]) =>
  `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L")} Z`;

export const Lockup: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = onTwos(frame);

  const appear = interpolate(frame, [244, 256], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const p = interpolate(f, [258, 298], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.65, 0, 0.35, 1),
  });
  const scale = interpolate(p, [0, 1], [1.35, 1]);
  const pts = FROM.map((a, i): Pt => [
    a[0] + (TO[i][0] - a[0]) * p,
    a[1] + (TO[i][1] - a[1]) * p,
  ]);

  const stamp = (at: number) =>
    spring({ frame: f - at, fps, config: { damping: 13, stiffness: 220, mass: 0.7 } });
  const sCloth = stamp(296);
  const sClaw = stamp(302);
  const sTag = stamp(308);
  const impact =
    1 +
    0.025 * Math.max(0, 1 - Math.abs(f - 297) / 4) +
    0.02 * Math.max(0, 1 - Math.abs(f - 303) / 4);

  const border = interpolate(f, [290, 300], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const claw = interpolate(f, [312, 322], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const stampStyle = (s: number, cy: number) => ({
    opacity: interpolate(s, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
    transform: `translate(540px, ${cy}px) scale(${interpolate(s, [0, 1], [1.7, 1])}) translate(-540px, ${-cy}px)`,
    transformBox: "view-box" as const,
  });

  const slashes = [
    "M512 616 Q498 676 466 742",
    "M574 612 Q560 676 528 746",
    "M636 616 Q622 676 590 742",
  ];

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, opacity: appear }}>
      <g
        transform={`translate(${CAM_ORIGIN.x} ${CAM_ORIGIN.y}) scale(${scale * impact}) translate(${-CAM_ORIGIN.x} ${-CAM_ORIGIN.y})`}
      >
        {/* Shadow under the label */}
        <path d={toPath(pts)} fill="#000" opacity={0.45} transform="translate(0 22)" filter="url(#blur8)" />
        <g filter="url(#clayLabel)">
          <path d={toPath(pts)} fill={C.offWhite} />
        </g>

        <g opacity={border}>
          <rect
            x={LABEL.x0 + 30}
            y={LABEL.y0 + 30}
            width={LABEL.x1 - LABEL.x0 - 60}
            height={LABEL.y1 - LABEL.y0 - 60}
            rx={LABEL.r - 26}
            fill="none"
            stroke={C.amber}
            strokeWidth={5}
            strokeDasharray="16 11"
            strokeLinecap="round"
          />
        </g>

        {/* Claw slashes */}
        <g strokeLinecap="round" fill="none" opacity={claw > 0.02 ? 1 : 0}>
          {slashes.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={C.amber} strokeWidth={30} pathLength={1} strokeDasharray={`${claw} 2`} />
              <path d={d} stroke={C.charcoalDeep} strokeWidth={16} pathLength={1} strokeDasharray={`${claw} 2`} />
            </g>
          ))}
        </g>

        <g filter="url(#ink)">
          <text
            x={540}
            y={912}
            textAnchor="middle"
            fontFamily={DISPLAY}
            fontSize={150}
            fill={C.charcoal}
            style={stampStyle(sCloth, 850)}
          >
            CLOTH
          </text>
          <text x={540} y={1086} textAnchor="middle" fontFamily={DISPLAY} fontSize={150} style={stampStyle(sClaw, 1024)}>
            <tspan fill={C.amber}>&amp; </tspan>
            <tspan fill={C.charcoal}>CLAW</tspan>
          </text>
        </g>

        <g style={stampStyle(sTag, 1170)}>
          <path d="M300 1128 L780 1128" stroke={C.charcoal} strokeWidth={4} strokeDasharray="10 8" opacity={0.7} />
          <g filter="url(#ink)">
            <text
              x={540}
              y={1196}
              textAnchor="middle"
              fontFamily={MONO}
              fontWeight={700}
              fontSize={46}
              letterSpacing={9}
              fill={C.charcoal}
            >
              EST. HEAVYWEIGHT
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
};
