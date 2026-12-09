import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { LindeStreamId } from '../../domain/lindePlantModel';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import { createPlant3DDisposableRegistry } from '../plant3d/webglLifecycle';
import {
  classifyLindeRouteFluid,
  computeLindeFluidFlowSpeeds,
} from '../shared/fluidFlow';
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

type MediumKind = 'gas' | 'cryo';

interface PreparedLindeRoute {
  route: LindePipeRoute3D;
  curve: THREE.CatmullRomCurve3;
  maxCount: number;
  medium: MediumKind;
  color: string;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const RIGHT_AXIS = new THREE.Vector3(1, 0, 0);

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
  const phaseByMediumRef = useRef({ gas: 0, cryo: 0 });
  const lastStaticSignatureRef = useRef('');

  const scratch = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tangent: new THREE.Vector3(),
      radial: new THREE.Vector3(),
      quat: new THREE.Quaternion(),
      dummy: new THREE.Object3D(),
    }),
    [],
  );

  const sharedGeometries = useMemo(() => {
    const gas = new THREE.CylinderGeometry(0.011, 0.011, 0.11, 6);
    const cryo = new THREE.OctahedronGeometry(0.02, 0);
    return { gas, cryo };
  }, []);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    registry.trackDisposable(sharedGeometries.gas);
    registry.trackDisposable(sharedGeometries.cryo);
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
      const maxCount = Math.max(6, Math.min(22, Math.round(len * 4.2)));
      const classified = classifyLindeRouteFluid(route.id, route.streamId);
      return {
        route,
        curve,
        maxCount,
        medium: classified.medium === 'cryo' ? 'cryo' : 'gas',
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

  const fluidSpeeds = useMemo(
    () =>
      computeLindeFluidFlowSpeeds({
        annualAirTonnes,
        highPressureBar,
        liquidYieldPct,
        operatingScenario,
        isPlaying,
      }),
    [annualAirTonnes, highPressureBar, liquidYieldPct, operatingScenario, isPlaying],
  );

  const isBlowdown = operatingScenario === 'blowdown';

  useFrame((_, delta) => {
    const densityClamped = Math.min(1, Math.max(0.25, particleDensityScale));
    const stateSig = `${mode}:${annualAirTonnes}:${highPressureBar}:${liquidYieldPct.toFixed(1)}:${operatingScenario}:${isPlaying ? 1 : 0}:${densityClamped.toFixed(2)}:${Object.entries(
      activeLayers,
    )
      .map(([k, v]) => `${k}=${v ? 1 : 0}`)
      .join(',')}`;

    if ((!isPlaying || isBlowdown) && lastStaticSignatureRef.current === stateSig) {
      return;
    }

    if (isPlaying && !isBlowdown) {
      const dt = Math.min(delta, 0.05) * 0.24;
      phaseByMediumRef.current.gas =
        (phaseByMediumRef.current.gas + dt * fluidSpeeds.gas) % 1;
      phaseByMediumRef.current.cryo =
        (phaseByMediumRef.current.cryo + dt * fluidSpeeds.cryo) % 1;
    }
    lastStaticSignatureRef.current = stateSig;

    for (let rIdx = 0; rIdx < preparedRoutes.length; rIdx += 1) {
      const mesh = meshRefs.current[rIdx];
      if (!mesh) continue;

      const prep = preparedRoutes[rIdx];
      const layerOn = activeLayers[prep.route.streamId] && !isBlowdown;
      const ratio =
        prep.medium === 'cryo'
          ? visualParams.liquidDensityRatio
          : visualParams.gasDensityRatio;
      const activeCount = layerOn
        ? Math.max(2, Math.min(prep.maxCount, Math.round(prep.maxCount * ratio * densityClamped)))
        : 0;

      const maxRadialOffset = prep.route.radius * 0.34;
      const routePhase =
        prep.medium === 'cryo'
          ? phaseByMediumRef.current.cryo
          : phaseByMediumRef.current.gas;

      for (let i = 0; i < prep.maxCount; i += 1) {
        if (i >= activeCount) {
          scratch.dummy.position.set(0, -50, 0);
          scratch.dummy.scale.set(0, 0, 0);
          scratch.dummy.updateMatrix();
          mesh.setMatrixAt(i, scratch.dummy.matrix);
          continue;
        }

        const t = (routePhase + i / activeCount) % 1;
        prep.curve.getPointAt(t, scratch.pos);
        prep.curve.getTangentAt(t, scratch.tangent);
        scratch.tangent.normalize();
        scratch.quat.setFromUnitVectors(UP_AXIS, scratch.tangent);

        // Subtle helical shimmer inside inner fluid core
        const swirlAngle = t * Math.PI * 6 + i * 1.9;
        scratch.radial.crossVectors(scratch.tangent, UP_AXIS);
        if (scratch.radial.lengthSq() < 1e-6) {
          scratch.radial.crossVectors(scratch.tangent, RIGHT_AXIS);
        }
        scratch.radial
          .normalize()
          .multiplyScalar(Math.sin(swirlAngle) * maxRadialOffset * (prep.medium === 'cryo' ? 1 : 0.7));

        scratch.dummy.position.copy(scratch.pos).add(scratch.radial);
        scratch.dummy.quaternion.copy(scratch.quat);

        if (prep.medium === 'cryo') {
          const pulse = 0.85 + Math.sin(swirlAngle * 1.5) * 0.25;
          scratch.dummy.scale.set(pulse, pulse * 1.25, pulse);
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
          prep.medium === 'cryo' ? sharedGeometries.cryo : sharedGeometries.gas;
        const streamColor = isThermography
          ? lindeTempToThermalHex(
              resolveLindePipeTempC(prep.route.id, highPressureBar, precoolTempC, isBlowdown),
            )
          : prep.medium === 'cryo'
            ? '#e0f2fe'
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
              metalness={prep.medium === 'cryo' ? 0.12 : 0.18}
              roughness={prep.medium === 'cryo' ? 0.14 : 0.28}
              emissive={streamColor}
              emissiveIntensity={prep.medium === 'cryo' ? 0.55 : 0.45}
              transparent
              opacity={prep.medium === 'cryo' ? 0.85 : 0.48}
              depthWrite={false}
            />
          </instancedMesh>
        );
      })}
    </group>
  );
}
