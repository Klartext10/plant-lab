import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { LindeModuleId, LindeStreamId } from '../../domain/lindePlantModel';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import { createPlant3DDisposableRegistry } from '../plant3d/webglLifecycle';
import {
  LINDE_MODULE_3D_LAYOUT,
  LINDE_MODULE_POSITIONS,
  buildLindePipeRoutes3D,
  resolveLindeStreamColor,
  type LindeModule3DLayoutSpec,
} from './linde3dLayout';
import {
  lindeTempToThermalHex,
  resolveLindeModuleTempC,
  resolveLindePipeTempC,
  resolveLindeThermalEmissiveIntensity,
} from './lindeThermography3d';

export interface Linde3DModulesProps {
  mode: LindeProcessMode;
  highPressureBar: number;
  precoolTempC: number;
  operatingScenario: LindeOperatingScenarioId;
  activeLayers: Readonly<Record<LindeStreamId, boolean>>;
  isPlaying: boolean;
  selectedModuleId: LindeModuleId | null;
  tourModuleId?: LindeModuleId | null;
  onSelectModule: (id: LindeModuleId) => void;
  isXRay: boolean;
  isThermography: boolean;
  palette: Plant3DThemePalette;
}

function ModulePadBase({
  layout,
  accentColor,
  palette,
  isSelected,
  isHovered,
  thermalColor,
}: {
  layout: LindeModule3DLayoutSpec;
  accentColor: string;
  palette: Plant3DThemePalette;
  isSelected: boolean;
  isHovered: boolean;
  thermalColor: string | null;
}) {
  const [w, d] = layout.footprint;
  const effectiveAccent = thermalColor ?? accentColor;

  return (
    <group>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[w, 0.16, d]} />
        <meshStandardMaterial
          color={thermalColor ?? palette.bgSurface2}
          metalness={thermalColor ? 0.32 : 0.55}
          roughness={0.55}
          emissive={thermalColor ?? '#000000'}
          emissiveIntensity={thermalColor ? 0.14 : 0}
        />
      </mesh>
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.54, Math.max(w, d) * 0.61, 4]} />
          <meshBasicMaterial
            color={effectiveAccent}
            transparent
            opacity={isSelected ? 0.88 : 0.48}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

export function Linde3DModules({
  mode,
  highPressureBar,
  precoolTempC,
  operatingScenario,
  activeLayers,
  isPlaying,
  selectedModuleId,
  tourModuleId = null,
  onSelectModule,
  isXRay,
  isThermography,
  palette,
}: Linde3DModulesProps) {
  const [hoveredModuleId, setHoveredModuleId] = useState<LindeModuleId | null>(null);
  const compressorSpinnerRef = useRef<THREE.Mesh>(null);
  const isBlowdown = operatingScenario === 'blowdown';
  const isIcing = operatingScenario === 'molsieb-icing';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (hoveredModuleId) {
      document.body.style.cursor = 'pointer';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredModuleId]);

  useFrame((_, rawDelta) => {
    if (!compressorSpinnerRef.current || !isPlaying || isBlowdown) return;
    const speed = isIcing ? 1.4 : 4.2;
    compressorSpinnerRef.current.rotation.x += Math.min(rawDelta, 0.05) * speed;
  });

  const handleModuleClick = useCallback(
    (event: ThreeEvent<MouseEvent>, id: LindeModuleId) => {
      event.stopPropagation();
      if (event.delta > 5) return;
      onSelectModule(id);
    },
    [onSelectModule],
  );

  const pipeRoutes = useMemo(() => buildLindePipeRoutes3D(mode), [mode]);

  const pipeMeshes = useMemo(() => {
    return pipeRoutes.map((route) => {
      const vecs = route.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
      const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.12);
      const geometry = new THREE.TubeGeometry(curve, 32, route.radius, 10, false);
      return { route, geometry };
    });
  }, [pipeRoutes]);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    for (const item of pipeMeshes) {
      registry.trackDisposable(item.geometry);
    }
    return () => {
      registry.disposeAll();
    };
  }, [pipeMeshes]);

  const moduleThermalHex = (id: LindeModuleId): string | null => {
    if (!isThermography) return null;
    return lindeTempToThermalHex(
      resolveLindeModuleTempC(id, highPressureBar, precoolTempC, isBlowdown),
    );
  };

  const moduleThermalEmissive = (id: LindeModuleId): number => {
    if (!isThermography) return 0;
    return resolveLindeThermalEmissiveIntensity(
      resolveLindeModuleTempC(id, highPressureBar, precoolTempC, isBlowdown),
    );
  };

  const layoutById = useMemo(
    () =>
      Object.fromEntries(LINDE_MODULE_3D_LAYOUT.map((item) => [item.id, item])) as Record<
        LindeModuleId,
        LindeModule3DLayoutSpec
      >,
    [],
  );

  const isHighlighted = (id: LindeModuleId) => selectedModuleId === id || tourModuleId === id;

  const hoverHandlers = (id: LindeModuleId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => handleModuleClick(e, id),
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredModuleId(id);
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredModuleId((prev) => (prev === id ? null : prev));
    },
  });

  const tIntake = moduleThermalHex('air-intake');
  const tComp = moduleThermalHex('compressor');
  const tMolsieb = moduleThermalHex('molsieb');
  const tColdbox = moduleThermalHex('heat-exchanger');
  const tJt = moduleThermalHex('jt-valve');
  const tTanks = moduleThermalHex('rectification-tanks');

  return (
    <group name="linde3d-modules">
      {/* L-100: Air Intake & HEPA Particulate Filter */}
      <group position={LINDE_MODULE_POSITIONS['air-intake']} {...hoverHandlers('air-intake')}>
        <ModulePadBase
          layout={layoutById['air-intake']}
          accentColor={palette.accentCarbon}
          palette={palette}
          isSelected={isHighlighted('air-intake')}
          isHovered={hoveredModuleId === 'air-intake'}
          thermalColor={tIntake}
        />
        {/* Filter housing & angled louver hood */}
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[1.15, 1.35, 1.15]} />
          <meshStandardMaterial
            color={tIntake ?? palette.bgSurface3}
            metalness={0.5}
            roughness={0.45}
            transparent={isXRay}
            opacity={isXRay ? 0.25 : 1}
            depthWrite={!isXRay}
            emissive={tIntake ?? '#000000'}
            emissiveIntensity={tIntake ? moduleThermalEmissive('air-intake') * 0.45 : 0}
          />
        </mesh>
        {/* Internal HEPA pleated filter element visible in X-Ray */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.95, 16]} />
          <meshStandardMaterial color={palette.accentCarbon} metalness={0.2} roughness={0.8} />
        </mesh>
        {/* Top weather hood */}
        <mesh position={[-0.1, 1.98, 0]} rotation={[0, 0, 0.16]}>
          <boxGeometry args={[1.38, 0.16, 1.28]} />
          <meshStandardMaterial color={tIntake ?? palette.borderStrong} metalness={0.6} roughness={0.38} />
        </mesh>
        {[0.9, 1.15, 1.4].map((yPos, idx) => (
          <mesh key={idx} position={[-0.59, yPos, 0]}>
            <boxGeometry args={[0.05, 0.08, 0.92]} />
            <meshStandardMaterial color={palette.accentPrimary} metalness={0.4} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* L-200: Multi-Stage Compressor & Intercooling (+120 °C) */}
      <group position={LINDE_MODULE_POSITIONS.compressor} {...hoverHandlers('compressor')}>
        <ModulePadBase
          layout={layoutById.compressor}
          accentColor={palette.accentThermal}
          palette={palette}
          isSelected={isHighlighted('compressor')}
          isHovered={hoveredModuleId === 'compressor'}
          thermalColor={tComp}
        />
        {/* Drive motor */}
        <mesh position={[-0.68, 0.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.85, 18]} />
          <meshStandardMaterial
            color={tComp ?? palette.bgSurface3}
            metalness={0.62}
            roughness={0.35}
            emissive={tComp ?? (isBlowdown ? '#000000' : palette.accentThermal)}
            emissiveIntensity={tComp ? moduleThermalEmissive('compressor') : isBlowdown ? 0 : 0.12}
          />
        </mesh>
        {/* Rotating shaft coupler */}
        <mesh ref={compressorSpinnerRef} position={[-0.12, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.35, 8]} />
          <meshStandardMaterial color={palette.accentPrimary} metalness={0.75} roughness={0.25} />
        </mesh>
        {/* 3 stepped compression stages */}
        {[0.25, 0.58, 0.88].map((xOff, idx) => {
          const r = 0.44 - idx * 0.08;
          return (
            <mesh key={idx} position={[xOff, 0.74, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[r, r, 0.24, 18]} />
              <meshStandardMaterial
                color={tComp ?? palette.accentThermal}
                metalness={0.55}
                roughness={0.32}
                emissive={tComp ?? (isBlowdown ? '#000000' : palette.accentThermal)}
                emissiveIntensity={tComp ? moduleThermalEmissive('compressor') : isBlowdown ? 0 : 0.25}
              />
            </mesh>
          );
        })}
        {/* Elevated twin intercooler shell-and-tube drums */}
        {[-0.45, 0.45].map((zOff, idx) => (
          <mesh key={idx} position={[0.25, 1.48, zOff]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.2, 0.2, 1.35, 16]} />
            <meshStandardMaterial
              color={tComp ?? palette.borderStrong}
              metalness={0.65}
              roughness={0.3}
              emissive={tComp ?? '#000000'}
              emissiveIntensity={tComp ? moduleThermalEmissive('compressor') * 0.7 : 0}
            />
          </mesh>
        ))}
      </group>

      {/* L-300: Twin Molecular Sieve Adsorbers & Precooler */}
      <group position={LINDE_MODULE_POSITIONS.molsieb} {...hoverHandlers('molsieb')}>
        <ModulePadBase
          layout={layoutById.molsieb}
          accentColor={palette.accentSyngas}
          palette={palette}
          isSelected={isHighlighted('molsieb')}
          isHovered={hoveredModuleId === 'molsieb'}
          thermalColor={tMolsieb}
        />
        {[-0.48, 0.48].map((zOff, idx) => (
          <group key={idx} position={[-0.22, 1.35, zOff]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.38, 0.38, 2.0, 20]} />
              <meshStandardMaterial
                color={tMolsieb ?? palette.bgSurface3}
                metalness={0.55}
                roughness={0.36}
                transparent={isXRay}
                opacity={isXRay ? 0.22 : 1}
                depthWrite={!isXRay}
                emissive={tMolsieb ?? '#000000'}
                emissiveIntensity={tMolsieb ? moduleThermalEmissive('molsieb') * 0.6 : 0}
              />
            </mesh>
            {/* Internal Zeolite 13X adsorbent bed core visible in X-Ray */}
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.26, 0.26, 1.6, 16]} />
              <meshStandardMaterial color={palette.accentSyngas} metalness={0.2} roughness={0.75} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <sphereGeometry args={[0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={tMolsieb ?? palette.borderStrong} metalness={0.6} roughness={0.32} />
            </mesh>
          </group>
        ))}
        {/* Precooling chiller unit beside mol-sieves */}
        <mesh position={[0.48, 0.85, 0]} castShadow>
          <boxGeometry args={[0.68, 1.32, 1.35]} />
          <meshStandardMaterial
            color={tMolsieb ?? palette.accentPrimary}
            metalness={0.42}
            roughness={0.38}
            emissive={tMolsieb ?? (isIcing ? palette.accentDanger : palette.accentPrimary)}
            emissiveIntensity={tMolsieb ? moduleThermalEmissive('molsieb') * 0.55 : isIcing ? 0.45 : 0.14}
          />
        </mesh>
        {/* Icing warning frost ring when Mol-Sieve breakthrough active */}
        {isIcing && (
          <mesh position={[0.48, 1.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.55, 0.045, 8, 24]} />
            <meshStandardMaterial
              color={palette.accentDanger}
              emissive={palette.accentDanger}
              emissiveIntensity={0.8}
            />
          </mesh>
        )}
      </group>

      {/* L-400: Insulated Coldbox (Counterflow HX & Linde Double Column) */}
      <group
        position={LINDE_MODULE_POSITIONS['heat-exchanger']}
        {...hoverHandlers('heat-exchanger')}
      >
        <ModulePadBase
          layout={layoutById['heat-exchanger']}
          accentColor={palette.accentPrimary}
          palette={palette}
          isSelected={isHighlighted('heat-exchanger')}
          isHovered={hoveredModuleId === 'heat-exchanger'}
          thermalColor={tColdbox}
        />

        {/* Coldbox structural frame corners */}
        {[
          [-1.08, -1.08],
          [1.08, -1.08],
          [-1.08, 1.08],
          [1.08, 1.08],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 2.6, pz]}>
            <boxGeometry args={[0.1, 4.9, 0.1]} />
            <meshStandardMaterial color={tColdbox ?? palette.borderStrong} metalness={0.65} roughness={0.35} />
          </mesh>
        ))}

        {/* Outer Perlite-Insulated Coldbox Casing (translucent in X-Ray mode) */}
        <mesh position={[0, 2.6, 0]} castShadow={!isXRay}>
          <boxGeometry args={[2.18, 4.85, 2.18]} />
          <meshStandardMaterial
            color={tColdbox ?? palette.bgSurface3}
            metalness={0.38}
            roughness={0.48}
            transparent={isXRay}
            opacity={isXRay ? 0.14 : 1}
            depthWrite={!isXRay}
            emissive={tColdbox ?? '#000000'}
            emissiveIntensity={tColdbox ? moduleThermalEmissive('heat-exchanger') * 0.55 : 0}
          />
        </mesh>

        {/* Interior Left: Counterflow Plate-Fin Heat Exchanger (PFHE) */}
        <group position={[-0.48, 2.15, 0]}>
          <mesh>
            <boxGeometry args={[0.68, 2.45, 0.85]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentPrimary}
              metalness={0.7}
              roughness={0.24}
              emissive={tColdbox ?? (isIcing ? palette.accentThermal : palette.accentPrimary)}
              emissiveIntensity={isIcing ? 0.5 : 0.25}
            />
          </mesh>
          {[-0.8, -0.3, 0.2, 0.7].map((yOff, idx) => (
            <mesh key={idx} position={[0, yOff, 0]}>
              <boxGeometry args={[0.74, 0.05, 0.9]} />
              <meshStandardMaterial color={palette.accentCarbon} metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
        </group>

        {/* Interior Right: Linde Double Rectification Column (HP + Main Condenser + LP) */}
        <group position={[0.45, 2.55, 0]}>
          {/* Lower HP column (~5.5 bar) */}
          <mesh position={[0, -1.15, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 1.55, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentH2o}
              metalness={0.55}
              roughness={0.25}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.28 : 1}
              emissive={tColdbox ?? palette.accentH2o}
              emissiveIntensity={mode === 'double-linde' ? 0.28 : 0.06}
            />
          </mesh>
          {/* Main Condenser-Reboiler */}
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.42, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentPrimary}
              metalness={0.65}
              roughness={0.22}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.28 : 1}
            />
          </mesh>
          {/* Upper LP column (~1.2 bar) */}
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 2.05, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? '#38bdf8'}
              metalness={0.55}
              roughness={0.25}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.28 : 1}
              emissive={tColdbox ?? '#38bdf8'}
              emissiveIntensity={mode === 'double-linde' ? 0.25 : 0.05}
            />
          </mesh>
        </group>
      </group>

      {/* L-500: Joule-Thomson Throttle Valve & Cryo Phase Separator */}
      <group position={LINDE_MODULE_POSITIONS['jt-valve']} {...hoverHandlers('jt-valve')}>
        <ModulePadBase
          layout={layoutById['jt-valve']}
          accentColor={palette.accentH2o}
          palette={palette}
          isSelected={isHighlighted('jt-valve')}
          isHovered={hoveredModuleId === 'jt-valve'}
          thermalColor={tJt}
        />
        {/* Cryogenic vertical phase separator drum (-194 °C) */}
        <mesh position={[0.35, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.65, 20]} />
          <meshStandardMaterial
            color={tJt ?? palette.bgSurface3}
            metalness={0.58}
            roughness={0.28}
            transparent={isXRay}
            opacity={isXRay ? 0.22 : 1}
            depthWrite={!isXRay}
            emissive={tJt ?? '#000000'}
            emissiveIntensity={tJt ? moduleThermalEmissive('jt-valve') * 0.6 : 0}
          />
        </mesh>
        {/* Cryogenic liquid pool visible inside separator (X-Ray) */}
        <mesh position={[0.35, 0.72, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.65, 16]} />
          <meshStandardMaterial
            color={tJt ?? palette.accentH2o}
            metalness={0.1}
            roughness={0.15}
            emissive={tJt ?? palette.accentH2o}
            emissiveIntensity={0.48}
          />
        </mesh>
        {/* Prominent JT throttling pedestal & extended stem bonnet */}
        <mesh position={[-0.38, 0.9, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 1.1, 14]} />
          <meshStandardMaterial color={tJt ?? palette.borderStrong} metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[-0.38, 1.55, 0]}>
          <coneGeometry args={[0.24, 0.35, 16]} />
          <meshStandardMaterial
            color={tJt ?? palette.accentPrimary}
            metalness={0.5}
            roughness={0.25}
            emissive={tJt ?? palette.accentPrimary}
            emissiveIntensity={0.35}
          />
        </mesh>
      </group>

      {/* L-600: Vacuum-Insulated Cryo Tanks (LOX / LIN) */}
      <group
        position={LINDE_MODULE_POSITIONS['rectification-tanks']}
        {...hoverHandlers('rectification-tanks')}
      >
        <ModulePadBase
          layout={layoutById['rectification-tanks']}
          accentColor={palette.accentH2o}
          palette={palette}
          isSelected={isHighlighted('rectification-tanks')}
          isHovered={hoveredModuleId === 'rectification-tanks'}
          thermalColor={tTanks}
        />

        {/* Tank 1: LOX (-183.0 °C) / Liquid Air (-194.3 °C in Simple Linde) */}
        <group position={[-0.7, 2.05, 0.68]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.68, 0.68, 3.35, 24]} />
            <meshStandardMaterial
              color={tTanks ?? '#e2e8f0'}
              metalness={0.35}
              roughness={0.32}
              transparent={isXRay}
              opacity={isXRay ? 0.2 : 1}
              depthWrite={!isXRay}
              emissive={tTanks ?? '#000000'}
              emissiveIntensity={tTanks ? moduleThermalEmissive('rectification-tanks') * 0.55 : 0}
            />
          </mesh>
          <mesh position={[0, 1.68, 0]}>
            <sphereGeometry args={[0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={tTanks ?? '#e2e8f0'} metalness={0.35} roughness={0.32} />
          </mesh>
          {/* Blue identification collar */}
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.26, 24]} />
            <meshStandardMaterial
              color={tTanks ?? palette.accentH2o}
              emissive={tTanks ?? palette.accentH2o}
              emissiveIntensity={0.38}
            />
          </mesh>
          {/* Inner cryo vessel (visible in X-Ray) */}
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 2.75, 18]} />
            <meshStandardMaterial
              color={tTanks ?? palette.accentH2o}
              metalness={0.25}
              roughness={0.2}
              emissive={tTanks ?? palette.accentH2o}
              emissiveIntensity={0.32}
            />
          </mesh>
        </group>

        {/* Tank 2: LIN (-195.8 °C) — active in Double Linde, standby in Simple Linde */}
        <group position={[-0.7, 2.05, -0.82]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.68, 0.68, 3.35, 24]} />
            <meshStandardMaterial
              color={tTanks ?? '#f1f5f9'}
              metalness={0.35}
              roughness={0.32}
              transparent={isXRay || mode === 'simple-linde'}
              opacity={isXRay ? 0.2 : mode === 'simple-linde' ? 0.32 : 1}
              depthWrite={!isXRay && mode === 'double-linde'}
              emissive={tTanks ?? '#000000'}
              emissiveIntensity={tTanks ? moduleThermalEmissive('rectification-tanks') * 0.55 : 0}
            />
          </mesh>
          <mesh position={[0, 1.68, 0]}>
            <sphereGeometry args={[0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color={tTanks ?? '#f1f5f9'}
              metalness={0.35}
              roughness={0.32}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.32 : 1}
            />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.7, 0.7, 0.26, 24]} />
            <meshStandardMaterial
              color={tTanks ?? palette.accentPrimary}
              emissive={tTanks ?? palette.accentPrimary}
              emissiveIntensity={mode === 'double-linde' ? 0.35 : 0.08}
            />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.52, 0.52, 2.75, 18]} />
            <meshStandardMaterial
              color={tTanks ?? '#bae6fd'}
              metalness={0.25}
              roughness={0.2}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.25 : 1}
            />
          </mesh>
        </group>

        {/* Argon side buffer sphere & ambient vaporizer fin rack */}
        <mesh position={[0.75, 1.05, -0.35]} castShadow>
          <sphereGeometry args={[0.52, 20, 16]} />
          <meshStandardMaterial
            color={tTanks ?? palette.accentSyngas}
            metalness={0.48}
            roughness={0.28}
            transparent={mode === 'simple-linde'}
            opacity={mode === 'simple-linde' ? 0.3 : 1}
          />
        </mesh>
        <mesh position={[0.78, 1.15, 0.85]}>
          <boxGeometry args={[0.55, 1.75, 0.85]} />
          <meshStandardMaterial color={tTanks ?? palette.borderStrong} metalness={0.7} roughness={0.25} />
        </mesh>
      </group>

      {/* Rigid 3D Process Pipelines */}
      <group name="linde3d-pipelines">
        {pipeMeshes.map(({ route, geometry }) => {
          const isLayerVisible = activeLayers[route.streamId];
          const baseColor = resolveLindeStreamColor(route.streamId, palette);
          const pipeTemp = resolveLindePipeTempC(
            route.id,
            highPressureBar,
            precoolTempC,
            isBlowdown,
          );
          const activeColor = isThermography ? lindeTempToThermalHex(pipeTemp) : baseColor;

          return (
            <mesh key={route.id} geometry={geometry}>
              <meshStandardMaterial
                color={activeColor}
                metalness={0.42}
                roughness={0.32}
                transparent={!isLayerVisible || isXRay}
                opacity={!isLayerVisible ? 0.14 : isXRay ? 0.5 : 0.92}
                emissive={activeColor}
                emissiveIntensity={
                  isThermography
                    ? resolveLindeThermalEmissiveIntensity(pipeTemp) * 0.72
                    : isLayerVisible
                      ? 0.2
                      : 0.04
                }
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
