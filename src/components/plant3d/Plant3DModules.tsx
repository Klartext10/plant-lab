import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type {
  PlantModuleId,
  ReactorMode,
  StreamId,
  ThemeMode,
  ThermoRegimeId,
} from '../../domain/types';
import { PbrStandardMaterial } from '../shared/PlantStudioEnvironment';
import { useSharedPlantPbrTextures, type SharedPbrTextureBank } from '../shared/pbrMaterials';
import type { GraphicsQuality } from '../shared/viewportMath';
import {
  MODULE_3D_LAYOUT,
  buildPipeFlanges3D,
  buildPipeRoutes3D,
  buildPipeSupports3D,
  resolveReactorThermalVisual,
  type Module3DLayoutSpec,
} from './plant3dLayout';
import type { Plant3DThemePalette } from './themePalette3d';
import {
  resolveModuleTempC,
  resolvePipeTempC,
  resolveThermographyEmissiveIntensity,
  temperatureToThermalHex,
} from './thermography3d';
import { createPlant3DDisposableRegistry } from './webglLifecycle';

export interface Plant3DModulesProps {
  reactorMode: ReactorMode;
  reactorTempC: number;
  regime: ThermoRegimeId;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  isPlaying: boolean;
  isEmergencyShutdown?: boolean;
  selectedModuleId: PlantModuleId | null;
  tourModuleId?: PlantModuleId | null;
  onSelectModule: (id: PlantModuleId) => void;
  isXRay: boolean;
  isThermography?: boolean;
  graphicsQuality?: GraphicsQuality;
  theme?: ThemeMode;
  palette: Plant3DThemePalette;
}

const UP_VECTOR = new THREE.Vector3(0, 1, 0);

function SkidContainerShell({
  layout,
  accentColor,
  palette,
  pbr,
  graphicsQuality,
  theme,
  isXRay,
  isSelected,
  isHovered,
  thermalColor = null,
}: {
  layout: Module3DLayoutSpec;
  accentColor: string;
  palette: Plant3DThemePalette;
  pbr: SharedPbrTextureBank;
  graphicsQuality: GraphicsQuality;
  theme: ThemeMode;
  isXRay: boolean;
  isSelected: boolean;
  isHovered: boolean;
  thermalColor?: string | null;
}) {
  const [w, d] = layout.footprint;
  const h = layout.height;
  const postRadius = 0.045;
  const postOffsets: readonly [number, number][] = [
    [-w / 2 + postRadius, -d / 2 + postRadius],
    [w / 2 - postRadius, -d / 2 + postRadius],
    [-w / 2 + postRadius, d / 2 - postRadius],
    [w / 2 - postRadius, d / 2 - postRadius],
  ];

  const effectiveAccent = thermalColor ?? accentColor;
  const frameColor = isSelected
    ? effectiveAccent
    : isHovered
      ? palette.accentPrimary
      : palette.borderStrong;

  return (
    <group>
      {/* Skid base deck with dark treadplate PBR */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[w, 0.16, d]} />
        <PbrStandardMaterial
          preset="darkTreadplate"
          pbr={pbr.skidTreadplate}
          quality={graphicsQuality}
          theme={theme}
          tintColor={theme === 'light' ? '#e2e8f0' : '#cbd5e1'}
          fallbackColor={palette.bgSurface2}
          thermalColor={thermalColor}
          emissive={thermalColor ?? '#000000'}
          emissiveIntensity={thermalColor ? 0.14 : 0}
        />
      </mesh>

      {/* Highlight perimeter trim on selection or hover */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[Math.max(w, d) * 0.56, Math.max(w, d) * 0.62, 4]} />
          <meshBasicMaterial
            color={effectiveAccent}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Corner structural posts */}
      {postOffsets.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, h / 2 + 0.08, pz]}>
          <boxGeometry args={[postRadius * 2, h, postRadius * 2]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor={frameColor}
            fallbackColor={frameColor}
            disableMaps={Boolean(thermalColor)}
            metalness={0.6}
            emissive={isSelected ? effectiveAccent : '#000000'}
            emissiveIntensity={isSelected ? 0.35 : 0}
          />
        </mesh>
      ))}

      {/* Top perimeter beams */}
      <mesh position={[0, h + 0.08, -d / 2 + postRadius]}>
        <boxGeometry args={[w, 0.07, 0.07]} />
        <PbrStandardMaterial
          preset="brushedSteel"
          pbr={pbr.steelTrim}
          quality={graphicsQuality}
          theme={theme}
          tintColor={frameColor}
          fallbackColor={frameColor}
          disableMaps={Boolean(thermalColor)}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[0, h + 0.08, d / 2 - postRadius]}>
        <boxGeometry args={[w, 0.07, 0.07]} />
        <PbrStandardMaterial
          preset="brushedSteel"
          pbr={pbr.steelTrim}
          quality={graphicsQuality}
          theme={theme}
          tintColor={frameColor}
          fallbackColor={frameColor}
          disableMaps={Boolean(thermalColor)}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[-w / 2 + postRadius, h + 0.08, 0]}>
        <boxGeometry args={[0.07, 0.07, d]} />
        <PbrStandardMaterial
          preset="brushedSteel"
          pbr={pbr.steelTrim}
          quality={graphicsQuality}
          theme={theme}
          tintColor={frameColor}
          fallbackColor={frameColor}
          disableMaps={Boolean(thermalColor)}
          metalness={0.6}
        />
      </mesh>
      <mesh position={[w / 2 - postRadius, h + 0.08, 0]}>
        <boxGeometry args={[0.07, 0.07, d]} />
        <PbrStandardMaterial
          preset="brushedSteel"
          pbr={pbr.steelTrim}
          quality={graphicsQuality}
          theme={theme}
          tintColor={frameColor}
          fallbackColor={frameColor}
          disableMaps={Boolean(thermalColor)}
          metalness={0.6}
        />
      </mesh>

      {/* Container side & roof shell (becomes X-Ray translucent on toggle) */}
      <mesh position={[0, h / 2 + 0.12, 0]}>
        <boxGeometry args={[w - 0.14, h - 0.12, d - 0.14]} />
        <PbrStandardMaterial
          preset="coldboxPanel"
          pbr={pbr.enclosurePanel}
          quality={graphicsQuality}
          theme={theme}
          tintColor={palette.bgSurface3}
          fallbackColor={palette.bgSurface3}
          thermalColor={thermalColor}
          disableMaps={isXRay || Boolean(thermalColor)}
          transparent
          opacity={isXRay ? 0.14 : thermalColor ? 0.28 : 0.42}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Module accent strip along front header */}
      <mesh position={[0, h + 0.04, d / 2 - 0.02]}>
        <boxGeometry args={[w * 0.65, 0.06, 0.04]} />
        <meshStandardMaterial
          color={effectiveAccent}
          emissive={effectiveAccent}
          emissiveIntensity={isSelected ? 0.6 : 0.22}
        />
      </mesh>
    </group>
  );
}

export function Plant3DModules({
  reactorMode,
  reactorTempC,
  regime,
  activeLayers,
  isPlaying,
  isEmergencyShutdown = false,
  selectedModuleId,
  tourModuleId = null,
  onSelectModule,
  isXRay,
  isThermography = false,
  graphicsQuality = 'high',
  theme = 'dark',
  palette,
}: Plant3DModulesProps) {
  const [hoveredId, setHoveredId] = useState<PlantModuleId | null>(null);
  const u300LiquidRef = useRef<THREE.Mesh | null>(null);
  const u500LiquidRef = useRef<THREE.Mesh | null>(null);
  const pulseTimeRef = useRef(0);
  const pbr = useSharedPlantPbrTextures(graphicsQuality);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.body.style.cursor = hoveredId ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredId]);

  const handleModuleClick = useCallback(
    (event: ThreeEvent<MouseEvent>, id: PlantModuleId) => {
      event.stopPropagation();
      if (event.delta > 5) return;
      onSelectModule(id);
    },
    [onSelectModule],
  );

  const handlePointerOver = useCallback((event: ThreeEvent<PointerEvent>, id: PlantModuleId) => {
    event.stopPropagation();
    setHoveredId(id);
  }, []);

  const handlePointerOut = useCallback((event: ThreeEvent<PointerEvent>, id: PlantModuleId) => {
    event.stopPropagation();
    setHoveredId((prev) => (prev === id ? null : prev));
  }, []);

  useFrame((_, delta) => {
    if (isPlaying) {
      pulseTimeRef.current += Math.min(delta, 0.05) * 2.2;
    }
    const h2oActive = isPlaying && activeLayers.h2o_recycle;
    const wave = h2oActive ? Math.sin(pulseTimeRef.current) * 0.045 : 0;
    if (u300LiquidRef.current) {
      u300LiquidRef.current.scale.set(1, 1 + wave, 1);
      u300LiquidRef.current.position.y = 0.85 + wave * 0.15;
    }
    if (u500LiquidRef.current) {
      u500LiquidRef.current.scale.set(1, 1 - wave * 0.8, 1);
      u500LiquidRef.current.position.y = 0.65 - wave * 0.12;
    }
  });

  const { pipeMeshes, pipeFlanges, pipeSupports } = useMemo(() => {
    const routes = buildPipeRoutes3D(reactorMode);
    const meshes = routes.map((route) => {
      const curvePoints = route.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
      const curve = new THREE.CatmullRomCurve3(curvePoints, false, 'catmullrom', 0.12);
      const tubularSegments = Math.max(12, route.points.length * 10);
      const geometry = new THREE.TubeGeometry(curve, tubularSegments, route.radius, 12, false);
      return {
        id: route.id,
        streamId: route.streamId,
        color: palette[route.accentKey],
        geometry,
      };
    });

    const dirVec = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const flanges = buildPipeFlanges3D(routes).map((flange) => {
      dirVec.set(flange.axisDir[0], flange.axisDir[1], flange.axisDir[2]).normalize();
      quat.setFromUnitVectors(UP_VECTOR, dirVec);
      return {
        id: flange.id,
        position: flange.position,
        quaternion: [quat.x, quat.y, quat.z, quat.w] as const,
        radius: flange.radius,
      };
    });

    const supports = buildPipeSupports3D(reactorMode);

    return {
      pipeMeshes: meshes,
      pipeFlanges: flanges,
      pipeSupports: supports,
    };
  }, [reactorMode, palette]);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    for (const pipe of pipeMeshes) {
      registry.trackDisposable(pipe.geometry);
    }
    return () => {
      registry.disposeAll();
    };
  }, [pipeMeshes]);

  const thermal = useMemo(
    () => resolveReactorThermalVisual(reactorTempC, regime, palette),
    [reactorTempC, regime, palette],
  );

  const shellOpacity = isXRay ? 0.2 : 0.92;
  const shellTransparent = isXRay;
  const shellDepthWrite = !isXRay;

  const u100 = MODULE_3D_LAYOUT['flue-gas-treatment'];
  const u200 = MODULE_3D_LAYOUT['co2-capture'];
  const u300 = MODULE_3D_LAYOUT['electrolyzer-water-loop'];
  const u400 = MODULE_3D_LAYOUT['bosch-reactor'];
  const u500 = MODULE_3D_LAYOUT['heat-exchanger-condenser'];
  const u600 = MODULE_3D_LAYOUT['carbon-discharge'];

  const u100TempC = resolveModuleTempC('flue-gas-treatment', reactorTempC);
  const u200TempC = resolveModuleTempC('co2-capture', reactorTempC);
  const u300TempC = resolveModuleTempC('electrolyzer-water-loop', reactorTempC);
  const u400TempC = resolveModuleTempC('bosch-reactor', reactorTempC);
  const u500TempC = resolveModuleTempC('heat-exchanger-condenser', reactorTempC);
  const u600TempC = resolveModuleTempC('carbon-discharge', reactorTempC);

  const u100Hex = isThermography ? temperatureToThermalHex(u100TempC) : null;
  const u200Hex = isThermography ? temperatureToThermalHex(u200TempC) : null;
  const u300Hex = isThermography ? temperatureToThermalHex(u300TempC) : null;
  const u400Hex = isThermography ? temperatureToThermalHex(u400TempC) : null;
  const u500Hex = isThermography ? temperatureToThermalHex(u500TempC) : null;
  const u600Hex = isThermography ? temperatureToThermalHex(u600TempC) : null;

  const u400RwgsTempC = Math.min(850, Math.max(u400TempC, 760));
  const u400RwgsHex = temperatureToThermalHex(u400RwgsTempC);
  const u400KoHex = temperatureToThermalHex(45);
  const u500CondenserHex = temperatureToThermalHex(45);
  const u300WaterHex = temperatureToThermalHex(40);

  const pickColor = (stdColor: string, tempC: number) =>
    isThermography ? temperatureToThermalHex(tempC) : stdColor;

  const reactorGlowColor = isThermography
    ? temperatureToThermalHex(u400TempC)
    : thermal.glowColor;
  const reactorRingColor = isThermography
    ? temperatureToThermalHex(u400TempC)
    : thermal.ringColor;
  const reactorEmissiveIntensity = isThermography
    ? resolveThermographyEmissiveIntensity(u400TempC)
    : isEmergencyShutdown
      ? thermal.emissiveIntensity * 0.25
      : thermal.emissiveIntensity;

  const isHighlighted = (id: PlantModuleId) =>
    selectedModuleId === id || tourModuleId === id;

  return (
    <group>
      {/* Interconnecting Translucent Process Pipes (revealing live internal media streams) */}
      <group>
        {pipeMeshes.map((pipe) => {
          const isLayerActive = activeLayers[pipe.streamId];
          const pipeTempC = resolvePipeTempC(pipe.id, pipe.streamId, reactorTempC);
          const thermalColor = temperatureToThermalHex(pipeTempC);
          const displayColor = isThermography
            ? isLayerActive
              ? thermalColor
              : palette.borderSubtle
            : isLayerActive
              ? pipe.color
              : palette.borderSubtle;
          const emissiveColor = isLayerActive
            ? isThermography
              ? thermalColor
              : pipe.color
            : '#000000';
          const emissiveInt = isLayerActive
            ? isThermography
              ? resolveThermographyEmissiveIntensity(pipeTempC)
              : 0.16
            : 0;

          return (
            <mesh key={pipe.id} geometry={pipe.geometry}>
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelPipe}
                quality={graphicsQuality}
                theme={theme}
                tintColor={displayColor}
                fallbackColor={displayColor}
                thermalColor={isThermography && isLayerActive ? thermalColor : null}
                disableMaps={isXRay || !isLayerActive}
                metalness={0.35}
                emissive={emissiveColor}
                emissiveIntensity={emissiveInt}
                transparent
                opacity={isLayerActive ? (isXRay ? 0.24 : isThermography ? 0.56 : 0.42) : 0.14}
                depthWrite={false}
              />
            </mesh>
          );
        })}

        {/* Bolted Pipe End Flanges */}
        {pipeFlanges.map((flange) => (
          <mesh
            key={flange.id}
            position={flange.position}
            quaternion={flange.quaternion}
          >
            <cylinderGeometry args={[flange.radius, flange.radius, 0.045, 14]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#e2e8f0"
              fallbackColor={palette.borderStrong}
              disableMaps={isThermography}
              metalness={0.75}
            />
          </mesh>
        ))}

        {/* Vertical Steel Pipe-Rack Stanchions */}
        {pipeSupports.map((sup) => (
          <group key={sup.id} position={[sup.x, 0, sup.z]}>
            <mesh position={[0, sup.topY / 2, 0]}>
              <cylinderGeometry args={[0.032, 0.038, sup.topY, 8]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={palette.borderStrong}
                disableMaps={isThermography}
                metalness={0.65}
              />
            </mesh>
            <mesh position={[0, 0.025, 0]}>
              <boxGeometry args={[0.18, 0.05, 0.18]} />
              <PbrStandardMaterial
                preset="darkTreadplate"
                pbr={pbr.skidTreadplate}
                quality={graphicsQuality}
                theme={theme}
                fallbackColor={palette.bgSurface2}
                disableMaps={isThermography}
                metalness={0.55}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* U-100: Flue Gas Pretreatment & Desulfurization */}
      <group
        position={u100.position}
        onClick={(e) => handleModuleClick(e, u100.id)}
        onPointerOver={(e) => handlePointerOver(e, u100.id)}
        onPointerOut={(e) => handlePointerOut(e, u100.id)}
      >
        <SkidContainerShell
          layout={u100}
          accentColor={palette[u100.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u100.id)}
          isHovered={hoveredId === u100.id}
          thermalColor={u100Hex}
        />
        {/* Raw flue-gas inlet nozzle & duct flange */}
        <mesh position={[-1.25, 1.45, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.14, 0.18, 0.34, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            thermalColor={u100Hex}
            metalness={0.6}
          />
        </mesh>
        {/* Ceramic baghouse filter housing + conical ash hopper */}
        <mesh position={[-0.65, 1.12, 0]}>
          <boxGeometry args={[0.95, 1.45, 1.35]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.enclosurePanel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.bgSurface1}
            thermalColor={u100Hex}
            disableMaps={isXRay}
            metalness={0.42}
            emissive={u100Hex ?? '#000000'}
            emissiveIntensity={isThermography ? resolveThermographyEmissiveIntensity(u100TempC) : 0}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        <mesh position={[-0.65, 0.28, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.42, 0.32, 4]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#94a3b8"
            fallbackColor={palette.bgSurface2}
            thermalColor={isThermography ? temperatureToThermalHex(95) : null}
            metalness={0.5}
          />
        </mesh>
        {/* Internal ceramic candle filters (revealed in X-Ray) */}
        {[-0.85, -0.45].map((cx) =>
          [-0.3, 0.3].map((cz) => (
            <mesh key={`${cx}-${cz}`} position={[cx, 1.08, cz]}>
              <cylinderGeometry args={[0.075, 0.075, 1.15, 12]} />
              <meshStandardMaterial color={pickColor(palette.accentThermal, u100TempC)} metalness={0.2} roughness={0.5} />
            </mesh>
          )),
        )}
        {/* Caustic FGD Scrubber with demister dome & ZnO/DeOxo Guard Column */}
        <mesh position={[0.45, 1.1, -0.25]}>
          <cylinderGeometry args={[0.36, 0.36, 1.65, 20]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentThermal}
            fallbackColor={palette.accentThermal}
            thermalColor={isThermography ? temperatureToThermalHex(90) : null}
            disableMaps={isXRay}
            metalness={0.4}
            emissive={isThermography ? temperatureToThermalHex(90) : '#000000'}
            emissiveIntensity={isThermography ? resolveThermographyEmissiveIntensity(90) : 0}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        <mesh position={[0.45, 1.92, -0.25]}>
          <sphereGeometry args={[0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentThermal}
            fallbackColor={palette.accentThermal}
            thermalColor={isThermography ? temperatureToThermalHex(90) : null}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[0.45, 1.0, 0.52]}>
          <cylinderGeometry args={[0.24, 0.24, 1.35, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            thermalColor={isThermography ? temperatureToThermalHex(125) : null}
            metalness={0.52}
          />
        </mesh>
      </group>

      {/* U-200: Point-Source CO₂ Capture */}
      <group
        position={u200.position}
        onClick={(e) => handleModuleClick(e, u200.id)}
        onPointerOver={(e) => handlePointerOver(e, u200.id)}
        onPointerOut={(e) => handlePointerOut(e, u200.id)}
      >
        <SkidContainerShell
          layout={u200}
          accentColor={palette[u200.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u200.id)}
          isHovered={hoveredId === u200.id}
          thermalColor={u200Hex}
        />
        {/* Absorber Tower + hemispherical head */}
        <mesh position={[-0.6, 1.28, -0.15]}>
          <cylinderGeometry args={[0.44, 0.44, 2.15, 24]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentPrimary}
            fallbackColor={palette.accentPrimary}
            thermalColor={isThermography ? temperatureToThermalHex(85) : null}
            disableMaps={isXRay}
            metalness={0.4}
            emissive={isThermography ? temperatureToThermalHex(85) : '#000000'}
            emissiveIntensity={isThermography ? resolveThermographyEmissiveIntensity(85) : 0}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        <mesh position={[-0.6, 2.35, -0.15]}>
          <sphereGeometry args={[0.43, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentPrimary}
            fallbackColor={palette.accentPrimary}
            thermalColor={isThermography ? temperatureToThermalHex(85) : null}
            metalness={0.48}
          />
        </mesh>
        {/* Desorber / Stripper Tower + hemispherical head */}
        <mesh position={[0.55, 1.22, -0.15]}>
          <cylinderGeometry args={[0.38, 0.38, 1.98, 24]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentPrimary}
            fallbackColor={palette.accentPrimary}
            thermalColor={isThermography ? temperatureToThermalHex(125) : null}
            disableMaps={isXRay}
            metalness={0.44}
            emissive={isThermography ? temperatureToThermalHex(125) : '#000000'}
            emissiveIntensity={isThermography ? resolveThermographyEmissiveIntensity(125) : 0}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        <mesh position={[0.55, 2.21, -0.15]}>
          <sphereGeometry args={[0.37, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentPrimary}
            fallbackColor={palette.accentPrimary}
            thermalColor={isThermography ? temperatureToThermalHex(125) : null}
            metalness={0.48}
          />
        </mesh>
        {/* Lean/Rich amine cross-connect header */}
        <mesh position={[-0.02, 0.8, -0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.055, 0.055, 0.9, 10]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            thermalColor={isThermography ? temperatureToThermalHex(105) : null}
            metalness={0.65}
          />
        </mesh>
        {/* Internal Packing Trays (highlighted in X-Ray) */}
        {[0.7, 1.15, 1.6, 2.0].map((py) => (
          <group key={py}>
            <mesh position={[-0.6, py, -0.15]}>
              <cylinderGeometry args={[0.34, 0.34, 0.12, 16]} />
              <meshStandardMaterial color={pickColor(palette.accentSyngas, 85)} metalness={0.3} roughness={0.4} />
            </mesh>
            <mesh position={[0.55, py - 0.1, -0.15]}>
              <cylinderGeometry args={[0.28, 0.28, 0.12, 16]} />
              <meshStandardMaterial color={pickColor(palette.accentHeat, 125)} metalness={0.3} roughness={0.4} />
            </mesh>
          </group>
        ))}
        {/* Reboiler Drum + flange end caps */}
        <mesh position={[0.55, 0.45, 0.65]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.9, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentHeat}
            fallbackColor={palette.accentHeat}
            thermalColor={isThermography ? temperatureToThermalHex(140) : null}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[0.1, 0.45, 0.65]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.05, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#e2e8f0"
            fallbackColor={palette.borderStrong}
            disableMaps={isThermography}
            metalness={0.7}
          />
        </mesh>
        <mesh position={[1.0, 0.45, 0.65]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 0.05, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#e2e8f0"
            fallbackColor={palette.borderStrong}
            disableMaps={isThermography}
            metalness={0.7}
          />
        </mesh>
      </group>

      {/* U-300: PEM Electrolyzer & Closed H₂O Loop */}
      <group
        position={u300.position}
        onClick={(e) => handleModuleClick(e, u300.id)}
        onPointerOver={(e) => handlePointerOver(e, u300.id)}
        onPointerOut={(e) => handlePointerOut(e, u300.id)}
      >
        <SkidContainerShell
          layout={u300}
          accentColor={palette[u300.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u300.id)}
          isHovered={hoveredId === u300.id}
          thermalColor={u300Hex}
        />
        {/* PEM Electrolyzer Outer Enclosure */}
        <mesh position={[-0.45, 0.9, 0]}>
          <boxGeometry args={[1.45, 1.25, 1.35]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.enclosurePanel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.bgSurface1}
            thermalColor={u300Hex}
            disableMaps={isXRay}
            metalness={0.45}
            emissive={u300Hex ?? '#000000'}
            emissiveIntensity={isThermography ? resolveThermographyEmissiveIntensity(u300TempC) : 0}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        {/* DC Power Rectifier Cabinet & Busbars */}
        <mesh position={[-1.28, 0.95, 0]}>
          <boxGeometry args={[0.32, 1.32, 1.05]} />
          <PbrStandardMaterial
            preset="coldboxPanel"
            pbr={pbr.enclosurePanel}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#94a3b8"
            fallbackColor={palette.bgSurface2}
            thermalColor={isThermography ? temperatureToThermalHex(55) : null}
            metalness={0.48}
          />
        </mesh>
        <mesh position={[-0.45, 1.6, 0.28]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.045, 1.35, 10]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentHydrogen}
            fallbackColor={palette.accentHydrogen}
            thermalColor={u300Hex}
            metalness={0.65}
          />
        </mesh>
        {/* Internal PEM Bipolar Cell Plates */}
        {[-0.95, -0.75, -0.55, -0.35, -0.15, 0.05].map((px) => (
          <mesh key={px} position={[px, 0.9, 0]}>
            <boxGeometry args={[0.07, 1.0, 1.05]} />
            <meshStandardMaterial
              color={pickColor(palette.accentHydrogen, u300TempC)}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
        ))}
        {/* DI Water Polisher Tank & Animated Liquid Water Level */}
        <mesh position={[0.85, 0.95, 0.2]}>
          <cylinderGeometry args={[0.38, 0.38, 1.45, 20]} />
          <meshStandardMaterial
            color={pickColor(palette.accentH2o, 40)}
            metalness={0.3}
            roughness={0.3}
            transparent
            opacity={isXRay ? 0.22 : 0.45}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={u300LiquidRef} position={[0.85, 0.85, 0.2]}>
          <cylinderGeometry args={[0.29, 0.29, 0.92, 18]} />
          <meshStandardMaterial
            color={isThermography ? u300WaterHex : palette.accentH2o}
            metalness={0.1}
            roughness={0.18}
            emissive={isThermography ? u300WaterHex : palette.accentH2o}
            emissiveIntensity={
              isThermography
                ? resolveThermographyEmissiveIntensity(40)
                : activeLayers.h2o_recycle
                  ? 0.24
                  : 0.05
            }
          />
        </mesh>
        {/* Feedwater Circulation Pump Skid */}
        <mesh position={[0.92, 0.36, -0.55]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.16, 0.42, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            thermalColor={isThermography ? temperatureToThermalHex(45) : null}
            metalness={0.65}
          />
        </mesh>
      </group>

      {/* U-400: Bosch Reactor System (dynamically morphs single-stage <-> s-Bosch) */}
      <group
        position={u400.position}
        onClick={(e) => handleModuleClick(e, u400.id)}
        onPointerOver={(e) => handlePointerOver(e, u400.id)}
        onPointerOut={(e) => handlePointerOut(e, u400.id)}
      >
        <SkidContainerShell
          layout={u400}
          accentColor={palette[u400.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u400.id)}
          isHovered={hoveredId === u400.id}
          thermalColor={u400Hex}
        />

        {reactorMode === 's-bosch' ? (
          <group name="reactor-topology-sbosch">
            {/* Stage 1: U-400A RWGS Reactor + Domed Cap & Thermal Collar */}
            <mesh position={[-1.05, 1.25, 0]}>
              <cylinderGeometry args={[0.42, 0.42, 1.9, 24]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor={palette.accentThermal}
                fallbackColor={palette.accentThermal}
                thermalColor={isThermography ? u400RwgsHex : null}
                disableMaps={isXRay}
                metalness={0.48}
                emissive={isThermography ? u400RwgsHex : '#000000'}
                emissiveIntensity={
                  isThermography ? resolveThermographyEmissiveIntensity(u400RwgsTempC) : 0
                }
                transparent={shellTransparent}
                opacity={shellOpacity}
                depthWrite={shellDepthWrite}
              />
            </mesh>
            <mesh position={[-1.05, 2.2, 0]}>
              <sphereGeometry args={[0.41, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor={palette.accentThermal}
                fallbackColor={palette.accentThermal}
                thermalColor={isThermography ? u400RwgsHex : null}
                metalness={0.52}
              />
            </mesh>
            <mesh position={[-1.05, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.44, 0.032, 10, 24]} />
              <meshStandardMaterial
                color={isThermography ? u400RwgsHex : reactorRingColor}
                emissive={isThermography ? u400RwgsHex : reactorGlowColor}
                emissiveIntensity={reactorEmissiveIntensity}
              />
            </mesh>
            {/* RWGS internal heating tubes */}
            {[-1.18, -0.92].map((tx) => (
              <mesh key={tx} position={[tx, 1.25, 0]}>
                <cylinderGeometry args={[0.08, 0.08, 1.55, 12]} />
                <meshStandardMaterial
                  color={isThermography ? u400RwgsHex : palette.accentHeat}
                  emissive={isThermography ? u400RwgsHex : reactorGlowColor}
                  emissiveIntensity={reactorEmissiveIntensity + 0.12}
                />
              </mesh>
            ))}

            {/* Interstage H₂O Knockout Drum: U-400K */}
            <mesh position={[0, 1.0, 0.15]}>
              <cylinderGeometry args={[0.3, 0.3, 1.3, 20]} />
              <meshStandardMaterial
                color={isThermography ? u400KoHex : palette.accentH2o}
                metalness={0.35}
                roughness={0.3}
                transparent
                opacity={isXRay ? 0.2 : 0.46}
                depthWrite={false}
              />
            </mesh>
            <mesh position={[0, 0.72, 0.15]}>
              <cylinderGeometry args={[0.22, 0.22, 0.52, 16]} />
              <meshStandardMaterial
                color={isThermography ? u400KoHex : palette.accentH2o}
                metalness={0.1}
                roughness={0.18}
                emissive={isThermography ? u400KoHex : palette.accentH2o}
                emissiveIntensity={
                  isThermography ? resolveThermographyEmissiveIntensity(45) : 0.22
                }
              />
            </mesh>

            {/* Stage 2: U-400B Carbon Formation Reactor (CFR) + Thermal Zone Band */}
            <mesh position={[1.05, 1.28, 0]}>
              <cylinderGeometry args={[0.48, 0.44, 1.96, 24]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor={palette.accentSyngas}
                fallbackColor={palette.accentSyngas}
                thermalColor={u400Hex}
                disableMaps={isXRay}
                metalness={0.48}
                emissive={u400Hex ?? '#000000'}
                emissiveIntensity={
                  isThermography ? resolveThermographyEmissiveIntensity(u400TempC) : 0
                }
                transparent={shellTransparent}
                opacity={shellOpacity}
                depthWrite={shellDepthWrite}
              />
            </mesh>
            <mesh position={[1.05, 2.26, 0]}>
              <sphereGeometry args={[0.47, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={palette.borderStrong}
                thermalColor={u400Hex}
                metalness={0.65}
              />
            </mesh>
            <mesh position={[1.05, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.5, 0.036, 10, 24]} />
              <meshStandardMaterial
                color={reactorRingColor}
                emissive={reactorGlowColor}
                emissiveIntensity={reactorEmissiveIntensity}
              />
            </mesh>
            {/* Internal Fe catalyst cartridges + deposited C(s) core */}
            <mesh position={[1.05, 1.25, 0]}>
              <cylinderGeometry args={[0.28, 0.28, 1.45, 16]} />
              <meshStandardMaterial
                color={reactorGlowColor}
                metalness={0.45}
                roughness={0.38}
                emissive={reactorGlowColor}
                emissiveIntensity={reactorEmissiveIntensity}
              />
            </mesh>
            <mesh position={[1.05, 0.65, 0]}>
              <coneGeometry args={[0.32, 0.45, 16]} />
              <meshStandardMaterial
                color={pickColor(palette.accentCarbon, Math.max(200, u400TempC * 0.55))}
                roughness={0.8}
              />
            </mesh>
          </group>
        ) : (
          <group name="reactor-topology-single">
            {/* Single-stage Bosch pressure vessel + dome cap + thermal zone ring */}
            <mesh position={[0, 1.26, 0]}>
              <cylinderGeometry args={[0.72, 0.66, 1.98, 28]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor={palette.accentPrimary}
                fallbackColor={palette.accentPrimary}
                thermalColor={u400Hex}
                disableMaps={isXRay}
                metalness={0.48}
                emissive={u400Hex ?? '#000000'}
                emissiveIntensity={
                  isThermography ? resolveThermographyEmissiveIntensity(u400TempC) : 0
                }
                transparent={shellTransparent}
                opacity={shellOpacity}
                depthWrite={shellDepthWrite}
              />
            </mesh>
            <mesh position={[0, 2.24, 0]}>
              <sphereGeometry args={[0.71, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelVessel}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={palette.borderStrong}
                thermalColor={u400Hex}
                metalness={0.65}
              />
            </mesh>
            {/* Top bypass header stub holding V-401 in single-stage mode */}
            <mesh position={[0, 2.45, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.065, 0.065, 0.95, 12]} />
              <PbrStandardMaterial
                preset="brushedSteel"
                pbr={pbr.steelTrim}
                quality={graphicsQuality}
                theme={theme}
                tintColor="#cbd5e1"
                fallbackColor={palette.borderStrong}
                thermalColor={isThermography ? temperatureToThermalHex(u400TempC * 0.7) : null}
                metalness={0.65}
              />
            </mesh>
            {/* Thermal zone indicator band */}
            <mesh position={[0, 1.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.74, 0.04, 10, 28]} />
              <meshStandardMaterial
                color={reactorRingColor}
                emissive={reactorGlowColor}
                emissiveIntensity={reactorEmissiveIntensity}
              />
            </mesh>
            {/* Internal Alloy 800H core & 3 Fe-catalyst cartridge bundles */}
            {[-0.28, 0, 0.28].map((cx) => (
              <mesh key={cx} position={[cx, 1.28, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 1.6, 14]} />
                <meshStandardMaterial
                  color={reactorGlowColor}
                  metalness={0.45}
                  roughness={0.35}
                  emissive={reactorGlowColor}
                  emissiveIntensity={reactorEmissiveIntensity}
                />
              </mesh>
            ))}
            <mesh position={[0, 0.62, 0]}>
              <coneGeometry args={[0.46, 0.5, 20]} />
              <meshStandardMaterial
                color={pickColor(palette.accentCarbon, Math.max(200, u400TempC * 0.55))}
                roughness={0.8}
              />
            </mesh>
          </group>
        )}
      </group>

      {/* U-500: Heat Exchanger & Condenser */}
      <group
        position={u500.position}
        onClick={(e) => handleModuleClick(e, u500.id)}
        onPointerOver={(e) => handlePointerOver(e, u500.id)}
        onPointerOut={(e) => handlePointerOut(e, u500.id)}
      >
        <SkidContainerShell
          layout={u500}
          accentColor={palette[u500.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u500.id)}
          isHovered={hoveredId === u500.id}
          thermalColor={u500Hex}
        />
        {/* Shell-and-tube Recuperator + flanged bonnets */}
        <mesh position={[-0.4, 1.15, -0.2]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.42, 0.42, 1.55, 22]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentHeat}
            fallbackColor={palette.accentHeat}
            thermalColor={u500Hex}
            disableMaps={isXRay}
            metalness={0.48}
            emissive={u500Hex ?? '#000000'}
            emissiveIntensity={
              isThermography ? resolveThermographyEmissiveIntensity(u500TempC) : 0
            }
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        {[-1.18, 0.38].map((bx) => (
          <mesh key={bx} position={[bx, 1.15, -0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.46, 0.46, 0.06, 20]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#e2e8f0"
              fallbackColor={palette.borderStrong}
              disableMaps={isThermography}
              metalness={0.75}
            />
          </mesh>
        ))}
        {/* Internal Baffle Plates & Tube Bundle (visible in X-Ray) */}
        {[-0.8, -0.4, 0].map((bx) => (
          <mesh key={bx} position={[bx, 1.15, -0.2]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.37, 0.37, 0.04, 16]} />
            <meshStandardMaterial color={palette.borderStrong} metalness={0.5} roughness={0.4} />
          </mesh>
        ))}
        {[
          [0, 0.16],
          [0, -0.16],
          [0.16, 0],
          [-0.16, 0],
        ].map(([dy, dz], idx) => (
          <mesh
            key={idx}
            position={[-0.4, 1.15 + dy, -0.2 + dz]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.055, 0.055, 1.45, 10]} />
            <meshStandardMaterial
              color={u500Hex ?? palette.accentThermal}
              metalness={0.65}
              roughness={0.25}
            />
          </mesh>
        ))}
        {/* Vertical Condenser & Dynamic Knockout Sump */}
        <mesh position={[0.75, 0.95, 0.3]}>
          <cylinderGeometry args={[0.36, 0.36, 1.4, 20]} />
          <meshStandardMaterial
            color={isThermography ? u500CondenserHex : palette.accentH2o}
            metalness={0.35}
            roughness={0.3}
            transparent
            opacity={isXRay ? 0.22 : 0.48}
            depthWrite={false}
          />
        </mesh>
        <mesh ref={u500LiquidRef} position={[0.75, 0.65, 0.3]}>
          <cylinderGeometry args={[0.27, 0.27, 0.56, 18]} />
          <meshStandardMaterial
            color={isThermography ? u500CondenserHex : palette.accentH2o}
            metalness={0.1}
            roughness={0.16}
            emissive={isThermography ? u500CondenserHex : palette.accentH2o}
            emissiveIntensity={
              isThermography
                ? resolveThermographyEmissiveIntensity(45)
                : activeLayers.h2o_recycle
                  ? 0.26
                  : 0.06
            }
          />
        </mesh>
      </group>

      {/* U-600: Carbon Discharge & Silo */}
      <group
        position={u600.position}
        onClick={(e) => handleModuleClick(e, u600.id)}
        onPointerOver={(e) => handlePointerOver(e, u600.id)}
        onPointerOut={(e) => handlePointerOut(e, u600.id)}
      >
        <SkidContainerShell
          layout={u600}
          accentColor={palette[u600.accentKey]}
          palette={palette}
          pbr={pbr}
          graphicsQuality={graphicsQuality}
          theme={theme}
          isXRay={isXRay}
          isSelected={isHighlighted(u600.id)}
          isHovered={hoveredId === u600.id}
          thermalColor={u600Hex}
        />
        {/* Solid Carbon Silo Cylinder + Structural Support Legs + Roof Vent Filter */}
        <mesh position={[0.15, 1.72, 0]}>
          <cylinderGeometry args={[0.68, 0.68, 1.55, 24]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentCarbon}
            fallbackColor={palette.accentCarbon}
            thermalColor={u600Hex}
            disableMaps={isXRay}
            metalness={0.44}
            emissive={u600Hex ?? '#000000'}
            emissiveIntensity={
              isThermography ? resolveThermographyEmissiveIntensity(u600TempC) : 0
            }
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        <mesh position={[0.15, 2.58, 0]}>
          <cylinderGeometry args={[0.18, 0.22, 0.22, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            disableMaps={isThermography}
            metalness={0.65}
          />
        </mesh>
        {[
          [-0.36, -0.36],
          [0.66, -0.36],
          [-0.36, 0.36],
          [0.66, 0.36],
        ].map(([lx, lz], idx) => (
          <mesh key={idx} position={[lx, 0.52, lz]}>
            <cylinderGeometry args={[0.045, 0.055, 0.72, 8]} />
            <PbrStandardMaterial
              preset="brushedSteel"
              pbr={pbr.steelTrim}
              quality={graphicsQuality}
              theme={theme}
              tintColor="#cbd5e1"
              fallbackColor={palette.borderStrong}
              disableMaps={isThermography}
              metalness={0.65}
            />
          </mesh>
        ))}
        {/* Silo Conical Hopper */}
        <mesh position={[0.15, 0.68, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.68, 0.58, 24]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentCarbon}
            fallbackColor={palette.accentCarbon}
            thermalColor={u600Hex}
            disableMaps={isXRay}
            metalness={0.44}
            transparent={shellTransparent}
            opacity={shellOpacity}
            depthWrite={shellDepthWrite}
          />
        </mesh>
        {/* Internal Solid Carbon Pile + Magnetic Separator Core & Cooled Screw Barrel */}
        <mesh position={[0.15, 1.38, 0]}>
          <coneGeometry args={[0.52, 0.95, 20]} />
          <meshStandardMaterial color={pickColor('#1e242c', 45)} roughness={0.9} metalness={0.1} />
        </mesh>
        <mesh position={[-0.7, 1.05, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 1.15, 16]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelVessel}
            quality={graphicsQuality}
            theme={theme}
            tintColor={palette.accentPrimary}
            fallbackColor={palette.accentPrimary}
            thermalColor={isThermography ? temperatureToThermalHex(55) : null}
            metalness={0.5}
          />
        </mesh>
        {/* Inlet cooled screw conveyor barrel & flange */}
        <mesh position={[-0.75, 1.1, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.7, 14]} />
          <PbrStandardMaterial
            preset="brushedSteel"
            pbr={pbr.steelTrim}
            quality={graphicsQuality}
            theme={theme}
            tintColor="#cbd5e1"
            fallbackColor={palette.borderStrong}
            thermalColor={isThermography ? temperatureToThermalHex(75) : null}
            metalness={0.65}
          />
        </mesh>
      </group>
    </group>
  );
}

