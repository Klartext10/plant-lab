import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildLindePipeFlanges3D,
  buildLindePipeRoutes3D,
} from '../components/linde3d/linde3dLayout';
import {
  PBR_TEXTURE_PATHS,
  clearPbrSourceCache,
  resolvePbrMaterialState,
  resolvePbrQualitySettings,
  resolvePbrTextureUrl,
  resolveStudioLightPreset,
  setupSharedStudioEnvironment,
  type PbrMaterialMaps,
  type PbrTextureId,
} from '../components/shared/pbrMaterials';

interface NodeBuiltinHelper {
  existsSync: (p: string) => boolean;
  resolvePath: (...segments: string[]) => string;
  cwd: string;
}

function getNodeFileHelper(): NodeBuiltinHelper | null {
  const proc = (
    globalThis as {
      process?: {
        cwd?: () => string;
        getBuiltinModule?: (id: string) => unknown;
      };
    }
  ).process;
  if (!proc?.getBuiltinModule || !proc.cwd) return null;
  const fsMod = proc.getBuiltinModule('node:fs') as { existsSync?: (p: string) => boolean } | undefined;
  const pathMod = proc.getBuiltinModule('node:path') as
    | { resolve?: (...segments: string[]) => string }
    | undefined;
  if (!fsMod?.existsSync || !pathMod?.resolve) return null;
  return {
    existsSync: fsMod.existsSync,
    resolvePath: pathMod.resolve,
    cwd: proc.cwd(),
  };
}

describe('Shared 3D PBR Materials, Studio Environment & Industrial Details', () => {
  afterEach(() => {
    clearPbrSourceCache();
  });

  it('references valid seamless texture files on disk under public/textures/', () => {
    const nodeHelper = getNodeFileHelper();
    expect(nodeHelper).not.toBeNull();
    if (!nodeHelper) return;

    const entries = Object.entries(PBR_TEXTURE_PATHS) as [PbrTextureId, string][];
    expect(entries).toHaveLength(4);

    for (const [id, relUrl] of entries) {
      const diskPath = nodeHelper.resolvePath(nodeHelper.cwd, 'public', relUrl.replace(/^\/+/, ''));
      expect(nodeHelper.existsSync(diskPath), `Missing PBR texture file for ${id}: ${diskPath}`).toBe(
        true,
      );
      expect(resolvePbrTextureUrl(id)).toMatch(/\/textures\/.+\.jpeg$/);
    }
  });

  it('restores original map, bumpMap, roughnessMap, and PBR parameters after X-Ray & Thermography toggles', () => {
    const fakeMap = new THREE.Texture();
    const fakeBump = new THREE.Texture();
    const fakeRough = new THREE.Texture();
    const loadedMaps: PbrMaterialMaps = {
      map: fakeMap,
      bumpMap: fakeBump,
      roughnessMap: fakeRough,
      isLoaded: true,
    };

    const baselineHigh = resolvePbrMaterialState({
      preset: 'coldboxPanel',
      pbr: loadedMaps,
      quality: 'high',
      theme: 'dark',
    });
    expect(baselineHigh.mapsActive).toBe(true);
    expect(baselineHigh.map).toBe(fakeMap);
    expect(baselineHigh.bumpMap).toBe(fakeBump);
    expect(baselineHigh.roughnessMap).toBe(fakeRough);
    expect(baselineHigh.roughness).toBe(1.0);
    expect(baselineHigh.bumpScale).toBeGreaterThan(0);

    const baselineEco = resolvePbrMaterialState({
      preset: 'coldboxPanel',
      pbr: loadedMaps,
      quality: 'eco',
      theme: 'dark',
    });
    expect(baselineHigh.bumpScale).toBeGreaterThan(baselineEco.bumpScale);

    const thermoState = resolvePbrMaterialState({
      preset: 'coldboxPanel',
      pbr: loadedMaps,
      quality: 'high',
      theme: 'dark',
      thermalColor: '#ef4444',
    });
    expect(thermoState.mapsActive).toBe(false);
    expect(thermoState.map).toBeNull();
    expect(thermoState.bumpMap).toBeNull();
    expect(thermoState.roughnessMap).toBeNull();
    expect(thermoState.bumpScale).toBe(0);
    expect(thermoState.color).toBe('#ef4444');

    const xrayState = resolvePbrMaterialState({
      preset: 'coldboxPanel',
      pbr: loadedMaps,
      quality: 'high',
      theme: 'dark',
      disableMaps: true,
    });
    expect(xrayState.mapsActive).toBe(false);
    expect(xrayState.map).toBeNull();
    expect(xrayState.bumpMap).toBeNull();
    expect(xrayState.roughnessMap).toBeNull();

    const restoredHigh = resolvePbrMaterialState({
      preset: 'coldboxPanel',
      pbr: loadedMaps,
      quality: 'high',
      theme: 'dark',
      thermalColor: null,
      disableMaps: false,
    });
    expect(restoredHigh).toEqual(baselineHigh);

    fakeMap.dispose();
    fakeBump.dispose();
    fakeRough.dispose();
  });

  it('scales anisotropy, bump scale, shadows, and secondary rim light between High and Eco quality presets', () => {
    const highQual = resolvePbrQualitySettings('high');
    const ecoQual = resolvePbrQualitySettings('eco');
    expect(highQual.maxAnisotropy).toBeGreaterThan(ecoQual.maxAnisotropy);
    expect(highQual.bumpScaleFactor).toBeGreaterThan(ecoQual.bumpScaleFactor);
    expect(highQual.enableShadows).toBe(true);
    expect(ecoQual.enableShadows).toBe(false);

    const highLights = resolveStudioLightPreset('high', 'dark');
    const ecoLights = resolveStudioLightPreset('eco', 'dark');
    expect(highLights.keyCastShadow).toBe(true);
    expect(ecoLights.keyCastShadow).toBe(false);
    expect(highLights.rimIntensity).toBeGreaterThan(0);
    expect(ecoLights.rimIntensity).toBe(0);
  });

  it('gracefully sets up and disposes shared studio environment on mocked WebGL renderer & scene', () => {
    const initialEnv = new THREE.Texture();
    const scene = new THREE.Scene();
    scene.environment = initialEnv;

    const mockRenderer = {} as unknown as THREE.WebGLRenderer;
    const dispose = setupSharedStudioEnvironment(mockRenderer, scene, {
      quality: 'high',
      theme: 'dark',
    });

    expect(typeof dispose).toBe('function');
    expect(() => dispose()).not.toThrow();
    expect(scene.environment).toBe(initialEnv);
    initialEnv.dispose();
  });

  it('builds unit-length axis bolted flanges for every Linde pipeline route', () => {
    const routes = buildLindePipeRoutes3D('double-linde');
    const flanges = buildLindePipeFlanges3D(routes);
    expect(flanges).toHaveLength(routes.length * 2);

    for (const flange of flanges) {
      const len = Math.hypot(flange.axisDir[0], flange.axisDir[1], flange.axisDir[2]);
      expect(len).toBeCloseTo(1, 5);
      expect(flange.radius).toBeGreaterThan(0);
    }
  });
});
