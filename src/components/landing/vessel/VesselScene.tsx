'use client';

import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import VaultVessel from './VaultVessel';
import { lerp, remap, smoothstep } from './math';

type SceneProps = {
  progress: number;
};

function CameraRig({ progress, mobile }: { progress: number; mobile: boolean }) {
  const { camera } = useThree();
  const damped = useRef(progress);

  useFrame((_, dt) => {
    damped.current = THREE.MathUtils.damp(damped.current, progress, 3.4, dt);
    const p = damped.current;

    const cap = smoothstep(0.18, 0.4, p) * (1 - smoothstep(0.55, 0.72, p));
    const open = smoothstep(0.42, 0.62, p) * (1 - smoothstep(0.72, 0.88, p));
    const fill = smoothstep(0.64, 0.86, p);
    const side = mobile ? 0 : 1.18;

    const x = lerp(side + 0.3, side - 0.1, cap) + open * 0.85 + fill * 0.16;
    const y = lerp(0.62, 1.22, cap) + open * -0.08 + fill * -0.18;
    const z = lerp(mobile ? 3.55 : 3.15, 2.05, cap) + open * 0.28 + fill * 0.28;
    const lx = side;
    const ly = lerp(0.42, 1.08, cap) + open * -0.02 + fill * -0.26;
    const lz = 0;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, x, 3.1, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 3.1, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3.1, dt);
    camera.lookAt(lx, ly, lz);
  });

  return null;
}

function Lights({ progress }: { progress: number }) {
  const key = useRef<THREE.SpotLight>(null);
  useFrame(() => {
    if (!key.current) return;
    key.current.intensity = remap(progress, 0, 1, 26, 34);
  });
  return (
    <>
      <ambientLight intensity={0.85} color="#d7ddc8" />
      <hemisphereLight args={['#f6ffe8', '#2a2e22', 1.1]} />
      <spotLight
        ref={key}
        position={[4.6, 6.4, 4.2]}
        angle={0.42}
        penumbra={0.75}
        intensity={28}
        color="#f7ffe8"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight position={[-3.2, 3.4, 2.4]} angle={0.55} intensity={12} color="#d5ff55" />
      <pointLight position={[1.1, 2.4, 1.8]} intensity={7} color="#e7ff8a" />
      <pointLight position={[-1.4, 0.4, 2.2]} intensity={4.2} color="#8a9468" />
      <spotLight position={[-2.4, 1.6, -3.2]} angle={0.5} intensity={16} color="#ccff00" />
    </>
  );
}

function Stage({ progress }: SceneProps) {
  const pointer = useRef({ x: 0, y: 0 });
  const reduce = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const mobile = useMemo(
    () => typeof window !== 'undefined' && window.innerWidth < 980,
    []
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  return (
    <>
      <CameraRig progress={reduce ? 0 : progress} mobile={mobile} />
      <Lights progress={progress} />
      <group position={[mobile ? 0 : 1.18, 0.04, 0]} scale={mobile ? 1.08 : 1.22}>
        <VaultVessel progress={reduce ? 0.15 : progress} pointer={pointer} />
      </group>
      <ContactShadows
        position={[mobile ? 0 : 1.18, -1.12, 0]}
        opacity={0.48}
        scale={8}
        blur={2.8}
        far={3.2}
        color="#000"
      />
    </>
  );
}

export default function VesselScene({ progress }: SceneProps) {
  return (
    <Canvas
      className="l-vessel-canvas"
      camera={{ position: [1.48, 0.62, 3.15], fov: 32, near: 0.1, far: 30 }}
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      shadows
      aria-hidden
    >
      <color attach="background" args={['#050505']} />
      <Suspense fallback={null}>
        <Stage progress={progress} />
      </Suspense>
    </Canvas>
  );
}
