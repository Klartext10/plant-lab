import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { LindeStreamId } from '../../domain/lindePlantModel';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import { createPlant3DDisposableRegistry } from '../plant3d/webglLifecycle';
import {
  buildLindePipeRoutes3D,
  computeLindeStreamVisualParams,
  resolveLindeStreamColor,
  type LindePipeRoute3D,
} from './linde3dLayout';
import { lindeTempToThermalHex, resolveLindePipeTempC } from './lindeThermography3d';

export interface Linde3DStreamsProps {
  mode: LindeProcessMode;
  annualAirTonnes: number;
  highPressureBar: number;
  precoolTempC: number;
  liquidYieldPct: number;
  operatingScenario: LindeOperatingScenarioId;
  isPlaying: boolean;
  isThermography: boolean;
  activeLayers: Readonly<Record<LindeStreamId, boolean>>;
  particleDensityScale?: number;
  palette: Plant3DThemePalette;
}

type MediumKind = 'gas' | 'liquid';

interface PreparedLindeRoute {
  route: LindePipeRoute3D;
  curve: THREE.CatmullRomCurve3;
  maxCount: number;
  medium: MediumKind;
  color: string;
}

function classifyMedium(streamId: LindeStreamId): MediumKind {
  return streamId === 'lox_liquid' || streamId === 'lin_liquid' ? 'liquid' : 'gas';
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

export function Linde3DStreams({
  mode,
  annualAirTonnes,
  highPressureBar,
  precoolTempC,
  liquidYieldPct,
  operatingScenario,
  isPlaying,
  isThermography,
  activeLayers,
  particleDensityScale = 1,
  palette,
}: Linde3DStreamsProps) {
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
    return { gas, liquid };
  }, []);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    registry.trackDisposable(sharedGeometries.gas);
    registry.trackDisposable(sharedGeometries.liquid);
    return () => {
      registry.disposeAll();
    };
  }, [sharedGeometries]);

  const preparedRoutes = useMemo<PreparedLindeRoute[]>(() => {
    const routes = buildLindePipeRoutes3D(mode);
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
        color: resolveLindeStreamColor(route.streamId, palette),
      };
    });
  }, [mode, palette]);

  useEffect(() => {
    meshRefs.current.length = preparedRoutes.length;
    lastStaticSignatureRef.current = '';
  }, [preparedRoutes]);

  const visualParams = useMemo(
    () => computeLindeStreamVisualParams(annualAirTonnes, liquidYieldPct, operatingScenario),
    [annualAirTonnes, liquidYieldPct, operatingScenario],
  );

  const isBlowdown = operatingScenario === 'blowdown';

  useFrame((_, delta) => {
    const densityClamped = Math.min(1, Math.max(0.25, particleDensityScale));
    const stateSig = `${mode}:${annualAirTonnes}:${liquidYieldPct.toFixed(1)}:${operatingScenario}:${isPlaying ? 1 : 0}:${densityClamped.toFixed(2)}:${Object.entries(
      activeLayers,
    )
      .map(([k, v]) => `${k}=${v ? 1 : 0}`)
      .join(',')}`;

    if ((!isPlaying || isBlowdown) && lastStaticSignatureRef.current === stateSig) {
      return;
    }

    if (isPlaying && !isBlowdown) {
      phaseRef.current =
        (phaseRef.current + Math.min(delta, 0.05) * visualParams.speedMultiplier * 0.28) % 1;
    }
    lastStaticSignatureRef.current = stateSig;

    for (let rIdx = 0; rIdx < preparedRoutes.length; rIdx += 1) {
      const mesh = meshRefs.current[rIdx];
      if (!mesh) continue;

      const prep = preparedRoutes[rIdx];
      const layerOn = activeLayers[prep.route.streamId] && !isBlowdown;
      const ratio =
        prep.medium === 'liquid'
          ? visualParams.liquidDensityRatio
          : visualParams.gasDensityRatio;
      const activeCount = layerOn
        ? Math.max(2, Math.min(prep.maxCount, Math.round(prep.maxCount * ratio * densityClamped)))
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
          scratch.dummy.scale.set(0.95, 1.45, 0.95);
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
    <group name="linde3d-instanced-streams">
      {preparedRoutes.map((prep, idx) => {
        const geometry =
          prep.medium === 'liquid' ? sharedGeometries.liquid : sharedGeometries.gas;
        const streamColor = isThermography
          ? lindeTempToThermalHex(
              resolveLindePipeTempC(prep.route.id, highPressureBar, precoolTempC, isBlowdown),
            )
          : prep.color;

        return (
          <instancedMesh
            key={`${mode}-${prep.route.id}`}
            ref={(el) => {
              meshRefs.current[idx] = el;
            }}
            args={[geometry, undefined, prep.maxCount]}
            frustumCulled={false}
          >
            <meshStandardMaterial
              color={streamColor}
              metalness={prep.medium === 'liquid' ? 0.1 : 0.22}
              roughness={prep.medium === 'liquid' ? 0.12 : 0.25}
              emissive={streamColor}
              emissiveIntensity={prep.medium === 'liquid' ? 0.48 : 0.55}
            />
          </instancedMesh>
        );
      })}
    </group>
  );
}
