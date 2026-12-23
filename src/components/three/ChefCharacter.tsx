'use client';

import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  createDinoSkinTextures,
  createFabricTexture,
  createIrisTexture,
} from '@/lib/textures';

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
  const skinTextures = useMemo(() => createDinoSkinTextures(), []);
  const irisTexture = useMemo(() => createIrisTexture(), []);
  const fabricBump = useMemo(() => createFabricTexture(), []);

  const skinMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: skinTextures.map,
        bumpMap: skinTextures.bumpMap,
        bumpScale: 0.0045,
        roughnessMap: skinTextures.roughnessMap,
        roughness: 0.56,
        metalness: 0.0,
        sheen: 0.55,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#ffe8a3'),
        clearcoat: 0.08,
        clearcoatRoughness: 0.45,
      }),
    [skinTextures]
  );

  const crestMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#df8b22',
        bumpMap: skinTextures.bumpMap,
        bumpScale: 0.003,
        roughness: 0.48,
        sheen: 0.35,
        sheenColor: new THREE.Color('#ffd080'),
      }),
    [skinTextures]
  );

  const bellyMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#fcf2cc',
        bumpMap: skinTextures.bumpMap,
        bumpScale: 0.0025,
        roughness: 0.64,
        metalness: 0.0,
        sheen: 0.3,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    [skinTextures]
  );

  const clawMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#5a361d',
        roughness: 0.24,
        metalness: 0.05,
        clearcoat: 0.55,
        clearcoatRoughness: 0.2,
      }),
    []
  );

  const hatMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f8f9fb',
        bumpMap: fabricBump,
        bumpScale: 0.0035,
        roughness: 0.78,
        metalness: 0.0,
        sheen: 0.4,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    [fabricBump]
  );

  const jacketMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#f3f4f6',
        bumpMap: fabricBump,
        bumpScale: 0.004,
        roughness: 0.76,
        metalness: 0.0,
        sheen: 0.35,
        sheenRoughness: 0.65,
        sheenColor: new THREE.Color('#ffffff'),
      }),
    [fabricBump]
  );

  const neckerchiefMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b9382c',
        bumpMap: fabricBump,
        bumpScale: 0.003,
        roughness: 0.62,
        sheen: 0.45,
        sheenColor: new THREE.Color('#ff9d8f'),
      }),
    [fabricBump]
  );

  const buttonMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#e6c267',
        roughness: 0.22,
        metalness: 0.65,
        clearcoat: 0.7,
      }),
    []
  );

  const irisMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: irisTexture,
        roughness: 0.22,
        metalness: 0.05,
      }),
    [irisTexture]
  );

  const corneaMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.16,
        roughness: 0.02,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
        ior: 1.45,
        depthWrite: false,
      }),
    []
  );

  // Pleat positions around the puffy chef hat crown
  const hatPuffs = useMemo(() => {
    const puffs: Array<{ pos: [number, number, number]; scale: [number, number, number] }> = [
      { pos: [0, 0.245, 0], scale: [0.225, 0.165, 0.225] },
    ];
    const count = 10;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      puffs.push({
        pos: [Math.cos(a) * 0.148, 0.212, Math.sin(a) * 0.148],
        scale: [0.125, 0.135, 0.125],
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

        {/* Tailored Double-Breasted Chef Jacket */}
        <mesh position={[0, 0.015, 0.012]} scale={[1.035, 1.08, 0.955]} material={jacketMat} castShadow receiveShadow>
          <sphereGeometry args={[0.312, 48, 36, 0, Math.PI * 2, 0.18, Math.PI * 0.68]} />
        </mesh>

        {/* Double-Breasted Front Lapel Flap */}
        <mesh position={[0, 0.04, 0.225]} scale={[0.58, 0.85, 0.34]} material={jacketMat} castShadow receiveShadow>
          <sphereGeometry args={[0.22, 32, 24]} />
        </mesh>

        {/* Brass Chef Jacket Buttons (2x2 double-breasted) */}
        {[
          [-0.052, 0.12, 0.292],
          [0.052, 0.12, 0.292],
          [-0.056, 0.02, 0.305],
          [0.056, 0.02, 0.305],
          [-0.052, -0.08, 0.296],
          [0.052, -0.08, 0.296],
        ].map((pos, idx) => (
          <mesh key={idx} position={pos as [number, number, number]} material={buttonMat} castShadow>
            <sphereGeometry args={[0.012, 14, 12]} />
          </mesh>
        ))}

        {/* Chef Neckerchief & Collar */}
        <mesh position={[0, 0.28, 0.03]} rotation={[0.18, 0, 0]} material={neckerchiefMat} castShadow>
          <torusGeometry args={[0.155, 0.034, 16, 36]} />
        </mesh>
        <mesh position={[0.02, 0.22, 0.195]} rotation={[0.35, 0.15, -0.2]} scale={[0.7, 1.35, 0.45]} material={neckerchiefMat}>
          <coneGeometry args={[0.042, 0.095, 16]} />
        </mesh>

        {/* Cream Oval Belly Patch (visible beneath jacket hem) */}
        <mesh position={[0, -0.14, 0.19]} scale={[0.62, 0.55, 0.38]} material={bellyMat} receiveShadow>
          <sphereGeometry args={[0.21, 32, 24]} />
        </mesh>

        {/* Cute Chubby Tail in Back + Dorsal Ridge */}
        <mesh
          position={[0, -0.18, -0.26]}
          rotation={[0.5, 0, 0]}
          scale={[0.55, 0.55, 1.1]}
          material={skinMat}
        >
          <coneGeometry args={[0.16, 0.32, 24]} />
        </mesh>
        {[
          [0, -0.11, -0.32, 0.65],
          [0, -0.17, -0.38, 0.85],
        ].map(([x, y, z, rx], idx) => (
          <mesh key={idx} position={[x, y, z]} rotation={[-rx, 0, 0]} material={crestMat}>
            <coneGeometry args={[0.024, 0.055, 12]} />
          </mesh>
        ))}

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
              <sphereGeometry args={[0.056, 32, 28]} />
              <meshPhysicalMaterial color="#fcfcfc" roughness={0.1} clearcoat={1.0} />
            </mesh>
            {/* Textured Emerald Iris */}
            <mesh position={[0, 0, 0.024]} scale={[0.92, 1.06, 0.55]} material={irisMat}>
              <sphereGeometry args={[0.041, 28, 24]} />
            </mesh>
            {/* Jet-Black Pupil */}
            <mesh position={[0, 0, 0.032]} scale={[0.88, 1.02, 0.46]}>
              <sphereGeometry args={[0.027, 24, 20]} />
              <meshPhysicalMaterial color="#07080a" roughness={0.04} clearcoat={1.0} />
            </mesh>
            {/* Glossy Corneal Dome */}
            <mesh position={[0, 0, 0.015]} scale={[0.93, 1.09, 0.72]} material={corneaMat}>
              <sphereGeometry args={[0.054, 28, 24]} />
            </mesh>
            {/* Specular Catchlights */}
            <mesh position={[0.014, 0.018, 0.047]}>
              <sphereGeometry args={[0.009, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.012, -0.014, 0.045]}>
              <sphereGeometry args={[0.0042, 10, 10]} />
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
              <sphereGeometry args={[0.056, 32, 28]} />
              <meshPhysicalMaterial color="#fcfcfc" roughness={0.1} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0, 0.024]} scale={[0.92, 1.06, 0.55]} material={irisMat}>
              <sphereGeometry args={[0.041, 28, 24]} />
            </mesh>
            <mesh position={[0, 0, 0.032]} scale={[0.88, 1.02, 0.46]}>
              <sphereGeometry args={[0.027, 24, 20]} />
              <meshPhysicalMaterial color="#07080a" roughness={0.04} clearcoat={1.0} />
            </mesh>
            <mesh position={[0, 0, 0.015]} scale={[0.93, 1.09, 0.72]} material={corneaMat}>
              <sphereGeometry args={[0.054, 28, 24]} />
            </mesh>
            <mesh position={[0.014, 0.018, 0.047]}>
              <sphereGeometry args={[0.009, 12, 12]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[-0.012, -0.014, 0.045]}>
              <sphereGeometry args={[0.0042, 10, 10]} />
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
            {/* Subtle rounded upper teeth */}
            <mesh position={[0, 0.008, 0.018]} scale={[1.15, 0.35, 0.45]}>
              <capsuleGeometry args={[0.016, 0.032, 8, 12]} />
              <meshPhysicalMaterial color="#fffdf7" roughness={0.2} clearcoat={0.5} />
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
          {/* Chef Jacket Sleeve */}
          <mesh position={[0, -0.075, 0]} material={jacketMat} castShadow>
            <capsuleGeometry args={[0.078, 0.125, 14, 22]} />
          </mesh>
          {/* Rolled Sleeve Cuff */}
          <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={jacketMat} castShadow>
            <torusGeometry args={[0.072, 0.014, 10, 24]} />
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
            {/* 3 Small Glossy Claws */}
            {[-0.026, 0, 0.026].map((cx, i) => (
              <mesh
                key={i}
                position={[cx, -0.215, 0.045]}
                rotation={[Math.PI * 0.85, 0, 0]}
                material={clawMat}
              >
                <coneGeometry args={[0.012, 0.032, 12]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* RIGHT ARM (viewer's right, character's left) */}
        <group ref={rig.rightArmGroup} position={[0.25, 0.18, 0.04]}>
          {/* Chef Jacket Sleeve */}
          <mesh position={[0, -0.075, 0]} material={jacketMat} castShadow>
            <capsuleGeometry args={[0.078, 0.125, 14, 22]} />
          </mesh>
          {/* Rolled Sleeve Cuff */}
          <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={jacketMat} castShadow>
            <torusGeometry args={[0.072, 0.014, 10, 24]} />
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
                <coneGeometry args={[0.012, 0.032, 12]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
