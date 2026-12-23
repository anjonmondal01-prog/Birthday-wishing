'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ConfettiBurstProps {
  currentTimeRef: React.MutableRefObject<number>;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  vRot: number;
  color: string;
  scale: number;
}

const COLORS = ['#ffd166', '#ff6b6b', '#4ecdc4', '#ffe66d', '#ff9f1c', '#ffffff'];

export function ConfettiBurst({ currentTimeRef }: ConfettiBurstProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const particles = useMemo<Particle[]>(() => {
    let seed = 12345;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: 42 }, (_, i) => ({
      x: (rand() - 0.5) * 0.25,
      y: 0.42 + rand() * 0.15,
      z: 0.2 + (rand() - 0.5) * 0.15,
      vx: (rand() - 0.5) * 0.9,
      vy: 0.65 + rand() * 0.9,
      vz: (rand() - 0.5) * 0.5,
      rot: rand() * Math.PI * 2,
      vRot: (rand() - 0.5) * 8,
      color: COLORS[i % COLORS.length],
      scale: 0.012 + rand() * 0.014,
    }));
  }, []);

  useFrame(() => {
    const t = currentTimeRef.current;
    // Burst starts at 9.1s (pot reveal) and fades out by 14.5s
    const elapsed = t - 9.1;
    const active = elapsed >= 0 && elapsed <= 5.5;
    if (groupRef.current) {
      groupRef.current.visible = active;
    }
    if (!active) return;

    const gravity = -0.55;
    particles.forEach((p, idx) => {
      const m = meshRefs.current[idx];
      if (!m) return;
      m.position.set(
        p.x + p.vx * elapsed,
        p.y + p.vy * elapsed + 0.5 * gravity * elapsed * elapsed,
        p.z + p.vz * elapsed
      );
      m.rotation.set(p.rot + p.vRot * elapsed, p.rot * 0.5 + elapsed * 2, 0);
      const fade = Math.max(0, 1 - elapsed / 5.5);
      m.scale.setScalar(p.scale * fade);
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {particles.map((p, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            meshRefs.current[idx] = el;
          }}
        >
          <planeGeometry args={[1, 0.65]} />
          <meshBasicMaterial color={p.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
