import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';
import {
  CAMERA_PRESETS,
  ORBIT_LIMITS,
  type CameraPresetId,
} from './plant3dLayout';

export interface Plant3DCameraRigProps {
  presetId: CameraPresetId;
  presetTrigger: number;
}

export function Plant3DCameraRig({ presetId, presetTrigger }: Plant3DCameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const isTransitioningRef = useRef(false);
  const goalPositionRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.position));
  const goalTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.target));

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetId];
    goalPositionRef.current.set(...preset.position);
    goalTargetRef.current.set(...preset.target);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || presetTrigger === 0) {
      camera.position.copy(goalPositionRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalTargetRef.current);
        controlsRef.current.update();
      }
      isTransitioningRef.current = false;
      return;
    }

    isTransitioningRef.current = true;
  }, [presetId, presetTrigger, camera]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const alpha = Math.min(1, delta * 6.5);
    camera.position.lerp(goalPositionRef.current, alpha);
    controlsRef.current.target.lerp(goalTargetRef.current, alpha);
    controlsRef.current.update();

    const posDone = camera.position.distanceTo(goalPositionRef.current) < 0.03;
    const targetDone = controlsRef.current.target.distanceTo(goalTargetRef.current) < 0.03;

    if (posDone && targetDone) {
      camera.position.copy(goalPositionRef.current);
      controlsRef.current.target.copy(goalTargetRef.current);
      controlsRef.current.update();
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={ORBIT_LIMITS.minDistance}
      maxDistance={ORBIT_LIMITS.maxDistance}
      minPolarAngle={ORBIT_LIMITS.minPolarAngle}
      maxPolarAngle={ORBIT_LIMITS.maxPolarAngle}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
