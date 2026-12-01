import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { INTER } from "../../shared/fonts";
import { Badge, Bubble, Clouds, Sky, Thermometer, usePop } from "./Bits";
import { StickFigure, calmWalkPose, hugPose, struggleWalkPose } from "./StickFigure";
import { ASPHALT, INK, T, clamp } from "./timeline";

const GROUND = 1440;
const FEET = 1640;

const Storefront: React.FC = () => (
  <g>
    <rect x={560} y={1060} width={560} height={390} fill="#EAD9C2" stroke={INK} strokeWidth={6} />
    <rect x={540} y={1030} width={600} height={44} rx={10} fill="#8C3B2A" stroke={INK} strokeWidth={6} />
    <rect x={610} y={1120} width={190} height={200} rx={8} fill="#2D3B4E" stroke={INK} strokeWidth={6} />
    <rect x={840} y={1120} width={150} height={330} rx={8} fill="#2D3B4E" stroke={INK} strokeWidth={6} />
    <path d="M630 1140 L700 1300 M860 1140 L930 1300" stroke="#fff" strokeOpacity={0.25} strokeWidth={10} />
    <rect x={640} y={960} width={340} height={64} rx={12} fill="#fff" stroke={INK} strokeWidth={6} />
    <text x={810} y={1004} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={30} fill={INK}>
      BURRITOS &amp; BOWLS
    </text>
  </g>
);

const Car: React.FC = () => (
  <g transform="translate(40 1360)">
    <path d="M0 80 L0 40 Q10 10 60 6 L110 -36 Q130 -50 170 -50 L260 -50 Q300 -50 320 -20 L350 10 Q400 16 404 50 L404 80 Z" fill="#E8584F" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M128 -30 L170 -36 L170 6 L96 6 Z M188 -36 L262 -36 Q286 -36 300 -10 L314 6 L188 6 Z" fill="#BFE0F5" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[90, 320].map((x) => (
      <g key={x}>
        <circle cx={x} cy={84} r={38} fill={INK} />
        <circle cx={x} cy={84} r={14} fill="#9AA0A8" />
      </g>
    ))}
  </g>
);

const Lot: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <Storefront />
    <rect x={-20} y={GROUND} width={1120} height={30} fill="#B9BDC4" stroke={INK} strokeWidth={6} />
    <rect x={-20} y={GROUND + 30} width={1120} height={500} fill={ASPHALT} />
    {[120, 420, 720, 1020].map((x) => (
      <path key={x} d={`M${x} ${GROUND + 40} L${x - 120} ${1920}`} stroke="#F2F2F2" strokeWidth={10} opacity={0.85} />
    ))}
    <Car />
  </svg>
);

/** Gentle wind lines + a drifting napkin: 48°F is barely a breeze. */
const MildWind: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 7 }).map((_, i) => {
        const len = 120 + random(`mw-${i}`) * 120;
        const x = ((random(`mwx-${i}`) * 1500 + frame * 9) % 1500) - 300;
        const y = 560 + random(`mwy-${i}`) * 820;
        return <path key={i} d={`M${x} ${y} q ${len / 2} -14 ${len} 0`} stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />;
      })}
      <g transform={`translate(${((frame - T.s3) * 4) % 1300 - 120} ${1300 + Math.sin(frame / 10) * 40}) rotate(${frame * 3})`}>
        <rect x={-18} y={-14} width={36} height={28} rx={3} fill="#fff" stroke={INK} strokeWidth={4} />
      </g>
    </svg>
  );
};

const Pin: React.FC = () => (
  <svg width={34} height={46} viewBox="0 0 34 46">
    <path d="M17 44 C6 28 3 22 3 16 A14 14 0 0 1 31 16 C31 22 28 28 17 44 Z" fill="#FF3B30" stroke={INK} strokeWidth={4} />
    <circle cx={17} cy={16} r={5} fill="#fff" />
  </svg>
);

/** Scenes 3 + 4: parking lot shiver, then the heavyweight walk-by. */
export const ParkingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame;

  // Shivering guy: walks from the car, then plants and shakes.
  const walking = frame < 560;
  const ax = interpolate(frame, [T.s3, 560], [250, 400], clamp);
  const shake = walking ? 4 : 11;
  const jx = (random(`jx-${frame}`) - 0.5) * 2 * shake;
  const jr = (random(`jr-${frame}`) - 0.5) * 2 * (walking ? 1.5 : 3.5);
  const poseA = walking ? struggleWalkPose(t) : hugPose(t);
  const frost = interpolate(frame, [T.everest - 10, T.everest + 6], [0, 1], clamp);
  const look = frame > T.s4 + 30 ? interpolate(frame, [T.s4 + 30, T.s4 + 50], [0, 6], clamp) : 0;

  // Heavyweight guy walks in from the right, calm.
  const bx = interpolate(frame, [T.s4, T.s4 + 110, T.end], [1260, 770, 700], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const bWalkT = frame < T.s4 + 110 ? frame : T.s4 + 110 + (frame - T.s4 - 110) * 0.4;

  const thinPop = usePop(T.thinChip);

  return (
    <AbsoluteFill>
      <Sky />
      <Clouds speed={0.7} seed="mild" count={5} />
      <Lot />
      <MildWind />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {/* shadows */}
        <ellipse cx={ax} cy={FEET + 6} rx={110} ry={16} fill="#000" opacity={0.25} />
        {frame >= T.s4 ? <ellipse cx={bx} cy={FEET + 6} rx={110} ry={16} fill="#000" opacity={0.25} /> : null}
        <g transform={`translate(${ax + jx} ${FEET}) rotate(${jr} 0 -200)`}>
          <StickFigure pose={poseA} hoodie="thin" face="panic" t={t} frost={frost} lookX={look} />
        </g>
        {frame >= T.s4 ? (
          <g transform={`translate(${bx} ${FEET}) scale(-1 1)`}>
            <StickFigure pose={calmWalkPose(bWalkT)} hoodie="heavy" face="chill" t={t} bowl mirrored />
          </g>
        ) : null}
        {/* pointer for the thin hoodie */}
        <g opacity={thinPop * interpolate(frame, [T.s4 - 10, T.s4], [1, 0], clamp)}>
          <path d={`M${ax + 40} ${FEET - 290} L${ax + 170} ${FEET - 520}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <circle cx={ax + 40} cy={FEET - 290} r={11} fill={INK} />
        </g>
      </svg>

      <Badge at={T.s3 + 8} out={T.payoffHead - 8} style={{ left: 80, top: 440 }} icon={<Thermometer fill={0.55} color="#F59E0B" />}>
        48°F
      </Badge>
      <Badge at={T.s3 + 16} out={T.payoffHead - 8} style={{ left: 80, top: 562 }} icon={<Pin />} fontSize={40}>
        CHIPOTLE PARKING LOT
      </Badge>
      <Badge at={T.thinChip} out={T.s4 - 4} style={{ left: 430, top: 1040 }} fontSize={36}>
        PAPER-THIN POLYESTER
      </Badge>
      <Badge at={T.heavyChip} out={T.end + 1} style={{ left: 470, top: 1030 }} fontSize={36} dark>
        500GSM HEAVYWEIGHT
      </Badge>
      <Bubble x={150} y={680} lines={["Tell my mom", "I love her"]} at={T.bubble2} out={T.payoffHead - 6} tailTo={[390, 1150]} size={58} />
    </AbsoluteFill>
  );
};
