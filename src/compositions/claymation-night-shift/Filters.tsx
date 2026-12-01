import React from "react";
import { useCurrentFrame } from "remotion";
import { C, onTwos } from "./theme";

type ClayProps = {
  id: string;
  seed: number;
  /** Low-frequency warp that makes edges wobble like hand-pressed clay. */
  warp?: number;
  /** Fine bump texture frequency ("x y" allows anisotropic fabric grain). */
  grain?: string;
  grainAmount?: number;
  /** Edge softness for the puffy, rounded clay bevel. */
  puff?: number;
  surface?: number;
  specular?: number;
};

/**
 * Clay / fabric material:
 * feTurbulence + feDisplacementMap for wobbly hand-made edges,
 * blurred alpha + fine noise as a height map,
 * feDiffuseLighting for soft key shading,
 * two feSpecularLighting passes (amber bodega key + teal streetlamp rim).
 */
const ClayFilter: React.FC<ClayProps> = ({
  id,
  seed,
  warp = 5,
  grain = "0.75",
  grainAmount = 0.22,
  puff = 7,
  surface = 5,
  specular = 0.55,
}) => (
  <filter
    id={id}
    x="-8%"
    y="-8%"
    width="116%"
    height="116%"
    colorInterpolationFilters="sRGB"
  >
    <feTurbulence
      type="fractalNoise"
      baseFrequency="0.018"
      numOctaves={2}
      seed={seed}
      result="warpNoise"
    />
    <feDisplacementMap
      in="SourceGraphic"
      in2="warpNoise"
      scale={warp}
      xChannelSelector="R"
      yChannelSelector="G"
      result="shape"
    />
    <feGaussianBlur in="shape" stdDeviation={puff} result="soft" />
    <feTurbulence
      type="fractalNoise"
      baseFrequency={grain}
      numOctaves={3}
      seed={seed + 11}
      result="fine"
    />
    <feColorMatrix
      in="fine"
      type="matrix"
      values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${grainAmount * 3} 0 0 0 0`}
      result="fineA"
    />
    <feComposite
      in="soft"
      in2="fineA"
      operator="arithmetic"
      k1={0}
      k2={1}
      k3={1}
      k4={0}
      result="height"
    />
    <feDiffuseLighting
      in="height"
      surfaceScale={surface}
      diffuseConstant={1.25}
      lightingColor="#ffffff"
      result="diffuse"
    >
      <feDistantLight azimuth={215} elevation={48} />
    </feDiffuseLighting>
    <feSpecularLighting
      in="height"
      surfaceScale={surface}
      specularConstant={specular}
      specularExponent={16}
      lightingColor={C.amberHot}
      result="specA"
    >
      <feDistantLight azimuth={200} elevation={38} />
    </feSpecularLighting>
    <feSpecularLighting
      in="height"
      surfaceScale={surface}
      specularConstant={specular * 0.8}
      specularExponent={22}
      lightingColor={C.tealGlow}
      result="specT"
    >
      <feDistantLight azimuth={320} elevation={30} />
    </feSpecularLighting>
    <feComposite
      in="shape"
      in2="diffuse"
      operator="arithmetic"
      k1={1.08}
      k2={0}
      k3={0}
      k4={0}
      result="lit"
    />
    <feComposite
      in="specA"
      in2="specT"
      operator="arithmetic"
      k2={1}
      k3={1}
      result="spec"
    />
    <feComposite in="spec" in2="shape" operator="in" result="specIn" />
    <feComposite
      in="lit"
      in2="specIn"
      operator="arithmetic"
      k2={1}
      k3={0.7}
      result="out"
    />
    <feComposite in="out" in2="shape" operator="in" />
  </filter>
);

/**
 * Global SVG filter library. Seeds advance on twos so the clay "boils"
 * like a real stop-motion puppet that was touched between exposures.
 */
export const Filters: React.FC = () => {
  const frame = useCurrentFrame();
  const boil = (Math.floor(onTwos(frame) / 2) % 6) + 1;
  const grainSeed = (frame % 24) + 1;

  return (
    <svg
      width={0}
      height={0}
      style={{ position: "absolute", width: 0, height: 0 }}
      aria-hidden
    >
      <defs>
        {/* Skin / smooth clay */}
        <ClayFilter id="clay" seed={boil} warp={4} grain="0.55" grainAmount={0.12} />
        {/* Heavyweight fleece: anisotropic loop-back grain */}
        <ClayFilter
          id="fleece"
          seed={boil}
          warp={5}
          grain="1.1 0.42"
          grainAmount={0.28}
          puff={9}
          surface={6}
          specular={0.4}
        />
        {/* Denim: tight diagonal-ish twill grain */}
        <ClayFilter
          id="denim"
          seed={boil}
          warp={4}
          grain="0.95 1.6"
          grainAmount={0.3}
          puff={6}
          specular={0.35}
        />
        {/* Typography: stamped clay letters */}
        <ClayFilter
          id="clayType"
          seed={boil}
          warp={3}
          grain="0.6"
          grainAmount={0.18}
          puff={4}
          surface={4}
          specular={0.7}
        />
        {/* Big lockup label */}
        <ClayFilter
          id="clayLabel"
          seed={boil}
          warp={6}
          grain="1.0 0.5"
          grainAmount={0.24}
          puff={12}
          surface={7}
          specular={0.45}
        />

        {/* Static set dressing texture: hand-painted card + clay relief */}
        <filter id="setTexture" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={4} result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale={7} xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves={3} seed={9} result="paper" />
          <feColorMatrix in="paper" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="paperA" />
          <feDiffuseLighting in="paperA" surfaceScale={2.2} diffuseConstant={1.3} lightingColor="#ffffff" result="bump">
            <feDistantLight azimuth={225} elevation={55} />
          </feDiffuseLighting>
          <feComposite in="shape" in2="bump" operator="arithmetic" k1={1.05} k2={0} k3={0} k4={0} result="lit" />
          <feComposite in="lit" in2="shape" operator="in" />
        </filter>

        {/* Ink stamp: rough edges + speckled ink coverage */}
        <filter id="ink" x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={boil + 30} result="w" />
          <feDisplacementMap in="SourceGraphic" in2="w" scale={5} xChannelSelector="R" yChannelSelector="G" result="rough" />
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={21} result="speck" />
          <feColorMatrix
            in="speck"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  7 0 0 0 -1.9"
            result="mask"
          />
          <feComposite in="rough" in2="mask" operator="in" />
        </filter>

        {/* Neon glow */}
        <filter id="neon" x="-40%" y="-80%" width="180%" height="260%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={14} result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation={4} result="b2" />
          <feMerge>
            <feMergeNode in="b1" />
            <feMergeNode in="b1" />
            <feMergeNode in="b2" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={40} />
        </filter>
        <filter id="blur8" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={8} />
        </filter>
        <filter id="blur3" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={3} />
        </filter>

        {/* Film grain (changes every frame, like real film stock) */}
        <filter id="filmGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={grainSeed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
    </svg>
  );
};
