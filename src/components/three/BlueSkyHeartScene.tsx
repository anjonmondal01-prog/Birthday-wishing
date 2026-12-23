'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ChefCharacter, ChefCharacterRig } from './ChefCharacter';
import { createSkyTexture } from '@/lib/textures';

interface BlueSkyHeartSceneProps {
  currentTimeRef: React.MutableRefObject<number>;
}

export function BlueSkyHeartScene({ currentTimeRef }: BlueSkyHeartSceneProps) {
  const skyTex = useMemo(() => createSkyTexture(), []);
  const cameraGroupRef = useRef<THREE.Group>(null);

  const rig: ChefCharacterRig = {
    root: useRef<THREE.Group>(null),
    bodyGroup: useRef<THREE.Group>(null),
    headGroup: useRef<THREE.Group>(null),
    hatGroup: useRef<THREE.Group>(null),
    leftArmGroup: useRef<THREE.Group>(null),
    leftForearmGroup: useRef<THREE.Group>(null),
    rightArmGroup: useRef<THREE.Group>(null),
    rightForearmGroup: useRef<THREE.Group>(null),
    leftBrow: useRef<THREE.Mesh>(null),
    rightBrow: useRef<THREE.Mesh>(null),
    leftEyeGroup: useRef<THREE.Group>(null),
    rightEyeGroup: useRef<THREE.Group>(null),
    leftUpperLid: useRef<THREE.Mesh>(null),
    rightUpperLid: useRef<THREE.Mesh>(null),
    leftLowerLid: useRef<THREE.Mesh>(null),
    rightLowerLid: useRef<THREE.Mesh>(null),
    mouthNeutral: useRef<THREE.Mesh>(null),
    mouthFrown: useRef<THREE.Mesh>(null),
    mouthOoh: useRef<THREE.Mesh>(null),
    mouthHappyOpen: useRef<THREE.Group>(null),
    mouthSweetSmile: useRef<THREE.Mesh>(null),
    leftBlush: useRef<THREE.Mesh>(null),
    rightBlush: useRef<THREE.Mesh>(null),
  };

  useFrame(({ camera }) => {
    const t = currentTimeRef.current;

    // Position character at origin for close-up framing
    if (rig.root.current) {
      rig.root.current.position.set(0, -0.42, 0);
    }

    // Arms raised overhead forming a big heart shape (00:16.0 - 00:19.3)
    if (rig.leftArmGroup.current && rig.leftForearmGroup.current) {
      rig.leftArmGroup.current.rotation.set(0.08, 0.0, -2.28);
      rig.leftArmGroup.current.position.set(-0.27, 0.24, 0.05);
      rig.leftForearmGroup.current.rotation.set(0.0, 0.0, -0.92);
    }
    if (rig.rightArmGroup.current && rig.rightForearmGroup.current) {
      rig.rightArmGroup.current.rotation.set(0.08, 0.0, 2.28);
      rig.rightArmGroup.current.position.set(0.27, 0.24, 0.05);
      rig.rightForearmGroup.current.rotation.set(0.0, 0.0, 0.92);
    }

    // Sweet closed-mouth smile + gentle head tilt
    if (rig.mouthNeutral.current) rig.mouthNeutral.current.visible = false;
    if (rig.mouthFrown.current) rig.mouthFrown.current.visible = false;
    if (rig.mouthOoh.current) rig.mouthOoh.current.visible = false;
    if (rig.mouthHappyOpen.current) rig.mouthHappyOpen.current.visible = false;
    if (rig.mouthSweetSmile.current) rig.mouthSweetSmile.current.visible = true;

    // Rosy cheeks
    if (rig.leftBlush.current) {
      (rig.leftBlush.current.material as THREE.MeshBasicMaterial).opacity = 0.45;
    }
    if (rig.rightBlush.current) {
      (rig.rightBlush.current.material as THREE.MeshBasicMaterial).opacity = 0.45;
    }

    // Subtle happy squint on right eye (matching 00:16.5 - 00:19.1)
    if (rig.rightLowerLid.current) {
      rig.rightLowerLid.current.rotation.x = Math.PI + 0.36;
    }
    if (rig.leftLowerLid.current) {
      rig.leftLowerLid.current.rotation.x = Math.PI + 0.48;
    }

    // Gentle breathing + zoom-in from 16.0s to 19.3s
    const localT = Math.max(0, Math.min(1, (t - 15.8) / 3.4));
    const bob = Math.sin(t * 2.5) * 0.008;
    if (rig.bodyGroup.current) {
      rig.bodyGroup.current.position.y = 0.38 + bob;
    }
    if (rig.headGroup.current) {
      rig.headGroup.current.rotation.z = Math.sin(t * 1.4) * 0.025;
    }

    // Smooth camera push-in matching 00:16.3 - 00:19.2
    camera.position.set(0, 0.56, 1.18 - localT * 0.22);
    camera.lookAt(0, 0.52, 0);
  });

  return (
    <group ref={cameraGroupRef} name="blue-sky-heart-scene">
      {/* Bright outdoor daylight */}
      <ambientLight intensity={0.85} color="#ffffff" />
      <directionalLight position={[1.5, 2.5, 2.5]} intensity={1.45} color="#fff9ee" />
      <directionalLight position={[-1.5, 1.0, 1.5]} intensity={0.65} color="#cfe9ff" />

      {/* Blue Sky Backdrop Plane */}
      <mesh position={[0, 0.6, -2.5]}>
        <planeGeometry args={[8, 12]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* Character without Chef Hat */}
      <ChefCharacter rig={rig} showHat={false} />
    </group>
  );
}
