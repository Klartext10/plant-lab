import { useEffect, useState } from 'react';
import * as THREE from 'three';
import type { LindeStreamId } from '../../domain/lindePlantModel';
import type { StreamId, ThemeMode } from '../../domain/types';
import type { LindeOperatingScenarioId } from '../../utils/lindePhysics';
import { computeStreamVisualParams } from '../plant3d/plant3dLayout';
import type { GraphicsQuality, Vec3Tuple } from './viewportMath';

export type FluidTextureId = 'water' | 'gas' | 'cryo' | 'normal';
export type FluidMediumType = 'water' | 'gas' | 'cryo';
export type FluidVisualVariant =
  | 'water'
  | 'gas_air'
  | 'gas_h2'
  | 'gas_co2'
  | 'gas_syngas'
  | 'gas_flue'
  | 'gas_heat'
  | 'cryo_lox'
  | 'cryo_lin'
  | 'solid_carrier';

export const FLUID_TEXTURE_PATHS: Readonly<Record<FluidTextureId, string>> = {
  water: '/textures/fluid_water_flow.jpeg',
  gas: '/textures/fluid_gas_vapor.jpeg',
  cryo: '/textures/fluid_cryo_liquid.jpeg',
  normal: '/textures/fluid_flow_normal.jpeg',
};

export const FLUID_NORMAL_SCALE_HIGH = 0.35;
export const FLUID_NORMAL_SCALE_ECO = 0.22;

export function createFluidNormalScale(quality: GraphicsQuality = 'high'): THREE.Vector2 {
  const s = quality === 'eco' ? FLUID_NORMAL_SCALE_ECO : FLUID_NORMAL_SCALE_HIGH;
  return new THREE.Vector2(s, s);
}

export interface FluidMediumPresetSpec {
  id: FluidMediumType;
  color: string;
  opacity: number;
  xrayOpacity: number;
  thermoOpacity: number;
  baseSpeed: number;
  normalSpeedFactor: number;
  normalSwirlY: number;
  uvRepeatPerMeter: number;
  radialRepeat: number;
  roughness: number;
  metalness: number;
  emissiveIntensity: number;
}

export const FLUID_MEDIUM_PRESETS: Readonly<Record<FluidMediumType, FluidMediumPresetSpec>> = {
  water: {
    id: 'water',
    color: '#38bdf8',
    opacity: 0.65,
    xrayOpacity: 0.82,
    thermoOpacity: 0.86,
    baseSpeed: 0.65,
    normalSpeedFactor: 1.28,
    normalSwirlY: 0.06,
    uvRepeatPerMeter: 0.75,
    radialRepeat: 1.5,
    roughness: 0.14,
    metalness: 0.08,
    emissiveIntensity: 0.18,
  },
  gas: {
    id: 'gas',
    color: '#e2e8f0',
    opacity: 0.45,
    xrayOpacity: 0.68,
    thermoOpacity: 0.82,
    baseSpeed: 1.15,
    normalSpeedFactor: 1.42,
    normalSwirlY: 0.14,
    uvRepeatPerMeter: 0.6,
    radialRepeat: 1.2,
    roughness: 0.32,
    metalness: 0.04,
    emissiveIntensity: 0.16,
  },
  cryo: {
    id: 'cryo',
    color: '#7dd3fc',
    opacity: 0.8,
    xrayOpacity: 0.9,
    thermoOpacity: 0.88,
    baseSpeed: 0.48,
    normalSpeedFactor: 1.58,
    normalSwirlY: 0.18,
    uvRepeatPerMeter: 0.85,
    radialRepeat: 1.6,
    roughness: 0.16,
    metalness: 0.1,
    emissiveIntensity: 0.34,
  },
};

export const FLUID_VARIANT_COLORS: Readonly<Record<FluidVisualVariant, string>> = {
  water: '#38bdf8',
  gas_air: '#e2e8f0',
  gas_h2: '#6ee7b7',
  gas_co2: '#cbd5e1',
  gas_syngas: '#bae6fd',
  gas_flue: '#d6d3d1',
  gas_heat: '#fed7aa',
  cryo_lox: '#7dd3fc',
  cryo_lin: '#bae6fd',
  solid_carrier: '#64748b',
};

export function resolveFluidTextureUrl(id: FluidTextureId): string {
  const relPath = FLUID_TEXTURE_PATHS[id].replace(/^\/+/, '');
  const baseUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${relPath}`;
}

export interface FluidChannelMaps {
  map: THREE.Texture | null;
  normalMap: THREE.Texture | null;
  isLoaded: boolean;
}

export const EMPTY_FLUID_CHANNEL_MAPS: FluidChannelMaps = {
  map: null,
  normalMap: null,
  isLoaded: false,
};

export interface SharedFluidTextureBank {
  water: FluidChannelMaps;
  gas: FluidChannelMaps;
  cryo: FluidChannelMaps;
  isLoaded: boolean;
  setAnisotropy: (anisotropy: number) => void;
  dispose: () => void;
}

export const EMPTY_SHARED_FLUID_TEXTURE_BANK: SharedFluidTextureBank = {
  water: EMPTY_FLUID_CHANNEL_MAPS,
  gas: EMPTY_FLUID_CHANNEL_MAPS,
  cryo: EMPTY_FLUID_CHANNEL_MAPS,
  isLoaded: false,
  setAnisotropy: () => undefined,
  dispose: () => undefined,
};

type TexImageSourceLike = THREE.Texture['image'];

const fluidCpuSourceCache = new Map<FluidTextureId, TexImageSourceLike>();
const fluidCpuSourcePromises = new Map<FluidTextureId, Promise<TexImageSourceLike | null>>();

export function clearFluidSourceCache(): void {
  fluidCpuSourceCache.clear();
  fluidCpuSourcePromises.clear();
}

function resolveImageDimensions(image: TexImageSourceLike): { width: number; height: number } {
  if (!image || typeof image !== 'object') return { width: 0, height: 0 };
  const record = image as {
    naturalWidth?: number;
    naturalHeight?: number;
    videoWidth?: number;
    videoHeight?: number;
    width?: number;
    height?: number;
  };
  const width = record.naturalWidth || record.videoWidth || record.width || 0;
  const height = record.naturalHeight || record.videoHeight || record.height || 0;
  return { width, height };
}

function downsampleFluidImage(image: TexImageSourceLike, maxDim = 512): TexImageSourceLike {
  if (typeof document === 'undefined' || !image) return image;
  try {
    const { width: rawW, height: rawH } = resolveImageDimensions(image);
    if (rawW <= 0 || rawH <= 0 || Math.max(rawW, rawH) <= maxDim) {
      return image;
    }
    const scale = maxDim / Math.max(rawW, rawH);
    const width = Math.max(2, Math.round(rawW * scale));
    const height = Math.max(2, Math.round(rawH * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return image;
    ctx.drawImage(image as CanvasImageSource, 0, 0, width, height);
    return canvas;
  } catch {
    return image;
  }
}

function loadFluidCpuSource(id: FluidTextureId): Promise<TexImageSourceLike | null> {
  const cached = fluidCpuSourceCache.get(id);
  if (cached) return Promise.resolve(cached);

  const pending = fluidCpuSourcePromises.get(id);
  if (pending) return pending;

  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  const promise = new Promise<TexImageSourceLike | null>((resolve) => {
    try {
      const loader = new THREE.TextureLoader();
      const url = resolveFluidTextureUrl(id);
      loader.load(
        url,
        (loadedTex) => {
          const compactImage = downsampleFluidImage(loadedTex.image, 512);
          fluidCpuSourceCache.set(id, compactImage);
          loadedTex.dispose();
          resolve(compactImage);
        },
        undefined,
        () => {
          resolve(null);
        },
      );
    } catch {
      resolve(null);
    }
  });

  fluidCpuSourcePromises.set(id, promise);
  return promise;
}

async function loadAllFluidCpuSources(): Promise<Partial<Record<FluidTextureId, TexImageSourceLike>>> {
  const ids: readonly FluidTextureId[] = ['water', 'gas', 'cryo', 'normal'];
  const entries = await Promise.all(
    ids.map(async (id) => [id, await loadFluidCpuSource(id)] as const),
  );
  const result: Partial<Record<FluidTextureId, TexImageSourceLike>> = {};
  for (const [id, src] of entries) {
    if (src) result[id] = src;
  }
  return result;
}

export function buildSceneFluidTextureBank(
  sources: Partial<Record<FluidTextureId, TexImageSourceLike>>,
  initialAnisotropy = 4,
): SharedFluidTextureBank {
  const ownedTextures: THREE.Texture[] = [];

  const configureTexture = (
    tex: THREE.Texture,
    colorSpace: THREE.ColorSpace,
    anisotropy: number,
  ): THREE.Texture => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    tex.colorSpace = colorSpace;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    ownedTextures.push(tex);
    return tex;
  };

  let firstNormal: THREE.Texture | null = null;
  const makeNormalTexture = (): THREE.Texture | null => {
    if (!sources.normal) return null;
    if (!firstNormal) {
      firstNormal = configureTexture(
        new THREE.Texture(sources.normal),
        THREE.NoColorSpace,
        initialAnisotropy,
      );
      return firstNormal;
    }
    // Clone shares the underlying THREE.Source while maintaining independent UV offset per medium
    return configureTexture(firstNormal.clone(), THREE.NoColorSpace, initialAnisotropy);
  };

  const makeChannel = (medium: FluidMediumType): FluidChannelMaps => {
    const img = sources[medium];
    if (!img) {
      return EMPTY_FLUID_CHANNEL_MAPS;
    }
    const map = configureTexture(
      new THREE.Texture(img),
      THREE.SRGBColorSpace,
      initialAnisotropy,
    );
    const normalMap = makeNormalTexture();
    return {
      map,
      normalMap,
      isLoaded: true,
    };
  };

  const water = makeChannel('water');
  const gas = makeChannel('gas');
  const cryo = makeChannel('cryo');

  return {
    water,
    gas,
    cryo,
    isLoaded: ownedTextures.length > 0,
    setAnisotropy(anisotropy: number) {
      for (const tex of ownedTextures) {
        tex.anisotropy = anisotropy;
        tex.needsUpdate = true;
      }
    },
    dispose() {
      for (const tex of ownedTextures) {
        tex.dispose();
      }
      ownedTextures.length = 0;
    },
  };
}

export function resolveFluidAnisotropy(quality: GraphicsQuality): number {
  return quality === 'eco' ? 1 : 2;
}

export function useSharedFluidFlowTextures(quality: GraphicsQuality): SharedFluidTextureBank {
  const [bank, setBank] = useState<SharedFluidTextureBank>(EMPTY_SHARED_FLUID_TEXTURE_BANK);
  const targetAnisotropy = resolveFluidAnisotropy(quality);

  useEffect(() => {
    let cancelled = false;
    let sceneBank: SharedFluidTextureBank | null = null;

    void loadAllFluidCpuSources().then((sources) => {
      if (Object.keys(sources).length === 0) return;
      const built = buildSceneFluidTextureBank(sources, targetAnisotropy);
      if (cancelled) {
        built.dispose();
        return;
      }
      sceneBank = built;
      setBank(built);
    });

    return () => {
      cancelled = true;
      sceneBank?.dispose();
      sceneBank = null;
    };
    // Build scene fluid texture bank once per mount; anisotropy updates dynamically below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bank.setAnisotropy(targetAnisotropy);
  }, [bank, targetAnisotropy]);

  return bank;
}

export interface FluidFlowSpeeds {
  water: number;
  gas: number;
  cryo: number;
}

function wrapUnitOffset(value: number): number {
  const mod = value % 1;
  return mod < 0 ? mod + 1 : mod;
}

export function advanceFluidTextureOffsets(
  bank: SharedFluidTextureBank,
  rawDelta: number,
  speeds: FluidFlowSpeeds,
): void {
  const dt = Math.min(Math.max(Number.isFinite(rawDelta) ? rawDelta : 0, 0), 0.05);
  if (dt <= 0) return;

  const media: readonly FluidMediumType[] = ['water', 'gas', 'cryo'];
  for (const medium of media) {
    const speed = speeds[medium];
    if (!Number.isFinite(speed) || speed <= 0) continue;

    const channel = bank[medium];
    if (!channel.isLoaded) continue;

    const spec = FLUID_MEDIUM_PRESETS[medium];
    if (channel.map) {
      // TubeGeometry uv.x runs 0 -> 1 along points[0] -> points[last]; negative offset moves texture forward
      channel.map.offset.x = wrapUnitOffset(channel.map.offset.x - dt * speed);
    }
    if (channel.normalMap) {
      channel.normalMap.offset.x = wrapUnitOffset(
        channel.normalMap.offset.x - dt * speed * spec.normalSpeedFactor,
      );
      channel.normalMap.offset.y = wrapUnitOffset(
        channel.normalMap.offset.y + dt * speed * spec.normalSwirlY,
      );
    }
  }
}

export interface LindeFluidSpeedInput {
  annualAirTonnes: number;
  highPressureBar: number;
  liquidYieldPct: number;
  operatingScenario: LindeOperatingScenarioId;
  isPlaying: boolean;
}

export function computeLindeFluidFlowSpeeds({
  annualAirTonnes,
  highPressureBar,
  liquidYieldPct,
  operatingScenario,
  isPlaying,
}: LindeFluidSpeedInput): FluidFlowSpeeds {
  if (!isPlaying || operatingScenario === 'blowdown') {
    return { water: 0, gas: 0, cryo: 0 };
  }

  const safeAir = Number.isFinite(annualAirTonnes)
    ? Math.min(400000, Math.max(8000, annualAirTonnes))
    : 160000;
  const airNorm = (safeAir - 8000) / (400000 - 8000);

  const safePressure = Number.isFinite(highPressureBar)
    ? Math.min(250, Math.max(50, highPressureBar))
    : 200;
  const pressureNorm = (safePressure - 50) / (250 - 50);
  const pressureScale =
    operatingScenario === 'low-pressure' ? 0.55 : 0.65 + pressureNorm * 0.45;

  const icingScale = operatingScenario === 'molsieb-icing' ? 0.4 : 1;
  const yieldScale = Math.min(1.25, Math.max(0.35, 0.45 + (liquidYieldPct / 20) * 0.7));

  const throughputScale = (0.65 + airNorm * 1.15) * pressureScale * icingScale;

  return {
    water: Number((FLUID_MEDIUM_PRESETS.water.baseSpeed * throughputScale).toFixed(4)),
    gas: Number((FLUID_MEDIUM_PRESETS.gas.baseSpeed * throughputScale).toFixed(4)),
    cryo: Number(
      (FLUID_MEDIUM_PRESETS.cryo.baseSpeed * throughputScale * yieldScale).toFixed(4),
    ),
  };
}

export interface BoschFluidSpeedInput {
  annualCo2Tonnes: number;
  reactorTempC: number;
  isEmergencyShutdown: boolean;
  isPlaying: boolean;
}

export function computeBoschFluidFlowSpeeds({
  annualCo2Tonnes,
  reactorTempC,
  isEmergencyShutdown,
  isPlaying,
}: BoschFluidSpeedInput): FluidFlowSpeeds {
  if (!isPlaying || isEmergencyShutdown) {
    return { water: 0, gas: 0, cryo: 0 };
  }

  const { speedMultiplier } = computeStreamVisualParams(annualCo2Tonnes);
  const safeTemp = Number.isFinite(reactorTempC)
    ? Math.min(850, Math.max(350, reactorTempC))
    : 580;
  const coldThrottle = safeTemp < 500 ? 0.72 : 1;
  const combinedScale = speedMultiplier * coldThrottle;

  return {
    water: Number((FLUID_MEDIUM_PRESETS.water.baseSpeed * combinedScale).toFixed(4)),
    gas: Number((FLUID_MEDIUM_PRESETS.gas.baseSpeed * combinedScale).toFixed(4)),
    cryo: 0,
  };
}

export interface ClassifiedPipeFluid {
  medium: FluidMediumType;
  variant: FluidVisualVariant;
}

export function classifyLindeRouteFluid(
  routeId: string,
  streamId: LindeStreamId,
): ClassifiedPipeFluid {
  if (routeId === 'pipe-lin-out' || streamId === 'lin_liquid') {
    return { medium: 'cryo', variant: 'cryo_lin' };
  }
  if (routeId === 'pipe-lox-out' || routeId === 'pipe-jt-to-coldbox' || streamId === 'lox_liquid') {
    return { medium: 'cryo', variant: 'cryo_lox' };
  }
  return { medium: 'gas', variant: 'gas_air' };
}

export function classifyBoschRouteFluid(
  _routeId: string,
  streamId: StreamId,
): ClassifiedPipeFluid {
  switch (streamId) {
    case 'h2o_recycle':
      return { medium: 'water', variant: 'water' };
    case 'green_h2':
      return { medium: 'gas', variant: 'gas_h2' };
    case 'co2_pure':
      return { medium: 'gas', variant: 'gas_co2' };
    case 'syngas':
      return { medium: 'gas', variant: 'gas_syngas' };
    case 'flue_gas':
      return { medium: 'gas', variant: 'gas_flue' };
    case 'waste_heat':
      return { medium: 'gas', variant: 'gas_heat' };
    case 'solid_carbon':
      return { medium: 'gas', variant: 'solid_carrier' };
  }
}

export function scaleTubeGeometryUVs(
  geometry: THREE.BufferGeometry,
  curveLength: number,
  medium: FluidMediumType,
): void {
  const uvAttr = geometry.getAttribute('uv');
  if (!uvAttr) return;

  const spec = FLUID_MEDIUM_PRESETS[medium];
  const safeLen = Number.isFinite(curveLength) && curveLength > 0.1 ? curveLength : 1;
  const repeatX = Math.max(1, safeLen * spec.uvRepeatPerMeter);
  const repeatY = spec.radialRepeat;

  for (let i = 0; i < uvAttr.count; i += 1) {
    uvAttr.setXY(i, uvAttr.getX(i) * repeatX, uvAttr.getY(i) * repeatY);
  }
  uvAttr.needsUpdate = true;
}

export interface PipeCollarTransformInput {
  points: readonly Vec3Tuple[];
  radius: number;
}

export interface PipeCollarTransform {
  position: Vec3Tuple;
  quaternion: readonly [number, number, number, number];
  radius: number;
}

const UP_AXIS = new THREE.Vector3(0, 1, 0);

export function buildPipeCollarTransforms(
  items: readonly PipeCollarTransformInput[],
  spacingMeters = 0.92,
): PipeCollarTransform[] {
  const transforms: PipeCollarTransform[] = [];
  const pos = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  for (const item of items) {
    if (item.points.length < 2) continue;
    const vecs = item.points.map((pt) => new THREE.Vector3(pt[0], pt[1], pt[2]));
    const curve = new THREE.CatmullRomCurve3(vecs, false, 'catmullrom', 0.12);
    const len = curve.getLength();
    if (!Number.isFinite(len) || len < 0.72) continue;

    const endMargin = Math.min(0.28 / len, 0.25);
    const usableLen = len * (1 - 2 * endMargin);
    const count = Math.max(1, Math.min(6, Math.floor(usableLen / spacingMeters) + 1));

    for (let i = 0; i < count; i += 1) {
      const frac = count === 1 ? 0.5 : i / (count - 1);
      const t = endMargin + frac * (1 - 2 * endMargin);
      curve.getPointAt(t, pos);
      curve.getTangentAt(t, tangent);
      if (tangent.lengthSq() < 1e-8) continue;
      tangent.normalize();
      quat.setFromUnitVectors(UP_AXIS, tangent);

      transforms.push({
        position: [pos.x, pos.y, pos.z],
        quaternion: [quat.x, quat.y, quat.z, quat.w],
        radius: item.radius * 1.14,
      });
    }
  }

  return transforms;
}

export interface ResolveFluidCoreMaterialInput {
  medium: FluidMediumType;
  variant?: FluidVisualVariant;
  channel?: FluidChannelMaps | null;
  quality?: GraphicsQuality;
  isLayerVisible: boolean;
  isXRay: boolean;
  isThermography: boolean;
  thermalColor?: string | null;
  thermalEmissive?: number;
}

export interface ResolvedFluidCoreMaterialState {
  visible: boolean;
  color: string;
  map: THREE.Texture | null;
  normalMap: THREE.Texture | null;
  normalScale: THREE.Vector2;
  opacity: number;
  metalness: number;
  roughness: number;
  emissive: string;
  emissiveIntensity: number;
}

export function resolveFluidCoreMaterialState({
  medium,
  variant,
  channel = null,
  quality = 'high',
  isLayerVisible,
  isXRay,
  isThermography,
  thermalColor = null,
  thermalEmissive = 0.28,
}: ResolveFluidCoreMaterialInput): ResolvedFluidCoreMaterialState {
  const spec = FLUID_MEDIUM_PRESETS[medium];
  const normalScale = createFluidNormalScale(quality);
  const resolvedVariant: FluidVisualVariant =
    variant ?? (medium === 'water' ? 'water' : medium === 'cryo' ? 'cryo_lox' : 'gas_air');
  const baseColor = FLUID_VARIANT_COLORS[resolvedVariant];

  if (!isLayerVisible) {
    return {
      visible: false,
      color: baseColor,
      map: null,
      normalMap: null,
      normalScale,
      opacity: 0,
      metalness: spec.metalness,
      roughness: spec.roughness,
      emissive: '#000000',
      emissiveIntensity: 0,
    };
  }

  const isThermoActive = isThermography && Boolean(thermalColor);
  const activeColor = isThermoActive && thermalColor ? thermalColor : baseColor;

  let opacity = spec.opacity;
  if (resolvedVariant === 'solid_carrier') {
    opacity = isThermoActive ? 0.62 : isXRay ? 0.42 : 0.26;
  } else if (isThermoActive) {
    opacity = spec.thermoOpacity;
  } else if (isXRay) {
    opacity = spec.xrayOpacity;
  }

  const emissiveIntensity = isThermoActive
    ? Math.max(0.24, thermalEmissive)
    : isXRay
      ? spec.emissiveIntensity + 0.1
      : spec.emissiveIntensity;

  const hasMaps = Boolean(channel?.isLoaded && channel.map);

  return {
    visible: true,
    color: activeColor,
    map: hasMaps ? channel?.map ?? null : null,
    normalMap: hasMaps ? channel?.normalMap ?? null : null,
    normalScale,
    opacity,
    metalness: spec.metalness,
    roughness: spec.roughness,
    emissive: activeColor,
    emissiveIntensity,
  };
}

export interface ResolveOuterPipeJacketInput {
  isCryo: boolean;
  isLayerVisible: boolean;
  isXRay: boolean;
  isThermography: boolean;
  thermalColor?: string | null;
  theme?: ThemeMode;
}

export interface ResolvedOuterPipeJacketState {
  color: string;
  opacity: number;
  metalness: number;
  roughness: number;
  emissive: string;
  emissiveIntensity: number;
}

export function resolveOuterPipeJacketState({
  isCryo,
  isLayerVisible,
  isXRay,
  isThermography,
  thermalColor = null,
  theme = 'dark',
}: ResolveOuterPipeJacketInput): ResolvedOuterPipeJacketState {
  const glassBase = isCryo
    ? theme === 'light'
      ? '#7dd3fc'
      : '#bae6fd'
    : theme === 'light'
      ? '#64748b'
      : '#cbd5e1';

  if (!isLayerVisible) {
    return {
      color: glassBase,
      opacity: 0.09,
      metalness: 0.16,
      roughness: 0.24,
      emissive: '#000000',
      emissiveIntensity: 0,
    };
  }

  if (isThermography && thermalColor) {
    return {
      color: thermalColor,
      opacity: isXRay ? 0.16 : 0.28,
      metalness: 0.18,
      roughness: 0.12,
      emissive: thermalColor,
      emissiveIntensity: 0.22,
    };
  }

  return {
    color: glassBase,
    opacity: isXRay ? 0.12 : 0.24,
    metalness: 0.22,
    roughness: 0.08,
    emissive: isCryo ? '#38bdf8' : '#000000',
    emissiveIntensity: isCryo ? (isXRay ? 0.08 : 0.14) : 0,
  };
}
