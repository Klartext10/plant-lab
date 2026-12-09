import type { LindeModuleId, LindeStreamId } from '../../domain/lindePlantModel';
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
  type GraphicsQuality,
  type LindeCameraPresetId,
  type LindeValve3DId,
  type LindeValveRuntimeStatus,
} from './linde3dLayout';
import { lindeTempToThermalHex, resolveLindeCompressorTempC } from './lindeThermography3d';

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
  palette,
}: Linde3DSceneProps) {
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];
  const isBlowdown = operatingScenario === 'blowdown';
  const compTemp = resolveLindeCompressorTempC(highPressureBar, isBlowdown);

  return (
    <>
      <color attach="background" args={[palette.bgCanvas]} />

      {/* Procedural Studio Lighting */}
      <ambientLight intensity={0.62} />
      <hemisphereLight args={[palette.textPrimary, palette.bgSurface2, 0.65]} />
      <directionalLight position={[10, 14, 9]} intensity={1.35} color={palette.textPrimary} />
      {qualityPreset.enableSecondaryLights && (
        <directionalLight position={[-8, 6, -7]} intensity={0.45} color={palette.accentPrimary} />
      )}
      <pointLight
        position={[2.0, 3.8, 0.5]}
        intensity={isBlowdown ? 0.35 : 0.9}
        color={isThermography ? lindeTempToThermalHex(-190) : palette.accentH2o}
      />
      <pointLight
        position={[-3.4, 2.8, 1.5]}
        intensity={isBlowdown ? 0.25 : 0.75}
        color={isThermography ? lindeTempToThermalHex(compTemp) : palette.accentThermal}
      />

      {/* Concrete Plant Pad & Blueprint Grid */}
      <mesh position={[0.0, -0.05, 0.5]} receiveShadow={qualityPreset.enableShadows}>
        <boxGeometry args={[17.2, 0.1, 8.8]} />
        <meshStandardMaterial color={palette.bgSurface1} metalness={0.2} roughness={0.85} />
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
