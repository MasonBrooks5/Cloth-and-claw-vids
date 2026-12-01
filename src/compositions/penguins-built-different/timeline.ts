/** Frame map for "Why Penguins Are Built Different" (30 fps, 900 frames). */
export const T = {
  s1: 0, // penguin in the blizzard
  s2: 271, // feather X-ray
  s3: 451, // parking lot shiver
  s4: 721, // heavyweight walk-by + payoff
  end: 900,
  // Voiceover starts (line lengths: 5.8s, 9.0s, 8.2s, 5.0s).
  vo1: 6,
  vo2: 182,
  vo3: 457,
  vo4: 722,
  // Beats inside the lines.
  bubble1: 70,
  dayCount: [95, 165] as const,
  layersChip: 200,
  warmAir: 286,
  wifi: 318,
  posture: 362,
  thinChip: 565,
  bubble2: 600,
  everest: 668,
  payoffHead: 768,
  payoffSub: 784,
  heavyChip: 800,
  brand: 848,
} as const;

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const INK = "#111111";
export const SKY_TOP = "#5FA8E8";
export const SKY_BOTTOM = "#B8DCF8";
export const ASPHALT = "#3A3D42";
export const CHARCOAL = "#2A2C31";
export const AMBER = "#F4A261";
