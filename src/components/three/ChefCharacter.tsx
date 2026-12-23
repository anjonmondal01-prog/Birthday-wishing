'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';

export interface ChefCharacterRig {
  root: React.RefObject<THREE.Group | null>;
  bodyGroup: React.RefObject<THREE.Group | null>;
  headGroup: React.RefObject<THREE.Group | null>;
  hatGroup: React.RefObject<THREE.Group | null>;
  leftArmGroup: React.RefObject<THREE.Group | null>;
  leftForearmGroup: React.RefObject<THREE.Group | null>;
  rightArmGroup: React.RefObject<THREE.Group | null>;
  rightForearmGroup: React.RefObject<THREE.Group | null>;
  leftBrow: React.RefObject<THREE.Mesh | null>;
  rightBrow: React.RefObject<THREE.Mesh | null>;
  leftEyeGroup: React.RefObject<THREE.Group | null>;
  rightEyeGroup: React.RefObject<THREE.Group | null>;
  leftUpperLid: React.RefObject<THREE.Mesh | null>;
  rightUpperLid: React.RefObject<THREE.Mesh | null>;
  leftLowerLid: React.RefObject<THREE.Mesh | null>;
  rightLowerLid: React.RefObject<THREE.Mesh | null>;
  mouthNeutral: React.RefObject<THREE.Mesh | null>;
  mouthFrown: React.RefObject<THREE.Mesh | null>;
  mouthOoh: React.RefObject<THREE.Mesh | null>;
  mouthHappyOpen: React.RefObject<THREE.Group | null>;
  mouthSweetSmile: React.RefObject<THREE.Mesh | null>;
  leftBlush: React.RefObject<THREE.Mesh | null>;
  rightBlush: React.RefObject<THREE.Mesh | null>;
}

interface ChefCharacterProps {
  rig: ChefCharacterRig;
  showHat?: boolean;
}

export function ChefCharacter({ rig, showHat = true }: ChefCharacterProps) {
  const skinMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f5c642',
        roughness: 0.62,
        metalness: 0.0,
        sheen: 0.4,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color('#fff0b3'),
      }),
    []
  );

  const bellyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fbf0c6',
        roughness: 0.68,
        metalness: 0.0,
        sheen: 0.25,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    []
  );

  const clawMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6b4326',
        roughness: 0.45,
        metalness: 0.05,
      }),
    []
  );

  const hatMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f7f8fa',
        roughness: 0.72,
        metalness: 0.0,
        sheen: 0.3,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    []
  );

  // Pleat positions around the puffy chef hat crown
  const hatPuffs = useMemo(() => {
    const puffs: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [
      { pos: [0, 0.24, 0], scale: [0.22, 0.16, 0.22] },
    ];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      puffs.push({
        pos: [Math.cos(a) * 0.145, 0.21, Math.sin(a) * 0.145],
        scale: [0.13, 0.135, 0.13],
      });
    }
    return puffs;
  }, []);

  return (
    <group ref={rig.root} name="chef-character" position={[0, 0.05, -0.34]}>
      {/* Torso / Body Group */}
      <group ref={rig.bodyGroup} position={[0, 0.38, 0]}>
        {/* Plump pear-shaped lower torso */}
        <mesh position={[0, 0.0, 0]} scale={[1.02, 1.18, 0.94]} material={skinMat} castShadow receiveShadow>
          <sphereGeometry args={[0.31, 48, 36]} />
        </mesh>

        {/* Cream Oval Belly Patch */}
        <mesh position={[0, -0.02, 0.215]} scale={[0.72, 0.9, 0.42]} material={bellyMat} receiveShadow>
          <sphereGeometry args={[0.24, 36, 28]} />
        </mesh>

        {/* Cute Chubby Tail in Back */}
        <mesh
          position={[0, -0.18, -0.26]}
          rotation={[0.5, 0, 0]}
          scale={[0.55, 0.55, 1.1]}
          material={skinMat}
        >
          <coneGeometry args={[0.16, 0.32, 24]} />
        </mesh>

        {/* Head Group (pivots from neck) */}
        <group ref={rig.headGroup} position={[0, 0.34, 0.02]}>
          {/* Main Chubby Head */}
          <mesh position={[0, 0.14, 0]} scale={[1.04, 1.0, 0.98]} material={skinMat} castShadow receiveShadow>
            <sphereGeometry args={[0.275, 48, 40]} />
          </mesh>
          {/* Soft Chubby Cheeks */}
          <mesh position={[-0.14, 0.06, 0.15]} scale={[0.85, 0.72, 0.75]} material={skinMat}>
            <sphereGeometry args={[0.14, 28, 24]} />
          </mesh>
          <mesh position={[0.14, 0.06, 0.15]} scale={[0.85, 0.72, 0.75]} material={skinMat}>
            <sphereGeometry args={[0.14, 28, 24]} />
          </mesh>

          {/* Subtle Snout / Nose Bridge */}
          <mesh position={[0, 0.09, 0.22]} scale={[1.0, 0.72, 0.75]} material={skinMat}>
            <sphereGeometry args={[0.095, 24, 20]} />
          </mesh>
          {/* Tiny Nostrils */}
          <mesh position={[-0.022, 0.095, 0.292]}>
            <sphereGeometry args={[0.005, 10, 10]} />
            <meshStandardMaterial color="#b98924" roughness={0.7} />
          </mesh>
          <mesh position={[0.022, 0.095, 0.292]}>
            <sphereGeometry args={[0.005, 10, 10]} />
            <meshStandardMaterial color="#b98924" roughness={0.7} />
          </mesh>

          {/* Rosy Blush Cheeks */}
          <mesh
            ref={rig.leftBlush}
            position={[-0.165, 0.05, 0.225]}
            rotation={[0, -0.42, 0]}
            scale={[1.2, 0.75, 0.2]}
          >
            <sphereGeometry args={[0.042, 16, 16]} />
            <meshBasicMaterial color="#ff7f75" transparent opacity={0.18} />
          </mesh>
          <mesh
            ref={rig.rightBlush}
            position={[0.165, 0.05, 0.225]}
            rotation={[0, 0.42, 0]}
            scale={[1.2, 0.75, 0.2]}
          >
            <sphereGeometry args={[0.042, 16, 16]} />
            <meshBasicMaterial color="#ff7f75" transparent opacity={0.18} />
          </mesh>

          {/* LEFT EYE (viewer's left, character's right) */}
          <group ref={rig.leftEyeGroup} position={[-0.098, 0.165, 0.225]} rotation={[0, -0.2, 0]}>
            {/* Sclera */}
            <mesh scale={[0.92, 1.08, 0.65]}>
              <sphereGeometry args={[0.056, 28, 24]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1.0} />
            </mesh>
            {/* Emerald Green Iris Ring */}
            <mesh position={[0, 0, 0.024]} scale={[0.92, 1.06, 0.55]}>
              <sphereGeometry args={[0.041, 24, 20]} />
              <meshStandardMaterial color="#234d28" roughness={0.2} />
            </mesh>
            {/* Jet-Black Pupil */}
            <mesh position={[0, 0, 0.031]} scale={[0.9, 1.04, 0.48]}>
              <sphereGeometry args={[0.034, 24, 20]} />
              <meshPhysicalMaterial color="#0b0c0e" roughness={0.05} clearcoat={1.0} />
            </mesh>
            {/* Specular Catchlights */}
            <mesh position={[0.014, 0.018, 0.046]}>
              <sphereGeometry args={[0.0095, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.012, -0.014, 0.044]}>
              <sphereGeometry args={[0.0045, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            {/* Upper Eyelid */}
            <mesh
              ref={rig.leftUpperLid}
              position={[0, 0.012, 0.006]}
              rotation={[-0.45, 0, 0]}
              scale={[1.05, 1.15, 0.8]}
              material={skinMat}
            >
              <sphereGeometry args={[0.058, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            </mesh>
            {/* Lower Eyelid */}
            <mesh
              ref={rig.leftLowerLid}
              position={[0, -0.015, 0.006]}
              rotation={[Math.PI + 0.55, 0, 0]}
              scale={[1.05, 1.15, 0.8]}
              material={skinMat}
            >
              <sphereGeometry args={[0.057, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
            </mesh>
          </group>

          {/* RIGHT EYE (viewer's right, character's left) */}
          <group ref={rig.rightEyeGroup} position={[0.098, 0.165, 0.225]} rotation={[0, 0.2, 0]}>
            <mesh scale={[0.92, 1.08, 0.65]}>
              <sphereGeometry args={[0.056, 28, 24]} />
              <meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0, 0.024]} scale={[0.92, 1.06, 0.55]}>
              <sphereGeometry args={[0.041, 24, 20]} />
              <meshStandardMaterial color="#234d28" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.031]} scale={[0.9, 1.04, 0.48]}>
              <sphereGeometry args={[0.034, 24, 20]} />
              <meshPhysicalMaterial color="#0b0c0e" roughness={0.05} clearcoat={1.0} />
            </mesh>
            <mesh position={[0.014, 0.018, 0.046]}>
              <sphereGeometry args={[0.0095, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.012, -0.014, 0.044]}>
              <sphereGeometry args={[0.0045, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh
              ref={rig.rightUpperLid}
              position={[0, 0.012, 0.006]}
              rotation={[-0.45, 0, 0]}
              scale={[1.05, 1.15, 0.8]}
              material={skinMat}
            >
              <sphereGeometry args={[0.058, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            </mesh>
            <mesh
              ref={rig.rightLowerLid}
              position={[0, -0.015, 0.006]}
              rotation={[Math.PI + 0.55, 0, 0]}
              scale={[1.05, 1.15, 0.8]}
              material={skinMat}
            >
              <sphereGeometry args={[0.057, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
            </mesh>
          </group>

          {/* Eyebrows */}
          <mesh
            ref={rig.leftBrow}
            position={[-0.105, 0.245, 0.228]}
            rotation={[0, -0.2, 0.08]}
            scale={[1.8, 0.52, 0.65]}
          >
            <capsuleGeometry args={[0.013, 0.036, 8, 12]} />
            <meshStandardMaterial color="#dfa622" roughness={0.55} />
          </mesh>
          <mesh
            ref={rig.rightBrow}
            position={[0.105, 0.245, 0.228]}
            rotation={[0, 0.2, -0.08]}
            scale={[1.8, 0.52, 0.65]}
          >
            <capsuleGeometry args={[0.013, 0.036, 8, 12]} />
            <meshStandardMaterial color="#dfa622" roughness={0.55} />
          </mesh>

          {/* MOUTH STATES (toggled cleanly by timeline) */}
          {/* 1. Neutral tiny line */}
          <mesh
            ref={rig.mouthNeutral}
            position={[0, 0.025, 0.262]}
            rotation={[0, 0, Math.PI / 2]}
            visible={true}
          >
            <capsuleGeometry args={[0.004, 0.028, 6, 10]} />
            <meshStandardMaterial color="#8f5b1e" roughness={0.6} />
          </mesh>

          {/* 2. Serious Frown (00:00.8 - 00:06.6) */}
          <mesh
            ref={rig.mouthFrown}
            position={[0, 0.015, 0.26]}
            rotation={[0, 0, 0.15]}
            visible={false}
          >
            <torusGeometry args={[0.03, 0.0045, 10, 20, Math.PI * 0.85]} />
            <meshStandardMaterial color="#8c581c" roughness={0.6} />
          </mesh>

          {/* 3. Amazed "O" Mouth (00:06.7 - 00:07.2) */}
          <mesh ref={rig.mouthOoh} position={[0, 0.02, 0.26]} scale={[0.85, 1.15, 0.7]} visible={false}>
            <sphereGeometry args={[0.022, 20, 16]} />
            <meshStandardMaterial color="#3c1518" roughness={0.35} />
          </mesh>

          {/* 4. Big Joyful Open Smile (00:07.4 - 00:15.8) */}
          <group ref={rig.mouthHappyOpen} position={[0, 0.022, 0.25]} visible={false}>
            {/* Dark mouth cavity */}
            <mesh scale={[1.45, 0.95, 0.55]}>
              <sphereGeometry args={[0.048, 24, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
              <meshStandardMaterial color="#421318" roughness={0.4} />
            </mesh>
            {/* Cute pink tongue */}
            <mesh position={[0, -0.024, 0.014]} scale={[1.15, 0.55, 0.8]}>
              <sphereGeometry args={[0.032, 18, 14]} />
              <meshStandardMaterial color="#e06c75" roughness={0.45} />
            </mesh>
          </group>

          {/* 5. Sweet Closed-Mouth Smile (00:16.0 - 00:19.3) */}
          <mesh
            ref={rig.mouthSweetSmile}
            position={[0, 0.028, 0.262]}
            rotation={[0, 0, Math.PI + 0.15]}
            visible={false}
          >
            <torusGeometry args={[0.032, 0.0048, 10, 20, Math.PI * 0.85]} />
            <meshStandardMaterial color="#8c581c" roughness={0.6} />
          </mesh>

          {/* CHEF'S HAT (Toque Blanche) */}
          <group ref={rig.hatGroup} position={[0, 0.34, -0.01]} visible={showHat}>
            {/* Pleated cylindrical headband */}
            <mesh position={[0, 0.08, 0]} material={hatMat} castShadow>
              <cylinderGeometry args={[0.175, 0.16, 0.16, 36]} />
            </mesh>
            {/* Subtle headband trim */}
            <mesh position={[0, 0.015, 0]} rotation={[Math.PI / 2, 0, 0]} material={hatMat}>
              <torusGeometry args={[0.16, 0.014, 12, 36]} />
            </mesh>
            {/* Puffy pleated crown */}
            {hatPuffs.map((p, idx) => (
              <mesh key={idx} position={p.pos} scale={p.scale} material={hatMat} castShadow>
                <sphereGeometry args={[1, 24, 20]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* LEFT ARM (viewer's left, character's right) */}
        <group ref={rig.leftArmGroup} position={[-0.25, 0.18, 0.04]}>
          {/* Upper arm */}
          <mesh position={[0, -0.09, 0]} material={skinMat} castShadow>
            <capsuleGeometry args={[0.068, 0.15, 12, 20]} />
          </mesh>
          {/* Forearm & Hand */}
          <group ref={rig.leftForearmGroup} position={[0, -0.18, 0]}>
            <mesh position={[0, -0.08, 0.02]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.064, 0.13, 12, 20]} />
            </mesh>
            {/* Rounded Paw */}
            <mesh position={[0, -0.16, 0.03]} scale={[1.05, 0.9, 1.05]} material={skinMat} castShadow>
              <sphereGeometry args={[0.068, 20, 16]} />
            </mesh>
            {/* 3 Small Brown Claws */}
            {[-0.026, 0, 0.026].map((cx, i) => (
              <mesh
                key={i}
                position={[cx, -0.215, 0.045]}
                rotation={[Math.PI * 0.85, 0, 0]}
                material={clawMat}
              >
                <coneGeometry args={[0.012, 0.032, 10]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* RIGHT ARM (viewer's right, character's left) */}
        <group ref={rig.rightArmGroup} position={[0.25, 0.18, 0.04]}>
          <mesh position={[0, -0.09, 0]} material={skinMat} castShadow>
            <capsuleGeometry args={[0.068, 0.15, 12, 20]} />
          </mesh>
          <group ref={rig.rightForearmGroup} position={[0, -0.18, 0]}>
            <mesh position={[0, -0.08, 0.02]} material={skinMat} castShadow>
              <capsuleGeometry args={[0.064, 0.13, 12, 20]} />
            </mesh>
            <mesh position={[0, -0.16, 0.03]} scale={[1.05, 0.9, 1.05]} material={skinMat} castShadow>
              <sphereGeometry args={[0.068, 20, 16]} />
            </mesh>
            {[-0.026, 0, 0.026].map((cx, i) => (
              <mesh
                key={i}
                position={[cx, -0.215, 0.045]}
                rotation={[Math.PI * 0.85, 0, 0]}
                material={clawMat}
              >
                <coneGeometry args={[0.012, 0.032, 10]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
