import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bodega } from "./Bodega";
import { Character } from "./Character";
import { Filters } from "./Filters";
import { Headline } from "./Headline";
import { Lockup } from "./Lockup";
import { Rain } from "./Rain";
import { Street } from "./Street";
import { CAM_ORIGIN, C, H, W } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const origin = `${CAM_ORIGIN.x}px ${CAM_ORIGIN.y}px`;

/** Smooth 30fps camera (never on twos). */
const useCamera = () => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [111, 240], [1, 1.35], {
    ...clamp,
    easing: Easing.bezier(0.45, 0, 0.25, 1),
  });
  return {
    near: push,
    far: 1 + (push - 1) * 0.55,
    blur: interpolate(frame, [241, 270], [0, 22], clamp),
    dim: interpolate(frame, [241, 275], [0, 0.55], clamp),
  };
};

const World: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = useCamera();
  return (
    <AbsoluteFill style={{ filter: cam.blur > 0 ? `blur(${cam.blur}px)` : undefined }}>
      <AbsoluteFill style={{ scale: String(cam.far), transformOrigin: origin }}>
        <Bodega />
        <Rain seed="far" count={260} minLen={40} maxLen={80} width={2} speed={38} opacity={0.32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ scale: String(cam.near), transformOrigin: origin }}>
        <Street />
        <Character
          bodyOpacity={interpolate(frame, [241, 256], [1, 0], clamp)}
          hoodieOpacity={interpolate(frame, [252, 262], [1, 0], clamp)}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: C.asphaltDeep, opacity: cam.dim }} />
    </AbsoluteFill>
  );
};

const TopScrim: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, rgba(8,9,12,0.82) 0%, rgba(8,9,12,0.6) 22%, rgba(8,9,12,0) 34%)",
        opacity: interpolate(frame, [140, 156, 236, 248], [0, 1, 1, 0], clamp),
      }}
    />
  );
};

const Grain: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "overlay", opacity: 0.22 }}>
    <rect width={W} height={H} filter="url(#filmGrain)" />
  </svg>
);

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(5,6,8,0.75) 100%)",
    }}
  />
);

const Between: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({
  from,
  to,
  children,
}) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

export const ClothAndClaw: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: C.asphalt, overflow: "hidden" }}>
      <Filters />
      <World />
      {/* Headline and Lockup use absolute frame numbers, so gate them instead of using <Sequence>. */}
      <Between from={140} to={250}>
        <TopScrim />
        <Headline />
      </Between>
      <Between from={241} to={360}>
        <Lockup />
      </Between>
      <Rain seed="near" count={70} minLen={110} maxLen={190} width={3.5} speed={64} opacity={0.38} />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};
