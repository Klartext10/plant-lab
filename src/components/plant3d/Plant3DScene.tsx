import { useMemo } from 'react';
import type {
  PlantModuleId,
  ReactorMode,
  StreamId,
  ThemeMode,
  ThermoRegimeId,
  Valve3DId,
} from '../../domain/types';
import { FluidFlowAnimator } from '../shared/FluidFlowPiping';
import {
  PbrStandardMaterial,
  PlantStudioEnvironment,
} from '../shared/PlantStudioEnvironment';
import {
  computeBoschFluidFlowSpeeds,
  useSharedFluidFlowTextures,
} from '../shared/fluidFlow';
import { useSharedPlantPbrTextures } from '../shared/pbrMaterials';
import type { CameraGoal } from '../shared/viewportMath';
import { Plant3DCameraRig } from './Plant3DCameraRig';
import { Plant3DModules } from './Plant3DModules';
import { Plant3DStreams } from './Plant3DStreams';
import { Plant3DValves } from './Plant3DValves';
import {
  GRAPHICS_QUALITY_PRESETS,
  resolveReactorThermalVisual,
  type CameraPresetId,
  type GraphicsQuality,
  type ValveRuntimeStatus,
} from './plant3dLayout';
import type { Plant3DThemePalette } from './themePalette3d';
import { temperatureToThermalHex } from './thermography3d';

export interface Plant3DSceneProps {
  reactorMode: ReactorMode;
  reactorTempC: number;
  regime: ThermoRegimeId;
  annualCo2Tonnes: number;
  isPlaying: boolean;
  isEmergencyShutdown?: boolean;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  valveStates: Readonly<Record<Valve3DId, ValveRuntimeStatus>>;
  selectedModuleId: PlantModuleId | null;
  tourModuleId?: PlantModuleId | null;
  selectedValveId: Valve3DId | null;
  onSelectModule: (id: PlantModuleId) => void;
  onSelectValve: (id: Valve3DId) => void;
  cameraPreset: CameraPresetId;
  cameraGoal?: CameraGoal;
  cameraTrigger: number;
  onCameraManualOverride?: () => void;
  isXRay: boolean;
  isThermography?: boolean;
  graphicsQuality: GraphicsQuality;
  theme?: ThemeMode;
  palette: Plant3DThemePalette;
}

export function Plant3DScene({
  reactorMode,
  reactorTempC,
  regime,
  annualCo2Tonnes,
  isPlaying,
  isEmergencyShutdown = false,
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
  isThermography = false,
  graphicsQuality,
  theme = 'dark',
  palette,
}: Plant3DSceneProps) {
  const thermal = useMemo(
    () => resolveReactorThermalVisual(reactorTempC, regime, palette),
    [reactorTempC, regime, palette],
  );
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];
  const pbr = useSharedPlantPbrTextures(graphicsQuality);
  const fluidBank = useSharedFluidFlowTextures(graphicsQuality);

  const fluidSpeeds = useMemo(
    () =>
      computeBoschFluidFlowSpeeds({
        annualCo2Tonnes,
        reactorTempC,
        isEmergencyShutdown,
        isPlaying,
      }),
    [annualCo2Tonnes, reactorTempC, isEmergencyShutdown, isPlaying],
  );

  const pointLightColor = isThermography
    ? temperatureToThermalHex(reactorTempC)
    : thermal.glowColor;
  const pointLightIntensity = isEmergencyShutdown && !isThermography
    ? 0.35
    : thermal.lightIntensity;

  return (
    <>
      <FluidFlowAnimator fluidBank={fluidBank} speeds={fluidSpeeds} />
      <color attach="background" args={[palette.bgCanvas]} />
      <PlantStudioEnvironment quality={graphicsQuality} theme={theme} />

      <pointLight
        position={[2.1, 4.2, -2.1]}
        intensity={pointLightIntensity}
        color={pointLightColor}
      />

      {/* Industrial Plant Concrete / Treadplate Steel Pad & Grid */}
      <mesh position={[0.2, -0.05, 0.1]} receiveShadow={qualityPreset.enableShadows}>
        <boxGeometry args={[15.8, 0.1, 9.8]} />
        <PbrStandardMaterial
          preset="darkTreadplate"
          pbr={pbr.floorTreadplate}
          quality={graphicsQuality}
          theme={theme}
          tintColor={theme === 'light' ? '#e2e8f0' : '#cbd5e1'}
          fallbackColor={palette.bgSurface1}
        />
      </mesh>
      <gridHelper
        args={[22, 22, palette.borderStrong, palette.borderSubtle]}
        position={[0.2, -0.11, 0.1]}
      />

      <Plant3DCameraRig
        presetId={cameraPreset}
        goal={cameraGoal}
        presetTrigger={cameraTrigger}
        onManualOverride={onCameraManualOverride}
      />

      <Plant3DModules
        reactorMode={reactorMode}
        reactorTempC={reactorTempC}
        regime={regime}
        activeLayers={activeLayers}
        isPlaying={isPlaying}
        isEmergencyShutdown={isEmergencyShutdown}
        selectedModuleId={selectedModuleId}
        tourModuleId={tourModuleId}
        onSelectModule={onSelectModule}
        isXRay={isXRay}
        isThermography={isThermography}
        graphicsQuality={graphicsQuality}
        fluidBank={fluidBank}
        theme={theme}
        palette={palette}
      />

      <Plant3DValves
        reactorMode={reactorMode}
        valveStates={valveStates}
        selectedValveId={selectedValveId}
        onSelectValve={onSelectValve}
        graphicsQuality={graphicsQuality}
        theme={theme}
        isThermography={isThermography}
        palette={palette}
      />

      <Plant3DStreams
        reactorMode={reactorMode}
        annualCo2Tonnes={annualCo2Tonnes}
        reactorTempC={reactorTempC}
        isPlaying={isPlaying}
        isEmergencyShutdown={isEmergencyShutdown}
        isThermography={isThermography}
        activeLayers={activeLayers}
        particleDensityScale={qualityPreset.particleDensityScale}
        palette={palette}
      />
    </>
  );
}
