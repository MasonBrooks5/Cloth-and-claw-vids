import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { INTER } from "../../shared/fonts";
import { LookAt, StudioLights, StudioSetup } from "../../shared/three";

const LAYERS = [
  { color: "#E9E3D6", rough: 0.85, metal: 0, sheen: 1, h: 0.12 },
  { color: "#F4A261", rough: 0.6, metal: 0, sheen: 0, h: 0.05 },
  { color: "#B8BCC4", rough: 0.3, metal: 0.9, sheen: 0, h: 0.05 },
  { color: "#2A2C31", rough: 0.9, metal: 0, sheen: 1, h: 0.1 },
];

/** Quality smoke test for the 3D pipeline (exploded-layer look from Style 1). */
export const StudioCheck: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const geos = useMemo(
    () => LAYERS.map((l) => new RoundedBoxGeometry(2.2, l.h, 3.4, 6, 0.08)),
    [],
  );
  return (
    <AbsoluteFill
      style={{ background: "radial-gradient(ellipse at 50% 55%, #1C2027 0%, #121418 70%)" }}
    >
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [10, 10.5, 10], fov: 24 }}
      >
        <StudioSetup />
        <LookAt y={0.9} />
        <StudioLights />
        <group rotation={[0, -0.5 + frame * 0.004, 0]}>
          {LAYERS.map((l, i) => {
            const s = spring({ frame: frame - 6 - i * 8, fps, config: { damping: 14, stiffness: 120 } });
            return (
              <mesh key={i} geometry={geos[i]} position={[0, interpolate(s, [0, 1], [i * 0.12, i * 0.75]), 0]} castShadow receiveShadow>
                <meshPhysicalMaterial color={l.color} roughness={l.rough} metalness={l.metal} sheen={l.sheen * 0.35} sheenRoughness={0.8} sheenColor={l.color} />
              </mesh>
            );
          })}
        </group>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.8, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <shadowMaterial opacity={0.45} />
        </mesh>
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          top: 140,
          width: "100%",
          textAlign: "center",
          fontFamily: INTER,
          fontWeight: 800,
          fontSize: 104,
          letterSpacing: "-0.035em",
          lineHeight: 1.0,
          color: "#fff",
        }}
      >
        Inside a<br />heavyweight hoodie
      </div>
    </AbsoluteFill>
  );
};
