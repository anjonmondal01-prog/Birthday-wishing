'use client';

import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { KitchenEnvironment } from './KitchenEnvironment';
import { KitchenProps } from './KitchenProps';
import { ChefCharacter, ChefCharacterRig } from './ChefCharacter';
import { ConfettiBurst } from './ConfettiBurst';

export const TOTAL_DURATION = 20.3;

interface KitchenTimelineSceneProps {
  recipientName: string;
  isPlaying: boolean;
  playbackRate: number;
  orbitEnabled: boolean;
  seekRequest: { time: number; seq: number } | null;
  currentTimeRef: React.MutableRefObject<number>;
  onTimeUpdate: (time: number) => void;
  onWipeUpdate: (wipe: number) => void;
  onFadeUpdate: (fade: number) => void;
  onComplete: () => void;
}

export function KitchenTimelineScene({
  recipientName,
  isPlaying,
  playbackRate,
  orbitEnabled,
  seekRequest,
  currentTimeRef,
  onTimeUpdate,
  onWipeUpdate,
  onFadeUpdate,
  onComplete,
}: KitchenTimelineSceneProps) {
  const { camera } = useThree();
  const potGroupRef = useRef<THREE.Group>(null);
  const upperPlateRef = useRef<THREE.Mesh>(null);
  const spoonGroupRef = useRef<THREE.Group>(null);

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

  // GSAP-driven state object for camera, wipe, fade, and stir angle
  const animState = useRef({
    camX: 0,
    camY: 0.36,
    camZ: 1.32,
    lookX: 0,
    lookY: 0.56,
    lookZ: -0.1,
    stirAngle: 0,
    stirActive: 0,
    wipe: 0,
    fade: 0,
    mouthMode: 0, // 0=neutral, 1=frown, 2=ooh, 3=happyOpen
    blushOpacity: 0.16,
    spoonVisible: 0,
  });

  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const lastUiSync = useRef(0);

  // Build exact 20.3s GSAP master timeline matching reference video frame-by-frame
  useEffect(() => {
    const body = rig.bodyGroup.current;
    const head = rig.headGroup.current;
    const lArm = rig.leftArmGroup.current;
    const lFore = rig.leftForearmGroup.current;
    const rArm = rig.rightArmGroup.current;
    const rFore = rig.rightForearmGroup.current;
    const lBrow = rig.leftBrow.current;
    const rBrow = rig.rightBrow.current;
    const lUpLid = rig.leftUpperLid.current;
    const rUpLid = rig.rightUpperLid.current;
    const pot = potGroupRef.current;
    const uPlate = upperPlateRef.current;
    const spoon = spoonGroupRef.current;
    const st = animState.current;

    if (
      !body ||
      !head ||
      !lArm ||
      !lFore ||
      !rArm ||
      !rFore ||
      !lBrow ||
      !rBrow ||
      !lUpLid ||
      !rUpLid ||
      !pot ||
      !uPlate ||
      !spoon
    ) {
      return;
    }

    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        onComplete();
      },
    });

    // --- Initial Frame (00:00.000) ---
    tl.set(st, {
      camX: 0,
      camY: 0.36,
      camZ: 1.32,
      lookX: 0,
      lookY: 0.56,
      lookZ: -0.1,
      stirAngle: 0,
      stirActive: 0,
      wipe: 0,
      fade: 0,
      mouthMode: 0,
      blushOpacity: 0.16,
      spoonVisible: 0,
    });
    tl.set(body.position, { x: 0, y: 0.38, z: 0 });
    tl.set(body.rotation, { x: 0, y: 0, z: 0 });
    tl.set(head.rotation, { x: 0, y: 0, z: 0 });
    tl.set(lArm.rotation, { x: -1.15, y: 0.25, z: -0.25 });
    tl.set(lFore.rotation, { x: -0.55, y: 0, z: 0.2 });
    tl.set(rArm.rotation, { x: -1.15, y: -0.25, z: 0.25 });
    tl.set(rFore.rotation, { x: -0.55, y: 0, z: -0.2 });
    tl.set(lBrow.position, { y: 0.245 });
    tl.set(rBrow.position, { y: 0.245 });
    tl.set(lBrow.rotation, { z: 0.08 });
    tl.set(rBrow.rotation, { z: -0.08 });
    tl.set(lUpLid.rotation, { x: -0.45 });
    tl.set(rUpLid.rotation, { x: -0.45 });
    tl.set(pot.position, { x: 0, y: 0.58, z: 0.14 });
    tl.set(pot.rotation, { x: 0.08, y: 0, z: 0 });
    tl.set(uPlate.position, { x: 0, y: 0.69, z: 0.14 });
    tl.set(uPlate.rotation, { x: 0, y: 0, z: 0 });

    // --- 00:00.500 - 00:01.450: Flip pot & upper plate upside down onto bottom plate, lean in with serious frown ---
    tl.to(pot.rotation, { x: Math.PI, duration: 0.75, ease: 'power2.inOut' }, 0.5);
    tl.to(uPlate.rotation, { x: Math.PI, duration: 0.75, ease: 'power2.inOut' }, 0.5);
    tl.to(pot.position, { x: 0, y: 0.148, z: 0.36, duration: 0.85, ease: 'power2.inOut' }, 0.5);
    tl.to(uPlate.position, { x: 0, y: 0.048, z: 0.36, duration: 0.85, ease: 'power2.inOut' }, 0.5);

    tl.to(body.position, { z: 0.14, y: 0.34, duration: 0.85, ease: 'power2.out' }, 0.55);
    tl.to(body.rotation, { x: 0.18, duration: 0.85, ease: 'power2.out' }, 0.55);
    tl.to(head.rotation, { x: 0.12, duration: 0.85, ease: 'power2.out' }, 0.55);

    // Furrow eyebrows & switch to serious frown
    tl.to(lBrow.position, { y: 0.222, duration: 0.35 }, 0.65);
    tl.to(rBrow.position, { y: 0.222, duration: 0.35 }, 0.65);
    tl.to(lBrow.rotation, { z: -0.38, duration: 0.35 }, 0.65);
    tl.to(rBrow.rotation, { z: 0.38, duration: 0.35 }, 0.65);
    tl.set(st, { mouthMode: 1 }, 0.7);

    // Arms follow pot down to plate
    tl.to(lArm.rotation, { x: -0.82, y: 0.22, z: -0.2, duration: 0.85 }, 0.55);
    tl.to(rArm.rotation, { x: -0.82, y: -0.22, z: 0.2, duration: 0.85 }, 0.55);

    // Camera pushes closer for serious stare
    tl.to(st, { camY: 0.34, camZ: 1.15, lookY: 0.43, lookZ: 0.05, duration: 0.9, ease: 'power2.out' }, 0.55);

    // --- 00:02.450 - 00:03.250: Release hands to sides ---
    tl.to(lArm.rotation, { x: -0.1, y: 0, z: -0.18, duration: 0.6, ease: 'power2.inOut' }, 2.45);
    tl.to(lFore.rotation, { x: -0.1, y: 0, z: 0.05, duration: 0.6 }, 2.45);
    tl.to(rArm.rotation, { x: -0.1, y: 0, z: 0.18, duration: 0.6, ease: 'power2.inOut' }, 2.45);
    tl.to(rFore.rotation, { x: -0.1, y: 0, z: -0.05, duration: 0.6 }, 2.45);

    // --- 00:03.300 - 00:04.350: Look to screen-left, squint, grab silver spoon ---
    tl.to(head.rotation, { y: -0.34, x: 0.08, duration: 0.4, ease: 'power2.out' }, 3.3);
    tl.to(lArm.rotation, { x: -0.75, y: 0.1, z: -0.85, duration: 0.45 }, 3.35);
    // Brief squint at 3.75s
    tl.to([lUpLid.rotation, rUpLid.rotation], { x: 0.15, duration: 0.18 }, 3.72);
    tl.to([lUpLid.rotation, rUpLid.rotation], { x: -0.45, duration: 0.18 }, 3.92);
    tl.set(st, { spoonVisible: 1 }, 3.75);

    // Bring spoon up over the pot
    tl.to(head.rotation, { y: 0.02, x: 0.14, duration: 0.45, ease: 'power2.inOut' }, 3.85);
    tl.to(lArm.rotation, { x: -1.05, y: 0.35, z: -0.1, duration: 0.5, ease: 'power2.out' }, 3.85);
    tl.to(lFore.rotation, { x: -0.45, y: 0, z: 0.35, duration: 0.5 }, 3.85);

    // --- 00:04.350 - 00:06.600: Stir/circle spoon on top of upside-down pot ---
    tl.set(st, { stirActive: 1 }, 4.35);
    tl.to(st, { stirAngle: Math.PI * 7.5, duration: 2.25, ease: 'none' }, 4.35);
    tl.set(st, { stirActive: 0 }, 6.6);

    // --- 00:06.600 - 00:07.300: Pull spoon away, amazed "O" expression! ---
    tl.to(lArm.rotation, { x: -0.35, y: 0, z: -0.55, duration: 0.4 }, 6.6);
    tl.set(st, { spoonVisible: 0 }, 6.95);

    // Eyebrows pop up, mouth turns to "O"
    tl.to(lBrow.position, { y: 0.272, duration: 0.22, ease: 'back.out(2)' }, 6.65);
    tl.to(rBrow.position, { y: 0.272, duration: 0.22, ease: 'back.out(2)' }, 6.65);
    tl.to(lBrow.rotation, { z: 0.12, duration: 0.22 }, 6.65);
    tl.to(rBrow.rotation, { z: -0.12, duration: 0.22 }, 6.65);
    tl.to(head.rotation, { x: 0.04, y: -0.08, duration: 0.3 }, 6.65);
    tl.set(st, { mouthMode: 2 }, 6.65);

    // --- 00:07.300 - 00:08.850: Big joyful smile + grab pot handles + lean in ---
    tl.set(st, { mouthMode: 3 }, 7.3);
    tl.to(st, { blushOpacity: 0.48, duration: 0.4 }, 7.3);
    tl.to(head.rotation, { x: 0.08, y: 0, duration: 0.4 }, 7.35);
    tl.to(lArm.rotation, { x: -0.82, y: 0.22, z: -0.2, duration: 0.6, ease: 'power2.out' }, 7.55);
    tl.to(rArm.rotation, { x: -0.82, y: -0.22, z: 0.2, duration: 0.6, ease: 'power2.out' }, 7.55);
    tl.to(st, { camZ: 1.04, camY: 0.36, lookY: 0.42, duration: 0.75, ease: 'power2.inOut' }, 8.05);

    // --- 00:08.850 - 00:09.850: Lift & tilt pot upright to reveal "HAPPY BIRTHDAY, [NAME] 🎂" ---
    tl.to(pot.position, { x: 0, y: 0.47, z: 0.25, duration: 0.75, ease: 'power2.out' }, 8.85);
    tl.to(pot.rotation, { x: Math.PI * 0.48, duration: 0.75, ease: 'power2.out' }, 8.85);
    tl.to(lArm.rotation, { x: -1.15, y: 0.25, z: -0.22, duration: 0.75, ease: 'power2.out' }, 8.85);
    tl.to(rArm.rotation, { x: -1.15, y: -0.25, z: 0.22, duration: 0.75, ease: 'power2.out' }, 8.85);
    tl.to(body.position, { z: 0.04, y: 0.38, duration: 0.75 }, 8.85);
    tl.to(body.rotation, { x: 0.04, duration: 0.75 }, 8.85);
    tl.to(head.rotation, { x: 0.02, duration: 0.75 }, 8.85);

    // --- 00:09.900 - 00:10.450: Happy eye-squint blink + pull back to medium reveal shot ---
    tl.to([lUpLid.rotation, rUpLid.rotation], { x: 0.35, duration: 0.14 }, 9.9);
    tl.to([lUpLid.rotation, rUpLid.rotation], { x: -0.45, duration: 0.16 }, 10.08);
    tl.to(st, { camY: 0.42, camZ: 1.3, lookY: 0.5, lookZ: 0.0, duration: 0.5, ease: 'power2.inOut' }, 10.0);

    // --- 00:10.500 - 00:15.800: Hold pot proudly with gentle cinematic push-in & ease-out ---
    tl.to(st, { camZ: 1.14, duration: 2.8, ease: 'sine.inOut' }, 10.55);
    tl.to(st, { camZ: 1.26, duration: 2.4, ease: 'sine.inOut' }, 13.35);

    // --- 00:15.800 - 00:16.350: Left-to-right horizontal wipe to Blue Sky Heart Scene ---
    tl.to(st, { wipe: 1, duration: 0.55, ease: 'power2.inOut' }, 15.8);

    // --- 00:19.200 - 00:20.300: Fade to black ---
    tl.to(st, { fade: 1, duration: 1.05, ease: 'power2.in' }, 19.2);

    tlRef.current = tl;
    return () => {
      tl.kill();
      tlRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync play/pause & speed
  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    tl.timeScale(playbackRate);
    if (isPlaying) {
      if (tl.progress() >= 0.999) {
        tl.restart();
      } else {
        tl.play();
      }
    } else {
      tl.pause();
    }
  }, [isPlaying, playbackRate]);

  // Handle manual seek
  useEffect(() => {
    if (!seekRequest || !tlRef.current) return;
    tlRef.current.time(Math.max(0, Math.min(TOTAL_DURATION, seekRequest.time)));
  }, [seekRequest]);

  useFrame(({ clock }) => {
    const tl = tlRef.current;
    if (!tl) return;

    const t = tl.time();
    currentTimeRef.current = t;

    const st = animState.current;

    // Update camera unless user enabled interactive OrbitControls
    if (!orbitEnabled) {
      camera.position.set(st.camX, st.camY, st.camZ);
      camera.lookAt(st.lookX, st.lookY, st.lookZ);
    }

    // Mouth visibility
    if (rig.mouthNeutral.current) rig.mouthNeutral.current.visible = st.mouthMode === 0;
    if (rig.mouthFrown.current) rig.mouthFrown.current.visible = st.mouthMode === 1;
    if (rig.mouthOoh.current) rig.mouthOoh.current.visible = st.mouthMode === 2;
    if (rig.mouthHappyOpen.current) rig.mouthHappyOpen.current.visible = st.mouthMode === 3;
    if (rig.mouthSweetSmile.current) rig.mouthSweetSmile.current.visible = false;

    // Blush opacity
    if (rig.leftBlush.current) {
      (rig.leftBlush.current.material as THREE.MeshBasicMaterial).opacity = st.blushOpacity;
    }
    if (rig.rightBlush.current) {
      (rig.rightBlush.current.material as THREE.MeshBasicMaterial).opacity = st.blushOpacity;
    }

    // Spoon stirring motion
    if (spoonGroupRef.current) {
      spoonGroupRef.current.visible = st.spoonVisible > 0.5;
      if (st.stirActive > 0.5) {
        const radius = 0.075;
        const sx = Math.cos(st.stirAngle) * radius;
        const sz = 0.36 + Math.sin(st.stirAngle) * radius;
        spoonGroupRef.current.position.set(sx, 0.275, sz);
        spoonGroupRef.current.rotation.set(0.25, 0, -0.15 + Math.sin(st.stirAngle) * 0.12);

        if (rig.leftArmGroup.current) {
          rig.leftArmGroup.current.rotation.y = 0.35 + Math.cos(st.stirAngle) * 0.14;
          rig.leftArmGroup.current.rotation.z = -0.1 + Math.sin(st.stirAngle) * 0.12;
        }
      } else if (st.spoonVisible > 0.5) {
        spoonGroupRef.current.position.set(-0.18, 0.38, 0.32);
        spoonGroupRef.current.rotation.set(0.3, 0, -0.4);
      }
    }

    // Subtle idle breathing on pot reveal (10.5s - 15.8s)
    if (t >= 10.4 && t <= 15.8 && rig.bodyGroup.current) {
      const bob = Math.sin(clock.getElapsedTime() * 2.6) * 0.006;
      rig.bodyGroup.current.position.y = 0.38 + bob;
    }

    // Throttle React UI updates to ~20fps so we don't thrash React state
    const now = performance.now();
    if (now - lastUiSync.current > 45 || !isPlaying) {
      lastUiSync.current = now;
      onTimeUpdate(t);
      onWipeUpdate(st.wipe);
      onFadeUpdate(st.fade);
    }
  });

  return (
    <>
      {/* Procedural indoor kitchen reflections for stainless pot & glazed plates */}
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} color="#fff3e0" position={[0, 3, 2]} scale={[5, 3, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#e6dfd5" position={[-3, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} scale={[4, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#262930" position={[3, 1.2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 3, 1]} />
      </Environment>

      {orbitEnabled && <OrbitControls target={[0, 0.45, 0.1]} enableDamping />}

      <KitchenEnvironment />
      <KitchenProps
        potGroupRef={potGroupRef}
        upperPlateRef={upperPlateRef}
        spoonGroupRef={spoonGroupRef}
        recipientName={recipientName}
      />
      <ChefCharacter rig={rig} showHat={true} />
      <ConfettiBurst currentTimeRef={currentTimeRef} />
    </>
  );
}
