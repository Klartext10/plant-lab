import { useFrame } from '@react-three/fiber';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThemeMode } from '../../domain/types';
import { createPlant3DDisposableRegistry } from '../plant3d/webglLifecycle';
import {
  advanceFluidTextureOffsets,
  buildPipeCollarTransforms,
  createFluidNormalScale,
  resolveFluidCoreMaterialState,
  resolveOuterPipeJacketState,
  scaleTubeGeometryUVs,
  type FluidChannelMaps,
  type FluidFlowSpeeds,
  type FluidMediumType,
  type FluidVisualVariant,
  type SharedFluidTextureBank,
} from './fluidFlow';
import type { GraphicsQuality, Vec3Tuple } from './viewportMath';

export interface FluidPipeDescriptor {
  id: string;
  points: readonly Vec3Tuple[];
  radius: number;
  medium: FluidMediumType;
  variant: FluidVisualVariant;
  isLayerVisible: boolean;
  isCryo: boolean;
  thermalColor?: string | null;
  thermalEmissive?: number;
}

export interface FluidFlowPipingProps {
  name?: string;
  pipes: readonly FluidPipeDescriptor[];
  fluidBank: SharedFluidTextureBank;
  graphicsQuality: GraphicsQuality;
  theme?: ThemeMode;
  isXRay: boolean;
  isThermography: boolean;
}

export interface FluidFlowAnimatorProps {
  fluidBank: SharedFluidTextureBank;
  speeds: FluidFlowSpeeds;
}

export function FluidFlowAnimator({ fluidBank, speeds }: FluidFlowAnimatorProps) {
  useFrame((_, delta) => {
    advanceFluidTextureOffsets(fluidBank, delta, speeds);
  });
  return null;
}

interface InnerCoreMeshProps {
  geometry: THREE.TubeGeometry;
  medium: FluidMediumType;
  variant: FluidVisualVariant;
  channel: FluidChannelMaps;
  graphicsQuality: GraphicsQuality;
  normalScale: THREE.Vector2;
  isLayerVisible: boolean;
  isXRay: boolean;
  isThermography: boolean;
  thermalColor: string | null;
  thermalEmissive: number;
}

function FluidCoreTubeMesh({
  geometry,
  medium,
  variant,
  channel,
  graphicsQuality,
  normalScale,
  isLayerVisible,
  isXRay,
  isThermography,
  thermalColor,
  thermalEmissive,
}: InnerCoreMeshProps) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const resolved = resolveFluidCoreMaterialState({
    medium,
    variant,
    channel,
    quality: graphicsQuality,
    isLayerVisible,
    isXRay,
    isThermography,
    thermalColor,
    thermalEmissive,
  });

  useLayoutEffect(() => {
    const mat = matRef.current;
    if (!mat) return;
    mat.needsUpdate = true;
  }, [resolved.map, resolved.normalMap, resolved.visible]);

  if (!resolved.visible) return null;

  return (
    <mesh geometry={geometry} renderOrder={1}>
      <meshStandardMaterial
        ref={matRef}
        color={resolved.color}
        map={resolved.map}
        normalMap={resolved.normalMap}
        normalScale={normalScale}
        metalness={resolved.metalness}
        roughness={resolved.roughness}
        emissive={resolved.emissive}
        emissiveIntensity={resolved.emissiveIntensity}
        transparent
        opacity={resolved.opacity}
        depthWrite={false}
      />
    </mesh>
  );
}

export function FluidFlowPiping({
  name = 'shared-double-walled-piping',
  pipes,
  fluidBank,
  graphicsQuality,
  theme = 'dark',
  isXRay,
  isThermography,
}: FluidFlowPipingProps) {
  const collarInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const normalScale = useMemo(() => createFluidNormalScale(graphicsQuality), [graphicsQuality]);

  // Serialize route geometry inputs so changing colors/thermal state does not rebuild TubeGeometries
  const geometrySpecKey = useMemo(
    () =>
      pipes
        .map(
          (p) =>
            `${p.id}:${p.radius}:${p.medium}:${p.points.map((v) => v.join(',')).join(';')}`,
        )
        .join('|'),
    [pipes],
  );

  const builtPipes = useMemo(() => {
    const radialSegments = graphicsQuality === 'eco' ? 8 : 10;
    return pipes.map((pipe) => {
      const vecs = pipe.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
      const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.12);
      const length = curve.getLength();
      const tubularSegments =
        graphicsQuality === 'eco'
          ? Math.max(10, Math.min(20, pipe.points.length * 5))
          : Math.max(12, Math.min(28, pipe.points.length * 7));

      const outerGeometry = new THREE.TubeGeometry(
        curve,
        tubularSegments,
        pipe.radius * 1.04,
        radialSegments,
        false,
      );
      const innerGeometry = new THREE.TubeGeometry(
        curve,
        tubularSegments,
        pipe.radius * 0.74,
        radialSegments,
        false,
      );
      scaleTubeGeometryUVs(innerGeometry, length, pipe.medium);

      return {
        id: pipe.id,
        outerGeometry,
        innerGeometry,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geometrySpecKey, graphicsQuality]);

  const collarTransforms = useMemo(
    () =>
      buildPipeCollarTransforms(
        pipes.map((p) => ({ points: p.points, radius: p.radius })),
        graphicsQuality === 'eco' ? 1.35 : 0.95,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [geometrySpecKey, graphicsQuality],
  );

  const collarUnitGeometry = useMemo(
    () => new THREE.CylinderGeometry(1, 1, 0.042, graphicsQuality === 'eco' ? 10 : 14),
    [graphicsQuality],
  );

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    for (const item of builtPipes) {
      registry.trackDisposable(item.outerGeometry);
      registry.trackDisposable(item.innerGeometry);
    }
    registry.trackDisposable(collarUnitGeometry);
    return () => {
      registry.disposeAll();
    };
  }, [builtPipes, collarUnitGeometry]);

  useLayoutEffect(() => {
    const mesh = collarInstancedRef.current;
    if (!mesh || collarTransforms.length === 0) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < collarTransforms.length; i += 1) {
      const tr = collarTransforms[i];
      dummy.position.set(tr.position[0], tr.position[1], tr.position[2]);
      dummy.quaternion.set(tr.quaternion[0], tr.quaternion[1], tr.quaternion[2], tr.quaternion[3]);
      dummy.scale.set(tr.radius, 1, tr.radius);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [collarTransforms]);

  const collarColor = theme === 'light' ? '#64748b' : '#475569';

  return (
    <group name={name}>
      {pipes.map((pipe, idx) => {
        const geos = builtPipes[idx];
        if (!geos) return null;

        const channel = fluidBank[pipe.medium];
        const outerState = resolveOuterPipeJacketState({
          isCryo: pipe.isCryo,
          isLayerVisible: pipe.isLayerVisible,
          isXRay,
          isThermography,
          thermalColor: pipe.thermalColor ?? null,
          theme,
        });

        return (
          <group key={pipe.id} name={`double-pipe-${pipe.id}`}>
            <FluidCoreTubeMesh
              geometry={geos.innerGeometry}
              medium={pipe.medium}
              variant={pipe.variant}
              channel={channel}
              graphicsQuality={graphicsQuality}
              normalScale={normalScale}
              isLayerVisible={pipe.isLayerVisible}
              isXRay={isXRay}
              isThermography={isThermography}
              thermalColor={pipe.thermalColor ?? null}
              thermalEmissive={pipe.thermalEmissive ?? 0.28}
            />

            <mesh geometry={geos.outerGeometry} renderOrder={2}>
              <meshStandardMaterial
                color={outerState.color}
                metalness={outerState.metalness}
                roughness={outerState.roughness}
                emissive={outerState.emissive}
                emissiveIntensity={outerState.emissiveIntensity}
                envMapIntensity={isXRay ? 0.85 : 1.35}
                transparent
                opacity={outerState.opacity}
                depthWrite={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Metallic Sight-Glass Reinforcement Collars rendered in 1 InstancedMesh draw call */}
      {collarTransforms.length > 0 && (
        <instancedMesh
          key={`collars-${collarTransforms.length}-${graphicsQuality}`}
          ref={collarInstancedRef}
          args={[collarUnitGeometry, undefined, collarTransforms.length]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            key={isXRay ? 'collar-xray' : 'collar-solid'}
            color={collarColor}
            metalness={0.72}
            roughness={0.3}
            transparent={isXRay}
            opacity={isXRay ? 0.22 : 1}
            depthWrite={!isXRay}
          />
        </instancedMesh>
      )}
    </group>
  );
}
