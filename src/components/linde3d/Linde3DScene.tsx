import { useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { LindeModuleId, LindeStreamId } from '../../domain/lindePlantModel';
import type { ThemeMode } from '../../domain/types';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import { FreeFlyCameraRig } from '../shared/FreeFlyCameraRig';
import type { CameraGoal } from '../shared/viewportMath';
import { Linde3DModules } from './Linde3DModules';
import { Linde3DStreams } from './Linde3DStreams';
import { Linde3DValves } from './Linde3DValves';
import {
  GRAPHICS_QUALITY_PRESETS,
  LINDE_CAMERA_PRESETS,
  LINDE_FLY_BOUNDS,
  LINDE_ORBIT_LIMITS,
  resolveLindeMaterialPalette,
  type GraphicsQuality,
  type LindeCameraPresetId,
  type LindeValve3DId,
  type LindeValveRuntimeStatus,
} from './linde3dLayout';
import { lindeTempToThermalHex, resolveLindeCompressorTempC } from './lindeThermography3d';

function LindeProceduralEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    if (!gl || !scene) return;
    let disposed = false;
    const prevEnv = scene.environment;
    let pmrem: THREE.PMREMGenerator | null = null;
    let roomEnv: RoomEnvironment | null = null;
    let envRT: THREE.WebGLRenderTarget | null = null;

    try {
      pmrem = new THREE.PMREMGenerator(gl);
      roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);
      if (!disposed) {
        scene.environment = envRT.texture;
        if ('environmentIntensity' in scene) {
          (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = 0.72;
        }
      }
    } catch {
      // Ignore PMREM init failures in headless/mocked contexts
    }

    return () => {
      disposed = true;
      scene.environment = prevEnv;
      envRT?.dispose();
      roomEnv?.dispose();
      pmrem?.dispose();
    };
  }, [gl, scene]);

  return null;
}

export interface Linde3DSceneProps {
  mode: LindeProcessMode;
  annualAirTonnes: number;
  highPressureBar: number;
  precoolTempC: number;
  liquidYieldPct: number;
  operatingScenario: LindeOperatingScenarioId;
  isPlaying: boolean;
  activeLayers: Readonly<Record<LindeStreamId, boolean>>;
  valveStates: Readonly<Record<LindeValve3DId, LindeValveRuntimeStatus>>;
  selectedModuleId: LindeModuleId | null;
  tourModuleId?: LindeModuleId | null;
  selectedValveId: LindeValve3DId | null;
  onSelectModule: (id: LindeModuleId) => void;
  onSelectValve: (id: LindeValve3DId) => void;
  cameraPreset: LindeCameraPresetId;
  cameraGoal?: CameraGoal;
  cameraTrigger: number;
  onCameraManualOverride?: () => void;
  isXRay: boolean;
  isThermography: boolean;
  graphicsQuality: GraphicsQuality;
  theme?: ThemeMode;
  palette: Plant3DThemePalette;
}

export function Linde3DScene({
  mode,
  annualAirTonnes,
  highPressureBar,
  precoolTempC,
  liquidYieldPct,
  operatingScenario,
  isPlaying,
  activeLayers,
  valveStates,
  selectedModuleId,
  tourModuleId = null,
  selectedValveId,
  onSelectModule,
  onSelectValve,
  cameraPreset,
  cameraGoal,
  cameraTrigger,
  onCameraManualOverride,
  isXRay,
  isThermography,
  graphicsQuality,
  theme = 'dark',
  palette,
}: Linde3DSceneProps) {
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];
  const matPalette = useMemo(() => resolveLindeMaterialPalette(theme), [theme]);
  const isBlowdown = operatingScenario === 'blowdown';
  const compTemp = resolveLindeCompressorTempC(highPressureBar, isBlowdown);

  return (
    <>
      <color attach="background" args={[palette.bgCanvas]} />
      <LindeProceduralEnvironment />

      {/* Balanced Industrial Studio Lighting + Key & Fill Directional Lights */}
      <ambientLight intensity={0.82} />
      <hemisphereLight args={['#f8fafc', '#334155', 0.92]} />
      <directionalLight position={[11, 15, 10]} intensity={1.75} color="#ffffff" />
      <directionalLight
        position={[-10, 8, -8]}
        intensity={qualityPreset.enableSecondaryLights ? 0.9 : 0.6}
        color="#bae6fd"
      />
      <pointLight
        position={[2.0, 3.8, 0.5]}
        intensity={isBlowdown ? 0.45 : 1.05}
        color={isThermography ? lindeTempToThermalHex(-190) : palette.accentH2o}
      />
      <pointLight
        position={[-3.4, 2.8, 1.5]}
        intensity={isBlowdown ? 0.35 : 0.9}
        color={isThermography ? lindeTempToThermalHex(compTemp) : palette.accentThermal}
      />

      {/* Concrete / Steel Plant Pad & Perimeter Curb */}
      <mesh position={[0.0, -0.05, 0.5]} receiveShadow={qualityPreset.enableShadows}>
        <boxGeometry args={[17.2, 0.1, 8.8]} />
        <meshStandardMaterial color={matPalette.padBase} metalness={0.18} roughness={0.78} />
      </mesh>
      <mesh position={[0.0, -0.08, 0.5]}>
        <boxGeometry args={[17.4, 0.06, 9.0]} />
        <meshStandardMaterial color={matPalette.padCurb} metalness={0.3} roughness={0.6} />
      </mesh>
      <gridHelper
        args={[24, 24, palette.borderStrong, palette.borderSubtle]}
        position={[0.0, -0.11, 0.5]}
      />

      <FreeFlyCameraRig
        goal={cameraGoal ?? LINDE_CAMERA_PRESETS[cameraPreset]}
        goalTrigger={cameraTrigger}
        orbitLimits={LINDE_ORBIT_LIMITS}
        flyBounds={LINDE_FLY_BOUNDS}
        onManualOverride={onCameraManualOverride}
      />

      <Linde3DModules
        mode={mode}
        highPressureBar={highPressureBar}
        precoolTempC={precoolTempC}
        operatingScenario={operatingScenario}
        activeLayers={activeLayers}
        isPlaying={isPlaying}
        selectedModuleId={selectedModuleId}
        tourModuleId={tourModuleId}
        onSelectModule={onSelectModule}
        isXRay={isXRay}
        isThermography={isThermography}
        theme={theme}
        palette={palette}
      />

      <Linde3DValves
        valveStates={valveStates}
        selectedValveId={selectedValveId}
        onSelectValve={onSelectValve}
        palette={palette}
      />

      <Linde3DStreams
        mode={mode}
        annualAirTonnes={annualAirTonnes}
        highPressureBar={highPressureBar}
        precoolTempC={precoolTempC}
        liquidYieldPct={liquidYieldPct}
        operatingScenario={operatingScenario}
        isPlaying={isPlaying}
        isThermography={isThermography}
        activeLayers={activeLayers}
        particleDensityScale={qualityPreset.particleDensityScale}
        palette={palette}
      />
    </>
  );
}
