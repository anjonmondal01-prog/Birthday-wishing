'use client';

import React, { useMemo } from 'react';
import { createGraniteTextures } from '@/lib/textures';

export function KitchenEnvironment() {
  const granite = useMemo(() => createGraniteTextures(), []);

  return (
    <group name="kitchen-environment">
      {/* Warm indoor kitchen lighting matching reference video */}
      <ambientLight intensity={0.45} color="#fff2df" />
      <directionalLight
        position={[1.4, 3.2, 2.2]}
        intensity={1.65}
        color="#fff4e2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
      />
      {/* Warm overhead kitchen ceiling bulb */}
      <pointLight position={[0.2, 2.4, 0.8]} intensity={3.2} distance={8} color="#ffe7c7" />
      {/* Soft cool-warm rim fill from left sink area */}
      <pointLight position={[-1.8, 1.3, 0.6]} intensity={1.4} distance={6} color="#f5ede3" />

      {/* Main Dark Speckled Granite Countertop */}
      <mesh position={[0, -0.05, 0.2]} receiveShadow>
        <boxGeometry args={[4.8, 0.1, 2.6]} />
        <meshStandardMaterial
          map={granite.map}
          roughnessMap={granite.roughnessMap}
          roughness={0.18}
          metalness={0.08}
        />
      </mesh>

      {/* Back Wall (warm cream/taupe kitchen wall) */}
      <mesh position={[0, 1.4, -1.65]} receiveShadow>
        <planeGeometry args={[7.5, 4.5]} />
        <meshStandardMaterial color="#3b3128" roughness={0.85} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, 2.95, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.5, 5.5]} />
        <meshStandardMaterial color="#58493b" roughness={0.9} />
      </mesh>

      {/* Left Wall */}
      <mesh position={[-2.6, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.5, 4.5]} />
        <meshStandardMaterial color="#5f4e3f" roughness={0.88} />
      </mesh>

      {/* Upper Left Cream/Beige Kitchen Cabinets (matching 00:00 - 00:15 left background) */}
      <group position={[-1.55, 1.78, -1.15]} rotation={[0, 0.08, 0]}>
        {/* Cabinet body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.65, 1.05, 0.55]} />
          <meshStandardMaterial color="#cbbba3" roughness={0.55} />
        </mesh>
        {/* Cabinet door seam */}
        <mesh position={[0.02, 0, 0.28]}>
          <boxGeometry args={[0.015, 0.98, 0.01]} />
          <meshStandardMaterial color="#7d6e5c" roughness={0.7} />
        </mesh>
        {/* Cabinet handles */}
        <mesh position={[-0.08, -0.25, 0.3]}>
          <boxGeometry args={[0.02, 0.16, 0.025]} />
          <meshStandardMaterial color="#9ea3a8" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.12, -0.25, 0.3]}>
          <boxGeometry args={[0.02, 0.16, 0.025]} />
          <meshStandardMaterial color="#9ea3a8" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Under-cabinet warm LED strip glow */}
        <mesh position={[0, -0.53, 0.1]}>
          <boxGeometry args={[1.4, 0.02, 0.08]} />
          <meshBasicMaterial color="#ffebd0" />
        </mesh>
      </group>

      {/* Dark Wood Soffit above Cabinets */}
      <mesh position={[-1.55, 2.55, -1.1]} rotation={[0, 0.08, 0]}>
        <boxGeometry args={[1.75, 0.45, 0.62]} />
        <meshStandardMaterial color="#4a3728" roughness={0.75} />
      </mesh>

      {/* Left Background Stainless Espresso Machine / Faucet & Sink Silhouette */}
      <group position={[-1.38, 0.28, -0.78]}>
        {/* Stainless machine body */}
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.48, 0.34]} />
          <meshStandardMaterial color="#a6acb2" metalness={0.85} roughness={0.24} />
        </mesh>
        {/* Chrome group head / spout */}
        <mesh position={[0.14, 0.04, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.045, 0.12, 20]} />
          <meshStandardMaterial color="#cfd5db" metalness={0.95} roughness={0.12} />
        </mesh>
        {/* Portafilter handle */}
        <mesh position={[0.24, -0.02, 0.22]} rotation={[0, 0.3, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.018, 0.18, 12]} />
          <meshStandardMaterial color="#1d1d1f" roughness={0.5} />
        </mesh>
        {/* Top cup warmer rail */}
        <mesh position={[0, 0.26, 0]}>
          <boxGeometry args={[0.34, 0.03, 0.3]} />
          <meshStandardMaterial color="#d2d7dc" metalness={0.9} roughness={0.15} />
        </mesh>
      </group>

      {/* Stainless sink rim on left counter */}
      <mesh position={[-1.25, 0.005, 0.05]}>
        <boxGeometry args={[0.65, 0.012, 0.55]} />
        <meshStandardMaterial color="#b4bac0" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Right Background Dark Charcoal/Black Refrigerator (matching 00:00 - 00:15 right side) */}
      <group position={[1.45, 1.05, -1.1]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.15, 2.3, 0.85]} />
          <meshStandardMaterial color="#131417" metalness={0.35} roughness={0.28} />
        </mesh>
        {/* Fridge vertical door gap */}
        <mesh position={[-0.22, 0, 0.43]}>
          <boxGeometry args={[0.015, 2.25, 0.01]} />
          <meshStandardMaterial color="#070708" />
        </mesh>
        {/* Subtle metallic fridge handle */}
        <mesh position={[-0.14, 0.2, 0.45]}>
          <boxGeometry args={[0.025, 0.72, 0.03]} />
          <meshStandardMaterial color="#555a60" metalness={0.85} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
