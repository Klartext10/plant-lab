import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef, type ComponentRef } from 'react';
import * as THREE from 'three';
import {
  DEFAULT_CAMERA_FLY_BOUNDS,
  computeClampedFlightStep,
  normalizeFlightKey,
  shouldIgnoreFlightKeyEvent,
  type CameraFlyBounds,
  type CameraGoal,
  type FlightKeyId,
  type OrbitLimitsConfig,
} from './viewportMath';

export interface FreeFlyCameraRigProps {
  goal: CameraGoal;
  goalTrigger: number;
  orbitLimits: OrbitLimitsConfig;
  flyBounds?: CameraFlyBounds;
  onManualOverride?: () => void;
}

const WORLD_UP = new THREE.Vector3(0, 1, 0);

export function FreeFlyCameraRig({
  goal,
  goalTrigger,
  orbitLimits,
  flyBounds = DEFAULT_CAMERA_FLY_BOUNDS,
  onManualOverride,
}: FreeFlyCameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  const onManualOverrideRef = useRef(onManualOverride);
  useEffect(() => {
    onManualOverrideRef.current = onManualOverride;
  }, [onManualOverride]);

  const isTransitioningRef = useRef(false);
  const goalPositionRef = useRef(new THREE.Vector3(...goal.position));
  const goalTargetRef = useRef(new THREE.Vector3(...goal.target));

  const pressedKeysRef = useRef<Set<FlightKeyId>>(new Set());
  const shiftHeldRef = useRef(false);
  const velocityRef = useRef(new THREE.Vector3());
  const forwardScratchRef = useRef(new THREE.Vector3());
  const rightScratchRef = useRef(new THREE.Vector3());
  const desiredVelScratchRef = useRef(new THREE.Vector3());

  useEffect(() => {
    goalPositionRef.current.set(...goal.position);
    goalTargetRef.current.set(...goal.target);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || goalTrigger === 0) {
      camera.position.copy(goalPositionRef.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(goalTargetRef.current);
        controlsRef.current.update();
      }
      isTransitioningRef.current = false;
      return;
    }

    isTransitioningRef.current = true;
  }, [goal.position, goal.target, goalTrigger, camera]);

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
      onManualOverrideRef.current?.();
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

      const boost = shiftHeldRef.current ? flyBounds.boostMultiplier : 1;
      const horizSpeed = flyBounds.baseSpeed * boost;
      const vertSpeed = flyBounds.verticalSpeed * boost;

      const horizLen = Math.hypot(forwardInput, strafeInput);
      const normForward = horizLen > 1e-6 ? forwardInput / horizLen : 0;
      const normStrafe = horizLen > 1e-6 ? strafeInput / horizLen : 0;

      desiredVel.addScaledVector(forward, normForward * horizSpeed);
      desiredVel.addScaledVector(right, normStrafe * horizSpeed);
      desiredVel.y = verticalInput * vertSpeed;
    }

    const vel = velocityRef.current;
    const dampingAlpha = 1 - Math.exp(-flyBounds.dampingRate * delta);
    vel.lerp(desiredVel, dampingAlpha);

    if (vel.lengthSq() > 1e-6) {
      const clamped = computeClampedFlightStep(
        [camera.position.x, camera.position.y, camera.position.z],
        [controls.target.x, controls.target.y, controls.target.z],
        [vel.x * delta, vel.y * delta, vel.z * delta],
        flyBounds,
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
      minDistance={orbitLimits.minDistance}
      maxDistance={orbitLimits.maxDistance}
      minPolarAngle={orbitLimits.minPolarAngle}
      maxPolarAngle={orbitLimits.maxPolarAngle}
      onStart={() => {
        isTransitioningRef.current = false;
        onManualOverrideRef.current?.();
      }}
    />
  );
}
