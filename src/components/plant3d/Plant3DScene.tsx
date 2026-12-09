import { useMemo } from 'react';
import type {
  PlantModuleId,
  ReactorMode,
  StreamId,
  ThermoRegimeId,
  Valve3DId,
} from '../../domain/types';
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

export interface Plant3DSceneProps {
  reactorMode: ReactorMode;
  reactorTempC: number;
  regime: ThermoRegimeId;
  annualCo2Tonnes: number;
  isPlaying: boolean;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  valveStates: Readonly<Record<Valve3DId, ValveRuntimeStatus>>;
  selectedModuleId: PlantModuleId | null;
  selectedValveId: Valve3DId | null;
  onSelectModule: (id: PlantModuleId) => void;
  onSelectValve: (id: Valve3DId) => void;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  isXRay: boolean;
  graphicsQuality: GraphicsQuality;
  palette: Plant3DThemePalette;
}

export function Plant3DScene({
  reactorMode,
  reactorTempC,
  regime,
  annualCo2Tonnes,
  isPlaying,
  activeLayers,
  valveStates,
  selectedModuleId,
  selectedValveId,
  onSelectModule,
  onSelectValve,
  cameraPreset,
  cameraTrigger,
  isXRay,
  graphicsQuality,
  palette,
}: Plant3DSceneProps) {
  const thermal = useMemo(
    () => resolveReactorThermalVisual(reactorTempC, regime, palette),
    [reactorTempC, regime, palette],
  );
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];

  return (
    <>
      <color attach="background" args={[palette.bgCanvas]} />

      {/* Procedural Industrial Studio Lighting (Zero External Requests) */}
      <ambientLight intensity={0.62} />
      <hemisphereLight args={[palette.textPrimary, palette.bgSurface2, 0.65]} />
      <directionalLight position={[10, 14, 9]} intensity={1.35} color={palette.textPrimary} />
      {qualityPreset.enableSecondaryLights && (
        <directionalLight position={[-8, 6, -7]} intensity={0.45} color={palette.accentPrimary} />
      )}
      <pointLight
        position={[2.1, 4.2, -2.1]}
        intensity={thermal.lightIntensity}
        color={thermal.glowColor}
      />

      {/* Industrial Plant Concrete / Steel Pad & Grid */}
      <mesh position={[0.2, -0.05, 0.1]} receiveShadow={qualityPreset.enableShadows}>
        <boxGeometry args={[15.8, 0.1, 9.8]} />
        <meshStandardMaterial color={palette.bgSurface1} metalness={0.2} roughness={0.85} />
      </mesh>
      <gridHelper
        args={[22, 22, palette.borderStrong, palette.borderSubtle]}
        position={[0.2, -0.11, 0.1]}
      />

      <Plant3DCameraRig presetId={cameraPreset} presetTrigger={cameraTrigger} />

      <Plant3DModules
        reactorMode={reactorMode}
        reactorTempC={reactorTempC}
        regime={regime}
        activeLayers={activeLayers}
        isPlaying={isPlaying}
        selectedModuleId={selectedModuleId}
        onSelectModule={onSelectModule}
        isXRay={isXRay}
        palette={palette}
      />

      <Plant3DValves
        reactorMode={reactorMode}
        valveStates={valveStates}
        selectedValveId={selectedValveId}
        onSelectValve={onSelectValve}
        palette={palette}
      />

      <Plant3DStreams
        reactorMode={reactorMode}
        annualCo2Tonnes={annualCo2Tonnes}
        isPlaying={isPlaying}
        activeLayers={activeLayers}
        particleDensityScale={qualityPreset.particleDensityScale}
        palette={palette}
      />
    </>
  );
}
