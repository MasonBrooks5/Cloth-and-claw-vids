import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useLayoutEffect, useMemo } from "react";
import { interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { StudioSetup } from "../../shared/three";
import {
  DEST,
  GRID,
  PITCH,
  ROUTE,
  START,
  STREET,
  T,
  applyCam,
  cameraAt,
  routeProgress,
  streetX,
  streetZ,
} from "./timeline";

const COBALT = "#1F4BFF";
const COBALT_HOT = "#7C98FF";
const TUBE_SEG = 900;

type Building = { x: number; z: number; w: number; d: number; h: number };

/** Seeded city: each block holds 1-4 buildings. Destination block stays low (the drive-thru). */
const buildCity = () => {
  const buildings: Building[] = [];
  const plates: { x: number; z: number }[] = [];
  const size = PITCH - STREET;
  for (let i = -1; i < GRID.cols + 1; i++) {
    for (let j = -1; j < GRID.rows + 1; j++) {
      const cx = streetX(i) + PITCH / 2;
      const cz = streetZ(j) + PITCH / 2;
      plates.push({ x: cx, z: cz });
      const isDest = i === DEST[0] && j === DEST[1] - 1;
      if (isDest) continue;
      const split = random(`split-${i}-${j}`);
      const parts = split < 0.3 ? 1 : split < 0.7 ? 2 : 4;
      const tall = random(`tall-${i}-${j}`) < 0.12;
      for (let k = 0; k < parts; k++) {
        const sub = size - 0.25;
        let w = sub;
        let d = sub;
        let x = cx;
        let z = cz;
        if (parts === 2) {
          w = sub / 2 - 0.08;
          x = cx + (k === 0 ? -1 : 1) * (sub / 4 + 0.04);
        } else if (parts === 4) {
          w = sub / 2 - 0.08;
          d = sub / 2 - 0.08;
          x = cx + (k % 2 === 0 ? -1 : 1) * (sub / 4 + 0.04);
          z = cz + (k < 2 ? -1 : 1) * (sub / 4 + 0.04);
        }
        const r = random(`h-${i}-${j}-${k}`);
        const h = tall && k === 0 ? 1.9 + r * 1.3 : 0.35 + r * 1.15;
        buildings.push({ x, z, w, d, h });
      }
    }
  }
  return { buildings, plates };
};

const CITY = buildCity();

/** Lit windows on the camera-facing faces (-x and -z). */
const buildWindows = () => {
  const m: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  CITY.buildings.forEach((b, bi) => {
    const floors = Math.floor(b.h / 0.38);
    for (let fl = 0; fl < floors; fl++) {
      for (let c = 0; c < 3; c++) {
        if (random(`win-${bi}-${fl}-${c}`) > 0.28) continue;
        const y = 0.3 + fl * 0.38;
        if (y > b.h - 0.15) continue;
        const side = random(`ws-${bi}-${fl}-${c}`) < 0.5;
        const u = (c - 1) * 0.28;
        const pos = side
          ? new THREE.Vector3(b.x - b.w / 2 - 0.006, y, b.z + u * (b.d / 1))
          : new THREE.Vector3(b.x + u * (b.w / 1), y, b.z - b.d / 2 - 0.006);
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), side ? -Math.PI / 2 : Math.PI);
        m.push(new THREE.Matrix4().compose(pos, q.clone(), s));
      }
    }
  });
  return m;
};
const WINDOWS = buildWindows();

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    applyCam(camera as THREE.PerspectiveCamera, cameraAt(frame), size.width, size.height);
  }, [camera, frame, size.width, size.height]);
  return null;
};

const Moonlight: React.FC<{ target: THREE.Vector3 }> = ({ target }) => {
  const { scene } = useThree();
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight("#C9D6FF", 1.7);
    l.castShadow = true;
    l.shadow.mapSize.set(3072, 3072);
    l.shadow.radius = 6;
    l.shadow.bias = -0.0005;
    const c = l.shadow.camera;
    c.left = -26;
    c.right = 26;
    c.top = 26;
    c.bottom = -26;
    c.near = 1;
    c.far = 60;
    return l;
  }, []);
  useLayoutEffect(() => {
    scene.add(light);
    scene.add(light.target);
    return () => {
      scene.remove(light);
      scene.remove(light.target);
    };
  }, [scene, light]);
  light.position.set(target.x - 10, 22, target.z - 5);
  light.target.position.copy(target);
  light.target.updateMatrixWorld();
  return null;
};

const Buildings: React.FC = () => {
  const geo = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.05), []);
  const mesh = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({ color: "#DCE2EC", roughness: 0.72, metalness: 0 });
    const im = new THREE.InstancedMesh(geo, mat, CITY.buildings.length);
    const m = new THREE.Matrix4();
    CITY.buildings.forEach((b, i) => {
      m.compose(
        new THREE.Vector3(b.x, b.h / 2 + 0.08, b.z),
        new THREE.Quaternion(),
        new THREE.Vector3(b.w, b.h, b.d),
      );
      im.setMatrixAt(i, m);
    });
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  }, [geo]);
  return <primitive object={mesh} />;
};

const Plates: React.FC = () => {
  const mesh = useMemo(() => {
    const size = PITCH - STREET;
    const geo = new RoundedBoxGeometry(size, 0.08, size, 2, 0.03);
    const mat = new THREE.MeshPhysicalMaterial({ color: "#3A4458", roughness: 0.9 });
    const im = new THREE.InstancedMesh(geo, mat, CITY.plates.length);
    const m = new THREE.Matrix4();
    CITY.plates.forEach((p, i) => {
      m.makeTranslation(p.x, 0.04, p.z);
      im.setMatrixAt(i, m);
    });
    im.receiveShadow = true;
    return im;
  }, []);
  return <primitive object={mesh} />;
};

const Windows: React.FC = () => {
  const mesh = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.13, 0.11);
    const mat = new THREE.MeshBasicMaterial({ color: "#FFD9A0", toneMapped: false });
    const im = new THREE.InstancedMesh(geo, mat, WINDOWS.length);
    WINDOWS.forEach((m, i) => im.setMatrixAt(i, m));
    const c = new THREE.Color();
    WINDOWS.forEach((_, i) => {
      im.setColorAt(i, c.set(random(`wc-${i}`) < 0.3 ? "#BFD3FF" : "#FFD9A0"));
    });
    return im;
  }, []);
  return <primitive object={mesh} />;
};

/** The 24HR drive-thru: low glowing storefront on the destination block. */
const DriveThru: React.FC = () => {
  const cx = streetX(DEST[0]) + PITCH / 2;
  const cz = streetZ(DEST[1] - 1) + PITCH / 2;
  return (
    <group position={[cx, 0.08, cz]}>
      <mesh position={[0, 0.45, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.9, 1.2]} />
        <meshPhysicalMaterial color="#E8ECF3" roughness={0.6} />
      </mesh>
      <mesh position={[-0.91, 0.4, 0.2]}>
        <planeGeometry args={[1.0, 0.45]} />
        <meshBasicMaterial color="#FFB866" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.4, -0.41]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.4, 0.45]} />
        <meshBasicMaterial color="#FFB866" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.7, 1.4, -0.9]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 2.2]} />
        <meshStandardMaterial color="#9AA3B2" />
      </mesh>
      <mesh position={[-0.7, 2.5, -0.9]}>
        <boxGeometry args={[0.8, 0.5, 0.12]} />
        <meshBasicMaterial color="#FFC37A" toneMapped={false} />
      </mesh>
      <pointLight position={[-1.4, 0.8, -0.6]} color="#FFB866" intensity={6} distance={5} decay={2} />
    </group>
  );
};

const Route: React.FC<{ p: number }> = ({ p }) => {
  const geos = useMemo(
    () => ({
      core: new THREE.TubeGeometry(ROUTE, TUBE_SEG, 0.09, 10, false),
      glow: new THREE.TubeGeometry(ROUTE, TUBE_SEG, 0.22, 10, false),
      halo: new THREE.TubeGeometry(ROUTE, TUBE_SEG, 0.42, 10, false),
      ghost: new THREE.TubeGeometry(ROUTE, TUBE_SEG, 0.05, 6, false),
    }),
    [],
  );
  const seg = Math.floor(p * TUBE_SEG);
  geos.core.setDrawRange(0, seg * 10 * 6);
  geos.glow.setDrawRange(0, seg * 10 * 6);
  geos.halo.setDrawRange(0, seg * 10 * 6);
  return (
    <group>
      <mesh geometry={geos.ghost}>
        <meshBasicMaterial color="#8FA3D9" transparent opacity={0.22} toneMapped={false} />
      </mesh>
      <mesh geometry={geos.halo} renderOrder={2}>
        <meshBasicMaterial color={COBALT} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh geometry={geos.glow} renderOrder={3}>
        <meshBasicMaterial color={COBALT} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh geometry={geos.core} renderOrder={4}>
        <meshBasicMaterial color={COBALT_HOT} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Car: React.FC<{ p: number }> = ({ p }) => {
  const body = useMemo(() => new RoundedBoxGeometry(0.46, 0.2, 0.86, 3, 0.07), []);
  const cabin = useMemo(() => new RoundedBoxGeometry(0.4, 0.16, 0.46, 3, 0.06), []);
  const pt = ROUTE.getPointAt(Math.min(0.9999, p));
  const tan = ROUTE.getTangentAt(Math.min(0.9999, p));
  const yaw = Math.atan2(tan.x, tan.z);
  return (
    <group position={[pt.x, 0.08, pt.z]} rotation={[0, yaw, 0]}>
      <mesh geometry={body} position={[0, 0.17, 0]} castShadow>
        <meshPhysicalMaterial color="#EEF1F6" roughness={0.35} clearcoat={0.8} />
      </mesh>
      <mesh geometry={cabin} position={[0, 0.33, -0.04]} castShadow>
        <meshPhysicalMaterial color="#1A2233" roughness={0.15} metalness={0.3} />
      </mesh>
      {[
        [-0.22, 0.27],
        [0.22, 0.27],
        [-0.22, -0.27],
        [0.22, -0.27],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.08, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.08, 0.07, 16]} />
          <meshStandardMaterial color="#111318" roughness={0.8} />
        </mesh>
      ))}
      {[-0.14, 0.14].map((x) => (
        <mesh key={`h${x}`} position={[x, 0.19, 0.431]}>
          <boxGeometry args={[0.1, 0.05, 0.01]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
      ))}
      {[-0.15, 0.15].map((x) => (
        <mesh key={`t${x}`} position={[x, 0.19, -0.431]}>
          <boxGeometry args={[0.1, 0.04, 0.01]} />
          <meshBasicMaterial color="#FF3B3B" toneMapped={false} />
        </mesh>
      ))}
      <pointLight position={[0, 0.6, 0]} color={COBALT} intensity={10} distance={6} decay={2} />
      <pointLight position={[0, 0.3, 1.3]} color="#FFF6E5" intensity={4} distance={3} decay={2} />
    </group>
  );
};

const Pin: React.FC<{ x: number; z: number; color: string; dropAt: number; pulseFrom?: number }> = ({
  x,
  z,
  color,
  dropAt,
  pulseFrom = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - dropAt, fps, config: { damping: 9, stiffness: 140 } });
  const y = interpolate(s, [0, 1], [7, 0]);
  const pulse = ((((frame - pulseFrom) % 36) + 36) % 36) / 36;
  const arrived = frame >= T.arrive && pulseFrom === T.arrive;
  const bump = arrived ? 1 + 0.35 * Math.max(0, 1 - (frame - T.arrive) / 10) : 1;
  return (
    <group position={[x, 0, z]}>
      <group position={[0, y, 0]} scale={bump * (frame < dropAt ? 0 : 1)}>
        <mesh position={[0, 1.75, 0]} castShadow>
          <sphereGeometry args={[0.36, 32, 32]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.18, 0]} rotation={[Math.PI, 0, 0]} castShadow>
          <coneGeometry args={[0.3, 0.85, 32]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshBasicMaterial color="#FFFFFF" toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.75, 0]}>
          <sphereGeometry args={[0.6, 24, 24]} />
          <meshBasicMaterial color={color} transparent opacity={0.18} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </mesh>
      </group>
      {frame >= dropAt + 8 ? (
        <mesh position={[0, 0.13, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + pulse * 2.4}>
          <ringGeometry args={[0.32, 0.42, 48]} />
          <meshBasicMaterial color={color} transparent opacity={(1 - pulse) * 0.8} depthWrite={false} toneMapped={false} />
        </mesh>
      ) : null}
      <pointLight position={[0, 1.4, 0]} color={color} intensity={5} distance={4} decay={2} />
    </group>
  );
};

export const CityMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const p = routeProgress(frame);
  const cam = cameraAt(frame);
  return (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, alpha: true }}>
      <StudioSetup exposure={0.95} envIntensity={0.22} />
      <CameraRig />
      <hemisphereLight args={["#8EA4FF", "#0B0F1A", 0.55]} />
      <ambientLight intensity={0.08} />
      <Moonlight target={cam.target} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshPhysicalMaterial color="#1C2333" roughness={0.55} />
      </mesh>
      <Plates />
      <Buildings />
      <Windows />
      <DriveThru />
      <Route p={p} />
      <Car p={p} />
      <Pin x={streetX(START[0])} z={streetZ(START[1])} color="#2F6BFF" dropAt={8} />
      <Pin x={streetX(DEST[0])} z={streetZ(DEST[1])} color="#FF3B3B" dropAt={18} pulseFrom={T.arrive} />
    </ThreeCanvas>
  );
};
