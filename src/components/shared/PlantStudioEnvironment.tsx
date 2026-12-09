import { useThree } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../../domain/types';
import {
  resolvePbrMaterialState,
  resolveStudioLightPreset,
  setupSharedStudioEnvironment,
  type ResolvePbrMaterialInput,
} from './pbrMaterials';
import type { GraphicsQuality } from './viewportMath';

export interface PlantStudioEnvironmentProps {
  quality: GraphicsQuality;
  theme?: ThemeMode;
}

export function PlantStudioEnvironment({
  quality,
  theme = 'dark',
}: PlantStudioEnvironmentProps) {
  const { gl, scene } = useThree();
  const preset = useMemo(() => resolveStudioLightPreset(quality, theme), [quality, theme]);

  useEffect(() => {
    if (!gl || !scene) return;
    return setupSharedStudioEnvironment(gl, scene, { quality, theme });
  }, [gl, scene, quality, theme]);

  return (
    <>
      <ambientLight intensity={preset.ambientIntensity} />
      <hemisphereLight args={[preset.hemiSkyColor, preset.hemiGroundColor, preset.hemiIntensity]} />
      <directionalLight
        position={[...preset.keyPosition]}
        intensity={preset.keyIntensity}
        color={preset.keyColor}
        castShadow={preset.keyCastShadow}
        shadow-mapSize-width={preset.keyShadowMapSize}
        shadow-mapSize-height={preset.keyShadowMapSize}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-near={1}
        shadow-camera-far={40}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[...preset.fillPosition]}
        intensity={preset.fillIntensity}
        color={preset.fillColor}
      />
      {preset.rimIntensity > 0 && (
        <directionalLight
          position={[...preset.rimPosition]}
          intensity={preset.rimIntensity}
          color={preset.rimColor}
        />
      )}
    </>
  );
}

export interface PbrStandardMaterialProps extends ResolvePbrMaterialInput {
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  depthWrite?: boolean;
  side?: THREE.Side;
  polygonOffset?: boolean;
  polygonOffsetFactor?: number;
}

export function PbrStandardMaterial({
  emissive = '#000000',
  emissiveIntensity = 0,
  transparent = false,
  opacity = 1,
  depthWrite = true,
  side = THREE.FrontSide,
  polygonOffset = false,
  polygonOffsetFactor = 0,
  ...input
}: PbrStandardMaterialProps) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const resolved = resolvePbrMaterialState(input);

  useLayoutEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    mat.needsUpdate = true;
  }, [resolved.map, resolved.bumpMap, resolved.roughnessMap, transparent]);

  return (
    <meshStandardMaterial
      ref={matRef}
      color={resolved.color}
      map={resolved.map}
      bumpMap={resolved.bumpMap}
      bumpScale={resolved.bumpScale}
      roughnessMap={resolved.roughnessMap}
      metalness={resolved.metalness}
      roughness={resolved.roughness}
      emissive={emissive}
      emissiveIntensity={emissiveIntensity}
      transparent={transparent}
      opacity={opacity}
      depthWrite={depthWrite}
      side={side}
      polygonOffset={polygonOffset}
      polygonOffsetFactor={polygonOffsetFactor}
    />
  );
}
