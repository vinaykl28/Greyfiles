"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type DeskObjectId = "folder" | "phone" | "photo" | "map";

interface OpeningDesk3DProps {
  lightsOn: boolean;
  reducedMotion: boolean;
  onSelectObject?: (id: DeskObjectId) => void;
}

function LampRig({
  lightsOn,
  reducedMotion,
}: {
  lightsOn: boolean;
  reducedMotion: boolean;
}) {
  const spotRef = useRef<THREE.SpotLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (lightsOn) {
      startTimeRef.current = performance.now();
    } else {
      startTimeRef.current = null;
    }
  }, [lightsOn]);

  useFrame(() => {
    if (!spotRef.current || !ambientRef.current) return;
    if (!lightsOn) {
      spotRef.current.intensity = 0;
      ambientRef.current.intensity = 0.04;
      return;
    }

    if (reducedMotion) {
      spotRef.current.intensity = 58;
      ambientRef.current.intensity = 0.55;
      return;
    }

    const elapsed =
      startTimeRef.current !== null
        ? (performance.now() - startTimeRef.current) / 1000
        : 2;

    let targetSpot = 58;
    if (elapsed < 0.12) targetSpot = 16;
    else if (elapsed < 0.22) targetSpot = 46;
    else if (elapsed < 0.34) targetSpot = 12;
    else if (elapsed < 0.55) targetSpot = 42;

    spotRef.current.intensity = THREE.MathUtils.lerp(
      spotRef.current.intensity,
      targetSpot,
      0.18
    );
    ambientRef.current.intensity = THREE.MathUtils.lerp(
      ambientRef.current.intensity,
      0.52,
      0.08
    );
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.04} color="#e6d6b8" />
      <spotLight
        ref={spotRef}
        position={[0.3, 4.1, 1.2]}
        angle={0.72}
        penumbra={0.75}
        intensity={0}
        color="#ffd28e"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      {/* Cool steel rim light from right/back for contrast */}
      <directionalLight
        position={[-3.8, 2.8, -2.5]}
        intensity={lightsOn ? 0.55 : 0.04}
        color="#6b8eb8"
      />
      {/* Warm bounce fill from front */}
      <directionalLight
        position={[2.5, 1.8, 3.5]}
        intensity={lightsOn ? 0.32 : 0.02}
        color="#d99a3e"
      />
    </>
  );
}

function CameraParallax({ reducedMotion }: { reducedMotion: boolean }) {
  const basePos = useRef(new THREE.Vector3(0, 2.45, 3.35));

  useFrame(({ camera, pointer }) => {
    if (reducedMotion) return;
    const targetX = basePos.current.x + pointer.x * 0.28;
    const targetY = basePos.current.y + pointer.y * 0.14;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.lookAt(0, 0.05, 0);
  });

  return null;
}

function DeskProps({
  lightsOn,
  reducedMotion,
  onSelectObject,
}: {
  lightsOn: boolean;
  reducedMotion: boolean;
  onSelectObject?: (id: DeskObjectId) => void;
}) {
  const [hovered, setHovered] = useState<DeskObjectId | null>(null);
  const flameRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "auto";
    return () => {
      document.body.style.cursor = "auto";
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    if (!flameRef.current) return;
    if (!lightsOn) {
      flameRef.current.intensity = 0;
      return;
    }
    const flicker = reducedMotion
      ? 2.1
      : 2.0 +
        Math.sin(clock.elapsedTime * 11) * 0.25 +
        Math.cos(clock.elapsedTime * 7) * 0.15;
    flameRef.current.intensity = flicker;
  });

  const hoverScale = (id: DeskObjectId) => (hovered === id ? 1.05 : 1);

  // Red thread geometry connecting the two pins on the map
  const threadGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 0.03, 0.1),
      new THREE.Vector3(0.02, 0.045, -0.02),
      new THREE.Vector3(0.24, 0.03, -0.14),
    ]);
    return new THREE.TubeGeometry(curve, 16, 0.005, 6, false);
  }, []);

  return (
    <group>
      {/* Rich warm walnut desk surface */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[8.5, 0.2, 5.2]} />
        <meshStandardMaterial color="#241a14" roughness={0.78} metalness={0.08} />
      </mesh>

      {/* Dark leather desk blotter pad */}
      <mesh position={[0, 0.006, 0.1]} receiveShadow>
        <boxGeometry args={[4.4, 0.012, 2.5]} />
        <meshStandardMaterial color="#15171c" roughness={0.88} metalness={0.06} />
      </mesh>

      {/* Banker/Desk Lamp (top-left) */}
      <group position={[-1.95, 0.02, -0.85]} rotation={[0, 0.55, 0]}>
        <mesh castShadow position={[0, 0.03, 0]}>
          <cylinderGeometry args={[0.22, 0.25, 0.06, 24]} />
          <meshStandardMaterial color="#b4832c" roughness={0.35} metalness={0.8} />
        </mesh>
        <mesh castShadow position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.65, 12]} />
          <meshStandardMaterial color="#b4832c" roughness={0.35} metalness={0.8} />
        </mesh>
        <mesh castShadow position={[0.16, 0.66, 0]} rotation={[0, 0, -0.35]}>
          <coneGeometry args={[0.26, 0.24, 24, 1, true]} />
          <meshStandardMaterial
            color="#1b4332"
            roughness={0.4}
            metalness={0.2}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0.16, 0.6, 0]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color={lightsOn ? "#ffdf9e" : "#27272a"} />
        </mesh>
      </group>

      {/* 1. Manila Case Folder */}
      <group
        position={[-0.82, 0.03, 0.26]}
        rotation={[0, 0.16, 0]}
        scale={hoverScale("folder")}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered("folder");
        }}
        onPointerOut={() => setHovered(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject?.("folder");
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.026, 1.22]} />
          <meshStandardMaterial
            color={hovered === "folder" ? "#ebd8b3" : "#d4bd92"}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[-0.25, 0.002, -0.64]} castShadow>
          <boxGeometry args={[0.34, 0.022, 0.1]} />
          <meshStandardMaterial color="#cbb282" roughness={0.8} />
        </mesh>
        {/* Oxblood stamp bar */}
        <mesh position={[0.14, 0.016, -0.34]} rotation={[0, -0.08, 0]}>
          <boxGeometry args={[0.38, 0.005, 0.11]} />
          <meshStandardMaterial color="#9b3426" roughness={0.65} />
        </mesh>
        <mesh position={[0.04, 0.017, 0.05]}>
          <boxGeometry args={[0.84, 0.006, 1.08]} />
          <meshStandardMaterial color="#efe8d8" roughness={0.88} />
        </mesh>
      </group>

      {/* 2. Vintage Landline Phone */}
      <group
        position={[1.32, 0.08, -0.28]}
        rotation={[0, -0.35, 0]}
        scale={hoverScale("phone")}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered("phone");
        }}
        onPointerOut={() => setHovered(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject?.("phone");
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.56, 0.16, 0.64]} />
          <meshStandardMaterial
            color={hovered === "phone" ? "#2e2e36" : "#1c1c22"}
            roughness={0.42}
            metalness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.09, 0.08]} rotation={[-0.25, 0, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 0.03, 24]} />
          <meshStandardMaterial color="#d4d4d8" roughness={0.35} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.2, -0.12]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.055, 0.56, 8, 12]} />
          <meshStandardMaterial color="#25252b" roughness={0.38} metalness={0.28} />
        </mesh>
      </group>

      {/* 3. Polaroid Evidence Photo */}
      <group
        position={[0.26, 0.025, 0.58]}
        rotation={[0, -0.24, 0]}
        scale={hoverScale("photo")}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered("photo");
        }}
        onPointerOut={() => setHovered(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject?.("photo");
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.5, 0.012, 0.58]} />
          <meshStandardMaterial
            color={hovered === "photo" ? "#faf6ed" : "#eae4d7"}
            roughness={0.72}
          />
        </mesh>
        <mesh position={[0, 0.008, -0.04]}>
          <boxGeometry args={[0.42, 0.004, 0.4]} />
          <meshStandardMaterial color="#27211f" roughness={0.55} />
        </mesh>
      </group>

      {/* 4. Kallur Regional Map Sheet + Red Thread */}
      <group
        position={[0.42, 0.018, -0.45]}
        rotation={[0, 0.08, 0]}
        scale={hoverScale("map")}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered("map");
        }}
        onPointerOut={() => setHovered(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSelectObject?.("map");
        }}
      >
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.15, 0.01, 0.88]} />
          <meshStandardMaterial
            color={hovered === "map" ? "#e4dbc7" : "#d5cab2"}
            roughness={0.86}
          />
        </mesh>
        <mesh position={[-0.2, 0.02, 0.1]} castShadow>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.35} />
        </mesh>
        <mesh position={[0.24, 0.02, -0.14]} castShadow>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.35} />
        </mesh>
        <mesh geometry={threadGeo}>
          <meshStandardMaterial color="#b91c1c" roughness={0.6} />
        </mesh>
      </group>

      {/* Brass Magnifying Glass resting near Folder */}
      <group position={[-0.18, 0.03, 0.28]} rotation={[0, 0.72, 0]}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.14, 0.018, 10, 24]} />
          <meshStandardMaterial color="#c4943a" roughness={0.3} metalness={0.85} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.13, 24]} />
          <meshStandardMaterial
            color="#a5c4d4"
            transparent
            opacity={0.28}
            roughness={0.1}
            metalness={0.1}
          />
        </mesh>
        <mesh castShadow position={[0, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.022, 0.026, 0.3, 12]} />
          <meshStandardMaterial color="#3b2618" roughness={0.6} />
        </mesh>
      </group>

      {/* Brass Oil Lamp (Diya) */}
      <group position={[-1.45, 0.06, -0.22]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.14, 0.09, 0.08, 20]} />
          <meshStandardMaterial color="#c4943a" roughness={0.32} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshBasicMaterial color={lightsOn ? "#ffaa33" : "#27272a"} />
        </mesh>
        <pointLight
          ref={flameRef}
          position={[0, 0.18, 0]}
          color="#ff9922"
          distance={3.4}
          intensity={0}
        />
      </group>
    </group>
  );
}

export default function OpeningDesk3D({
  lightsOn,
  reducedMotion,
  onSelectObject,
}: OpeningDesk3DProps) {
  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.45, 3.35], fov: 42, near: 0.1, far: 30 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#0d0c0a"]} />
        <fog attach="fog" args={["#0d0c0a", 4.5, 11]} />
        <LampRig lightsOn={lightsOn} reducedMotion={reducedMotion} />
        <CameraParallax reducedMotion={reducedMotion} />
        <DeskProps
          lightsOn={lightsOn}
          reducedMotion={reducedMotion}
          onSelectObject={onSelectObject}
        />
      </Canvas>
    </div>
  );
}
