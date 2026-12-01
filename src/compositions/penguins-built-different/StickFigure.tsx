import React from "react";
import { CHARCOAL, INK } from "./timeline";

type Pt = [number, number];

export type Pose = {
  elbowL: Pt;
  handL: Pt;
  elbowR: Pt;
  handR: Pt;
  kneeL: Pt;
  footL: Pt;
  kneeR: Pt;
  footR: Pt;
  lean?: number;
  bob?: number;
};

type Props = {
  pose: Pose;
  hoodie: "thin" | "heavy";
  face: "panic" | "chill";
  t: number; // frame, for flapping fabric / chattering
  lookX?: number;
  frost?: number;
  bowl?: boolean;
  mirrored?: boolean;
};

const HIP: Pt = [0, -200];
const NECK: Pt = [0, -362];
const HEAD: Pt = [0, -424];
const SH_L: Pt = [-44, -350];
const SH_R: Pt = [44, -350];

const line = (pts: Pt[]) => `M${pts.map((p) => `${p[0]} ${p[1]}`).join(" L")}`;

/** Expressive black-line stick figure (Style 3). Local origin is between the feet. */
export const StickFigure: React.FC<Props> = ({ pose, hoodie, face, t, lookX = 0, frost = 0, bowl, mirrored }) => {
  const thin = hoodie === "thin";
  const sleeveCol = thin ? "#C9D1E3" : CHARCOAL;
  const sleeveW = thin ? 30 : 46;
  const wave = (k: number, amp: number) => Math.sin(t * 1.3 + k) * amp;

  const legs = (
    <g stroke={INK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={line([HIP, pose.kneeL, pose.footL])} />
      <path d={line([HIP, pose.kneeR, pose.footR])} />
      <path d={`M${pose.footL[0] - 6} ${pose.footL[1]} l-26 0`} strokeWidth={12} />
      <path d={`M${pose.footR[0] + 6} ${pose.footR[1]} l26 0`} strokeWidth={12} />
    </g>
  );

  const arm = (sh: Pt, el: Pt, hd: Pt, k: number) => {
    const d = thin
      ? `M${sh[0]} ${sh[1]} Q${el[0] + wave(k, 6)} ${el[1] + wave(k + 1, 6)} ${el[0]} ${el[1]} L${hd[0]} ${hd[1]}`
      : line([sh, el, hd]);
    return (
      <g key={k}>
        <path d={d} stroke={INK} strokeWidth={sleeveW + 12} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d={d} stroke={sleeveCol} strokeWidth={sleeveW} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx={hd[0]} cy={hd[1]} r={13} fill="#fff" stroke={INK} strokeWidth={6} />
      </g>
    );
  };

  // Torso shapes
  const thinBody = `M${SH_L[0] - 6} ${SH_L[1] + 4}
    Q0 ${NECK[1] + 4} ${SH_R[0] + 6} ${SH_R[1] + 4}
    Q${62 + wave(0, 7)} ${-280} ${58 + wave(1, 10)} ${-186 + wave(2, 5)}
    Q${30} ${-176 + wave(3, 9)} ${0} ${-184 + wave(4, 7)}
    Q${-30} ${-172 + wave(5, 9)} ${-58 + wave(6, 10)} ${-186 + wave(7, 5)}
    Q${-62 + wave(8, 7)} ${-280} ${SH_L[0] - 6} ${SH_L[1] + 4} Z`;

  const eyes =
    face === "panic" ? (
      <g>
        {[-17, 17].map((x) => (
          <g key={x}>
            <circle cx={x} cy={-432} r={13} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={x + lookX} cy={-432} r={5} fill={INK} />
          </g>
        ))}
        <path d="M-30 -456 L-6 -450 M30 -456 L6 -450" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      </g>
    ) : (
      <g stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none">
        <path d="M-26 -432 Q-17 -440 -8 -432" />
        <path d="M8 -432 Q17 -440 26 -432" />
      </g>
    );

  const mouth =
    face === "panic" ? (
      <path
        d={`M-20 -400 ${[0, 1, 2, 3, 4].map((i) => `L${-20 + (i + 1) * 8} ${-400 + ((i + Math.floor(t / 2)) % 2 === 0 ? -6 : 6)}`).join(" ")}`}
        stroke={INK}
        strokeWidth={5}
        fill="none"
        strokeLinejoin="round"
      />
    ) : (
      <path d="M-16 -404 Q0 -392 16 -404" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    );

  return (
    <g transform={`translate(0 ${pose.bob ?? 0}) rotate(${pose.lean ?? 0} 0 -200)`}>
      {legs}
      {/* hood behind head */}
      <circle cx={HEAD[0]} cy={HEAD[1] + 4} r={thin ? 60 : 68} fill={sleeveCol} stroke={INK} strokeWidth={6} />
      {/* torso */}
      {thin ? (
        <path d={thinBody} fill="#C9D1E3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      ) : (
        <g>
          <path d="M-70 -356 Q0 -372 70 -356 L74 -190 Q0 -180 -74 -190 Z" fill={CHARCOAL} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M-74 -206 Q0 -196 74 -206 L74 -190 Q0 -180 -74 -190 Z" fill="#1E2024" />
          <path d="M-36 -272 L36 -272 L46 -218 L-46 -218 Z" fill="#383B42" stroke="#1A1C20" strokeWidth={3} />
          <path d="M-12 -350 L-14 -300 M12 -350 L14 -300" stroke="#E9E3D6" strokeWidth={5} strokeLinecap="round" />
          <text x={0} y={-300} transform={mirrored ? "scale(-1 1)" : undefined} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#F4A261" letterSpacing={1}>
            C&amp;C
          </text>
        </g>
      )}
      {/* thin fabric flutter lines */}
      {thin ? (
        <g stroke="#9AA6C2" strokeWidth={4} strokeLinecap="round" fill="none">
          <path d={`M${-30 + wave(2, 4)} -320 q 6 30 0 60`} />
          <path d={`M${24 + wave(3, 4)} -300 q -6 30 0 60`} />
        </g>
      ) : null}
      {arm(SH_L, pose.elbowL, pose.handL, 1)}
      {arm(SH_R, pose.elbowR, pose.handR, 2)}
      {bowl ? (
        <g transform={`translate(${pose.handR[0]} ${pose.handR[1] - 18})`}>
          <path d="M-46 0 L46 0 L36 44 L-36 44 Z" fill="#C8A27A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <ellipse cx={0} cy={0} rx={50} ry={11} fill="#D9DDE3" stroke={INK} strokeWidth={6} />
          <path d="M-20 22 L20 22" stroke="#8C6A45" strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
      {/* head */}
      <circle cx={HEAD[0]} cy={HEAD[1]} r={48} fill="#fff" stroke={INK} strokeWidth={7} />
      {eyes}
      {mouth}
      {frost > 0 ? (
        <g opacity={frost}>
          {[-30, -12, 8, 26].map((x, i) => (
            <path key={x} d={`M${x - 7} -470 L${x + 7} -470 L${x} ${-470 + 18 + (i % 2) * 8} Z`} fill="#BFE6FF" stroke="#5AA9D6" strokeWidth={3} />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/** Arms hugging the torso, knees knocking (shiver pose). */
export const hugPose = (t: number): Pose => {
  const knock = Math.sin(t * 1.9) * 8;
  return {
    elbowL: [-66, -262],
    handL: [26, -318],
    elbowR: [66, -256],
    handR: [-26, -306],
    kneeL: [-14 + knock, -100],
    footL: [-44, 0],
    kneeR: [14 - knock, -100],
    footR: [44, 0],
  };
};

/** Struggling walk into the wind: leaning forward, hugging self, short steps. */
export const struggleWalkPose = (t: number): Pose => {
  const ph = Math.sin(t * 0.32);
  const base = hugPose(t);
  return {
    ...base,
    kneeL: [-8 + ph * 26, -102],
    footL: [-22 + ph * 44, 0],
    kneeR: [8 - ph * 26, -102],
    footR: [22 - ph * 44, 0],
    lean: 9,
    bob: -Math.abs(Math.cos(t * 0.32)) * 6,
  };
};

/** Relaxed walk cycle carrying a bowl in the right hand. Faces +x. */
export const calmWalkPose = (t: number): Pose => {
  const ph = Math.sin(t * 0.26);
  return {
    elbowL: [-50 - ph * 18, -270],
    handL: [-46 - ph * 40, -196],
    elbowR: [70, -268],
    handR: [116, -276],
    kneeL: [ph * 30, -104],
    footL: [ph * 58, 0],
    kneeR: [-ph * 30, -104],
    footR: [-ph * 58, 0],
    bob: -Math.abs(Math.cos(t * 0.26)) * 8,
  };
};
