import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const W = 1080;
export const H = 1920;

export const C = {
  asphalt: "#14171C",
  asphaltDeep: "#0B0D11",
  amber: "#F4A261",
  amberHot: "#FFD3A1",
  teal: "#2A9D8F",
  tealGlow: "#7FD6CB",
  offWhite: "#E9E3D6",
  offWhiteShade: "#B9B1A2",
  charcoal: "#2A2C31",
  charcoalDeep: "#1B1D21",
  denim: "#33445A",
  denimShade: "#243243",
  denimLight: "#4A5E78",
  skin: "#C98A5B",
  skinShade: "#9C6440",
  brick: "#3A2A24",
  mortar: "#221915",
};

export const DISPLAY = "Bowlby One";
export const MONO = "Space Mono";

loadFont({ family: DISPLAY, url: staticFile("fonts/BowlbyOne-Regular.ttf") });
loadFont({
  family: MONO,
  url: staticFile("fonts/SpaceMono-Bold.ttf"),
  weight: "700",
});

/** Stop-motion "on twos": hold each pose for 2 frames (15 fps feel). */
export const onTwos = (frame: number) => frame - (frame % 2);

/** Camera origin used for the push-in (scene coordinates). */
export const CAM_ORIGIN = { x: 540, y: 1000 };
