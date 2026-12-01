import React, { useLayoutEffect, useRef } from "react";
import { random, useCurrentFrame } from "remotion";
import { H, W, onTwos } from "./theme";

type Props = {
  seed: string;
  count: number;
  minLen: number;
  maxLen: number;
  width: number;
  speed: number;
  opacity: number;
  color?: string;
  slant?: number;
};

/**
 * Diagonal rain streaks drawn on an HTML5 canvas.
 * Positions are a pure function of the (on-twos) frame, so renders are deterministic.
 */
export const Rain: React.FC<Props> = ({
  seed,
  count,
  minLen,
  maxLen,
  width,
  speed,
  opacity,
  color = "200,220,235",
  slant = 0.28,
}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const t = onTwos(frame);

  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    const span = H + 400;
    for (let i = 0; i < count; i++) {
      const r1 = random(`${seed}-x-${i}`);
      const r2 = random(`${seed}-p-${i}`);
      const r3 = random(`${seed}-s-${i}`);
      const len = minLen + (maxLen - minLen) * r3;
      const v = speed * (0.75 + r3 * 0.5);
      const y = ((r2 * span + t * v) % span) - 200;
      const x = r1 * (W + 500) - 250 - y * slant;
      const a = opacity * (0.45 + 0.55 * r3);
      ctx.strokeStyle = `rgba(${color},${a})`;
      ctx.lineWidth = width * (0.6 + r3 * 0.6);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * slant, y + len);
      ctx.stroke();
    }
  }, [t, seed, count, minLen, maxLen, width, speed, opacity, color, slant]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      style={{ position: "absolute", inset: 0, width: W, height: H }}
    />
  );
};
