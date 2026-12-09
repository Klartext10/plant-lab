import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ReactorMode, StreamId } from '../../domain/types';
import {
  buildPipeRoutes3D,
  computeStreamVisualParams,
  type PipeRoute3D,
} from './plant3dLayout';
import type { Plant3DThemePalette } from './themePalette3d';
import { resolvePipeTempC, temperatureToThermalHex } from './thermography3d';
import { createPlant3DDisposableRegistry } from './webglLifecycle';

export interface Plant3DStreamsProps {
  reactorMode: ReactorMode;
  annualCo2Tonnes: number;
  reactorTempC?: number;
  isPlaying: boolean;
  isThermography?: boolean;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  particleDensityScale?: number;
  palette: Plant3DThemePalette;
}

type MediumCategory = 'gas' | 'liquid' | 'solid';

interface PreparedRoute {
  route: PipeRoute3D;
  curve: THREE.CatmullRomCurve3;
  maxCount: number;
  medium: MediumCategory;
  color: string;
}

function classifyMedium(streamId: StreamId): MediumCategory {
  if (streamId === 'h2o_recycle') return 'liquid';
  if (streamId === 'solid_carbon') return 'solid';
  return 'gas';
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

export function Plant3DStreams({
  reactorMode,
  annualCo2Tonnes,
  reactorTempC = 580,
  isPlaying,
  isThermography = false,
  activeLayers,
  particleDensityScale = 1,
  palette,
}: Plant3DStreamsProps) {
  const meshRefs = useRef<Array<THREE.InstancedMesh | null>>([]);
  const phaseRef = useRef(0);
  const lastStaticSignatureRef = useRef('');

  const scratch = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
      dummy: new THREE.Object3D(),
    }),
    [],
  );

  const sharedGeometries = useMemo(() => {
    const gas = new THREE.CylinderGeometry(0.028, 0.028, 0.16, 8);
    const liquid = new THREE.SphereGeometry(0.044, 10, 10);
    const solid = new THREE.DodecahedronGeometry(0.046, 0);
    return { gas, liquid, solid };
  }, []);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    registry.trackDisposable(sharedGeometries.gas);
    registry.trackDisposable(sharedGeometries.liquid);
    registry.trackDisposable(sharedGeometries.solid);
    return () => {
      registry.disposeAll();
    };
  }, [sharedGeometries]);

  const preparedRoutes = useMemo<PreparedRoute[]>(() => {
    const routes = buildPipeRoutes3D(reactorMode);
    return routes.map((route) => {
      const curvePoints = route.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
      const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.12);
      const len = curve.getLength();
      const maxCount = Math.max(6, Math.min(24, Math.round(len * 4.5)));
      return {
        route,
        curve,
        maxCount,
        medium: classifyMedium(route.streamId),
        color: palette[route.accentKey],
      };
    });
  }, [reactorMode, palette]);

  useEffect(() => {
    meshRefs.current.length = preparedRoutes.length;
    lastStaticSignatureRef.current = '';
  }, [preparedRoutes]);

  const visualParams = useMemo(
    () => computeStreamVisualParams(annualCo2Tonnes),
    [annualCo2Tonnes],
  );

  useFrame((_, delta) => {
    const densityClamped = Math.min(1, Math.max(0.25, particleDensityScale));
    const stateSig = `${reactorMode}:${annualCo2Tonnes}:${isPlaying ? 1 : 0}:${densityClamped.toFixed(2)}:${Object.entries(activeLayers)
      .map(([k, v]) => `${k}=${v ? 1 : 0}`)
      .join(',')}`;

    if (!isPlaying && lastStaticSignatureRef.current === stateSig) {
      return;
    }

    if (isPlaying) {
      phaseRef.current = (phaseRef.current + Math.min(delta, 0.05) * visualParams.speedMultiplier * 0.28) % 1;
    }
    lastStaticSignatureRef.current = stateSig;

    for (let rIdx = 0; rIdx < preparedRoutes.length; rIdx += 1) {
      const mesh = meshRefs.current[rIdx];
      if (!mesh) continue;

      const prep = preparedRoutes[rIdx];
      const layerOn = activeLayers[prep.route.streamId];
      const activeCount = layerOn
        ? Math.max(
            2,
            Math.min(
              prep.maxCount,
              Math.round(prep.maxCount * visualParams.activeDensityRatio * densityClamped),
            ),
          )
        : 0;

      for (let i = 0; i < prep.maxCount; i += 1) {
        if (i >= activeCount) {
          scratch.dummy.position.set(0, -50, 0);
          scratch.dummy.scale.set(0, 0, 0);
          scratch.dummy.updateMatrix();
          mesh.setMatrixAt(i, scratch.dummy.matrix);
          continue;
        }

        const t = (phaseRef.current + i / activeCount) % 1;
        prep.curve.getPointAt(t, scratch.pos);
        prep.curve.getTangentAt(t, scratch.tangent);
        scratch.tangent.normalize();
        scratch.quat.setFromUnitVectors(UP_AXIS, scratch.tangent);

        scratch.dummy.position.copy(scratch.pos);
        scratch.dummy.quaternion.copy(scratch.quat);

        if (prep.medium === 'liquid') {
          scratch.dummy.scale.set(0.95, 1.55, 0.95);
        } else if (prep.medium === 'solid') {
          scratch.dummy.scale.set(1.05, 1.05, 1.05);
        } else {
          scratch.dummy.scale.set(1, 1, 1);
        }

        scratch.dummy.updateMatrix();
        mesh.setMatrixAt(i, scratch.dummy.matrix);
      }

      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group name="plant3d-instanced-streams">
      {preparedRoutes.map((prep, idx) => {
        const geometry =
          prep.medium === 'liquid'
            ? sharedGeometries.liquid
            : prep.medium === 'solid'
              ? sharedGeometries.solid
              : sharedGeometries.gas;
        const streamColor = isThermography
          ? temperatureToThermalHex(
              resolvePipeTempC(prep.route.id, prep.route.streamId, reactorTempC),
            )
          : prep.color;

        return (
          <instancedMesh
            key={`${reactorMode}-${prep.route.id}`}
            ref={(el) => {
              meshRefs.current[idx] = el;
            }}
            args={[geometry, undefined, prep.maxCount]}
            frustumCulled={false}
          >
            {prep.medium === 'liquid' ? (
              <meshStandardMaterial
                color={streamColor}
                metalness={0.08}
                roughness={0.12}
                emissive={streamColor}
                emissiveIntensity={0.42}
              />
            ) : prep.medium === 'solid' ? (
              <meshStandardMaterial
                color={isThermography ? streamColor : '#1f2937'}
                metalness={0.18}
                roughness={0.85}
                emissive={streamColor}
                emissiveIntensity={isThermography ? 0.36 : 0.22}
              />
            ) : (
              <meshStandardMaterial
                color={streamColor}
                metalness={0.2}
                roughness={0.25}
                emissive={streamColor}
                emissiveIntensity={0.55}
              />
            )}
          </instancedMesh>
        );
      })}
    </group>
  );
}
