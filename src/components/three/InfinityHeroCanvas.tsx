"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

export interface TouchOffset {
  x: number;
  y: number;
  active: boolean;
}

export interface OrbitTileDef {
  id: string;
  label: string;
  ring: "A" | "B";
  baseAngle: number;
}

function ParallaxParticles({
  isMobile,
  touchRef,
}: {
  isMobile: boolean;
  touchRef: React.MutableRefObject<TouchOffset>;
}) {
  const farRef = useRef<THREE.Points>(null);
  const nearRef = useRef<THREE.Points>(null);

  const { farGeo, nearGeo } = useMemo(() => {
    const createLayer = (count: number, spreadX: number, spreadY: number, zMin: number, zMax: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        // Deterministic pseudo-random distribution so render is pure
        const s1 = Math.sin(i * 12.9898 + count) * 43758.5453;
        const s2 = Math.sin(i * 78.233 + count) * 43758.5453;
        const s3 = Math.sin(i * 39.425 + count) * 43758.5453;
        const r1 = s1 - Math.floor(s1);
        const r2 = s2 - Math.floor(s2);
        const r3 = s3 - Math.floor(s3);
        positions[i * 3] = (r1 - 0.5) * spreadX;
        positions[i * 3 + 1] = (r2 - 0.5) * spreadY;
        positions[i * 3 + 2] = zMin + r3 * (zMax - zMin);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      return g;
    };

    return {
      farGeo: createLayer(isMobile ? 35 : 85, 11, 7, -4.5, -1.5),
      nearGeo: createLayer(isMobile ? 16 : 38, 8.5, 5.5, -0.5, 2.2),
    };
  }, [isMobile]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const ix = touchRef.current.active ? touchRef.current.x : state.pointer.x;
    const iy = touchRef.current.active ? touchRef.current.y : state.pointer.y;

    if (farRef.current) {
      farRef.current.position.x = THREE.MathUtils.lerp(farRef.current.position.x, -ix * 0.18, Math.min(1, dt * 3));
      farRef.current.position.y = THREE.MathUtils.lerp(farRef.current.position.y, -iy * 0.12, Math.min(1, dt * 3));
    }
    if (nearRef.current) {
      nearRef.current.position.x = THREE.MathUtils.lerp(nearRef.current.position.x, -ix * 0.45, Math.min(1, dt * 3));
      nearRef.current.position.y = THREE.MathUtils.lerp(nearRef.current.position.y, -iy * 0.3, Math.min(1, dt * 3));
    }
  });

  return (
    <>
      <points ref={farRef} geometry={farGeo}>
        <pointsMaterial color="#60a5fa" size={isMobile ? 0.035 : 0.04} transparent opacity={0.55} sizeAttenuation />
      </points>
      <points ref={nearRef} geometry={nearGeo}>
        <pointsMaterial color="#22d3ee" size={isMobile ? 0.06 : 0.075} transparent opacity={0.8} sizeAttenuation />
      </points>
    </>
  );
}

function PerspectiveFloor({ isMobile }: { isMobile: boolean }) {
  return (
    <group position={[0, -1.68, 0]}>
      <gridHelper
        args={[14, isMobile ? 16 : 26, "#1e3a8a", "#0f172a"]}
        position={[0, 0, 0]}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[3.4, 32]} />
        <meshBasicMaterial color="#1d4ed8" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
}

export interface OrbitTileProjection {
  x: number;
  y: number;
  scale: number;
  zIndex: number;
}

function UniverseCore({
  isMobile,
  touchRef,
  orbitTiles,
  onOrbitFrame,
  pausedRef,
  activeTileId,
}: {
  isMobile: boolean;
  touchRef: React.MutableRefObject<TouchOffset>;
  orbitTiles: OrbitTileDef[];
  onOrbitFrame: (positions: Record<string, OrbitTileProjection>) => void;
  pausedRef: React.MutableRefObject<boolean>;
  activeTileId: string | null;
}) {
  const { camera } = useThree();
  const infinityRef = useRef<THREE.Group>(null);
  const pulse1Ref = useRef<THREE.Mesh>(null);
  const pulse2Ref = useRef<THREE.Mesh>(null);
  const pulse3Ref = useRef<THREE.Mesh>(null);

  const rotPhaseRef = useRef(0);
  const pulsePhaseRef = useRef(0);
  const orbitPhaseRef = useRef(0);

  const { tubeGeo, glowGeo, curve, ringAGeo, ringBGeo } = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const segments = isMobile ? 72 : 140;
    for (let i = 0; i < segments; i++) {
      const t = (i / segments) * Math.PI * 2;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      // Scaled to span ~80% of the panel width
      const x = (2.42 * Math.cos(t)) / denom;
      const y = (1.28 * Math.sin(t) * Math.cos(t)) / denom;
      const z = 0.28 * Math.sin(t);
      points.push(new THREE.Vector3(x, y, z));
    }

    const c = new THREE.CatmullRomCurve3(points, true);
    const tubularSegs = isMobile ? 84 : 168;
    const radialSegs = isMobile ? 14 : 28;
    const geo = new THREE.TubeGeometry(c, tubularSegs, 0.165, radialSegs, true);

    // Blue -> Violet -> Cyan -> Blue gradient
    const posAttr = geo.attributes.position;
    const colors = new Float32Array(posAttr.count * 3);
    const cBlue = new THREE.Color("#2563eb");
    const cViolet = new THREE.Color("#8b5cf6");
    const cCyan = new THREE.Color("#22d3ee");
    const temp = new THREE.Color();

    const ringVerts = radialSegs + 1;
    for (let i = 0; i < posAttr.count; i++) {
      const segIdx = Math.floor(i / ringVerts);
      const u = (segIdx / tubularSegs) % 1;
      if (u < 0.33) {
        temp.copy(cBlue).lerp(cViolet, u / 0.33);
      } else if (u < 0.66) {
        temp.copy(cViolet).lerp(cCyan, (u - 0.33) / 0.33);
      } else {
        temp.copy(cCyan).lerp(cBlue, (u - 0.66) / 0.34);
      }
      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const outerGlow = new THREE.TubeGeometry(c, isMobile ? 44 : 88, 0.23, 12, true);
    const rA = new THREE.TorusGeometry(2.05, 0.011, 8, isMobile ? 72 : 120);
    const rB = new THREE.TorusGeometry(1.92, 0.011, 8, isMobile ? 72 : 120);

    return { tubeGeo: geo, glowGeo: outerGlow, curve: c, ringAGeo: rA, ringBGeo: rB };
  }, [isMobile]);

  const eulerA = useMemo(() => new THREE.Euler(0.68, 0.12, 0.16), []);
  const eulerB = useMemo(() => new THREE.Euler(-0.65, -0.14, -0.18), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    // Clamp delta to prevent speed-up bursts after minimizing/backgrounding tab
    const dt = Math.min(delta, 0.05);

    rotPhaseRef.current += dt * 0.16;
    pulsePhaseRef.current = (pulsePhaseRef.current + dt * 0.18) % 1;
    if (!pausedRef.current) {
      orbitPhaseRef.current += dt * 0.26;
    }

    const ix = touchRef.current.active ? touchRef.current.x : state.pointer.x;
    const iy = touchRef.current.active ? touchRef.current.y : state.pointer.y;

    if (infinityRef.current) {
      const targetX = iy * 0.28;
      const targetY = ix * 0.42 + Math.sin(rotPhaseRef.current) * 0.35;
      const lerpAmt = Math.min(1, dt * 3);
      infinityRef.current.rotation.x = THREE.MathUtils.lerp(infinityRef.current.rotation.x, targetX, lerpAmt);
      infinityRef.current.rotation.y = THREE.MathUtils.lerp(infinityRef.current.rotation.y, targetY, lerpAmt);
      infinityRef.current.position.y = Math.sin(rotPhaseRef.current * 1.8) * 0.06;
    }

    // Continuous light pulses traveling along the infinity curve
    const pulses = [
      { ref: pulse1Ref, offset: 0 },
      { ref: pulse2Ref, offset: 0.33 },
      { ref: pulse3Ref, offset: 0.66 },
    ];
    for (const p of pulses) {
      if (p.ref.current) {
        const u = (pulsePhaseRef.current + p.offset) % 1;
        p.ref.current.position.copy(curve.getPointAt(u));
      }
    }

    // Project 3D orbit tile positions onto 2D panel coordinates
    const projected: Record<string, OrbitTileProjection> = {};
    for (const tile of orbitTiles) {
      const radius = tile.ring === "A" ? 2.05 : 1.92;
      // Uniform angular velocity keeps evenly staggered tiles from ever colliding
      const angle = tile.baseAngle + orbitPhaseRef.current;

      tmpVec.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      tmpVec.applyEuler(tile.ring === "A" ? eulerA : eulerB);

      // Keep depth before camera projection
      const depth = tmpVec.z;
      tmpVec.project(camera);

      // Convert NDC [-1, 1] -> [0%, 100%] clamped safely inside window
      const rawX = (tmpVec.x * 0.5 + 0.5) * 100;
      const rawY = (-tmpVec.y * 0.5 + 0.5) * 100;
      const clampedX = Math.max(14, Math.min(86, rawX));
      const clampedY = Math.max(14, Math.min(77, rawY));

      const isSelected = activeTileId === tile.id;
      const depthScale = isSelected ? 1.12 : 0.9 + Math.max(-0.1, Math.min(0.14, depth * 0.06));
      const zIdx = isSelected ? 30 : Math.round(15 + depth * 4);

      projected[tile.id] = {
        x: clampedX,
        y: clampedY,
        scale: depthScale,
        zIndex: zIdx,
      };
    }
    onOrbitFrame(projected);
  });

  return (
    <>
      <group ref={infinityRef}>
        <mesh geometry={tubeGeo}>
          <meshPhysicalMaterial
            vertexColors
            metalness={0.42}
            roughness={0.11}
            clearcoat={1}
            clearcoatRoughness={0.07}
            iridescence={0.45}
            iridescenceIOR={1.32}
            reflectivity={1}
            emissive="#1e1b4b"
            emissiveIntensity={0.3}
          />
        </mesh>

        {!isMobile && (
          <mesh geometry={glowGeo}>
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.1} depthWrite={false} />
          </mesh>
        )}

        {/* Light pulses traveling along the loop */}
        <mesh ref={pulse1Ref}>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshBasicMaterial color="#67e8f9" />
        </mesh>
        <mesh ref={pulse2Ref}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshBasicMaterial color="#c4b5fd" />
        </mesh>
        <mesh ref={pulse3Ref}>
          <sphereGeometry args={[0.09, 12, 12]} />
          <meshBasicMaterial color="#60a5fa" />
        </mesh>
      </group>

      {/* Two thin tilted orbit rings */}
      <mesh geometry={ringAGeo} rotation={eulerA}>
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.28} />
      </mesh>
      <mesh geometry={ringBGeo} rotation={eulerB}>
        <meshBasicMaterial color="#8b5cf6" transparent opacity={0.28} />
      </mesh>
    </>
  );
}

export default function InfinityHeroCanvas({
  isMobile,
  isActive,
  touchRef,
  orbitTiles,
  onOrbitFrame,
  pausedRef,
  activeTileId,
}: {
  isMobile: boolean;
  isActive: boolean;
  touchRef: React.MutableRefObject<TouchOffset>;
  orbitTiles: OrbitTileDef[];
  onOrbitFrame: (positions: Record<string, OrbitTileProjection>) => void;
  pausedRef: React.MutableRefObject<boolean>;
  activeTileId: string | null;
}) {
  return (
    <Canvas
      frameloop={isActive ? "always" : "never"}
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.1, isMobile ? 6.4 : 5.25], fov: 44 }}
      gl={{ antialias: !isMobile, alpha: true, powerPreference: "high-performance" }}
      className="h-full w-full touch-pan-y"
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 5, 4]} intensity={1.7} color="#e0f2fe" />
      <pointLight position={[4, 3, 3]} intensity={2.3} color="#22d3ee" />
      <pointLight position={[-4, -3, 2]} intensity={1.9} color="#8b5cf6" />
      <pointLight position={[0, 3, -3]} intensity={1.4} color="#3b82f6" />

      {!isMobile && (
        <Environment resolution={64}>
          <Lightformer form="ring" intensity={2.2} color="#22d3ee" position={[0, 4, 3]} scale={5} />
          <Lightformer form="rect" intensity={2} color="#8b5cf6" position={[-4, -2, 3]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={1.8} color="#3b82f6" position={[4, 0, -3]} scale={[5, 4, 1]} />
        </Environment>
      )}

      <PerspectiveFloor isMobile={isMobile} />
      <ParallaxParticles isMobile={isMobile} touchRef={touchRef} />
      <UniverseCore
        isMobile={isMobile}
        touchRef={touchRef}
        orbitTiles={orbitTiles}
        onOrbitFrame={onOrbitFrame}
        pausedRef={pausedRef}
        activeTileId={activeTileId}
      />
    </Canvas>
  );
}
