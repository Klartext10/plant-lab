import type { PlantModuleId, ReactorMode } from '../../domain/types';
import { Plant3DCameraRig } from './Plant3DCameraRig';
import { Plant3DModules } from './Plant3DModules';
import type { CameraPresetId } from './plant3dLayout';
import type { Plant3DThemePalette } from './themePalette3d';

export interface Plant3DSceneProps {
  reactorMode: ReactorMode;
  selectedModuleId: PlantModuleId | null;
  onSelectModule: (id: PlantModuleId) => void;
  cameraPreset: CameraPresetId;
  cameraTrigger: number;
  isXRay: boolean;
  palette: Plant3DThemePalette;
}

export function Plant3DScene({
  reactorMode,
  selectedModuleId,
  onSelectModule,
  cameraPreset,
  cameraTrigger,
  isXRay,
  palette,
}: Plant3DSceneProps) {
  return (
    <>
      <color attach="background" args={[palette.bgCanvas]} />

      {/* Procedural Industrial Studio Lighting (Zero External Requests) */}
      <ambientLight intensity={0.62} />
      <hemisphereLight args={[palette.textPrimary, palette.bgSurface2, 0.65]} />
      <directionalLight position={[10, 14, 9]} intensity={1.35} color={palette.textPrimary} />
      <directionalLight position={[-8, 6, -7]} intensity={0.45} color={palette.accentPrimary} />
      <pointLight position={[2.1, 4.2, -2.1]} intensity={1.1} color={palette.accentThermal} />

      {/* Industrial Plant Concrete / Steel Pad & Grid */}
      <mesh position={[0.2, -0.05, 0.1]} receiveShadow>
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
        selectedModuleId={selectedModuleId}
        onSelectModule={onSelectModule}
        isXRay={isXRay}
        palette={palette}
      />
    </>
  );
}
