import { useEffect, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { ThemeMode } from '../../domain/types';
import type { GraphicsQuality } from './viewportMath';

export type PbrTextureId = 'brushedSteel' | 'frostCryo' | 'darkTreadplate' | 'coldboxPanel';

export const PBR_TEXTURE_PATHS: Readonly<Record<PbrTextureId, string>> = {
  brushedSteel: '/textures/brushed_stainless_steel.jpeg',
  frostCryo: '/textures/frost_cryo_metal.jpeg',
  darkTreadplate: '/textures/dark_industrial_treadplate.jpeg',
  coldboxPanel: '/textures/coldbox_industrial_steel_panel.jpeg',
};

export interface PbrMaterialPresetSpec {
  id: PbrTextureId;
  roughnessRange: readonly [number, number];
  invertRoughness: boolean;
  metalness: number;
  fallbackRoughness: number;
  bumpScaleHigh: number;
  bumpScaleEco: number;
  defaultTintDark: string;
  defaultTintLight: string;
  fallbackColorDark: string;
  fallbackColorLight: string;
}

export const PBR_MATERIAL_PRESETS: Readonly<Record<PbrTextureId, PbrMaterialPresetSpec>> = {
  brushedSteel: {
    id: 'brushedSteel',
    roughnessRange: [0.24, 0.54],
    invertRoughness: true,
    metalness: 0.62,
    fallbackRoughness: 0.38,
    bumpScaleHigh: 0.022,
    bumpScaleEco: 0.008,
    defaultTintDark: '#f1f5f9',
    defaultTintLight: '#ffffff',
    fallbackColorDark: '#94a3b8',
    fallbackColorLight: '#cbd5e1',
  },
  frostCryo: {
    id: 'frostCryo',
    roughnessRange: [0.32, 0.82],
    invertRoughness: false,
    metalness: 0.34,
    fallbackRoughness: 0.48,
    bumpScaleHigh: 0.032,
    bumpScaleEco: 0.012,
    defaultTintDark: '#f0f9ff',
    defaultTintLight: '#ffffff',
    fallbackColorDark: '#e2e8f0',
    fallbackColorLight: '#f8fafc',
  },
  darkTreadplate: {
    id: 'darkTreadplate',
    roughnessRange: [0.38, 0.78],
    invertRoughness: true,
    metalness: 0.45,
    fallbackRoughness: 0.58,
    bumpScaleHigh: 0.038,
    bumpScaleEco: 0.014,
    defaultTintDark: '#e2e8f0',
    defaultTintLight: '#ffffff',
    fallbackColorDark: '#334155',
    fallbackColorLight: '#cbd5e1',
  },
  coldboxPanel: {
    id: 'coldboxPanel',
    roughnessRange: [0.36, 0.68],
    invertRoughness: true,
    metalness: 0.42,
    fallbackRoughness: 0.46,
    bumpScaleHigh: 0.028,
    bumpScaleEco: 0.01,
    defaultTintDark: '#e6edf5',
    defaultTintLight: '#ffffff',
    fallbackColorDark: '#7c8fa6',
    fallbackColorLight: '#cbd5e1',
  },
};

export const SHARED_CANVAS_GL_CONFIG = {
  antialias: true,
  toneMapping: THREE.ACESFilmicToneMapping,
  toneMappingExposure: 1.15,
} as const;

export interface PbrQualitySettings {
  maxAnisotropy: number;
  bumpScaleFactor: number;
  enableShadows: boolean;
  shadowMapSize: number;
  environmentIntensity: number;
}

export function resolvePbrQualitySettings(quality: GraphicsQuality): PbrQualitySettings {
  if (quality === 'eco') {
    return {
      maxAnisotropy: 1,
      bumpScaleFactor: 0.35,
      enableShadows: false,
      shadowMapSize: 512,
      environmentIntensity: 0.68,
    };
  }
  return {
    maxAnisotropy: 8,
    bumpScaleFactor: 1,
    enableShadows: true,
    shadowMapSize: 1024,
    environmentIntensity: 0.85,
  };
}

export interface StudioLightPreset {
  ambientIntensity: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  keyPosition: readonly [number, number, number];
  keyIntensity: number;
  keyColor: string;
  keyCastShadow: boolean;
  keyShadowMapSize: number;
  fillPosition: readonly [number, number, number];
  fillIntensity: number;
  fillColor: string;
  rimPosition: readonly [number, number, number];
  rimIntensity: number;
  rimColor: string;
}

export function resolveStudioLightPreset(
  quality: GraphicsQuality,
  theme: ThemeMode = 'dark',
): StudioLightPreset {
  const qualitySettings = resolvePbrQualitySettings(quality);
  return {
    ambientIntensity: theme === 'light' ? 0.65 : 0.58,
    hemiSkyColor: '#f8fafc',
    hemiGroundColor: theme === 'light' ? '#94a3b8' : '#334155',
    hemiIntensity: 0.85,
    keyPosition: [11, 15, 10],
    keyIntensity: quality === 'high' ? 1.85 : 1.55,
    keyColor: '#ffffff',
    keyCastShadow: qualitySettings.enableShadows,
    keyShadowMapSize: qualitySettings.shadowMapSize,
    fillPosition: [-10, 9, -8],
    fillIntensity: quality === 'high' ? 0.92 : 0.55,
    fillColor: '#bae6fd',
    rimPosition: [0, 6, -12],
    rimIntensity: quality === 'high' ? 0.45 : 0,
    rimColor: '#e2e8f0',
  };
}

export function setupSharedStudioEnvironment(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  options: { quality?: GraphicsQuality; theme?: ThemeMode } = {},
): () => void {
  const quality = options.quality ?? 'high';
  const theme = options.theme ?? 'dark';
  const qualitySettings = resolvePbrQualitySettings(quality);

  let disposed = false;
  const prevEnv = scene.environment;
  const sceneWithEnvInt = scene as THREE.Scene & { environmentIntensity?: number };
  const prevEnvIntensity =
    typeof sceneWithEnvInt.environmentIntensity === 'number'
      ? sceneWithEnvInt.environmentIntensity
      : undefined;

  let pmrem: THREE.PMREMGenerator | null = null;
  let roomEnv: RoomEnvironment | null = null;
  let envRT: THREE.WebGLRenderTarget | null = null;

  try {
    if ('toneMapping' in gl) {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = theme === 'light' ? 1.08 : 1.15;
    }

    pmrem = new THREE.PMREMGenerator(gl);
    roomEnv = new RoomEnvironment();
    envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    if ('environmentIntensity' in scene) {
      sceneWithEnvInt.environmentIntensity = qualitySettings.environmentIntensity;
    }
  } catch {
    // Ignore PMREM / WebGL initialization failures in headless or mocked contexts
  }

  return () => {
    if (disposed) return;
    disposed = true;
    scene.environment = prevEnv;
    if (prevEnvIntensity !== undefined && 'environmentIntensity' in scene) {
      sceneWithEnvInt.environmentIntensity = prevEnvIntensity;
    }
    try {
      envRT?.dispose();
    } catch {
      // Ignore cleanup errors on mocked render targets
    }
    try {
      roomEnv?.dispose();
    } catch {
      // Ignore cleanup errors on mocked RoomEnvironment
    }
    try {
      pmrem?.dispose();
    } catch {
      // Ignore cleanup errors on mocked PMREMGenerator
    }
  };
}

export function resolvePbrTextureUrl(id: PbrTextureId): string {
  const relPath = PBR_TEXTURE_PATHS[id].replace(/^\/+/, '');
  const baseUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  return `${normalizedBase}${relPath}`;
}

export interface PbrMaterialMaps {
  map: THREE.Texture | null;
  bumpMap: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
  isLoaded: boolean;
}

export const EMPTY_PBR_MATERIAL_MAPS: PbrMaterialMaps = {
  map: null,
  bumpMap: null,
  roughnessMap: null,
  isLoaded: false,
};

export interface SharedPbrTextureBank {
  floorTreadplate: PbrMaterialMaps;
  skidTreadplate: PbrMaterialMaps;
  coldboxWall: PbrMaterialMaps;
  enclosurePanel: PbrMaterialMaps;
  steelVessel: PbrMaterialMaps;
  steelTrim: PbrMaterialMaps;
  steelPipe: PbrMaterialMaps;
  cryoTank: PbrMaterialMaps;
  cryoVessel: PbrMaterialMaps;
  cryoPipe: PbrMaterialMaps;
  isLoaded: boolean;
  setAnisotropy: (anisotropy: number) => void;
  dispose: () => void;
}

export const EMPTY_SHARED_PBR_TEXTURE_BANK: SharedPbrTextureBank = {
  floorTreadplate: EMPTY_PBR_MATERIAL_MAPS,
  skidTreadplate: EMPTY_PBR_MATERIAL_MAPS,
  coldboxWall: EMPTY_PBR_MATERIAL_MAPS,
  enclosurePanel: EMPTY_PBR_MATERIAL_MAPS,
  steelVessel: EMPTY_PBR_MATERIAL_MAPS,
  steelTrim: EMPTY_PBR_MATERIAL_MAPS,
  steelPipe: EMPTY_PBR_MATERIAL_MAPS,
  cryoTank: EMPTY_PBR_MATERIAL_MAPS,
  cryoVessel: EMPTY_PBR_MATERIAL_MAPS,
  cryoPipe: EMPTY_PBR_MATERIAL_MAPS,
  isLoaded: false,
  setAnisotropy: () => undefined,
  dispose: () => undefined,
};

interface PbrCpuSources {
  image: TexImageSourceLike;
  bumpCanvas: HTMLCanvasElement | null;
  roughnessCanvas: HTMLCanvasElement | null;
}

type TexImageSourceLike = THREE.Texture['image'];

const cpuSourceCache = new Map<PbrTextureId, PbrCpuSources>();
const cpuSourcePromises = new Map<PbrTextureId, Promise<PbrCpuSources | null>>();

export function clearPbrSourceCache(): void {
  cpuSourceCache.clear();
  cpuSourcePromises.clear();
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

function deriveGrayscaleSurfaceMaps(
  image: TexImageSourceLike,
  spec: PbrMaterialPresetSpec,
): { bumpCanvas: HTMLCanvasElement | null; roughnessCanvas: HTMLCanvasElement | null } {
  if (typeof document === 'undefined' || !image) {
    return { bumpCanvas: null, roughnessCanvas: null };
  }

  try {
    const { width: rawW, height: rawH } = resolveImageDimensions(image);
    if (rawW <= 0 || rawH <= 0) {
      return { bumpCanvas: null, roughnessCanvas: null };
    }

    const maxDim = 512;
    const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
    const width = Math.max(2, Math.round(rawW * scale));
    const height = Math.max(2, Math.round(rawH * scale));

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = width;
    bumpCanvas.height = height;
    const bumpCtx = bumpCanvas.getContext('2d');

    const roughnessCanvas = document.createElement('canvas');
    roughnessCanvas.width = width;
    roughnessCanvas.height = height;
    const roughCtx = roughnessCanvas.getContext('2d');

    if (!bumpCtx || !roughCtx) {
      return { bumpCanvas: null, roughnessCanvas: null };
    }

    bumpCtx.drawImage(image as CanvasImageSource, 0, 0, width, height);
    const srcData = bumpCtx.getImageData(0, 0, width, height);
    const bumpOut = bumpCtx.createImageData(width, height);
    const roughOut = roughCtx.createImageData(width, height);

    const [minR, maxR] = spec.roughnessRange;
    const rSpan = maxR - minR;
    const src = srcData.data;
    const bDst = bumpOut.data;
    const rDst = roughOut.data;

    for (let i = 0; i < src.length; i += 4) {
      const lum = (0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]) / 255;

      const bumpNorm = Math.min(1, Math.max(0, (lum - 0.5) * 1.35 + 0.5));
      const bumpByte = Math.round(bumpNorm * 255);
      bDst[i] = bumpByte;
      bDst[i + 1] = bumpByte;
      bDst[i + 2] = bumpByte;
      bDst[i + 3] = 255;

      const tRough = spec.invertRoughness ? 1 - lum : lum;
      const roughNorm = Math.min(1, Math.max(0, minR + tRough * rSpan));
      const roughByte = Math.round(roughNorm * 255);
      rDst[i] = roughByte;
      rDst[i + 1] = roughByte;
      rDst[i + 2] = roughByte;
      rDst[i + 3] = 255;
    }

    bumpCtx.putImageData(bumpOut, 0, 0);
    roughCtx.putImageData(roughOut, 0, 0);

    return { bumpCanvas, roughnessCanvas };
  } catch {
    return { bumpCanvas: null, roughnessCanvas: null };
  }
}

function loadPbrCpuSource(id: PbrTextureId): Promise<PbrCpuSources | null> {
  const cached = cpuSourceCache.get(id);
  if (cached) return Promise.resolve(cached);

  const pending = cpuSourcePromises.get(id);
  if (pending) return pending;

  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return Promise.resolve(null);
  }

  const promise = new Promise<PbrCpuSources | null>((resolve) => {
    try {
      const loader = new THREE.TextureLoader();
      const url = resolvePbrTextureUrl(id);
      loader.load(
        url,
        (loadedTex) => {
          const image = loadedTex.image;
          const derived = deriveGrayscaleSurfaceMaps(image, PBR_MATERIAL_PRESETS[id]);
          const source: PbrCpuSources = {
            image,
            bumpCanvas: derived.bumpCanvas,
            roughnessCanvas: derived.roughnessCanvas,
          };
          cpuSourceCache.set(id, source);
          loadedTex.dispose();
          resolve(source);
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

  cpuSourcePromises.set(id, promise);
  return promise;
}

async function loadAllPbrCpuSources(): Promise<Partial<Record<PbrTextureId, PbrCpuSources>>> {
  const ids: readonly PbrTextureId[] = [
    'brushedSteel',
    'frostCryo',
    'darkTreadplate',
    'coldboxPanel',
  ];
  const entries = await Promise.all(
    ids.map(async (id) => [id, await loadPbrCpuSource(id)] as const),
  );
  const result: Partial<Record<PbrTextureId, PbrCpuSources>> = {};
  for (const [id, src] of entries) {
    if (src) result[id] = src;
  }
  return result;
}

function buildScenePbrTextureBank(
  sources: Partial<Record<PbrTextureId, PbrCpuSources>>,
  initialAnisotropy: number,
): SharedPbrTextureBank {
  const ownedTextures: THREE.Texture[] = [];

  const configureTexture = (
    tex: THREE.Texture,
    repeatX: number,
    repeatY: number,
    colorSpace: THREE.ColorSpace,
  ): THREE.Texture => {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = colorSpace;
    tex.anisotropy = initialAnisotropy;
    tex.needsUpdate = true;
    ownedTextures.push(tex);
    return tex;
  };

  const makeMaps = (id: PbrTextureId, repeatX: number, repeatY: number): PbrMaterialMaps => {
    const src = sources[id];
    if (!src || !src.image) {
      return EMPTY_PBR_MATERIAL_MAPS;
    }

    const map = configureTexture(
      new THREE.Texture(src.image),
      repeatX,
      repeatY,
      THREE.SRGBColorSpace,
    );
    const bumpMap = src.bumpCanvas
      ? configureTexture(
          new THREE.CanvasTexture(src.bumpCanvas),
          repeatX,
          repeatY,
          THREE.NoColorSpace,
        )
      : null;
    const roughnessMap = src.roughnessCanvas
      ? configureTexture(
          new THREE.CanvasTexture(src.roughnessCanvas),
          repeatX,
          repeatY,
          THREE.NoColorSpace,
        )
      : null;

    return {
      map,
      bumpMap,
      roughnessMap,
      isLoaded: true,
    };
  };

  const floorTreadplate = makeMaps('darkTreadplate', 8, 4.5);
  const skidTreadplate = makeMaps('darkTreadplate', 2, 2);
  const coldboxWall = makeMaps('coldboxPanel', 2, 4);
  const enclosurePanel = makeMaps('coldboxPanel', 1.5, 1.5);
  const steelVessel = makeMaps('brushedSteel', 2, 2);
  const steelTrim = makeMaps('brushedSteel', 1.5, 3);
  const steelPipe = makeMaps('brushedSteel', 6, 1);
  const cryoTank = makeMaps('frostCryo', 2, 2.5);
  const cryoVessel = makeMaps('frostCryo', 2, 2);
  const cryoPipe = makeMaps('frostCryo', 6, 1);

  return {
    floorTreadplate,
    skidTreadplate,
    coldboxWall,
    enclosurePanel,
    steelVessel,
    steelTrim,
    steelPipe,
    cryoTank,
    cryoVessel,
    cryoPipe,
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

export function useSharedPlantPbrTextures(quality: GraphicsQuality): SharedPbrTextureBank {
  const [bank, setBank] = useState<SharedPbrTextureBank>(EMPTY_SHARED_PBR_TEXTURE_BANK);
  const targetAnisotropy = resolvePbrQualitySettings(quality).maxAnisotropy;

  useEffect(() => {
    let cancelled = false;
    let sceneBank: SharedPbrTextureBank | null = null;

    void loadAllPbrCpuSources().then((sources) => {
      const hasAny = Object.keys(sources).length > 0;
      if (!hasAny) return;

      const built = buildScenePbrTextureBank(sources, targetAnisotropy);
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
    // Scene bank is created once per mount; anisotropy updates dynamically below without reallocating GPU textures
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bank.setAnisotropy(targetAnisotropy);
  }, [bank, targetAnisotropy]);

  return bank;
}

export interface ResolvePbrMaterialInput {
  preset: PbrTextureId;
  pbr?: PbrMaterialMaps | null;
  quality?: GraphicsQuality;
  theme?: ThemeMode;
  tintColor?: string;
  fallbackColor?: string;
  thermalColor?: string | null;
  disableMaps?: boolean;
  metalness?: number;
  roughness?: number;
  bumpScale?: number;
}

export interface ResolvedPbrMaterialState {
  color: string;
  map: THREE.Texture | null;
  bumpMap: THREE.Texture | null;
  roughnessMap: THREE.Texture | null;
  bumpScale: number;
  metalness: number;
  roughness: number;
  mapsActive: boolean;
}

export function resolvePbrMaterialState({
  preset,
  pbr = null,
  quality = 'high',
  theme = 'dark',
  tintColor,
  fallbackColor,
  thermalColor = null,
  disableMaps = false,
  metalness,
  roughness,
  bumpScale,
}: ResolvePbrMaterialInput): ResolvedPbrMaterialState {
  const spec = PBR_MATERIAL_PRESETS[preset];

  if (thermalColor) {
    return {
      color: thermalColor,
      map: null,
      bumpMap: null,
      roughnessMap: null,
      bumpScale: 0,
      metalness: Math.min(metalness ?? spec.metalness, 0.35),
      roughness: roughness ?? 0.45,
      mapsActive: false,
    };
  }

  if (disableMaps || !pbr?.isLoaded || !pbr.map) {
    return {
      color:
        fallbackColor ??
        (theme === 'light' ? spec.fallbackColorLight : spec.fallbackColorDark),
      map: null,
      bumpMap: null,
      roughnessMap: null,
      bumpScale: 0,
      metalness: disableMaps
        ? Math.min(metalness ?? spec.metalness, 0.35)
        : (metalness ?? spec.metalness),
      roughness: roughness ?? spec.fallbackRoughness,
      mapsActive: false,
    };
  }

  const defaultBump = quality === 'eco' ? spec.bumpScaleEco : spec.bumpScaleHigh;
  return {
    color: tintColor ?? (theme === 'light' ? spec.defaultTintLight : spec.defaultTintDark),
    map: pbr.map,
    bumpMap: pbr.bumpMap,
    roughnessMap: pbr.roughnessMap,
    bumpScale: bumpScale ?? defaultBump,
    metalness: metalness ?? spec.metalness,
    roughness: pbr.roughnessMap ? 1.0 : (roughness ?? spec.fallbackRoughness),
    mapsActive: true,
  };
}
