import type { ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactorMode, Valve3DId, ValveState } from '../../domain/types';
import { buildValves3D, type ValveRuntimeStatus } from './plant3dLayout';
import type { Plant3DThemePalette } from './themePalette3d';

export interface Plant3DValvesProps {
  reactorMode: ReactorMode;
  valveStates: Readonly<Record<Valve3DId, ValveRuntimeStatus>>;
  selectedValveId: Valve3DId | null;
  onSelectValve: (id: Valve3DId) => void;
  palette: Plant3DThemePalette;
}

function resolveValveStateColor(state: ValveState, palette: Plant3DThemePalette): string {
  if (state === 'open') return palette.accentHydrogen;
  if (state === 'throttled') return palette.accentThermal;
  return palette.accentDanger;
}

export function Plant3DValves({
  reactorMode,
  valveStates,
  selectedValveId,
  onSelectValve,
  palette,
}: Plant3DValvesProps) {
  const [hoveredValveId, setHoveredValveId] = useState<Valve3DId | null>(null);
  const valves = useMemo(() => buildValves3D(reactorMode), [reactorMode]);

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
    (event: ThreeEvent<MouseEvent>, id: Valve3DId) => {
      event.stopPropagation();
      if (event.delta > 5) return;
      onSelectValve(id);
    },
    [onSelectValve],
  );

  return (
    <group name="plant3d-valves">
      {valves.map((spec) => {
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
            {/* Pipe-axis flanged valve body */}
            <group rotation={spec.rotation}>
              <mesh>
                <cylinderGeometry args={[0.105, 0.105, 0.24, 14]} />
                <meshStandardMaterial
                  color={isSelected ? palette.accentPrimary : palette.bgSurface3}
                  metalness={0.72}
                  roughness={0.28}
                />
              </mesh>
              <mesh position={[0, -0.11, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.04, 14]} />
                <meshStandardMaterial color={palette.borderStrong} metalness={0.75} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.11, 0]}>
                <cylinderGeometry args={[0.145, 0.145, 0.04, 14]} />
                <meshStandardMaterial color={palette.borderStrong} metalness={0.75} roughness={0.28} />
              </mesh>
            </group>

            {/* Upright bonnet, illuminated status ring & actuator */}
            <mesh position={[0, 0.14, 0]}>
              <cylinderGeometry args={[0.048, 0.062, 0.2, 12]} />
              <meshStandardMaterial color={palette.borderStrong} metalness={0.7} roughness={0.32} />
            </mesh>

            {/* Live Open / Throttled / Closed Status Collar */}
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
                  <meshStandardMaterial
                    color={statusColor}
                    metalness={0.45}
                    roughness={0.35}
                  />
                </mesh>
                <mesh>
                  <boxGeometry args={[0.22, 0.018, 0.022]} />
                  <meshStandardMaterial color={palette.borderStrong} metalness={0.6} roughness={0.35} />
                </mesh>
                <mesh rotation={[0, Math.PI / 2, 0]}>
                  <boxGeometry args={[0.22, 0.018, 0.022]} />
                  <meshStandardMaterial color={palette.borderStrong} metalness={0.6} roughness={0.35} />
                </mesh>
              </group>
            )}

            {spec.actuatorType === 'control' && (
              <group position={[0, 0.3, 0]}>
                <mesh>
                  <cylinderGeometry args={[0.095, 0.085, 0.15, 16]} />
                  <meshStandardMaterial
                    color={palette.bgSurface2}
                    metalness={0.55}
                    roughness={0.35}
                  />
                </mesh>
                <mesh position={[0, 0.09, 0]}>
                  <cylinderGeometry args={[0.105, 0.105, 0.035, 16]} />
                  <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={0.45}
                  />
                </mesh>
              </group>
            )}

            {spec.actuatorType === 'lockhopper' && (
              <group position={[0, 0.31, 0]}>
                <mesh>
                  <boxGeometry args={[0.2, 0.16, 0.2]} />
                  <meshStandardMaterial color={palette.bgSurface2} metalness={0.65} roughness={0.35} />
                </mesh>
                <mesh position={[0, 0.11, 0]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.07, 12]} />
                  <meshStandardMaterial
                    color={statusColor}
                    emissive={statusColor}
                    emissiveIntensity={0.55}
                  />
                </mesh>
              </group>
            )}

            {/* Selection / Hover Beacon Halo */}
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
