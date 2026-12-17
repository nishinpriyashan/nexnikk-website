"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const techNodePositions: Array<[number, number, number]> = [
  [2.05, 0.5, 0.4],
  [-2.05, -0.4, 0.5],
  [0.4, 2.0, -0.5],
  [-0.5, -2.0, 0.4],
  [1.5, -1.2, 1.0],
  [-1.4, 1.2, 1.1],
  [0.2, 0.6, -2.0],
  [-0.2, -0.7, 2.0],
];

function OrbitingGlobe({ isMobile }: { isMobile: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const phaseRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    phaseRef.current += dt;
    groupRef.current.rotation.y += dt * 0.22;
    groupRef.current.rotation.x = Math.sin(phaseRef.current * 0.35) * 0.14;
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <icosahedronGeometry args={[1.35, isMobile ? 1 : 2]} />
        <meshStandardMaterial
          color="#2563eb"
          emissive="#4f46e5"
          emissiveIntensity={0.38}
          wireframe
          transparent
          opacity={0.48}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.95, 24, 24]} />
        <meshStandardMaterial
          color="#050918"
          emissive="#0ea5e9"
          emissiveIntensity={0.22}
          roughness={0.35}
          metalness={0.7}
        />
      </mesh>
      {/* Equatorial orbital ring */}
      <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
        <torusGeometry args={[2.0, 0.018, 12, 72]} />
        <meshBasicMaterial color="#22d3ee" transparent opacity={0.4} />
      </mesh>
      {techNodePositions.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.085, 12, 12]} />
          <meshBasicMaterial color={idx % 2 === 0 ? "#22d3ee" : "#a78bfa"} />
        </mesh>
      ))}
    </group>
  );
}

export default function TechOrbitCanvas({ isMobile }: { isMobile: boolean }) {
  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0, 5.4], fov: 45 }}
      gl={{ antialias: !isMobile, alpha: true }}
      className="h-full w-full"
    >
      <ambientLight intensity={0.8} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#22d3ee" />
      <pointLight position={[-5, -4, -3]} intensity={1.2} color="#7c3aed" />
      <OrbitingGlobe isMobile={isMobile} />
      <Sparkles
        count={isMobile ? 20 : 40}
        scale={[5, 4, 4]}
        size={1.8}
        speed={0.3}
        color="#38bdf8"
      />
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
    </Canvas>
  );
}
