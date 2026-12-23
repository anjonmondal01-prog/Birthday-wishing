'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createBrushedSteelTexture, createPotMessageTexture } from '@/lib/textures';

/**
 * Generates a realistic LatheGeometry for a glazed ceramic dinner plate.
 */
function createPlateGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.14, 0.0),
    new THREE.Vector2(0.18, 0.008),
    new THREE.Vector2(0.24, 0.022),
    new THREE.Vector2(0.255, 0.03),
    new THREE.Vector2(0.26, 0.034),
    new THREE.Vector2(0.248, 0.037),
    new THREE.Vector2(0.22, 0.028),
    new THREE.Vector2(0.16, 0.014),
    new THREE.Vector2(0.0, 0.012),
  ];
  return new THREE.LatheGeometry(pts, 48);
}

/**
 * Generates a LatheGeometry for the stainless steel cooking pot (hollow inside!).
 */
function createPotBodyGeometry(): THREE.LatheGeometry {
  // Open at +Y (top), flat bottom at y = -0.105
  const pts = [
    new THREE.Vector2(0.0, -0.105),
    new THREE.Vector2(0.155, -0.105),
    new THREE.Vector2(0.165, -0.095),
    new THREE.Vector2(0.182, 0.085),
    new THREE.Vector2(0.195, 0.095), // flared lip
    new THREE.Vector2(0.198, 0.102),
    new THREE.Vector2(0.184, 0.102),
    new THREE.Vector2(0.174, 0.085),
    new THREE.Vector2(0.157, -0.092),
    new THREE.Vector2(0.0, -0.095),
  ];
  return new THREE.LatheGeometry(pts, 56);
}

export interface KitchenPropsHandles {
  potGroupRef: React.RefObject<THREE.Group | null>;
  upperPlateRef: React.RefObject<THREE.Mesh | null>;
  spoonGroupRef: React.RefObject<THREE.Group | null>;
}

interface KitchenPropsComponentProps extends KitchenPropsHandles {
  recipientName: string;
}

export function KitchenProps({
  potGroupRef,
  upperPlateRef,
  spoonGroupRef,
  recipientName,
}: KitchenPropsComponentProps) {
  const plateGeo = useMemo(() => createPlateGeometry(), []);
  const potGeo = useMemo(() => createPotBodyGeometry(), []);
  const brushedSteelTex = useMemo(() => createBrushedSteelTexture(), []);
  const potMessageTex = useMemo(
    () => createPotMessageTexture(recipientName),
    [recipientName]
  );

  return (
    <group name="kitchen-props">
      {/* Bottom White Ceramic Plate resting on the granite countertop */}
      <mesh
        name="bottom-plate"
        geometry={plateGeo}
        position={[0, 0.0, 0.36]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#f7f5f0"
          roughness={0.12}
          metalness={0.02}
          clearcoat={0.85}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Upper White Ceramic Plate (starts on pot rim, flips onto bottom plate) */}
      <mesh
        ref={upperPlateRef}
        name="upper-plate"
        geometry={plateGeo}
        position={[0, 0.65, 0.16]}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color="#f8f6f2"
          roughness={0.12}
          metalness={0.02}
          clearcoat={0.85}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Stainless Steel Cooking Pot */}
      <group ref={potGroupRef} name="cooking-pot" position={[0, 0.54, 0.16]}>
        <mesh geometry={potGeo} castShadow receiveShadow>
          <meshStandardMaterial
            map={brushedSteelTex}
            color="#d8dde2"
            metalness={0.92}
            roughness={0.22}
          />
        </mesh>

        {/* Interior Bottom Disc with "HAPPY BIRTHDAY, [NAME] 🎂" */}
        <mesh position={[0, -0.091, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.156, 48]} />
          <meshStandardMaterial
            map={potMessageTex}
            metalness={0.45}
            roughness={0.32}
          />
        </mesh>

        {/* Left Loop Handle */}
        <mesh position={[-0.185, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.036, 0.0065, 12, 24, Math.PI * 1.15]} />
          <meshStandardMaterial color="#cfd5dc" metalness={0.95} roughness={0.15} />
        </mesh>

        {/* Right Loop Handle */}
        <mesh position={[0.185, 0.045, 0]} rotation={[Math.PI / 2, Math.PI, 0]} castShadow>
          <torusGeometry args={[0.036, 0.0065, 12, 24, Math.PI * 1.15]} />
          <meshStandardMaterial color="#cfd5dc" metalness={0.95} roughness={0.15} />
        </mesh>
      </group>

      {/* Silver Spoon (hidden off-screen left until 00:03.6s, then stirs pot bottom) */}
      <group ref={spoonGroupRef} name="silver-spoon" position={[-0.7, 0.45, 0.25]} visible={false}>
        {/* Spoon Handle */}
        <mesh position={[0, 0.11, 0]} castShadow>
          <cylinderGeometry args={[0.006, 0.009, 0.22, 12]} />
          <meshStandardMaterial color="#e0e5ea" metalness={0.96} roughness={0.1} />
        </mesh>
        {/* Spoon Bowl */}
        <mesh position={[0, -0.015, 0]} scale={[0.72, 1.15, 0.35]} castShadow>
          <sphereGeometry args={[0.032, 20, 16]} />
          <meshStandardMaterial color="#e6ebf0" metalness={0.96} roughness={0.08} />
        </mesh>
      </group>
    </group>
  );
}
