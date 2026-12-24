"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ThirteenthThreadLamps3DProps {
  litCount: number;
  allOut: boolean;
  reducedMotion: boolean;
}

function OilLamp({
  index,
  position,
  isLit,
  isThirteenth,
  reducedMotion,
}: {
  index: number;
  position: [number, number, number];
  isLit: boolean;
  isThirteenth: boolean;
  reducedMotion: boolean;
}) {
  const flameRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!flameRef.current) return;
    if (!isLit) {
      flameRef.current.visible = false;
      return;
    }
    flameRef.current.visible = true;
    if (!reducedMotion) {
      const t = clock.elapsedTime * 8 + index * 1.3;
      const scaleY = 1 + Math.sin(t) * 0.16 + Math.cos(t * 1.7) * 0.08;
      const scaleXZ = 1 + Math.cos(t * 1.1) * 0.08;
      flameRef.current.scale.set(scaleXZ, scaleY, scaleXZ);
    }
  });

  return (
    <group position={position}>
      {/* Brass diya saucer */}
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.08, 0.07, 16]} />
        <meshStandardMaterial
          color={isThirteenth ? "#8a4b2a" : "#b8862d"}
          roughness={0.38}
          metalness={0.78}
        />
      </mesh>
      {/* Oil pool */}
      <mesh position={[0, 0.036, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.01, 16]} />
        <meshStandardMaterial color="#1f160c" roughness={0.2} />
      </mesh>
      {/* Flame */}
      <mesh ref={flameRef} position={[0, 0.11, 0]} visible={isLit}>
        <coneGeometry args={[0.036, 0.12, 10]} />
        <meshBasicMaterial color={isThirteenth ? "#ef4444" : "#ffaa2b"} />
      </mesh>
    </group>
  );
}

function LampRingScene({
  litCount,
  allOut,
  reducedMotion,
}: ThirteenthThreadLamps3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const centerLightRef = useRef<THREE.PointLight>(null);

  const lamps = useMemo(() => {
    const radius = 1.95;
    return Array.from({ length: 13 }, (_, i) => {
      const angle = (i / 13) * Math.PI * 2 - Math.PI / 2;
      return {
        index: i,
        position: [
          Math.cos(angle) * radius,
          0.04,
          Math.sin(angle) * radius,
        ] as [number, number, number],
      };
    });
  }, []);

  useFrame(({ clock }) => {
    if (groupRef.current && !reducedMotion) {
      groupRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.12) * 0.08;
    }
    if (centerLightRef.current) {
      const targetIntensity = allOut ? 0 : Math.min(18, litCount * 1.45);
      centerLightRef.current.intensity = THREE.MathUtils.lerp(
        centerLightRef.current.intensity,
        targetIntensity,
        0.12
      );
    }
  });

  return (
    <>
      <ambientLight intensity={allOut ? 0.03 : 0.14} color="#7c2d12" />
      <pointLight
        ref={centerLightRef}
        position={[0, 1.35, 0]}
        color="#f59e0b"
        distance={8}
        intensity={0}
      />

      <group ref={groupRef}>
        {/* Dark stone prayer-room floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <circleGeometry args={[3.4, 48]} />
          <meshStandardMaterial
            color="#111114"
            roughness={0.92}
            metalness={0.08}
          />
        </mesh>

        {/* Subtle chalk/ash ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[1.9, 1.98, 64]} />
          <meshBasicMaterial
            color={allOut ? "#7f1d1d" : "#78350f"}
            transparent
            opacity={allOut ? 0.5 : 0.35}
          />
        </mesh>

        {lamps.map((lamp) => {
          const isLit = !allOut && lamp.index < litCount;
          return (
            <OilLamp
              key={lamp.index}
              index={lamp.index}
              position={lamp.position}
              isLit={isLit}
              isThirteenth={lamp.index === 12}
              reducedMotion={reducedMotion}
            />
          );
        })}
      </group>
    </>
  );
}

export default function ThirteenthThreadLamps3D(
  props: ThirteenthThreadLamps3DProps
) {
  return (
    <div className="w-full h-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.2, 4.1], fov: 42 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#0b0a0c"]} />
        <fog attach="fog" args={["#0b0a0c", 4.5, 10]} />
        <LampRingScene {...props} />
      </Canvas>
    </div>
  );
}
