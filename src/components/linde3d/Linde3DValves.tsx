import type { ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode, ValveState } from '../../domain/types';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import { PbrStandardMaterial } from '../shared/PlantStudioEnvironment';
import { useSharedPlantPbrTextures } from '../shared/pbrMaterials';
import type { GraphicsQuality } from '../shared/viewportMath';
import {
  LINDE_VALVES_3D,
  type LindeValve3DId,
  type LindeValveRuntimeStatus,
} from './linde3dLayout';

export interface Linde3DValvesProps {
  valveStates: Readonly<Record<LindeValve3DId, LindeValveRuntimeStatus>>;
  selectedValveId: LindeValve3DId | null;
  onSelectValve: (id: LindeValve3DId) => void;
  graphicsQuality?: GraphicsQuality;
  theme?: ThemeMode;
  isThermography?: boolean;
  palette: Plant3DThemePalette;
}

function resolveValveStateColor(state: ValveState, palette: Plant3DThemePalette): string {
  if (state === 'open') return palette.accentHydrogen;
  if (state === 'throttled') return palette.accentThermal;
  return palette.accentDanger;
}

export function Linde3DValves({
  valveStates,
  selectedValveId,
  onSelectValve,
  graphicsQuality = 'high',
  theme = 'dark',
  isThermography = false,
  palette,
}: Linde3DValvesProps) {
  const [hoveredValveId, setHoveredValveId] = useState<LindeValve3DId | null>(null);
  const pbr = useSharedPlantPbrTextures(graphicsQuality);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hoveredValveId) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredValveId]);

  const handleValveClick = useCallback(
    (event: ThreeEvent<MouseEvent>, id: LindeValve3DId) => {
      event.stopPropagation();
      if (event.delta > 5) return;
      onSelectValve(id);
    },
    [onSelectValve],
  );

  return (
    <group name="linde3d-valves">
      {LINDE_VALVES_3D.map((spec) => {
        const runtime = valveStates[spec.id];
        const statusColor = resolveValveStateColor(runtime.state, palette);
        const isSelected = selectedValveId === spec.id;
        const isHovered = hoveredValveId === spec.id;

        return (
          <group
            key={spec.id}
            position={spec.position}
            onClick={(e) => handleValveClick(e, spec.id)}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredValveId(spec.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredValveId((prev) => (prev === spec.id ? null : prev));
            }}
          >
            <group rotation={spec.rotation}>
              <mesh>
                <cylinderGeometry args={[0.105, 0.105, 0.24, 14]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  tintColor={isSelected ? palette.accentPrimary : '#cbd5e1'}
                  fallbackColor={isSelected ? palette.accentPrimary : '#94a3b8'}
                  disableMaps={isThermography}
                  metalness={0.68}
                />
              </mesh>
              <mesh position={[0, -0.11, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.04, 14]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  tintColor="#e2e8f0"
                  fallbackColor="#cbd5e1"
                  disableMaps={isThermography}
                  metalness={0.72}
                />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.04, 14]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  tintColor="#e2e8f0"
                  fallbackColor="#cbd5e1"
                  disableMaps={isThermography}
                  metalness={0.72}
                />
              </mesh>
            </group>

            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.048, 0.062, 0.2, 12]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor="#94a3b8"
                disableMaps={isThermography}
                metalness={0.68}
              />
            </mesh>

            <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.072, 0.02, 8, 18]} />
              <meshStandardMaterial
                color={statusColor}
                emissive={statusColor}
                emissiveIntensity={runtime.state === 'open' ? 0.85 : runtime.state === 'throttled' ? 0.65 : 0.35}
              />
            </mesh>

            {spec.actuatorType === 'handwheel' && (
              <group position={[0, 0.27, 0]}>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.12, 0.02, 8, 18]} />
                  <meshStandardMaterial color={statusColor} metalness={0.45} roughness={0.35} />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.22, 0.018, 0.022]} />
                  <PbrStandardMaterial
                    preset="brushedSteel"
                    pbr={pbr.steelTrim}
                    quality={graphicsQuality}
                    theme={theme}
                    tintColor="#e2e8f0"
                    fallbackColor="#cbd5e1"
                    disableMaps={isThermography}
                    metalness={0.65}
                  />
                </mesh>
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <boxGeometry args={[0.22, 0.018, 0.022]} />
                  <PbrStandardMaterial
                    preset="brushedSteel"
                    pbr={pbr.steelTrim}
                    quality={graphicsQuality}
                    theme={theme}
                    tintColor="#e2e8f0"
                    fallbackColor="#cbd5e1"
                    disableMaps={isThermography}
                    metalness={0.65}
                  />
                </mesh>
              </group>
            )}

            {spec.actuatorType === 'control' && (
              <group position={[0, 0.3, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.095, 0.085, 0.15, 16]} />
                  <PbrStandardMaterial
                    preset="brushedSteel"
                    pbr={pbr.steelTrim}
                    quality={graphicsQuality}
                    theme={theme}
                    tintColor="#94a3b8"
                    fallbackColor="#64748b"
                    disableMaps={isThermography}
                    metalness={0.58}
                  />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <cylinderGeometry args={[0.105, 0.105, 0.035, 16]} />
                  <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={0.5}
                  />
                </mesh>
              </group>
            )}

            {spec.actuatorType === 'lockhopper' && (
              <group position={[0, 0.32, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.08, 0.11, 0.28, 12]} />
                  <PbrStandardMaterial
                    preset="brushedSteel"
                    pbr={pbr.steelTrim}
                    quality={graphicsQuality}
                    theme={theme}
                    tintColor="#94a3b8"
                    fallbackColor="#64748b"
                    disableMaps={isThermography}
                    metalness={0.62}
                  />
                </mesh>
                <mesh position={[0, 0.18, 0]}>
                  <coneGeometry args={[0.11, 0.14, 14]} />
                  <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={runtime.state === 'open' ? 0.95 : 0.25}
                  />
                </mesh>
                {/* Blowdown vent vapor plume indicator when open */}
                {runtime.state === 'open' && (
                  <mesh position={[0, 0.55, 0]}>
                    <coneGeometry args={[0.24, 0.65, 14]} />
                    <meshBasicMaterial color={palette.accentPrimary} transparent opacity={0.45} />
                  </mesh>
                )}
              </group>
            )}

            {(isSelected || isHovered) && (
              <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.21, 0.018, 8, 20]} />
                <meshBasicMaterial color={palette.accentPrimary} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
