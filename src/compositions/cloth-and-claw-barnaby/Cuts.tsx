import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../../shared/fonts";
import { Badge, Clouds, Sky } from "../penguins-built-different/Bits";
import { StickFigure, type Pose } from "../penguins-built-different/StickFigure";
import { Croc, Dog, Plush, RuggedToy, Skillet } from "./Characters";
import { AMBER, CUTS, INK, PUNCH, RED, clamp, slam, snap } from "./timeline";

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Camera wrapper: scale about an origin + optional shake. */
const Cam: React.FC<{ scale: number; ox: number; oy: number; shake?: number; children: React.ReactNode }> = ({
  scale,
  ox,
  oy,
  shake = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const sx = (random(`cx-${frame}`) - 0.5) * 2 * shake;
  const sy = (random(`cy-${frame}`) - 0.5) * 2 * shake;
  return (
    <AbsoluteFill style={{ scale: String(scale), transformOrigin: `${ox}px ${oy}px`, translate: `${sx}px ${sy}px` }}>
      {children}
    </AbsoluteFill>
  );
};

const Burst: React.FC<{ x: number; y: number; r: number; color?: string; n?: number; rot?: number }> = ({
  x,
  y,
  r,
  color = "#FFE066",
  n = 10,
  rot = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    {Array.from({ length: n }).map((_, i) => (
      <path
        key={i}
        d={`M0 ${-r * 0.45} L0 ${-r}`}
        stroke={color}
        strokeWidth={10}
        strokeLinecap="round"
        transform={`rotate(${(i / n) * 360})`}
      />
    ))}
  </g>
);

const Glow: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ textShadow: `0 0 18px ${color}, 0 0 36px ${color}` }}>{children}</span>
);

/* ---------------- Cut 1: croc vs skillet ---------------- */
export const Cut1: React.FC = () => {
  const frame = useCurrentFrame();
  const bite = 10;
  const jaw = interpolate(frame, [0, bite, bite + 3], [24, 0, 2], clamp);
  const split = interpolate(frame, [bite, bite + 40], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const psi = Math.round(interpolate(frame, [0, 16], [900, 3700], clamp));
  const shake = interpolate(frame, [bite, bite + 12], [16, 0], clamp);
  const scale = slam(frame, 0, 1.12) * snap(frame, PUNCH.c1, 1, 1.22);
  return (
    <AbsoluteFill>
      <Cam scale={scale} ox={760} oy={1150} shake={shake}>
        <Sky />
        <Clouds speed={2} seed="c1" count={4} />
        <Svg>
          <rect x={-40} y={1430} width={1160} height={520} fill="#6D8F4E" stroke={INK} strokeWidth={6} />
          <path d="M-40 1520 Q300 1500 600 1530 T1160 1515 L1160 1960 L-40 1960 Z" fill="#4E9BC9" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${((i * 380 + frame * 3) % 1300) - 150} 1640 q 40 -14 80 0`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
          ))}
          <g transform="translate(520 1180)">
            <Croc jaw={jaw} />
          </g>
          <g transform="translate(860 1192)">
            <Skillet split={split} />
          </g>
          {frame >= bite && frame < bite + 14 ? <Burst x={860} y={1192} r={interpolate(frame, [bite, bite + 14], [90, 200])} /> : null}
          {frame >= bite && frame < bite + 20 ? (
            <text x={500} y={980} fontFamily={INTER} fontWeight={900} fontSize={104} fill="#fff" stroke={INK} strokeWidth={8} paintOrder="stroke" transform={`rotate(-8 500 980)`}>
              CRUNCH
            </text>
          ) : null}
        </Svg>
      </Cam>
      <Badge at={-3} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 470, background: "#1A1A1A", color: "#FFD27A", borderColor: INK }} fontSize={92}>
        <Glow color="#FF9F1C">{psi.toLocaleString("en-US")} PSI</Glow>
      </Badge>
    </AbsoluteFill>
  );
};

/* ---------------- Cut 2: Barnaby's jaw meter ---------------- */
const Gauge: React.FC<{ value: number }> = ({ value }) => {
  const max = 16000;
  const ang = interpolate(value, [0, max], [-120, 120], clamp);
  const ticks = [0, 4000, 8000, 12000, 16000];
  return (
    <g>
      <rect x={-200} y={-200} width={400} height={330} rx={36} fill="#0D2B4A" stroke={INK} strokeWidth={7} />
      <path d="M-150 60 A150 150 0 1 1 150 60" stroke="#1F4D73" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M86 -88 A150 150 0 0 1 150 60" stroke={RED} strokeWidth={26} fill="none" strokeLinecap="round" />
      {ticks.map((t) => {
        const a = ((interpolate(t, [0, max], [-120, 120]) - 90) * Math.PI) / 180;
        return (
          <text key={t} x={Math.cos(a) * 104} y={Math.sin(a) * 104 + 12} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={26} fill="#9AD8FF">
            {t / 1000}k
          </text>
        );
      })}
      <g transform={`rotate(${ang})`}>
        <path d="M-8 0 L0 -140 L8 0 Z" fill="#fff" stroke={INK} strokeWidth={3} />
      </g>
      <circle r={16} fill="#fff" stroke={INK} strokeWidth={5} />
      {/* x-ray jaw icon */}
      <g transform="translate(0 92)" stroke="#9AD8FF" strokeWidth={4} fill="none">
        <path d="M-60 -10 Q0 26 60 -10" />
        {[-40, -20, 0, 20, 40].map((x) => (
          <path key={x} d={`M${x} ${-2 + Math.abs(x) * 0.12} l6 -14 l6 14`} />
        ))}
      </g>
      <text x={0} y={-150} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={30} fill="#9AD8FF" letterSpacing={4}>
        X-RAY JAW METER
      </text>
    </g>
  );
};

export const Cut2: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - CUTS.c2[0];
  const shake = Math.sin(local * 0.9) * 12;
  const value = interpolate(local, [0, 26, 34, 104], [6000, 14300, 13800, 14600], clamp) + Math.sin(local * 2.1) * 260;
  const scale = slam(frame, CUTS.c2[0], 1.15) * snap(frame, PUNCH.c2, 1, 1.18);
  return (
    <AbsoluteFill>
      <Cam scale={scale} ox={800} oy={900}>
        <Sky />
        <Clouds speed={1.4} seed="c2" count={4} />
        <Svg>
          <rect x={-40} y={1440} width={1160} height={520} fill="#7BC46A" stroke={INK} strokeWidth={6} />
          <g transform="translate(400 1010)">
            <Dog glow={0.8 + 0.2 * Math.sin(local * 0.5)} shake={shake} tail={Math.sin(local * 0.8) * 30} angry mouthItem={<Plush flop={-shake * 2.4} />} />
          </g>
          <g transform="translate(800 800) scale(0.85)">
            <Gauge value={value} />
          </g>
        </Svg>
      </Cam>
      <Badge at={CUTS.c2[0] - 3} style={{ left: 80, top: 470 }} fontSize={50}>
        BARNABY, 45 LBS
      </Badge>
      <Badge at={CUTS.c2[0] - 1} style={{ right: 80, top: 1140, background: RED, color: "#fff" }} fontSize={54}>
        {Math.round(value).toLocaleString("en-US")} PSI
      </Badge>
    </AbsoluteFill>
  );
};

/* ---------------- Cut 3: crime scene rug ---------------- */
export const Cut3: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - CUTS.c3[0];
  const scale = slam(frame, CUTS.c3[0], 1.2) * snap(frame, PUNCH.c3, 1, 1.2);
  const stamp = spring({ frame: frame - (CUTS.c3[0] + 14), fps, config: { damping: 10, stiffness: 260 } });
  const fluff: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const x = 100 + random(`fx-${i}`) * 880;
    const y = 1180 + random(`fy-${i}`) * 520;
    const r = 26 + random(`fr-${i}`) * 34;
    fluff.push(
      <g key={i}>
        <circle cx={x} cy={y} r={r} fill="#fff" stroke="#C9CCD3" strokeWidth={4} />
        <circle cx={x + r * 0.7} cy={y - r * 0.3} r={r * 0.7} fill="#fff" stroke="#C9CCD3" strokeWidth={4} />
      </g>,
    );
  }
  const falling: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const x = random(`dx-${i}`) * 1080 + Math.sin((local + i * 9) / 8) * 30;
    const y = ((random(`dy-${i}`) * 1100 + local * (6 + random(`dv-${i}`) * 4)) % 1100) + 480;
    falling.push(<circle key={i} cx={x} cy={y} r={10 + random(`ds-${i}`) * 12} fill="#fff" stroke="#C9CCD3" strokeWidth={3} />);
  }
  return (
    <AbsoluteFill style={{ background: "#F1E3CF" }}>
      <Cam scale={scale} ox={700} oy={880}>
        <AbsoluteFill style={{ background: "#F1E3CF" }} />
        <Svg>
          {/* wall + window + floor */}
          <rect x={140} y={650} width={300} height={250} rx={10} fill="#BFE0F5" stroke={INK} strokeWidth={6} />
          <path d="M290 650 L290 900 M140 775 L440 775" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={1060} width={1160} height={30} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
          <rect x={-40} y={1090} width={1160} height={900} fill="#C99A6B" stroke={INK} strokeWidth={6} />
          <ellipse cx={540} cy={1440} rx={500} ry={230} fill="#D9573B" stroke={INK} strokeWidth={7} />
          <ellipse cx={540} cy={1440} rx={380} ry={170} fill="none" stroke="#F4C27A" strokeWidth={12} strokeDasharray="30 18" />
          {fluff}
          {/* shredded plush remains */}
          <path d="M300 1500 l60 -30 l20 40 l-50 30 Z" fill="#FF9EC7" stroke={INK} strokeWidth={5} />
          <path d="M700 1380 l70 -10 l-10 50 l-60 0 Z" fill="#FF9EC7" stroke={INK} strokeWidth={5} />
          <path d="M610 1560 L650 1500 L640 1580 Z" fill="#FFE066" stroke={INK} strokeWidth={5} />
          {/* dead squeaker */}
          <g transform={`translate(330 1270) rotate(${Math.sin(local / 3) * 4})`}>
            <ellipse cx={0} cy={0} rx={70} ry={48} fill="#FFD23F" stroke={INK} strokeWidth={6} />
            <path d="M-34 -16 l18 18 m0 -18 l-18 18 M16 -16 l18 18 m0 -18 l-18 18" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <path d="M-18 24 Q0 14 18 24" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            <path d={`M-10 -60 q -8 -${20 + (local % 20)} 6 -${36 + (local % 20)}`} stroke="#9AA0A8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />
          </g>
          {falling}
          {/* receipt */}
          <g transform="translate(760 840) rotate(5)">
            <path d="M-175 -150 L175 -150 L175 130 l-25 16 l-25 -16 l-25 16 l-25 -16 l-25 16 l-25 -16 l-25 16 l-25 -16 l-25 16 l-25 -16 l-25 16 l-25 -16 l-25 16 l-25 -16 L-175 130 Z" fill="#fff" stroke={INK} strokeWidth={6} />
            <text x={0} y={-104} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={28} fill={INK}>PET MEGASTORE</text>
            <text x={-150} y={-50} fontFamily={INTER} fontWeight={700} fontSize={26} fill={INK}>PLUSH TOY</text>
            <text x={150} y={-50} textAnchor="end" fontFamily={INTER} fontWeight={700} fontSize={26} fill={INK}>$24.00</text>
            <path d="M-150 -24 L150 -24" stroke={INK} strokeWidth={3} strokeDasharray="6 6" />
            <text x={-150} y={14} fontFamily={INTER} fontWeight={900} fontSize={30} fill={INK}>TOTAL</text>
            <text x={150} y={14} textAnchor="end" fontFamily={INTER} fontWeight={900} fontSize={30} fill={INK}>$24.00</text>
            <g
              transform={`translate(0 70) rotate(-14) scale(${interpolate(stamp, [0, 1], [2.2, 1])})`}
              opacity={interpolate(stamp, [0, 0.2], [0, 1], clamp)}
            >
              <rect x={-150} y={-46} width={300} height={92} rx={12} fill="none" stroke={RED} strokeWidth={9} />
              <text x={0} y={20} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={54} fill={RED} letterSpacing={2}>
                $24 WASTED
              </text>
            </g>
          </g>
        </Svg>
      </Cam>
      <Badge at={CUTS.c3[0] - 3} style={{ left: 80, top: 480 }} fontSize={50} dark>
        RIP: {Math.min(42, Math.round(interpolate(local, [0, 10], [30, 42], clamp)))} SEC
      </Badge>
    </AbsoluteFill>
  );
};

/* ---------------- Cut 4 + 5 shared: macro cross-section ---------------- */
const Tooth: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-250} y={-340} width={500} height={84} rx={34} fill="#F28B9B" stroke={INK} strokeWidth={8} />
    <path d="M-110 -270 L-60 40 L-10 -270 Z" fill="#FFFDF5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M10 -270 L60 40 L110 -270 Z" fill="#FFFDF5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M-200 -270 L-170 -150 L-140 -270 Z M140 -270 L170 -150 L200 -270 Z" fill="#FFFDF5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
  </g>
);

const Grid: React.FC<{ color: string }> = ({ color }) => (
  <AbsoluteFill
    style={{
      backgroundImage: `linear-gradient(${color} 2px, transparent 2px), linear-gradient(90deg, ${color} 2px, transparent 2px)`,
      backgroundSize: "60px 60px",
    }}
  />
);

/* ---------------- Cut 4: teeth through single stitch ---------------- */
export const Cut4: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - CUTS.c4[0];
  // Two chomps: first frays (mid-action at frame 1), second snaps after the punch-in.
  const toothY = (() => {
    if (local < 30) return interpolate(local, [0, 10, 30], [980, 1170, 900], { ...clamp, easing: Easing.inOut(Easing.quad) });
    return interpolate(local, [60, 78, 150], [760, 1250, 1250], { ...clamp, easing: Easing.in(Easing.cubic) });
  })();
  const snapped = local >= 78;
  const gap = snapped ? interpolate(local, [78, 100], [0, 120], { ...clamp, easing: Easing.out(Easing.back(2)) }) : 0;
  const scale = slam(frame, CUTS.c4[0], 1.15) * snap(frame, PUNCH.c4, 1, 1.45);
  const stitchY = 1240;
  const segs: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const x = 100 + i * 56;
    const near = Math.abs(x + 20 - 540) < 90;
    const fly = snapped && near ? (local - 78) * 1 : 0;
    segs.push(
      <rect
        key={i}
        x={x + fly * (x < 540 ? -6 : 6)}
        y={stitchY - 7 - fly * 4 + fly * fly * 0.25}
        width={36}
        height={14}
        rx={7}
        fill="#E9E3D6"
        stroke={INK}
        strokeWidth={4}
        transform={fly ? `rotate(${fly * 9} ${x + 18} ${stitchY})` : undefined}
        opacity={fly ? interpolate(fly, [0, 30], [1, 0], clamp) : 1}
      />,
    );
  }
  const puffs: React.ReactNode[] = [];
  if (snapped) {
    for (let i = 0; i < 12; i++) {
      const a = (random(`pa-${i}`) - 0.5) * Math.PI;
      const d = (local - 78) * (6 + random(`pd-${i}`) * 6);
      puffs.push(<circle key={i} cx={540 + Math.sin(a) * d} cy={stitchY + Math.cos(a) * d * 0.6} r={22 + random(`pr-${i}`) * 20} fill="#fff" stroke="#C9CCD3" strokeWidth={4} />);
    }
  }
  return (
    <AbsoluteFill style={{ background: "#0D2B4A" }}>
      <Cam scale={scale} ox={540} oy={1240} shake={snapped && local < 92 ? 12 : 0}>
        <AbsoluteFill style={{ background: "#0D2B4A" }} />
        <Grid color="rgba(79,195,247,0.12)" />
        <Svg>
          {/* two fabric panels */}
          <g transform={`translate(0 ${-gap})`}>
            <rect x={60} y={1010} width={960} height={220} rx={20} fill="#FF9EC7" stroke={INK} strokeWidth={8} />
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d={`M${100 + i * 66} 1040 q 14 40 0 70 q -14 40 0 70`} stroke="#E276A8" strokeWidth={6} fill="none" />
            ))}
          </g>
          <g transform={`translate(0 ${gap})`}>
            <rect x={60} y={1250} width={960} height={190} rx={20} fill="#FF9EC7" stroke={INK} strokeWidth={8} />
            {Array.from({ length: 14 }).map((_, i) => (
              <path key={i} d={`M${100 + i * 66} 1275 q 14 35 0 70 q -14 35 0 70`} stroke="#E276A8" strokeWidth={6} fill="none" />
            ))}
          </g>
          {segs}
          {puffs}
          <Tooth x={540} y={toothY - 40} />
          {snapped && local < 96 ? (
            <g>
              <Burst x={540} y={stitchY} r={interpolate(local, [78, 96], [80, 220])} color="#FFFFFF" />
              <text x={540} y={1060} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={120} fill={RED} stroke="#fff" strokeWidth={10} paintOrder="stroke">
                SNAP
              </text>
            </g>
          ) : null}
        </Svg>
      </Cam>
      <Badge at={CUTS.c4[0] - 3} out={CUTS.c4[0] + 80} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1470 }} fontSize={46}>
        SINGLE-STITCH POLYESTER
      </Badge>
      <Badge at={CUTS.c4[0] + 80} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1470, background: RED, color: "#fff" }} fontSize={58}>
        1 THREAD = 0 CHANCE
      </Badge>
    </AbsoluteFill>
  );
};

/* ---------------- Cut 5: ripstop + double-stitch shield ---------------- */
export const Cut5: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - CUTS.c5[0];
  const period = 22;
  const phase = (local + 14) % period; // starts mid-swing on frame 1
  const hit = 11;
  const toothY =
    phase < hit
      ? interpolate(phase, [0, hit], [880, 1010], { easing: Easing.in(Easing.quad) })
      : interpolate(phase, [hit, period], [1010, 880], { easing: Easing.out(Easing.back(1.6)) });
  const hits = Math.floor((local + 14 - hit) / period);
  const sinceHit = phase - hit;
  const sparking = sinceHit >= 0 && sinceHit < 7;
  const scale = slam(frame, CUTS.c5[0], 1.15) * snap(frame, PUNCH.c5, 1, 1.3);
  const sparks: React.ReactNode[] = [];
  if (sparking) {
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (random(`sa-${hits}-${i}`) - 0.5) * 2.6;
      const d = 30 + sinceHit * (16 + random(`sd-${hits}-${i}`) * 14);
      const x = 540 + Math.cos(a) * d;
      const y = 1030 + Math.sin(a) * d;
      sparks.push(<path key={i} d={`M${x} ${y} l${Math.cos(a) * 26} ${Math.sin(a) * 26}`} stroke={i % 2 ? "#FFE066" : AMBER} strokeWidth={8} strokeLinecap="round" />);
    }
  }
  const layers = [
    { y: 1040, h: 90, fill: "#2A2C31" },
    { y: 1130, h: 70, fill: "#3A3D44" },
    { y: 1200, h: 70, fill: "#2A2C31" },
    { y: 1270, h: 70, fill: "#3A3D44" },
  ];
  return (
    <AbsoluteFill style={{ background: "#16181D" }}>
      <Cam scale={scale} ox={540} oy={1060} shake={sparking ? 7 : 0}>
        <AbsoluteFill style={{ background: "#16181D" }} />
        <Grid color="rgba(244,162,97,0.08)" />
        <Svg>
          <rect x={60} y={1030} width={960} height={320} rx={30} fill="#1B1D21" stroke={INK} strokeWidth={8} />
          {layers.map((l, i) => (
            <g key={i}>
              <rect x={70} y={l.y} width={940} height={l.h} rx={i === 0 ? 24 : 6} fill={l.fill} />
              {i === 0
                ? Array.from({ length: 24 }).map((_, k) => <path key={k} d={`M${90 + k * 38} ${l.y + 6} L${90 + k * 38} ${l.y + l.h - 6}`} stroke={AMBER} strokeOpacity={0.45} strokeWidth={3} />)
                : null}
              {i === 0 ? <path d={`M80 ${l.y + 45} L1000 ${l.y + 45}`} stroke={AMBER} strokeOpacity={0.45} strokeWidth={3} /> : null}
            </g>
          ))}
          {[1150, 1180].map((y) => (
            <path key={y} d={`M80 ${y} L1000 ${y}`} stroke={AMBER} strokeWidth={8} strokeDasharray="26 14" strokeLinecap="round" />
          ))}
          {[1300, 1326].map((y) => (
            <path key={y} d={`M80 ${y} L1000 ${y}`} stroke={AMBER} strokeWidth={8} strokeDasharray="26 14" strokeLinecap="round" />
          ))}
          <Tooth x={540} y={toothY} />
          {sparks}
          {sparking ? <Burst x={540} y={1030} r={60 + sinceHit * 18} color="#FFE066" n={12} /> : null}
          {sparking ? (
            <text x={600} y={900} fontFamily={INTER} fontWeight={900} fontSize={84} fill="#FFE066" stroke={INK} strokeWidth={9} paintOrder="stroke" transform="rotate(10 600 900)">
              TINK!
            </text>
          ) : null}
        </Svg>
      </Cam>
      <Badge at={CUTS.c5[0] - 3} out={PUNCH.c5 - 2} style={{ left: 80, top: 1372 }} fontSize={40} dark>
        RIPSTOP CLOTH
      </Badge>
      <Badge at={CUTS.c5[0] - 1} out={PUNCH.c5 - 2} style={{ right: 80, top: 1372 }} fontSize={40} dark>
        DOUBLE-STITCH
      </Badge>
      <Badge at={CUTS.c5[0] - 3} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 1466, background: AMBER }} fontSize={50}>
        BITES BLOCKED: {hits}
      </Badge>
    </AbsoluteFill>
  );
};

/* ---------------- Cut 6: tug of war + lockup ---------------- */
const pullPose = (t: number): Pose => {
  const j = Math.sin(t * 0.9) * 6;
  return {
    elbowL: [-70, -300 + j],
    handL: [-120, -290 + j],
    elbowR: [-60, -270 + j],
    handR: [-118, -268 + j],
    kneeL: [-40, -110],
    footL: [-70, 0],
    kneeR: [30, -100],
    footR: [70, 0],
    lean: 16 + Math.sin(t * 0.9) * 3,
  };
};

export const Cut6: React.FC = () => {
  const frame = useCurrentFrame();
  const local = frame - CUTS.c6[0];
  const yank = Math.sin(local * 0.9);
  const scale = slam(frame, CUTS.c6[0], 1.15) * interpolate(frame, [PUNCH.c6, PUNCH.c6 + 8], [1.12, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const dogX = 300 + yank * 10;
  const toyStart = dogX + 70;
  const humanX = 900 - yank * 12;
  const toyLen = humanX - 118 - toyStart + 14;
  return (
    <AbsoluteFill>
      <Cam scale={scale} ox={540} oy={1200}>
        <Sky />
        <Clouds speed={1.6} seed="c6" count={4} />
        <Svg>
          <rect x={-40} y={1440} width={1160} height={520} fill="#7BC46A" stroke={INK} strokeWidth={6} />
          <ellipse cx={dogX} cy={1600} rx={170} ry={22} fill="#000" opacity={0.2} />
          <ellipse cx={humanX} cy={1600} rx={110} ry={18} fill="#000" opacity={0.2} />
          <g transform={`translate(${dogX} 1140) rotate(${-4 + yank * 3} 0 200)`}>
            <Dog shake={yank * 8} tail={yank * 40} angry glow={0} />
          </g>
          <g transform={`translate(${toyStart} ${1236 + yank * 6})`}>
            <RuggedToy length={toyLen} />
          </g>
          <g transform={`translate(${humanX} 1600)`}>
            <StickFigure pose={pullPose(local)} hoodie="heavy" face="panic" t={frame} />
          </g>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${toyStart + 60 + i * 90} ${1170 - Math.abs(yank) * 20} l20 -30`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          ))}
        </Svg>
      </Cam>
      <Badge at={CUTS.c6[0] - 3} style={{ left: 0, right: 0, margin: "0 auto", width: "fit-content", top: 790 }} fontSize={46} dark>
        RIPS SO FAR: 0
      </Badge>
    </AbsoluteFill>
  );
};
