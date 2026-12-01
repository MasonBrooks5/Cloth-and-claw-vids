import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { Badge, usePop } from "./Bits";
import { INK, T, clamp } from "./timeline";

const CX = 540;
const CY = 1010;
const R = 390;
const LAYER_X = [652, 590, 528, 466]; // inner -> outer
const LAYER_FILL = ["#5AB8F0", "#7CC9F5", "#A6DBF8", "#D7F0FF"];

const Scale: React.FC<{ x: number; y: number; fill: string }> = ({ x, y, fill }) => (
  <path
    d={`M${x - 34} ${y} Q${x - 36} ${y + 48} ${x} ${y + 52} Q${x + 36} ${y + 48} ${x + 34} ${y} Z`}
    fill={fill}
    stroke="#0D2B4A"
    strokeWidth={4}
  />
);

const Wifi: React.FC = () => (
  <svg width={56} height={46} viewBox="0 0 56 46">
    {[36, 24, 12].map((r, i) => (
      <path key={r} d={`M${28 - r} ${40 - r * 0.55} A${r} ${r} 0 0 1 ${28 + r} ${40 - r * 0.55}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={i === 2 ? 1 : 0.35} />
    ))}
    <circle cx={28} cy={40} r={4.5} fill={INK} />
  </svg>
);

/** Scene 2: magnifier lens with the feather shield cross-section deflecting wind. */
export const XrayScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lens = spring({ frame: frame - (T.s2 + 14), fps, config: { damping: 13, stiffness: 160 } });
  const local = frame - T.s2;
  const count = LAYER_X.filter((_, i) => frame >= T.s2 + 26 + i * 9).length;

  const arrows: React.ReactNode[] = [];
  for (let i = 0; i < 6; i++) {
    const period = 34;
    const start = T.s2 + 52 + i * 6;
    if (frame < start) continue;
    const u = ((frame - start) % period) / period;
    const y0 = 720 + i * 112 + random(`ay-${i}`) * 20;
    let x: number;
    let y: number;
    let ang: number;
    let op = 1;
    if (u < 0.5) {
      x = interpolate(u, [0, 0.5], [130, 392]);
      y = y0;
      ang = 0;
    } else {
      const v = (u - 0.5) / 0.5;
      x = interpolate(v, [0, 1], [392, 230]);
      y = y0 - v * 150;
      ang = 222;
      op = 1 - v;
    }
    const burst = u > 0.46 && u < 0.6;
    arrows.push(
      <g key={i} opacity={op}>
        <g transform={`translate(${x} ${y}) rotate(${ang})`}>
          <path d="M-90 0 L-10 0" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
          <path d="M-22 -20 L4 0 L-22 20" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
        {burst ? (
          <g transform={`translate(412 ${y0})`}>
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <path key={a} d="M0 -18 L0 -34" stroke="#FFE066" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
            ))}
          </g>
        ) : null}
      </g>,
    );
  }

  const warm: React.ReactNode[] = [];
  if (frame >= T.warmAir) {
    for (let i = 0; i < 18; i++) {
      const col = i % 3;
      const gx = (LAYER_X[col] + LAYER_X[col + 1]) / 2;
      const gy = 660 + ((random(`wy-${i}`) * 700 + local * (0.6 + random(`wv-${i}`))) % 700);
      const pulse = 0.65 + 0.35 * Math.sin(frame / 6 + i);
      const a = interpolate(frame, [T.warmAir, T.warmAir + 12], [0, 1], clamp);
      warm.push(<circle key={i} cx={gx} cy={gy} r={9 * pulse + 3} fill="#FF9F43" opacity={a * 0.9} />);
    }
  }

  const tagPop = usePop(T.s2 + 22);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#0B1220", opacity: 0.45 * lens }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="lens">
            <circle cx={CX} cy={CY} r={R * lens} />
          </clipPath>
          <linearGradient id="bodyWarm" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#FF8A65" />
            <stop offset="1" stopColor="#FF5E62" />
          </linearGradient>
          <pattern id="xgrid" width={40} height={40} patternUnits="userSpaceOnUse">
            <path d="M40 0 L0 0 L0 40" stroke="#4FC3F7" strokeOpacity={0.14} strokeWidth={2} fill="none" />
          </pattern>
        </defs>
        <g clipPath="url(#lens)">
          <rect x={0} y={0} width={1080} height={1920} fill="#0D2B4A" />
          <rect x={0} y={0} width={1080} height={1920} fill="url(#xgrid)" />
          {/* body (warm) behind the skin line */}
          <path d="M700 560 Q740 1010 700 1460 L1000 1460 L1000 560 Z" fill="url(#bodyWarm)" />
          <path d="M700 560 Q740 1010 700 1460" stroke="#FFD5C2" strokeWidth={8} fill="none" />
          <text x={830} y={1020} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={46} fill="#fff">
            WARM
          </text>
          {/* feather layers, inner first */}
          {LAYER_X.map((lx, li) => {
            const s = spring({ frame: frame - (T.s2 + 26 + li * 9), fps, config: { damping: 12, stiffness: 170 } });
            const dx = interpolate(s, [0, 1], [-260, 0]);
            const rows: React.ReactNode[] = [];
            for (let r = 0; r < 18; r++) {
              const y = 600 + r * 46 + (li % 2) * 23;
              rows.push(<Scale key={r} x={lx + dx + Math.sin(r * 1.3) * 4} y={y} fill={LAYER_FILL[li]} />);
            }
            return (
              <g key={li} opacity={s}>
                {rows}
              </g>
            );
          })}
          {warm}
          {arrows}
        </g>
        {/* lens ring */}
        <circle cx={CX} cy={CY} r={R * lens} fill="none" stroke={INK} strokeWidth={34} opacity={lens > 0.02 ? 1 : 0} />
        <circle cx={CX} cy={CY} r={R * lens} fill="none" stroke="#fff" strokeWidth={22} opacity={lens > 0.02 ? 1 : 0} />
        <g opacity={tagPop} transform={`translate(${CX} ${CY - R - 4}) scale(${interpolate(tagPop, [0, 1], [0.4, 1])})`}>
          <rect x={-110} y={-36} width={220} height={72} rx={36} fill={INK} />
          <text x={0} y={16} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={42} fill="#fff" letterSpacing={4}>
            X-RAY
          </text>
        </g>
      </svg>

      {/* layer counter */}
      <div
        style={{
          position: "absolute",
          top: 452,
          width: "100%",
          textAlign: "center",
          fontFamily: INTER,
          fontWeight: 900,
          fontSize: 60,
          color: "#fff",
          letterSpacing: "-0.02em",
          textShadow: "0 4px 0 rgba(0,0,0,0.35)",
          opacity: interpolate(frame, [T.s2 + 24, T.s2 + 30], [0, 1], clamp),
        }}
      >
        FEATHER LAYERS: {count}/4
      </div>

      <Badge at={T.warmAir} out={T.wifi} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1450 }} fontSize={46} icon={<span style={{ width: 30, height: 30, borderRadius: 30, background: "#FF9F43", display: "inline-block", border: `5px solid ${INK}` }} />}>
        WARM AIR: TRAPPED
      </Badge>
      <Badge at={T.wifi} out={T.posture} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1450 }} fontSize={46} icon={<Wifi />}>
        WI-FI STRESS: 0
      </Badge>
      <Badge at={T.posture} out={T.s3} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1450 }} fontSize={46}>
        POSTURE OPINIONS: IGNORED
      </Badge>
    </AbsoluteFill>
  );
};
