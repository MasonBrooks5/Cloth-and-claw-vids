import { useThree } from "@react-three/fiber";
import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Premium studio look for every 3D style:
 * - ACES filmic tone mapping + sRGB output
 * - soft PCF shadows
 * - procedural RoomEnvironment reflections (no HDRI download needed)
 * Render it as the first child of <ThreeCanvas>.
 */
export const StudioSetup: React.FC<{ exposure?: number; envIntensity?: number }> = ({
  exposure = 1.0,
  envIntensity = 0.6,
}) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = envIntensity;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, exposure, envIntensity]);
  return null;
};

/** Key + two rim lights + soft fill, tuned for dark studio backgrounds. */
export const StudioLights: React.FC<{ keyColor?: string; rimColor?: string }> = ({
  keyColor = "#ffffff",
  rimColor = "#dfe8ff",
}) => (
  <>
    <ambientLight intensity={0.15} />
    <directionalLight
      position={[-4, 7, 5]}
      intensity={2.4}
      color={keyColor}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-radius={8}
      shadow-bias={-0.0004}
      shadow-camera-left={-6}
      shadow-camera-right={6}
      shadow-camera-top={6}
      shadow-camera-bottom={-6}
    />
    <directionalLight position={[6, 3, -6]} intensity={1.6} color={rimColor} />
    <directionalLight position={[-6, 2, -5]} intensity={1.2} color={rimColor} />
  </>
);

/** Points the default camera at a target (ThreeCanvas camera props can't take lookAt). */
export const LookAt: React.FC<{ x?: number; y?: number; z?: number }> = ({ x = 0, y = 0, z = 0 }) => {
  const camera = useThree((st) => st.camera);
  useLayoutEffect(() => {
    camera.lookAt(x, y, z);
    camera.updateProjectionMatrix();
  }, [camera, x, y, z]);
  return null;
};
