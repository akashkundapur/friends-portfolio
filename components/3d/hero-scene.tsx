"use client";

import { Environment, Float, Lightformer, MeshDistortMaterial, MeshTransmissionMaterial } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type SceneQuality = "high" | "low";

type SceneProps = {
  /** The hero section: pointer movement over it steers the scene (the canvas itself ignores the mouse). */
  eventSource: HTMLElement;
  brand: string;
  brand2: string;
  dark: boolean;
  quality: SceneQuality;
  /** False when scrolled away, so the GPU rests. */
  active: boolean;
  onReady: () => void;
};

/** A small seeded random generator: the same particles every time, and pure to call during render. */
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A drifting cloud of dust that leans toward the pointer. */
function Particles({ count, color, dark }: { count: number; color: string; dark: boolean }) {
  const points = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const random = mulberry32(42);
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = 3 + random() * 3.5;
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      array[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      array[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.7;
      array[i * 3 + 2] = radius * Math.cos(phi);
    }
    return array;
  }, [count]);

  useFrame((state, delta) => {
    const cloud = points.current;
    if (!cloud) return;
    cloud.rotation.y += delta * 0.04;
    cloud.rotation.x = THREE.MathUtils.lerp(cloud.rotation.x, state.pointer.y * 0.18, 0.04);
    cloud.position.x = THREE.MathUtils.lerp(cloud.position.x, state.pointer.x * 0.45, 0.04);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        sizeAttenuation
        transparent
        opacity={dark ? 0.9 : 0.7}
        color={color}
        depthWrite={false}
        blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

/** The centrepiece: a glass orb with two small liquid blobs circling it. */
function Orb({ brand, brand2, quality }: Pick<SceneProps, "brand" | "brand2" | "quality">) {
  const rig = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  const width = useThree((state) => state.viewport.width);
  // On wide screens the orb sits to the right, behind the avatar.
  const restingX = width > 9 ? width * 0.2 : 0;

  useFrame((state, delta) => {
    const group = rig.current;
    if (group) {
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, state.pointer.x * 0.7, 0.05);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, -state.pointer.y * 0.45, 0.05);
      group.position.x = THREE.MathUtils.lerp(group.position.x, restingX + state.pointer.x * 0.25, 0.05);
    }
    if (orbit.current) orbit.current.rotation.y += delta * 0.55;
  });

  const detail = quality === "high" ? 48 : 24;

  return (
    <group ref={rig}>
      <Float speed={1.3} rotationIntensity={0.5} floatIntensity={1.1}>
        <mesh>
          <icosahedronGeometry args={[1.5, detail]} />
          {quality === "high" ? (
            <MeshTransmissionMaterial
              transmission={1}
              thickness={0.9}
              roughness={0.1}
              chromaticAberration={0.06}
              anisotropicBlur={0.2}
              distortion={0.55}
              distortionScale={0.35}
              temporalDistortion={0.1}
              color={brand}
              backside
              backsideThickness={0.4}
              samples={5}
              resolution={512}
            />
          ) : (
            <MeshDistortMaterial color={brand} distort={0.4} speed={1.6} roughness={0.15} metalness={0.4} />
          )}
        </mesh>
      </Float>
      <group ref={orbit}>
        <mesh position={[2.5, 0.4, 0]}>
          <sphereGeometry args={[0.46, detail, detail]} />
          <MeshDistortMaterial color={brand2} distort={0.5} speed={2.2} roughness={0.1} metalness={0.5} />
        </mesh>
        <mesh position={[-2.2, -0.6, 0.8]}>
          <sphereGeometry args={[0.3, detail, detail]} />
          <MeshDistortMaterial color={brand} distort={0.45} speed={2.8} roughness={0.1} metalness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroScene({ eventSource, brand, brand2, dark, quality, active, onReady }: SceneProps) {
  return (
    <Canvas
      dpr={[1, quality === "high" ? 1.75 : 1.25]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 0, 7.5], fov: 35 }}
      gl={{ alpha: true, antialias: quality === "high", powerPreference: "high-performance" }}
      eventSource={eventSource}
      eventPrefix="client"
      style={{ pointerEvents: "none" }}
      onCreated={onReady}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.35 : 0.7} />
      <directionalLight position={[3, 4, 5]} intensity={dark ? 1.1 : 1.4} color={brand2} />

      {/* A studio made of light panels, drawn once. Nothing is downloaded. */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="ring" intensity={dark ? 3 : 2} color={brand2} position={[0, 3, -6]} scale={9} />
        <Lightformer form="rect" intensity={dark ? 2 : 1.6} color="#ffffff" position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[5, 6, 1]} />
        <Lightformer form="circle" intensity={2.2} color={brand} position={[5, -2, 1]} scale={5} />
      </Environment>

      <Orb brand={brand} brand2={brand2} quality={quality} />
      <Particles count={quality === "high" ? 700 : 300} color={brand2} dark={dark} />

      {quality === "high" && dark && (
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <Bloom intensity={0.7} luminanceThreshold={0.62} luminanceSmoothing={0.3} mipmapBlur />
        </EffectComposer>
      )}
    </Canvas>
  );
}
