import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { LindeModuleId, LindeStreamId } from '../../domain/lindePlantModel';
import type { ThemeMode } from '../../domain/types';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';
import {
  FluidFlowPiping,
  type FluidPipeDescriptor,
} from '../shared/FluidFlowPiping';
import { PbrStandardMaterial } from '../shared/PlantStudioEnvironment';
import {
  EMPTY_SHARED_FLUID_TEXTURE_BANK,
  classifyLindeRouteFluid,
  createFluidNormalScale,
  type SharedFluidTextureBank,
} from '../shared/fluidFlow';
import { useSharedPlantPbrTextures, type SharedPbrTextureBank } from '../shared/pbrMaterials';
import type { GraphicsQuality } from '../shared/viewportMath';
import {
  LINDE_MODULE_3D_LAYOUT,
  LINDE_MODULE_POSITIONS,
  buildLindePipeFlanges3D,
  buildLindePipeRoutes3D,
  resolveLindeMaterialPalette,
  type LindeMaterialPalette,
  type LindeModule3DLayoutSpec,
} from './linde3dLayout';
import {
  lindeTempToThermalHex,
  resolveLindeModuleTempC,
  resolveLindePipeTempC,
  resolveLindeThermalEmissiveIntensity,
} from './lindeThermography3d';

const UP_VECTOR = new THREE.Vector3(0, 1, 0);
const CRYO_STREAM_SET: ReadonlySet<LindeStreamId> = new Set([
  'cold_hp_air',
  'cold_return_gas',
  'lox_liquid',
  'lin_liquid',
]);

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
  graphicsQuality?: GraphicsQuality;
  fluidBank?: SharedFluidTextureBank;
  theme?: ThemeMode;
  palette: Plant3DThemePalette;
}

function ModulePadBase({
  layout,
  accentColor,
  matPalette,
  pbr,
  graphicsQuality,
  theme,
  isSelected,
  isHovered,
  thermalColor,
}: {
  layout: LindeModule3DLayoutSpec;
  accentColor: string;
  matPalette: LindeMaterialPalette;
  pbr: SharedPbrTextureBank;
  graphicsQuality: GraphicsQuality;
  theme: ThemeMode;
  isSelected: boolean;
  isHovered: boolean;
  thermalColor: string | null;
}) {
  const [w, d] = layout.footprint;
  const effectiveAccent = thermalColor ?? accentColor;

  return (
    <group>
      {/* Skid base deck with dark industrial treadplate PBR */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[w, 0.16, d]} />
        <PbrStandardMaterial
          preset="darkTreadplate"
          pbr={pbr.skidTreadplate}
          quality={graphicsQuality}
          theme={theme}
          fallbackColor={matPalette.skidDeck}
          thermalColor={thermalColor}
          emissive={thermalColor ?? '#000000'}
          emissiveIntensity={thermalColor ? 0.14 : 0}
        />
      </mesh>
      {/* Perimeter steel curb trim so module base stands out clearly from pad */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[w + 0.08, 0.07, d + 0.08]} />
        <PbrStandardMaterial
          preset="brushedSteel"
          pbr={pbr.steelTrim}
          quality={graphicsQuality}
          theme={theme}
          tintColor={matPalette.skidRim}
          fallbackColor={matPalette.skidRim}
          thermalColor={thermalColor}
          metalness={0.55}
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
  graphicsQuality = 'high',
  fluidBank = EMPTY_SHARED_FLUID_TEXTURE_BANK,
  theme = 'dark',
  palette,
}: Linde3DModulesProps) {
  const [hoveredModuleId, setHoveredModuleId] = useState<LindeModuleId | null>(null);
  const compressorSpinnerRef = useRef<THREE.Mesh>(null);
  const isBlowdown = operatingScenario === 'blowdown';
  const isIcing = operatingScenario === 'molsieb-icing';

  const matPalette = useMemo(() => resolveLindeMaterialPalette(theme), [theme]);
  const pbr = useSharedPlantPbrTextures(graphicsQuality);
  const cryoNormalScale = useMemo(
    () => createFluidNormalScale(graphicsQuality),
    [graphicsQuality],
  );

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

  const pipeFlanges = useMemo(() => {
    const dirVec = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    return buildLindePipeFlanges3D(pipeRoutes).map((flange) => {
      dirVec.set(flange.axisDir[0], flange.axisDir[1], flange.axisDir[2]).normalize();
      quat.setFromUnitVectors(UP_VECTOR, dirVec);
      return {
        id: flange.id,
        position: flange.position,
        quaternion: [quat.x, quat.y, quat.z, quat.w] as const,
        radius: flange.radius,
      };
    });
  }, [pipeRoutes]);

  const lindeFluidPipes = useMemo<FluidPipeDescriptor[]>(
    () =>
      pipeRoutes.map((route) => {
        const classified = classifyLindeRouteFluid(route.id, route.streamId);
        const pipeTemp = resolveLindePipeTempC(
          route.id,
          highPressureBar,
          precoolTempC,
          isBlowdown,
        );
        return {
          id: route.id,
          points: route.points,
          radius: route.radius,
          medium: classified.medium,
          variant: classified.variant,
          isLayerVisible: activeLayers[route.streamId],
          isCryo: CRYO_STREAM_SET.has(route.streamId),
          thermalColor: isThermography ? lindeTempToThermalHex(pipeTemp) : null,
          thermalEmissive: isThermography
            ? resolveLindeThermalEmissiveIntensity(pipeTemp) * 0.8
            : 0,
        };
      }),
    [pipeRoutes, activeLayers, highPressureBar, precoolTempC, isBlowdown, isThermography],
  );

  const compressorCoolingPipes = useMemo<FluidPipeDescriptor[]>(() => {
    const supplyTemp = isBlowdown ? 22 : 34;
    const returnTemp = isBlowdown ? 22 : 54;
    return [
      {
        id: 'l200-cool-water-supply',
        points: [
          [-0.58, 0.3, -0.82],
          [-0.25, 0.96, -0.72],
          [0.25, 1.48, -0.68],
          [0.78, 1.48, -0.58],
        ],
        radius: 0.036,
        medium: 'water',
        variant: 'water',
        isLayerVisible: !isBlowdown || isThermography,
        isCryo: false,
        thermalColor: isThermography ? lindeTempToThermalHex(supplyTemp) : null,
        thermalEmissive: isThermography
          ? resolveLindeThermalEmissiveIntensity(supplyTemp) * 0.72
          : 0,
      },
      {
        id: 'l200-cool-water-return',
        points: [
          [0.78, 1.48, 0.58],
          [0.25, 1.48, 0.68],
          [-0.25, 0.96, 0.72],
          [-0.58, 0.3, 0.82],
        ],
        radius: 0.036,
        medium: 'water',
        variant: 'water',
        isLayerVisible: !isBlowdown || isThermography,
        isCryo: false,
        thermalColor: isThermography ? lindeTempToThermalHex(returnTemp) : null,
        thermalEmissive: isThermography
          ? resolveLindeThermalEmissiveIntensity(returnTemp) * 0.72
          : 0,
      },
    ];
  }, [isBlowdown, isThermography]);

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

  const rearTankTransparent = isXRay || mode === 'simple-linde';
  const rearTankOpacity = isXRay ? 0.22 : mode === 'simple-linde' ? 0.34 : 1;

  return (
    <group name="linde3d-modules">
      {/* L-100: Air Intake & HEPA Particulate Filter */}
      <group position={LINDE_MODULE_POSITIONS['air-intake']} {...hoverHandlers('air-intake')}>
        <ModulePadBase
          layout={layoutById['air-intake']}
          accentColor={palette.accentCarbon}
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('air-intake')}
          isHovered={hoveredModuleId === 'air-intake'}
          thermalColor={tIntake}
        />
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[1.15, 1.35, 1.15]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.enclosurePanel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={matPalette.steelHousing}
            thermalColor={tIntake}
            disableMaps={isXRay}
            transparent={isXRay}
            opacity={isXRay ? 0.24 : 1}
            depthWrite={!isXRay}
            emissive={tIntake ?? '#000000'}
            emissiveIntensity={tIntake ? moduleThermalEmissive('air-intake') * 0.45 : 0}
          />
        </mesh>
        {/* Structural support legs & corner trim */}
        {[
          [-0.5, -0.5],
          [0.5, -0.5],
          [-0.5, 0.5],
          [0.5, 0.5],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx, 0.34, lz]}>
            <boxGeometry args={[0.1, 0.38, 0.1]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tIntake}
            />
          </mesh>
        ))}
        {/* Internal HEPA pleated filter element visible in X-Ray */}
        <mesh position={[0, 1.12, 0]}>
          <cylinderGeometry args={[0.36, 0.36, 0.95, 16]} />
          <meshStandardMaterial color={palette.accentCarbon} metalness={0.2} roughness={0.72} />
        </mesh>
        {/* Top weather hood */}
        <mesh position={[-0.1, 1.98, 0]} rotation={[0, 0, 0.16]}>
          <boxGeometry args={[1.38, 0.16, 1.28]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tIntake}
          />
        </mesh>
        {/* Outlet pipe flange */}
        <mesh position={[0.58, 1.15, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.12, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tIntake}
          />
        </mesh>
        {[0.9, 1.15, 1.4].map((yPos, idx) => (
          <mesh key={idx} position={[-0.59, yPos, 0]}>
            <boxGeometry args={[0.06, 0.08, 0.92]} />
            <meshStandardMaterial color={palette.accentPrimary} metalness={0.35} roughness={0.4} />
          </mesh>
        ))}
      </group>

      {/* L-200: Multi-Stage Compressor & Intercooling (+120 °C) */}
      <group position={LINDE_MODULE_POSITIONS.compressor} {...hoverHandlers('compressor')}>
        <ModulePadBase
          layout={layoutById.compressor}
          accentColor={palette.accentThermal}
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('compressor')}
          isHovered={hoveredModuleId === 'compressor'}
          thermalColor={tComp}
        />
        {/* Drive motor */}
        <mesh position={[-0.68, 0.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 0.85, 18]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#dbe4ef"
            fallbackColor={matPalette.steelHousing}
            thermalColor={tComp}
            emissive={tComp ?? (isBlowdown ? '#000000' : palette.accentThermal)}
            emissiveIntensity={tComp ? moduleThermalEmissive('compressor') : isBlowdown ? 0 : 0.08}
          />
        </mesh>
        {/* Cooling fin rings around motor */}
        {[-0.95, -0.77, -0.59, -0.41].map((fx, idx) => (
          <mesh key={idx} position={[fx, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.46, 0.46, 0.04, 18]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tComp}
            />
          </mesh>
        ))}
        {/* Rotating shaft coupler */}
        <mesh ref={compressorSpinnerRef} position={[-0.12, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.35, 8]} />
          <meshStandardMaterial color={palette.accentPrimary} metalness={0.5} roughness={0.3} />
        </mesh>
        {/* 3 stepped compression stages */}
        {[0.25, 0.58, 0.88].map((xOff, idx) => {
          const r = 0.44 - idx * 0.08;
          return (
            <mesh key={idx} position={[xOff, 0.74, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[r, r, 0.24, 18]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#f6c478"
                fallbackColor={palette.accentThermal}
                thermalColor={tComp}
                emissive={tComp ?? (isBlowdown ? '#000000' : palette.accentThermal)}
                emissiveIntensity={tComp ? moduleThermalEmissive('compressor') : isBlowdown ? 0 : 0.16}
              />
            </mesh>
          );
        })}
        {/* Elevated twin intercooler shell-and-tube drums + flanged end caps */}
        {[-0.45, 0.45].map((zOff, idx) => (
          <group key={idx} position={[0.25, 1.48, zOff]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 1.35, 16]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.steelLight}
                thermalColor={tComp}
                emissive={tComp ?? '#000000'}
                emissiveIntensity={tComp ? moduleThermalEmissive('compressor') * 0.7 : 0}
              />
            </mesh>
            {[-0.68, 0.68].map((capX, cIdx) => (
              <mesh key={cIdx} position={[capX, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.23, 0.23, 0.05, 16]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  fallbackColor={matPalette.steelLight}
                  thermalColor={tComp}
                />
              </mesh>
            ))}
          </group>
        ))}
        {/* Intake nozzle stub & HP discharge manifold flange */}
        <mesh position={[-0.72, 1.15, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.14, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tComp}
          />
        </mesh>
        <mesh position={[0.98, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.14, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tComp}
          />
        </mesh>
        {/* Intercooler cooling-water circulation sight-glass tubes */}
        <FluidFlowPiping
          name="linde-compressor-cooling-water"
          pipes={compressorCoolingPipes}
          fluidBank={fluidBank}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isThermography={isThermography}
        />
      </group>

      {/* L-300: Twin Molecular Sieve Adsorbers & Precooler */}
      <group position={LINDE_MODULE_POSITIONS.molsieb} {...hoverHandlers('molsieb')}>
        <ModulePadBase
          layout={layoutById.molsieb}
          accentColor={palette.accentSyngas}
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('molsieb')}
          isHovered={hoveredModuleId === 'molsieb'}
          thermalColor={tMolsieb}
        />
        {[-0.48, 0.48].map((zOff, idx) => (
          <group key={idx} position={[-0.22, 1.35, zOff]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.38, 0.38, 2.0, 20]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#e2e8f0"
                fallbackColor={matPalette.steelHousing}
                thermalColor={tMolsieb}
                disableMaps={isXRay}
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
              <meshStandardMaterial color={palette.accentSyngas} metalness={0.2} roughness={0.68} />
            </mesh>
            <mesh position={[0, 1.02, 0]}>
              <sphereGeometry args={[0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.steelLight}
                thermalColor={tMolsieb}
              />
            </mesh>
            {/* Reinforcement saddle rings */}
            {[-0.5, 0.45].map((sy, rIdx) => (
              <mesh key={rIdx} position={[0, sy, 0]}>
                <cylinderGeometry args={[0.408, 0.408, 0.1, 20]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  fallbackColor={matPalette.steelLight}
                  thermalColor={tMolsieb}
                />
              </mesh>
            ))}
          </group>
        ))}
        {/* Precooling chiller unit beside mol-sieves */}
        <mesh position={[0.48, 0.85, 0]} castShadow>
          <boxGeometry args={[0.68, 1.32, 1.35]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.enclosurePanel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#99e2f2"
            fallbackColor={palette.accentPrimary}
            thermalColor={tMolsieb}
            emissive={tMolsieb ?? (isIcing ? palette.accentDanger : palette.accentPrimary)}
            emissiveIntensity={tMolsieb ? moduleThermalEmissive('molsieb') * 0.55 : isIcing ? 0.45 : 0.12}
          />
        </mesh>
        {/* Inlet/outlet manifold flanges & top return-gas regeneration flange */}
        <mesh position={[-0.52, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.14, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tMolsieb}
          />
        </mesh>
        <mesh position={[0.78, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.13, 0.13, 0.14, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tMolsieb}
          />
        </mesh>
        <mesh position={[0.48, 1.54, -0.35]}>
          <cylinderGeometry args={[0.14, 0.16, 0.16, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tMolsieb}
          />
        </mesh>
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

      {/* L-400: Insulated Coldbox (Counterflow HX & Linde Double Column + Industrial Walkways/Ladder) */}
      <group
        position={LINDE_MODULE_POSITIONS['heat-exchanger']}
        {...hoverHandlers('heat-exchanger')}
      >
        <ModulePadBase
          layout={layoutById['heat-exchanger']}
          accentColor={palette.accentPrimary}
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('heat-exchanger')}
          isHovered={hoveredModuleId === 'heat-exchanger'}
          thermalColor={tColdbox}
        />

        {/* Coldbox structural corner H-beam frame profiles */}
        {[
          [-1.08, -1.08],
          [1.08, -1.08],
          [-1.08, 1.08],
          [1.08, 1.08],
        ].map(([px, pz], idx) => (
          <mesh key={idx} position={[px, 2.6, pz]}>
            <boxGeometry args={[0.12, 4.94, 0.12]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor={matPalette.coldboxFrame}
              fallbackColor={matPalette.coldboxFrame}
              thermalColor={tColdbox}
            />
          </mesh>
        ))}

        {/* Horizontal stiffener bands & roof cap for crisp industrial edge contrast */}
        {[1.3, 2.6, 3.9, 5.04].map((yBand, idx) => (
          <mesh key={idx} position={[0, yBand, 0]}>
            <boxGeometry args={[2.26, 0.085, 2.26]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor={matPalette.coldboxFrame}
              fallbackColor={matPalette.coldboxFrame}
              thermalColor={tColdbox}
            />
          </mesh>
        ))}

        {/* Outer Perlite-Insulated Coldbox Casing (steel panels -> X-Ray translucent) */}
        <mesh position={[0, 2.6, 0]} castShadow={!isXRay}>
          <boxGeometry args={[2.16, 4.82, 2.16]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.coldboxWall}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxCladding}
            thermalColor={tColdbox}
            disableMaps={isXRay}
            transparent={isXRay}
            opacity={isXRay ? 0.15 : 1}
            depthWrite={!isXRay}
            emissive={tColdbox ?? '#000000'}
            emissiveIntensity={tColdbox ? moduleThermalEmissive('heat-exchanger') * 0.55 : 0}
          />
        </mesh>

        {/* Steigleiter (Caged Industrial Access Ladder on Front-Right Face) */}
        <group name="coldbox-caged-ladder" position={[0.86, 0, 1.15]}>
          {[-0.16, 0.16].map((rx, idx) => (
            <mesh key={idx} position={[rx, 2.64, 0]}>
              <cylinderGeometry args={[0.022, 0.022, 4.92, 8]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={matPalette.coldboxFrame}
                thermalColor={tColdbox}
              />
            </mesh>
          ))}
          {Array.from({ length: 15 }, (_, idx) => {
            const rungY = 0.38 + idx * 0.32;
            return (
              <mesh key={idx} position={[0, rungY, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.014, 0.014, 0.34, 8]} />
                <PbrStandardMaterial
                  preset="brushedSteel"
                  pbr={pbr.steelTrim}
                  quality={graphicsQuality}
                  theme={theme}
                  tintColor="#e2e8f0"
                  fallbackColor={matPalette.coldboxFrame}
                  thermalColor={tColdbox}
                />
              </mesh>
            );
          })}
          {/* Safety cage hoops around upper ladder section */}
          {[2.45, 3.25, 4.05, 4.85].map((cageY, idx) => (
            <mesh key={idx} position={[0, cageY, 0.14]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.24, 0.016, 8, 16, Math.PI]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={matPalette.coldboxFrame}
                thermalColor={tColdbox}
              />
            </mesh>
          ))}
        </group>

        {/* Wartungsplattform (Mid-Level Front Catwalk Platform with Guardrails) */}
        <group name="coldbox-catwalk" position={[-0.15, 3.12, 1.34]}>
          <mesh receiveShadow>
            <boxGeometry args={[1.62, 0.06, 0.48]} />
            <PbrStandardMaterial
              preset="darkTreadplate"
              pbr={pbr.skidTreadplate}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.skidDeck}
              thermalColor={tColdbox}
            />
          </mesh>
          {/* Diagonal under-deck support brackets */}
          {[-0.64, 0.64].map((bx, idx) => (
            <mesh key={idx} position={[bx, -0.18, -0.06]} rotation={[0.55, 0, 0]}>
              <boxGeometry args={[0.055, 0.055, 0.48]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.coldboxFrame}
                thermalColor={tColdbox}
              />
            </mesh>
          ))}
          {/* Guardrail posts & top/mid horizontal safety rails */}
          {[-0.78, 0, 0.78].map((px, idx) => (
            <mesh key={idx} position={[px, 0.34, 0.22]}>
              <cylinderGeometry args={[0.018, 0.018, 0.64, 8]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor={matPalette.coldboxFrame}
                fallbackColor={matPalette.coldboxFrame}
                thermalColor={tColdbox}
              />
            </mesh>
          ))}
          <mesh position={[-0.78, 0.34, -0.1]}>
            <cylinderGeometry args={[0.018, 0.018, 0.64, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.coldboxFrame}
              thermalColor={tColdbox}
            />
          </mesh>
          {/* Top handrail in industrial safety amber-steel */}
          <mesh position={[0, 0.64, 0.22]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.02, 0.02, 1.62, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#eab308"
              fallbackColor="#eab308"
              thermalColor={tColdbox}
            />
          </mesh>
          <mesh position={[0, 0.35, 0.22]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.015, 0.015, 1.62, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.coldboxFrame}
              thermalColor={tColdbox}
            />
          </mesh>
        </group>

        {/* Coldbox Roof Safety Perimeter Railing (with ladder access gap at front-right) */}
        <group name="coldbox-roof-railing" position={[0, 5.08, 0]}>
          {[
            [-1.04, -1.04],
            [0, -1.04],
            [1.04, -1.04],
            [-1.04, 0],
            [1.04, 0],
            [-1.04, 1.04],
            [0.52, 1.04],
          ].map(([rx, rz], idx) => (
            <mesh key={idx} position={[rx, 0.3, rz]}>
              <cylinderGeometry args={[0.018, 0.018, 0.6, 8]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.coldboxFrame}
                thermalColor={tColdbox}
              />
            </mesh>
          ))}
          {/* Back rail */}
          <mesh position={[0, 0.58, -1.04]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 2.1, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#eab308"
              fallbackColor="#eab308"
              thermalColor={tColdbox}
            />
          </mesh>
          {/* Left rail */}
          <mesh position={[-1.04, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 2.1, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#eab308"
              fallbackColor="#eab308"
              thermalColor={tColdbox}
            />
          </mesh>
          {/* Right rail */}
          <mesh position={[1.04, 0.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 2.1, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#eab308"
              fallbackColor="#eab308"
              thermalColor={tColdbox}
            />
          </mesh>
          {/* Front partial rail leaving ladder opening */}
          <mesh position={[-0.26, 0.58, 1.04]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 1.56, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#eab308"
              fallbackColor="#eab308"
              thermalColor={tColdbox}
            />
          </mesh>
        </group>

        {/* Coldbox Wall Penetration Collar Flanges aligned cleanly with pipe routes */}
        <mesh position={[-1.09, 1.45, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxFrame}
            thermalColor={tColdbox}
          />
        </mesh>
        <mesh position={[-1.09, 2.25, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxFrame}
            thermalColor={tColdbox}
          />
        </mesh>
        <mesh position={[-0.45, 1.65, 1.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxFrame}
            thermalColor={tColdbox}
          />
        </mesh>
        <mesh position={[0.42, 1.45, 1.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.13, 0.13, 0.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxFrame}
            thermalColor={tColdbox}
          />
        </mesh>
        <mesh position={[1.09, 1.1, 0.55]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.14, 0.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.coldboxFrame}
            thermalColor={tColdbox}
          />
        </mesh>
        {mode === 'double-linde' && (
          <mesh position={[1.09, 3.85, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 14]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.coldboxFrame}
              thermalColor={tColdbox}
            />
          </mesh>
        )}

        {/* Interior Left: Counterflow Plate-Fin Heat Exchanger (PFHE) */}
        <group position={[-0.48, 2.15, 0]}>
          <mesh>
            <boxGeometry args={[0.68, 2.45, 0.85]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentPrimary}
              metalness={0.5}
              roughness={0.28}
              emissive={tColdbox ?? (isIcing ? palette.accentThermal : palette.accentPrimary)}
              emissiveIntensity={isIcing ? 0.5 : 0.25}
            />
          </mesh>
          {[-0.8, -0.3, 0.2, 0.7].map((yOff, idx) => (
            <mesh key={idx} position={[0, yOff, 0]}>
              <boxGeometry args={[0.74, 0.05, 0.9]} />
              <meshStandardMaterial color={palette.accentCarbon} metalness={0.5} roughness={0.25} />
            </mesh>
          ))}
        </group>

        {/* Interior Right: Linde Double Rectification Column (HP + Main Condenser + LP) */}
        <group position={[0.45, 2.55, 0]}>
          <mesh position={[0, -1.15, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 1.55, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentH2o}
              metalness={0.45}
              roughness={0.28}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.28 : 1}
              emissive={tColdbox ?? palette.accentH2o}
              emissiveIntensity={mode === 'double-linde' ? 0.28 : 0.06}
            />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <cylinderGeometry args={[0.48, 0.48, 0.42, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? palette.accentPrimary}
              metalness={0.48}
              roughness={0.26}
              transparent={mode === 'simple-linde'}
              opacity={mode === 'simple-linde' ? 0.28 : 1}
            />
          </mesh>
          <mesh position={[0, 1.15, 0]}>
            <cylinderGeometry args={[0.38, 0.42, 2.05, 20]} />
            <meshStandardMaterial
              color={tColdbox ?? '#38bdf8'}
              metalness={0.45}
              roughness={0.28}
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
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('jt-valve')}
          isHovered={hoveredModuleId === 'jt-valve'}
          thermalColor={tJt}
        />
        <mesh position={[0.35, 1.15, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.65, 20]} />
          <PbrStandardMaterial
            preset="frostCryo"
            pbr={pbr.cryoVessel}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelHousing}
            thermalColor={tJt}
            disableMaps={isXRay}
            transparent={isXRay}
            opacity={isXRay ? 0.24 : 1}
            depthWrite={!isXRay}
            emissive={tJt ?? '#000000'}
            emissiveIntensity={tJt ? moduleThermalEmissive('jt-valve') * 0.6 : 0}
          />
        </mesh>
        {/* Top dome on separator */}
        <mesh position={[0.35, 1.98, 0]}>
          <sphereGeometry args={[0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <PbrStandardMaterial
            preset="frostCryo"
            pbr={pbr.cryoVessel}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tJt}
          />
        </mesh>
        {/* Cryogenic liquid pool visible inside separator (X-Ray) */}
        <mesh position={[0.35, 0.72, 0]}>
          <cylinderGeometry args={[0.35, 0.35, 0.65, 16]} />
          <meshStandardMaterial
            color={tJt ?? palette.accentH2o}
            metalness={0.15}
            roughness={0.18}
            emissive={tJt ?? palette.accentH2o}
            emissiveIntensity={0.48}
          />
        </mesh>
        {/* Cryo transfer spool connecting JT valve pedestal into phase separator */}
        <mesh position={[-0.02, 1.25, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.74, 14]} />
          <PbrStandardMaterial
            preset="frostCryo"
            pbr={pbr.cryoVessel}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tJt}
          />
        </mesh>
        {/* Prominent JT throttling pedestal, bolted flange, extended stem bonnet & handwheel */}
        <mesh position={[-0.38, 0.9, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 1.1, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tJt}
          />
        </mesh>
        <mesh position={[-0.38, 1.38, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.06, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tJt}
          />
        </mesh>
        <mesh position={[-0.38, 1.55, 0]}>
          <coneGeometry args={[0.24, 0.35, 16]} />
          <meshStandardMaterial
            color={tJt ?? palette.accentPrimary}
            metalness={0.42}
            roughness={0.28}
            emissive={tJt ?? palette.accentPrimary}
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* JT manual handwheel & cross-spokes */}
        <group position={[-0.38, 1.82, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.028, 10, 20]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#38bdf8"
              fallbackColor={palette.accentPrimary}
              thermalColor={tJt}
            />
          </mesh>
          <mesh>
            <boxGeometry args={[0.38, 0.024, 0.028]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tJt}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <boxGeometry args={[0.38, 0.024, 0.028]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tJt}
            />
          </mesh>
        </group>
      </group>

      {/* L-600: Vacuum-Insulated Cryo Tanks (LOX / LIN) */}
      <group
        position={LINDE_MODULE_POSITIONS['rectification-tanks']}
        {...hoverHandlers('rectification-tanks')}
      >
        <ModulePadBase
          layout={layoutById['rectification-tanks']}
          accentColor={palette.accentH2o}
          matPalette={matPalette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isSelected={isHighlighted('rectification-tanks')}
          isHovered={hoveredModuleId === 'rectification-tanks'}
          thermalColor={tTanks}
        />

        {/* Tank 1: LOX (-183.0 °C) / Liquid Air (-194.3 °C in Simple Linde) */}
        <group position={[-0.7, 2.05, 0.68]}>
          {/* Inner cryo vessel (visible in X-Ray) */}
          <mesh position={[0, -0.15, 0]} renderOrder={1}>
            <cylinderGeometry args={[0.52, 0.52, 2.75, 18]} />
            <meshStandardMaterial
              key={fluidBank.cryo.isLoaded ? 'lox-cryo-tex' : 'lox-cryo-flat'}
              color={tTanks ?? '#7dd3fc'}
              map={fluidBank.cryo.map}
              normalMap={fluidBank.cryo.normalMap}
              normalScale={cryoNormalScale}
              metalness={0.14}
              roughness={0.18}
              emissive={tTanks ?? palette.accentH2o}
              emissiveIntensity={0.34}
              transparent={fluidBank.cryo.isLoaded}
              opacity={0.86}
            />
          </mesh>
          {/* Outer frosted vacuum jacket */}
          <mesh castShadow renderOrder={isXRay ? 2 : 0}>
            <cylinderGeometry args={[0.68, 0.68, 3.35, 24]} />
            <PbrStandardMaterial
              preset="frostCryo"
              pbr={pbr.cryoTank}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.cryoTankOuter}
              thermalColor={tTanks}
              disableMaps={isXRay}
              transparent={isXRay}
              opacity={isXRay ? 0.22 : 1}
              depthWrite={!isXRay}
              emissive={tTanks ?? '#000000'}
              emissiveIntensity={tTanks ? moduleThermalEmissive('rectification-tanks') * 0.55 : 0}
            />
          </mesh>
          <mesh position={[0, 1.68, 0]} renderOrder={isXRay ? 2 : 0}>
            <sphereGeometry args={[0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <PbrStandardMaterial
              preset="frostCryo"
              pbr={pbr.cryoTank}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.cryoTankOuter}
              thermalColor={tTanks}
              disableMaps={isXRay}
              transparent={isXRay}
              opacity={isXRay ? 0.22 : 1}
              depthWrite={!isXRay}
            />
          </mesh>
          {/* Dual blue insulating & identification bands */}
          {[1.05, -0.85].map((bandY, bIdx) => (
            <mesh key={bIdx} position={[0, bandY, 0]} renderOrder={isXRay ? 3 : 1}>
              <cylinderGeometry args={[0.708, 0.708, 0.24, 24]} />
              <meshStandardMaterial
                color={tTanks ?? palette.accentH2o}
                emissive={tTanks ?? palette.accentH2o}
                emissiveIntensity={0.38}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
          ))}
          {/* Inlet nozzle collar flange & top safety relief cap */}
          <mesh position={[-0.68, -0.95, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 14]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tTanks}
            />
          </mesh>
          <mesh position={[0, 2.38, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.18, 12]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tTanks}
            />
          </mesh>
          {/* Tank 1 stainless support legs */}
          {[
            [-0.4, -0.4],
            [0.4, -0.4],
            [-0.4, 0.4],
            [0.4, 0.4],
          ].map(([lx, lz], lIdx) => (
            <mesh key={lIdx} position={[lx, -1.78, lz]}>
              <cylinderGeometry args={[0.055, 0.065, 0.36, 10]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.steelLight}
                thermalColor={tTanks}
              />
            </mesh>
          ))}
        </group>

        {/* Tank 2: LIN (-195.8 °C) — active in Double Linde, standby in Simple Linde */}
        <group position={[-0.7, 2.05, -0.82]}>
          <mesh position={[0, -0.15, 0]} renderOrder={1}>
            <cylinderGeometry args={[0.52, 0.52, 2.75, 18]} />
            <meshStandardMaterial
              key={fluidBank.cryo.isLoaded ? 'lin-cryo-tex' : 'lin-cryo-flat'}
              color={tTanks ?? '#bae6fd'}
              map={fluidBank.cryo.map}
              normalMap={fluidBank.cryo.normalMap}
              normalScale={cryoNormalScale}
              metalness={0.14}
              roughness={0.18}
              emissive={tTanks ?? '#7dd3fc'}
              emissiveIntensity={mode === 'double-linde' ? 0.28 : 0.08}
              transparent={mode === 'simple-linde' || fluidBank.cryo.isLoaded}
              opacity={mode === 'simple-linde' ? 0.25 : 0.88}
              depthWrite={mode === 'double-linde'}
            />
          </mesh>
          <mesh castShadow={!rearTankTransparent} renderOrder={rearTankTransparent ? 2 : 0}>
            <cylinderGeometry args={[0.68, 0.68, 3.35, 24]} />
            <PbrStandardMaterial
              preset="frostCryo"
              pbr={pbr.cryoTank}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.cryoTankOuter}
              thermalColor={tTanks}
              disableMaps={rearTankTransparent}
              transparent={rearTankTransparent}
              opacity={rearTankOpacity}
              depthWrite={!rearTankTransparent}
              emissive={tTanks ?? '#000000'}
              emissiveIntensity={tTanks ? moduleThermalEmissive('rectification-tanks') * 0.55 : 0}
            />
          </mesh>
          <mesh position={[0, 1.68, 0]} renderOrder={rearTankTransparent ? 2 : 0}>
            <sphereGeometry args={[0.68, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <PbrStandardMaterial
              preset="frostCryo"
              pbr={pbr.cryoTank}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.cryoTankOuter}
              thermalColor={tTanks}
              disableMaps={rearTankTransparent}
              transparent={rearTankTransparent}
              opacity={rearTankOpacity}
              depthWrite={!rearTankTransparent}
            />
          </mesh>
          {/* Dual blue insulating bands on LIN tank */}
          {[1.05, -0.85].map((bandY, bIdx) => (
            <mesh key={bIdx} position={[0, bandY, 0]} renderOrder={rearTankTransparent ? 3 : 1}>
              <cylinderGeometry args={[0.708, 0.708, 0.24, 24]} />
              <meshStandardMaterial
                color={tTanks ?? '#0284c7'}
                emissive={tTanks ?? '#0284c7'}
                emissiveIntensity={mode === 'double-linde' ? 0.35 : 0.1}
                polygonOffset
                polygonOffsetFactor={-1}
              />
            </mesh>
          ))}
          {/* Inlet nozzle collar flange & top relief cap */}
          <mesh position={[-0.68, -0.5, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.1, 14]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tTanks}
            />
          </mesh>
          <mesh position={[0, 2.38, 0]}>
            <cylinderGeometry args={[0.14, 0.16, 0.18, 12]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tTanks}
            />
          </mesh>
          {/* Tank 2 stainless support legs */}
          {[
            [-0.4, -0.4],
            [0.4, -0.4],
            [-0.4, 0.4],
            [0.4, 0.4],
          ].map(([lx, lz], lIdx) => (
            <mesh key={lIdx} position={[lx, -1.78, lz]}>
              <cylinderGeometry args={[0.055, 0.065, 0.36, 10]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={matPalette.steelLight}
                thermalColor={tTanks}
              />
            </mesh>
          ))}
        </group>

        {/* Argon side buffer sphere & ambient vaporizer fin rack */}
        <mesh position={[0.75, 1.05, -0.35]} castShadow>
          <sphereGeometry args={[0.52, 20, 16]} />
          <PbrStandardMaterial
            preset="frostCryo"
            pbr={pbr.cryoVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#99f6e4"
            fallbackColor={palette.accentSyngas}
            thermalColor={tTanks}
            disableMaps={mode === 'simple-linde'}
            transparent={mode === 'simple-linde'}
            opacity={mode === 'simple-linde' ? 0.32 : 1}
            depthWrite={mode === 'double-linde'}
          />
        </mesh>
        <mesh position={[0.78, 1.15, 0.85]}>
          <boxGeometry args={[0.55, 1.75, 0.85]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            fallbackColor={matPalette.steelLight}
            thermalColor={tTanks}
          />
        </mesh>
      </group>

      {/* Double-Walled Sight-Glass Process Pipelines, Bolted Flanges & V-502 Blowdown Riser Stack */}
      <group name="linde3d-pipelines">
        <FluidFlowPiping
          name="linde3d-fluid-piping"
          pipes={lindeFluidPipes}
          fluidBank={fluidBank}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isThermography={isThermography}
        />

        {/* Bolted Pipe End Flanges */}
        {pipeFlanges.map((flange) => (
          <mesh key={flange.id} position={flange.position} quaternion={flange.quaternion}>
            <cylinderGeometry args={[flange.radius, flange.radius, 0.048, 14]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              disableMaps={isThermography}
              metalness={0.74}
            />
          </mesh>
        ))}

        {/* Grounded Blowdown Riser Stack & Tee Branch connecting V-502 cleanly (no floating valve) */}
        <group name="linde-blowdown-riser">
          <mesh position={[0.65, 1.25, 1.5]}>
            <cylinderGeometry args={[0.045, 0.052, 2.42, 12]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelPipe}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tComp}
            />
          </mesh>
          <mesh position={[0.65, 0.04, 1.5]}>
            <boxGeometry args={[0.26, 0.08, 0.26]} />
            <PbrStandardMaterial
              preset="darkTreadplate"
              pbr={pbr.skidTreadplate}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.skidDeck}
              thermalColor={tComp}
            />
          </mesh>
          <mesh position={[0.6, 1.45, 1.0]} rotation={[Math.PI / 2, 0, -0.1]}>
            <cylinderGeometry args={[0.042, 0.042, 1.04, 12]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelPipe}
              quality={graphicsQuality}
              theme={theme}
              fallbackColor={matPalette.steelLight}
              thermalColor={tMolsieb}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}
