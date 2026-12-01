import { Easing, interpolate } from "remotion";

/** Six rapid cuts (30 fps, 720 frames). Each cut opens mid-action. */
export const CUTS = {
  c1: [0, 91],
  c2: [91, 196],
  c3: [196, 301],
  c4: [301, 451],
  c5: [451, 601],
  c6: [601, 720],
} as const;

/** Voiceover starts: 2 frames after each cut (trimmed lines all end before the next cut). */
export const VO = [2, 93, 198, 303, 453, 603] as const;

/** Internal punch-ins so no framing holds longer than 90 frames. */
export const PUNCH = { c1: 58, c2: 150, c3: 252, c4: 372, c5: 522, c6: 652 } as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const INK = "#111111";
export const AMBER = "#F4A261";
export const CHARCOAL = "#2A2C31";
export const RED = "#FF3B30";

/** Snap zoom: holds `from`, then punches to `to` over 6 frames at `at`. */
export const snap = (frame: number, at: number, from: number, to: number) =>
  interpolate(frame, [at, at + 6], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });

/** Slam-in from oversize: starts at `from` scale on the cut frame, lands in ~5 frames. */
export const slam = (frame: number, at: number, from = 1.18) =>
  interpolate(frame, [at, at + 5], [from, 1], { ...clamp, easing: Easing.out(Easing.quad) });
