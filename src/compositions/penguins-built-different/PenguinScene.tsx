import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { INTER } from "../../shared/fonts";
import { Badge, Bubble, Clouds, Sky, Thermometer, usePop } from "./Bits";
import { INK, T, clamp } from "./timeline";

const BODY = "#1F2433";

/** Cute geometric emperor penguin. Local origin = between the feet. */
export const Penguin: React.FC<{ snow: number }> = ({ snow }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 22) * 1.4;
  const flap = Math.sin(frame / 9) * 3;
  const blink = frame % 96 > 90;
  return (
    <g transform={`rotate(${sway} 0 0)`}>
      {/* shadow */}
      <ellipse cx={0} cy={4} rx={190} ry={26} fill="#7FA9C8" opacity={0.45} />
      {/* feet */}
      {[-58, 58].map((x) => (
        <ellipse key={x} cx={x} cy={-8} rx={56} ry={20} fill="#FF8A3D" stroke={INK} strokeWidth={6} />
      ))}
      {/* flippers */}
      <g transform={`rotate(${12 + flap} -150 -330)`}>
        <ellipse cx={-168} cy={-230} rx={38} ry={120} fill={BODY} stroke={INK} strokeWidth={7} />
      </g>
      <g transform={`rotate(${-12 - flap} 150 -330)`}>
        <ellipse cx={168} cy={-230} rx={38} ry={120} fill={BODY} stroke={INK} strokeWidth={7} />
      </g>
      {/* body + head */}
      <ellipse cx={0} cy={-235} rx={168} ry={228} fill={BODY} stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={-432} r={112} fill={BODY} stroke={INK} strokeWidth={7} />
      <ellipse cx={0} cy={-235} rx={164} ry={224} fill={BODY} />
      {/* belly */}
      <defs>
        <linearGradient id="belly" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset="0.3" stopColor="#FFF7DF" />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      <ellipse cx={0} cy={-205} rx={118} ry={186} fill="url(#belly)" />
      {/* ear patches */}
      <ellipse cx={-86} cy={-402} rx={24} ry={42} fill="#FFB627" transform="rotate(-18 -86 -402)" />
      <ellipse cx={86} cy={-402} rx={24} ry={42} fill="#FFB627" transform="rotate(18 86 -402)" />
      {/* eyes: calm, half-lidded */}
      {[-42, 42].map((x) =>
        blink ? (
          <path key={x} d={`M${x - 18} ${-446} Q${x} ${-438} ${x + 18} ${-446}`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <circle cx={x} cy={-448} r={17} fill="#fff" />
            <circle cx={x + 2} cy={-444} r={8} fill={INK} />
            <path d={`M${x - 19} ${-448} A19 19 0 0 1 ${x + 19} ${-448} Z`} fill={BODY} />
            <path d={`M${x - 20} ${-447} L${x + 20} ${-447}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        ),
      )}
      <ellipse cx={-70} cy={-412} rx={14} ry={8} fill="#FF8FA3" opacity={0.6} />
      <ellipse cx={70} cy={-412} rx={14} ry={8} fill="#FF8FA3" opacity={0.6} />
      {/* beak */}
      <path d="M-24 -418 L24 -418 L0 -368 Z" fill="#2B2B2B" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-14 -402 L14 -402" stroke="#FF8A3D" strokeWidth={6} strokeLinecap="round" />
      {/* snow piling up on the head */}
      <ellipse cx={-6} cy={-540 + 8 * (1 - snow)} rx={30 + 62 * snow} ry={6 + 26 * snow} fill="#fff" stroke="#D6E6F2" strokeWidth={3} />
      <ellipse cx={0} cy={-25} rx={60 * snow + 10} ry={10 * snow + 2} fill="#fff" opacity={0.9} />
    </g>
  );
};

const Snowstorm: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();
  const flakes: React.ReactNode[] = [];
  const n = Math.round(240 * intensity);
  for (let i = 0; i < n; i++) {
    const r = random(`fl-${i}`);
    const size = 3 + r * 8;
    const vx = 16 + r * 18;
    const vy = 5 + random(`fly-${i}`) * 9;
    const x = ((random(`flx-${i}`) * 1500 + frame * vx) % 1500) - 200;
    const y = ((random(`flyy-${i}`) * 2100 + frame * vy) % 2100) - 100;
    flakes.push(<circle key={i} cx={x} cy={y} r={size} fill="#fff" opacity={0.55 + r * 0.45} />);
  }
  const streaks: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const len = 140 + random(`st-${i}`) * 220;
    const x = ((random(`stx-${i}`) * 1800 + frame * 48) % 1800) - 400;
    const y = 420 + random(`sty-${i}`) * 1300;
    streaks.push(
      <path key={i} d={`M${x} ${y} q ${len / 2} -12 ${len} 0`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.5} />,
    );
  }
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {streaks}
      {flakes}
    </svg>
  );
};

const IceSheet: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <linearGradient id="ice" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F2FAFF" />
        <stop offset="1" stopColor="#BFDDF0" />
      </linearGradient>
    </defs>
    <path d="M-20 1440 Q 200 1418 420 1436 T 820 1430 T 1100 1438 L1100 1940 L-20 1940 Z" fill="url(#ice)" stroke={INK} strokeWidth={6} />
    {[
      "M120 1560 l60 40 l-20 60",
      "M760 1620 l-50 50 l30 70",
      "M420 1760 l70 -30 l40 40",
      "M900 1500 l40 30",
    ].map((d, i) => (
      <path key={i} d={d} stroke="#8DBCDB" strokeWidth={5} fill="none" strokeLinecap="round" />
    ))}
    <ellipse cx={160} cy={1450} rx={130} ry={22} fill="#fff" />
    <ellipse cx={930} cy={1446} rx={160} ry={24} fill="#fff" />
  </svg>
);

const PhoneOff: React.FC = () => (
  <svg width={40} height={58} viewBox="0 0 40 58">
    <rect x={4} y={3} width={32} height={52} rx={7} fill="#fff" stroke={INK} strokeWidth={4.5} />
    <path d="M2 54 L38 4" stroke="#FF3B30" strokeWidth={5} strokeLinecap="round" />
  </svg>
);

/** Scene 1: penguin unbothered in a blizzard. Also the zoom source for the X-ray. */
export const PenguinScene: React.FC = () => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, T.s2], [1, 1.07], clamp);
  const zoom = interpolate(frame, [T.s2, T.s2 + 22], [1, 3.4], { ...clamp, easing: Easing.in(Easing.cubic) });
  const snow = interpolate(frame, [0, T.s2], [0.1, 1], clamp);
  const days = Math.round(interpolate(frame, [...T.dayCount], [1, 120], clamp));
  const layersPop = usePop(T.layersChip);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ scale: String(push * zoom), transformOrigin: "540px 1180px" }}>
        <Sky haze={0.35} />
        <Clouds speed={3.2} color="#F1F5F9" seed="storm" count={6} />
        <IceSheet />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <g transform="translate(540 1452)">
            <Penguin snow={snow} />
          </g>
          {/* "4 layers" pointer during VO line 2 */}
          <g opacity={layersPop} transform={`translate(0 ${(1 - layersPop) * 20})`}>
            <path d="M660 1210 L770 1090" stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <circle cx={660} cy={1210} r={11} fill={INK} />
          </g>
        </svg>
        <Snowstorm />
      </AbsoluteFill>
      <Badge at={22} out={T.s2} style={{ left: 80, top: 440 }} icon={<Thermometer fill={0.08} color="#3B82F6" />}>
        -40°F
      </Badge>
      <Badge at={T.dayCount[0] - 6} out={T.s2} style={{ right: 80, top: 440 }} icon={<PhoneOff />} fontSize={50}>
        DAY {days}
      </Badge>
      <Badge at={T.layersChip} out={T.s2} style={{ left: 712, top: 1010 }} fontSize={40}>
        4 LAYERS
      </Badge>
      <Bubble x={430} y={640} lines={["Light breeze tbh"]} at={T.bubble1} out={T.s2} tailTo={[600, 920]} />
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 560,
          fontFamily: INTER,
          fontWeight: 700,
          fontSize: 36,
          color: INK,
          opacity: interpolate(frame, [T.dayCount[0], T.dayCount[0] + 8, T.s2 - 4, T.s2], [0, 1, 1, 0], clamp),
        }}
      >
        phone checks: 0
      </div>
    </AbsoluteFill>
  );
};
