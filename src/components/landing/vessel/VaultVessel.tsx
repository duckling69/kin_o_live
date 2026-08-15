'use client';

import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { lerp, remap, smoothstep } from './math';
import {
  createScreenTexture,
  makeBrushedSteelTexture,
  makeLabelTexture,
  makeWoodTexture,
} from './textures';

type VesselProps = {
  progress: number;
  pointer: React.MutableRefObject<{ x: number; y: number }>;
};

function bottleProfile() {
  const pts: THREE.Vector2[] = [];
  const samples = [
    [0.0, 0.0],
    [0.38, 0.0],
    [0.42, 0.04],
    [0.43, 0.12],
    [0.405, 0.55],
    [0.39, 1.05],
    [0.4, 1.42],
    [0.36, 1.62],
    [0.3, 1.74],
    [0.27, 1.82],
    [0.255, 1.9],
  ];
  samples.forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
  return pts;
}

export default function VaultVessel({ progress, pointer }: VesselProps) {
  const root = useRef<THREE.Group>(null);
  const cap = useRef<THREE.Group>(null);
  const mic = useRef<THREE.Group>(null);
  const liquid = useRef<THREE.Mesh>(null);
  const liquidMat = useRef<THREE.MeshStandardMaterial>(null);
  const loop = useRef<THREE.Group>(null);
  const screenMesh = useRef<THREE.Mesh>(null);

  const wood = useMemo(() => makeWoodTexture(), []);
  const steel = useMemo(() => makeBrushedSteelTexture(), []);
  const label = useMemo(() => makeLabelTexture(), []);
  const screen = useMemo(() => createScreenTexture(), []);

  const bodyGeo = useMemo(() => new THREE.LatheGeometry(bottleProfile(), 72), []);
  const innerGeo = useMemo(() => {
    const pts = bottleProfile().map((p) => new THREE.Vector2(Math.max(0.01, p.x - 0.035), p.y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);

  const steelMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#6a7262',
        metalness: 0.35,
        roughness: 0.42,
        map: steel,
        roughnessMap: steel,
        emissive: '#1a2210',
        emissiveIntensity: 0.18,
        envMapIntensity: 1.1,
        clearcoat: 0.22,
        clearcoatRoughness: 0.45,
      }),
    [steel]
  );

  const woodMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d49a58',
        map: wood,
        roughness: 0.48,
        metalness: 0.04,
        envMapIntensity: 0.4,
      }),
    [wood]
  );

  const plasticMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1c1d1c',
        roughness: 0.78,
        metalness: 0.08,
      }),
    []
  );

  const siliconeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a4036',
        roughness: 0.86,
        metalness: 0.02,
      }),
    []
  );

  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#dfff9a',
        roughness: 0.06,
        metalness: 0.05,
        transparent: true,
        opacity: 0.28,
        envMapIntensity: 1.2,
      }),
    []
  );

  const limeMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ccff00',
        emissive: '#6b8a00',
        emissiveIntensity: 0.7,
        metalness: 0.4,
        roughness: 0.3,
      }),
    []
  );

  const screenMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: screen.texture,
        toneMapped: false,
      }),
    [screen.texture]
  );

  const labelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: label,
        roughness: 0.55,
        metalness: 0.15,
      }),
    [label]
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const p = progress;

    const heroIdle = 1 - smoothstep(0.08, 0.22, p);
    const capFocus = smoothstep(0.16, 0.34, p);
    const capOpen = smoothstep(0.38, 0.58, p);
    const micReveal = smoothstep(0.5, 0.68, p);
    const fill = smoothstep(0.62, 0.88, p);
    const screenOn = 0.55 + 0.45 * smoothstep(0.08, 0.26, p);

    if (root.current) {
      const spin = t * 0.18 * heroIdle + remap(p, 0, 1, 0.15, 1.35);
      const px = pointer.current.x * 0.18 * heroIdle;
      const py = pointer.current.y * 0.1 * heroIdle;
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, spin + px, 3.2, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.08 + py - capFocus * 0.18, 3.2, dt);
      root.current.position.y = THREE.MathUtils.damp(root.current.position.y, -0.95 + Math.sin(t * 0.7) * 0.018 * heroIdle, 2.4, dt);
    }

    if (cap.current) {
      cap.current.rotation.y = THREE.MathUtils.damp(cap.current.rotation.y, capOpen * Math.PI * 2.4, 3.6, dt);
      cap.current.position.y = THREE.MathUtils.damp(cap.current.position.y, 1.905 + capOpen * 0.62, 3.6, dt);
      cap.current.rotation.x = THREE.MathUtils.damp(cap.current.rotation.x, capOpen * 0.08, 3.2, dt);
    }

    if (mic.current) {
      mic.current.position.y = THREE.MathUtils.damp(mic.current.position.y, 1.78 + micReveal * 0.22, 4, dt);
      mic.current.scale.setScalar(THREE.MathUtils.damp(mic.current.scale.x, 0.55 + micReveal * 0.45, 4, dt));
      const led = mic.current.getObjectByName('mic-led') as THREE.Mesh | undefined;
      if (led && led.material instanceof THREE.MeshStandardMaterial) {
        led.material.emissiveIntensity = 0.2 + micReveal * (0.9 + Math.sin(t * 8) * 0.35);
      }
    }

    if (liquid.current) {
      const h = lerp(0.18, 1.18, fill);
      liquid.current.scale.y = THREE.MathUtils.damp(liquid.current.scale.y, h, 2.8, dt);
      liquid.current.position.y = 0.08 + (liquid.current.scale.y * 0.5);
    }

    if (liquidMat.current) {
      liquidMat.current.emissiveIntensity = 0.25 + fill * 0.85 + Math.sin(t * 2.2) * 0.05;
    }

    if (loop.current) {
      loop.current.rotation.z = Math.sin(t * 1.4) * 0.08;
      loop.current.position.y = 0.2 + Math.sin(t * 2.1) * 0.006;
    }

    if (screenMesh.current) {
      const heat = lerp(21.4, 36.8, fill * 0.7 + screenOn * 0.3);
      screen.draw({
        heat,
        vault: lerp(0.18, 0.78, fill),
        listening: micReveal,
        time: t,
        on: screenOn,
      });
    }
  });

  return (
    <group ref={root} position={[0, -0.95, 0]}>
      {/* Body */}
      <mesh geometry={bodyGeo} material={steelMat} castShadow receiveShadow />

      {/* Inner plastic liner */}
      <mesh geometry={innerGeo} material={plasticMat} />

      <mesh position={[0, 0.86, 0.41]}>
        <planeGeometry args={[0.22, 1.05]} />
        <meshBasicMaterial color="#c6ff2a" transparent opacity={0.55} />
      </mesh>
      {/* Viewing window — faces the camera */}
      <mesh position={[0, 0.86, 0.34]} rotation={[0, 0, 0]} material={glassMat}>
        <cylinderGeometry args={[0.1, 0.1, 1.12, 24]} />
      </mesh>
      <mesh position={[0, 0.86, 0.345]}>
        <cylinderGeometry args={[0.105, 0.105, 1.16, 24, 1, true]} />
        <meshStandardMaterial color="#101210" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Vault liquid */}
      <mesh ref={liquid} position={[0, 0.2, 0]} scale={[1, 0.42, 1]}>
        <cylinderGeometry args={[0.33, 0.34, 1, 48]} />
        <meshStandardMaterial
          ref={liquidMat}
          color="#d4ff3a"
          emissive="#a0e000"
          emissiveIntensity={1.15}
          roughness={0.22}
          metalness={0.08}
          transparent
          opacity={0.88}
        />
      </mesh>

      {/* Base ring + foot */}
      <mesh position={[0, 0.02, 0]} material={steelMat} castShadow>
        <cylinderGeometry args={[0.4, 0.42, 0.06, 64]} />
      </mesh>
      <mesh position={[0, 0.07, 0]} material={limeMat}>
        <torusGeometry args={[0.392, 0.008, 12, 64]} />
      </mesh>

      {/* Product label wrap */}
      <mesh position={[0, 0.68, 0.405]} material={labelMat}>
        <planeGeometry args={[0.52, 0.38]} />
      </mesh>

      {/* Shoulder lime inlay */}
      <mesh position={[0, 1.62, 0]} material={limeMat}>
        <torusGeometry args={[0.33, 0.01, 12, 64]} />
      </mesh>

      {/* Neck threads */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 1.8 + i * 0.028, 0]} material={steelMat}>
          <torusGeometry args={[0.248, 0.007, 8, 48]} />
        </mesh>
      ))}

      {/* Microphone ring — hidden under cap, then revealed */}
      <group ref={mic} position={[0, 1.78, 0]}>
        <mesh material={steelMat}>
          <cylinderGeometry args={[0.236, 0.236, 0.07, 48]} />
        </mesh>
        <mesh position={[0, 0.03, 0]}>
          <torusGeometry args={[0.2, 0.012, 10, 48]} />
          <meshStandardMaterial color="#111" roughness={0.55} metalness={0.4} />
        </mesh>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.2, 0.045, Math.sin(a) * 0.2]} rotation={[Math.PI / 2, 0, a]}>
              <cylinderGeometry args={[0.01, 0.01, 0.012, 10]} />
              <meshStandardMaterial color="#0a0a0a" roughness={0.4} metalness={0.2} />
            </mesh>
          );
        })}
        <mesh name="mic-led" position={[0, 0.046, 0.2]}>
          <sphereGeometry args={[0.012, 12, 12]} />
          <meshStandardMaterial color="#ccff00" emissive="#ccff00" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Cap assembly */}
      <group ref={cap} position={[0, 1.905, 0]}>
        {/* Wood exterior */}
        <mesh material={woodMat} castShadow>
          <cylinderGeometry args={[0.3, 0.292, 0.22, 64]} />
        </mesh>
        {/* Soft wood crown */}
        <mesh position={[0, 0.11, 0]} material={woodMat}>
          <sphereGeometry args={[0.3, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
        </mesh>
        {/* Inner plastic */}
        <mesh position={[0, -0.02, 0]} material={plasticMat}>
          <cylinderGeometry args={[0.245, 0.245, 0.18, 48]} />
        </mesh>
        {/* Screen bezel */}
        <mesh position={[0, 0.168, 0]} rotation={[-Math.PI / 2, 0, 0]} material={steelMat}>
          <torusGeometry args={[0.148, 0.016, 12, 48]} />
        </mesh>
        {/* Circular OLED */}
        <mesh
          ref={screenMesh}
          position={[0, 0.172, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={screenMat}
        >
          <circleGeometry args={[0.138, 64]} />
        </mesh>
        {/* Silicone loop through screen center */}
        <group ref={loop} position={[0, 0.2, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={siliconeMat}>
            <torusGeometry args={[0.07, 0.014, 14, 36]} />
          </mesh>
          <mesh position={[0, -0.04, 0]} material={siliconeMat}>
            <cylinderGeometry args={[0.016, 0.016, 0.05, 16]} />
          </mesh>
        </group>
        {/* Wood grain top ring */}
        <mesh position={[0, 0.155, 0]} material={woodMat}>
          <torusGeometry args={[0.2, 0.012, 10, 48]} />
        </mesh>
      </group>
    </group>
  );
}
