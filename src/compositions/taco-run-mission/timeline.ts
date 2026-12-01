import { Easing, interpolate } from "remotion";
import * as THREE from "three";

/** Scene boundaries (frames @ 30 fps). */
export const T = {
  mapEnd: 420,
  hudStart: 421,
  hudEnd: 660,
  finalStart: 661,
  end: 900,
  // Voiceover starts (synced to edge-tts line lengths).
  vo1: 9,
  vo2: 192,
  vo3: 420,
  vo4: 690,
  // Story beats inside the HUD (estimated from line-3 word pacing).
  heaterDies: 498,
  eliminate: 536,
  cause: 598,
  // Final beats.
  arrive: 762,
  survived: 772,
  brand: 822,
} as const;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const HEATER_MILE = 3.0;
export const TOTAL_MILES = 6.2;
const P_HEATER = HEATER_MILE / TOTAL_MILES;

/** Route progress 0..1 (frozen during the HUD). */
export const routeProgress = (f: number) => {
  if (f < T.finalStart) {
    return interpolate(f, [30, 410], [0, P_HEATER], {
      ...clamp,
      easing: Easing.bezier(0.45, 0.05, 0.3, 1),
    });
  }
  return interpolate(f, [T.finalStart, T.arrive], [P_HEATER, 1], {
    ...clamp,
    easing: Easing.bezier(0.5, 0, 0.25, 1),
  });
};

export const clockMinute = (p: number) => 47 + Math.min(12, Math.floor(p * 12 + 1e-6));

/* ---------- City grid + route ---------- */

export const PITCH = 3.2; // block + street
export const STREET = 0.9;
export const GRID = { cols: 9, rows: 20 };
const OX = -4 * PITCH;
const OZ = -9.5 * PITCH;

export const streetX = (i: number) => OX + i * PITCH;
export const streetZ = (j: number) => OZ + j * PITCH;

/** Route as intersection indices (street-by-street, with turns). */
const WAYPOINTS: [number, number][] = [
  [1, 2],
  [1, 6],
  [4, 6],
  [4, 9],
  [7, 9],
  [7, 13],
  [3, 13],
  [3, 16],
  [5, 16],
  [5, 18],
];

export const START = WAYPOINTS[0];
export const DEST = WAYPOINTS[WAYPOINTS.length - 1];

export const ROUTE_Y = 0.12;

export const buildRoute = () => {
  const path = new THREE.CurvePath<THREE.Vector3>();
  for (let k = 0; k < WAYPOINTS.length - 1; k++) {
    const [a, b] = [WAYPOINTS[k], WAYPOINTS[k + 1]];
    path.add(
      new THREE.LineCurve3(
        new THREE.Vector3(streetX(a[0]), ROUTE_Y, streetZ(a[1])),
        new THREE.Vector3(streetX(b[0]), ROUTE_Y, streetZ(b[1])),
      ),
    );
  }
  return path;
};

export const ROUTE = buildRoute();

/* ---------- Camera ---------- */

export type Cam = {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  offsetY: number;
};

export const cameraAt = (f: number): Cam => {
  const lagP = routeProgress(Math.max(0, f - 10));
  const t = ROUTE.getPointAt(Math.min(1, Math.max(0, lagP)));
  const target = new THREE.Vector3(t.x, 0, t.z);

  const intro = interpolate(f, [0, 45], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  let dist = interpolate(intro, [0, 1], [50, 28]);
  dist += interpolate(f, [45, 420], [0, -4], clamp);
  if (f >= T.finalStart) {
    dist = 24 + interpolate(f, [T.arrive - 10, T.end], [0, 8], { ...clamp, easing: Easing.inOut(Easing.quad) });
  }
  const az = THREE.MathUtils.degToRad(interpolate(intro, [0, 1], [200, 228]) + f * 0.03);
  const el = THREE.MathUtils.degToRad(interpolate(intro, [0, 1], [74, 60]));

  const pos = new THREE.Vector3(
    target.x + dist * Math.cos(el) * Math.cos(az),
    dist * Math.sin(el),
    target.z + dist * Math.cos(el) * Math.sin(az),
  );
  const offsetY = interpolate(f, [T.arrive - 20, T.arrive + 25], [0, 260], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });
  return { pos, target, fov: 30, offsetY };
};

/** Configure a three camera identically to the in-canvas rig (used for HTML label projection). */
export const applyCam = (camera: THREE.PerspectiveCamera, c: Cam, w: number, h: number) => {
  camera.fov = c.fov;
  camera.aspect = w / h;
  camera.near = 0.1;
  camera.far = 200;
  camera.position.copy(c.pos);
  camera.lookAt(c.target);
  camera.setViewOffset(w, h, 0, c.offsetY, w, h);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
};

export const project = (p: THREE.Vector3, f: number, w: number, h: number) => {
  const cam = new THREE.PerspectiveCamera();
  applyCam(cam, cameraAt(f), w, h);
  const v = p.clone().project(cam);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};
