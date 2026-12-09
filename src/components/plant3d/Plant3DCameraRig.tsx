import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';
import {
  CAMERA_FLY_BOUNDS,
  CAMERA_PRESETS,
  ORBIT_LIMITS,
  computeClampedFlightStep,
  normalizeFlightKey,
  shouldIgnoreFlightKeyEvent,
  type CameraPresetId,
  type FlightKeyId,
} from './plant3dLayout';

export interface Plant3DCameraRigProps {
  presetId: CameraPresetId;
  presetTrigger: number;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function Plant3DCameraRig({ presetId, presetTrigger }: Plant3DCameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const isTransitioningRef = useRef(false);
  const goalPositionRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.position));
  const goalTargetRef = useRef(new THREE.Vector3(...CAMERA_PRESETS.overview.target));

  const pressedKeysRef = useRef<Set<FlightKeyId>>(new Set());
  const shiftHeldRef = useRef(false);
  const velocityRef = useRef(new THREE.Vector3());
  const forwardScratchRef = useRef(new THREE.Vector3());
  const rightScratchRef = useRef(new THREE.Vector3());
  const desiredVelScratchRef = useRef(new THREE.Vector3());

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

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pressed = pressedKeysRef.current;

    const handleKeyDown = (event: KeyboardEvent) => {
      shiftHeldRef.current = event.shiftKey;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (shouldIgnoreFlightKeyEvent(event.target)) return;

      const flightKey = normalizeFlightKey(event.key, event.code);
      if (!flightKey) return;

      event.preventDefault();
      pressed.add(flightKey);
      isTransitioningRef.current = false;
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      shiftHeldRef.current = event.shiftKey;
      const flightKey = normalizeFlightKey(event.key, event.code);
      if (flightKey) {
        pressed.delete(flightKey);
      }
    };

    const handleBlur = () => {
      pressed.clear();
      shiftHeldRef.current = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      pressed.clear();
      shiftHeldRef.current = false;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = Math.min(rawDelta, 0.05);

    if (isTransitioningRef.current) {
      const alpha = Math.min(1, delta * 6.5);
      camera.position.lerp(goalPositionRef.current, alpha);
      controls.target.lerp(goalTargetRef.current, alpha);
      controls.update();

      const posDone = camera.position.distanceTo(goalPositionRef.current) < 0.03;
      const targetDone = controls.target.distanceTo(goalTargetRef.current) < 0.03;

      if (posDone && targetDone) {
        camera.position.copy(goalPositionRef.current);
        controls.target.copy(goalTargetRef.current);
        controls.update();
        isTransitioningRef.current = false;
      }
      return;
    }

    const pressed = pressedKeysRef.current;
    const forwardInput =
      (pressed.has('ArrowUp') ? 1 : 0) - (pressed.has('ArrowDown') ? 1 : 0);
    const strafeInput =
      (pressed.has('ArrowRight') ? 1 : 0) - (pressed.has('ArrowLeft') ? 1 : 0);
    const verticalInput =
      (pressed.has('PageUp') || pressed.has('KeyE') ? 1 : 0) -
      (pressed.has('PageDown') || pressed.has('KeyQ') ? 1 : 0);

    const desiredVel = desiredVelScratchRef.current;
    desiredVel.set(0, 0, 0);

    if (forwardInput !== 0 || strafeInput !== 0 || verticalInput !== 0) {
      const forward = forwardScratchRef.current;
      camera.getWorldDirection(forward);
      forward.y = 0;
      if (forward.lengthSq() < 1e-6) {
        forward.set(0, 0, -1);
      } else {
        forward.normalize();
      }

      const right = rightScratchRef.current;
      right.crossVectors(forward, WORLD_UP).normalize();

      const boost = shiftHeldRef.current ? CAMERA_FLY_BOUNDS.boostMultiplier : 1;
      const horizSpeed = CAMERA_FLY_BOUNDS.baseSpeed * boost;
      const vertSpeed = CAMERA_FLY_BOUNDS.verticalSpeed * boost;

      const horizLen = Math.hypot(forwardInput, strafeInput);
      const normForward = horizLen > 1e-6 ? forwardInput / horizLen : 0;
      const normStrafe = horizLen > 1e-6 ? strafeInput / horizLen : 0;

      desiredVel.addScaledVector(forward, normForward * horizSpeed);
      desiredVel.addScaledVector(right, normStrafe * horizSpeed);
      desiredVel.y = verticalInput * vertSpeed;
    }

    const vel = velocityRef.current;
    const dampingAlpha = 1 - Math.exp(-CAMERA_FLY_BOUNDS.dampingRate * delta);
    vel.lerp(desiredVel, dampingAlpha);

    if (vel.lengthSq() > 1e-6) {
      const clamped = computeClampedFlightStep(
        [camera.position.x, camera.position.y, camera.position.z],
        [controls.target.x, controls.target.y, controls.target.z],
        [vel.x * delta, vel.y * delta, vel.z * delta],
      );
      camera.position.set(clamped.camera[0], clamped.camera[1], clamped.camera[2]);
      controls.target.set(clamped.target[0], clamped.target[1], clamped.target[2]);
      controls.update();
    } else {
      vel.set(0, 0, 0);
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

