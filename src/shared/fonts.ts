import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** Shared local fonts (no network needed at render time). Import this file to load them. */
export const INTER = "Inter";
export const DISPLAY = "Bowlby One";
export const MONO = "Space Mono";

for (const weight of ["400", "600", "800", "900"]) {
  loadFont({ family: INTER, url: staticFile(`fonts/Inter-${weight}.ttf`), weight });
}
