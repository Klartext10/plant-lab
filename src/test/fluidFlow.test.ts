import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FLUID_MEDIUM_PRESETS,
  FLUID_TEXTURE_PATHS,
  FLUID_VARIANT_COLORS,
  advanceFluidTextureOffsets,
  buildPipeCollarTransforms,
  buildSceneFluidTextureBank,
  classifyBoschRouteFluid,
  classifyLindeRouteFluid,
  clearFluidSourceCache,
  computeBoschFluidFlowSpeeds,
  computeLindeFluidFlowSpeeds,
  createFluidNormalScale,
  resolveFluidCoreMaterialState,
  resolveFluidTextureUrl,
  resolveOuterPipeJacketState,
  scaleTubeGeometryUVs,
  type FluidTextureId,
} from '../components/shared/fluidFlow';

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

describe('Shared Fluid & Gas Flow Shaders, Double-Walled Piping & Physics Coupling', () => {
  afterEach(() => {
    clearFluidSourceCache();
    vi.restoreAllMocks();
  });

  it('references all 4 seamless fluid textures on disk under public/textures/ (.jpeg)', () => {
    const nodeHelper = getNodeFileHelper();
    expect(nodeHelper).not.toBeNull();
    if (!nodeHelper) return;

    const entries = Object.entries(FLUID_TEXTURE_PATHS) as [FluidTextureId, string][];
    expect(entries).toHaveLength(4);

    for (const [id, relUrl] of entries) {
      const diskPath = nodeHelper.resolvePath(
        nodeHelper.cwd,
        'public',
        relUrl.replace(/^\/+/, ''),
      );
      expect(
        nodeHelper.existsSync(diskPath),
        `Missing fluid texture file for ${id}: ${diskPath}`,
      ).toBe(true);
      expect(resolveFluidTextureUrl(id)).toMatch(/\/textures\/fluid_.*\.jpeg$/);
    }
  });

  it('defines distinct visual identities and (0.35, 0.35) refraction normalScale', () => {
    expect(FLUID_MEDIUM_PRESETS.water.color).toBe('#38bdf8');
    expect(FLUID_MEDIUM_PRESETS.water.opacity).toBeCloseTo(0.65, 3);

    expect(FLUID_MEDIUM_PRESETS.gas.color).toBe('#e2e8f0');
    expect(FLUID_MEDIUM_PRESETS.gas.opacity).toBeCloseTo(0.45, 3);

    expect(FLUID_MEDIUM_PRESETS.cryo.color).toBe('#7dd3fc');
    expect(FLUID_MEDIUM_PRESETS.cryo.opacity).toBeCloseTo(0.8, 3);

    expect(FLUID_VARIANT_COLORS.gas_h2).toBe('#6ee7b7');
    expect(FLUID_VARIANT_COLORS.gas_co2).toBe('#cbd5e1');

    const highScale = createFluidNormalScale('high');
    const ecoScale = createFluidNormalScale('eco');
    expect(highScale.x).toBeCloseTo(0.35, 5);
    expect(highScale.y).toBeCloseTo(0.35, 5);
    expect(ecoScale.x).toBeLessThan(highScale.x);
  });

  it('shares underlying normalMap source with independent UV offsets and disposes cleanly', () => {
    const fakeImg = { width: 256, height: 256 } as unknown as HTMLImageElement;
    const bank = buildSceneFluidTextureBank(
      {
        water: fakeImg,
        gas: fakeImg,
        cryo: fakeImg,
        normal: fakeImg,
      },
      4,
    );

    expect(bank.isLoaded).toBe(true);
    expect(bank.water.map?.colorSpace).toBe(THREE.SRGBColorSpace);
    expect(bank.water.normalMap?.colorSpace).toBe(THREE.NoColorSpace);
    expect(bank.water.normalMap).not.toBe(bank.gas.normalMap);
    expect(bank.water.normalMap?.source).toBe(bank.gas.normalMap?.source);
    expect(bank.gas.normalMap?.source).toBe(bank.cryo.normalMap?.source);

    const disposeSpies = [
      vi.spyOn(bank.water.map!, 'dispose'),
      vi.spyOn(bank.water.normalMap!, 'dispose'),
      vi.spyOn(bank.gas.map!, 'dispose'),
      vi.spyOn(bank.gas.normalMap!, 'dispose'),
      vi.spyOn(bank.cryo.map!, 'dispose'),
      vi.spyOn(bank.cryo.normalMap!, 'dispose'),
    ];

    bank.setAnisotropy(8);
    expect(bank.water.map?.anisotropy).toBe(8);
    expect(bank.cryo.normalMap?.anisotropy).toBe(8);

    bank.dispose();
    for (const spy of disposeSpies) {
      expect(spy).toHaveBeenCalledTimes(1);
    }
  });

  it('scrolls texture offsets forward along tube direction, swirls normals, clamps delta, and halts at speed 0', () => {
    const fakeImg = { width: 128, height: 128 } as unknown as HTMLImageElement;
    const bank = buildSceneFluidTextureBank(
      {
        water: fakeImg,
        gas: fakeImg,
        cryo: fakeImg,
        normal: fakeImg,
      },
      4,
    );

    advanceFluidTextureOffsets(bank, 0.04, { water: 1.0, gas: 1.5, cryo: 0.5 });
    expect(bank.water.map?.offset.x).toBeCloseTo(1 - 0.04, 5);
    expect(bank.water.normalMap?.offset.x).toBeCloseTo(
      1 - 0.04 * FLUID_MEDIUM_PRESETS.water.normalSpeedFactor,
      5,
    );
    expect(bank.water.normalMap?.offset.y).toBeCloseTo(
      0.04 * FLUID_MEDIUM_PRESETS.water.normalSwirlY,
      5,
    );
    expect(bank.gas.map?.offset.x).not.toBeCloseTo(bank.cryo.map?.offset.x ?? -1, 3);

    // Oversized delta gets clamped to 0.05s
    const beforeWaterX = bank.water.map!.offset.x;
    advanceFluidTextureOffsets(bank, 2.5, { water: 1.0, gas: 0, cryo: 0 });
    expect(bank.water.map!.offset.x).toBeCloseTo(beforeWaterX - 0.05, 5);

    // Speed 0 stops UV scrolling completely
    const gasBefore = bank.gas.map!.offset.x;
    const gasNormBefore = bank.gas.normalMap!.offset.x;
    advanceFluidTextureOffsets(bank, 0.04, { water: 0, gas: 0, cryo: 0 });
    expect(bank.gas.map!.offset.x).toBe(gasBefore);
    expect(bank.gas.normalMap!.offset.x).toBe(gasNormBefore);

    bank.dispose();
  });

  it('couples flow speeds to Linde & Bosch operating states, low-pressure, throughput, and emergency stops', () => {
    const lindeOptimal = computeLindeFluidFlowSpeeds({
      annualAirTonnes: 160000,
      highPressureBar: 200,
      liquidYieldPct: 10,
      operatingScenario: 'optimal',
      isPlaying: true,
    });
    const lindeHighFlow = computeLindeFluidFlowSpeeds({
      annualAirTonnes: 360000,
      highPressureBar: 230,
      liquidYieldPct: 16,
      operatingScenario: 'optimal',
      isPlaying: true,
    });
    const lindeLowP = computeLindeFluidFlowSpeeds({
      annualAirTonnes: 160000,
      highPressureBar: 50,
      liquidYieldPct: 2,
      operatingScenario: 'low-pressure',
      isPlaying: true,
    });
    const lindeIcing = computeLindeFluidFlowSpeeds({
      annualAirTonnes: 160000,
      highPressureBar: 200,
      liquidYieldPct: 10,
      operatingScenario: 'molsieb-icing',
      isPlaying: true,
    });
    const lindeBlowdown = computeLindeFluidFlowSpeeds({
      annualAirTonnes: 160000,
      highPressureBar: 200,
      liquidYieldPct: 10,
      operatingScenario: 'blowdown',
      isPlaying: true,
    });

    expect(lindeHighFlow.gas).toBeGreaterThan(lindeOptimal.gas);
    expect(lindeHighFlow.cryo).toBeGreaterThan(lindeOptimal.cryo);
    expect(lindeLowP.gas).toBeLessThan(lindeOptimal.gas);
    expect(lindeIcing.gas).toBeLessThan(lindeOptimal.gas);
    expect(lindeBlowdown).toEqual({ water: 0, gas: 0, cryo: 0 });

    const boschOptimal = computeBoschFluidFlowSpeeds({
      annualCo2Tonnes: 15000,
      reactorTempC: 580,
      isEmergencyShutdown: false,
      isPlaying: true,
    });
    const boschHighFlow = computeBoschFluidFlowSpeeds({
      annualCo2Tonnes: 45000,
      reactorTempC: 580,
      isEmergencyShutdown: false,
      isPlaying: true,
    });
    const boschCold = computeBoschFluidFlowSpeeds({
      annualCo2Tonnes: 15000,
      reactorTempC: 400,
      isEmergencyShutdown: false,
      isPlaying: true,
    });
    const boschShutdown = computeBoschFluidFlowSpeeds({
      annualCo2Tonnes: 15000,
      reactorTempC: 580,
      isEmergencyShutdown: true,
      isPlaying: true,
    });

    expect(boschHighFlow.water).toBeGreaterThan(boschOptimal.water);
    expect(boschCold.water).toBeLessThan(boschOptimal.water);
    expect(boschShutdown).toEqual({ water: 0, gas: 0, cryo: 0 });
  });

  it('resolves Standard, X-Ray, and Thermography material states cleanly without dropping fluid maps', () => {
    const fakeImg = { width: 64, height: 64 } as unknown as HTMLImageElement;
    const bank = buildSceneFluidTextureBank({ water: fakeImg, normal: fakeImg }, 4);

    const stdCore = resolveFluidCoreMaterialState({
      medium: 'water',
      variant: 'water',
      channel: bank.water,
      quality: 'high',
      isLayerVisible: true,
      isXRay: false,
      isThermography: false,
    });
    expect(stdCore.visible).toBe(true);
    expect(stdCore.color).toBe('#38bdf8');
    expect(stdCore.opacity).toBeCloseTo(0.65, 3);
    expect(stdCore.map).toBe(bank.water.map);
    expect(stdCore.normalMap).toBe(bank.water.normalMap);

    const xrayCore = resolveFluidCoreMaterialState({
      medium: 'water',
      variant: 'water',
      channel: bank.water,
      quality: 'high',
      isLayerVisible: true,
      isXRay: true,
      isThermography: false,
    });
    expect(xrayCore.opacity).toBeGreaterThan(stdCore.opacity);

    const thermoCore = resolveFluidCoreMaterialState({
      medium: 'water',
      variant: 'water',
      channel: bank.water,
      quality: 'high',
      isLayerVisible: true,
      isXRay: false,
      isThermography: true,
      thermalColor: '#f97316',
      thermalEmissive: 0.45,
    });
    expect(thermoCore.map).toBe(bank.water.map);
    expect(thermoCore.normalMap).toBe(bank.water.normalMap);
    expect(thermoCore.color).toBe('#f97316');
    expect(thermoCore.emissive).toBe('#f97316');
    expect(thermoCore.emissiveIntensity).toBeCloseTo(0.45, 3);

    const stdJacket = resolveOuterPipeJacketState({
      isCryo: false,
      isLayerVisible: true,
      isXRay: false,
      isThermography: false,
      theme: 'dark',
    });
    const xrayJacket = resolveOuterPipeJacketState({
      isCryo: false,
      isLayerVisible: true,
      isXRay: true,
      isThermography: false,
      theme: 'dark',
    });
    const thermoJacket = resolveOuterPipeJacketState({
      isCryo: false,
      isLayerVisible: true,
      isXRay: false,
      isThermography: true,
      thermalColor: '#ef4444',
      theme: 'dark',
    });

    expect(xrayJacket.opacity).toBeLessThan(stdJacket.opacity);
    expect(thermoJacket.color).toBe('#ef4444');

    const restoredCore = resolveFluidCoreMaterialState({
      medium: 'water',
      variant: 'water',
      channel: bank.water,
      quality: 'high',
      isLayerVisible: true,
      isXRay: false,
      isThermography: false,
    });
    expect(restoredCore).toEqual(stdCore);

    bank.dispose();
  });

  it('classifies Linde & Bosch routes, scales TubeGeometry UVs cleanly, and builds unit collar transforms', () => {
    expect(classifyLindeRouteFluid('pipe-ambient-air', 'ambient_air')).toEqual({
      medium: 'gas',
      variant: 'gas_air',
    });
    expect(classifyLindeRouteFluid('pipe-jt-to-coldbox', 'cold_hp_air')).toEqual({
      medium: 'cryo',
      variant: 'cryo_lox',
    });
    expect(classifyLindeRouteFluid('pipe-lin-out', 'lin_liquid')).toEqual({
      medium: 'cryo',
      variant: 'cryo_lin',
    });

    expect(classifyBoschRouteFluid('pipe-h2o-return', 'h2o_recycle')).toEqual({
      medium: 'water',
      variant: 'water',
    });
    expect(classifyBoschRouteFluid('pipe-green-h2', 'green_h2')).toEqual({
      medium: 'gas',
      variant: 'gas_h2',
    });
    expect(classifyBoschRouteFluid('pipe-co2-pure', 'co2_pure')).toEqual({
      medium: 'gas',
      variant: 'gas_co2',
    });

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(4, 1, 0),
    ]);
    const tube = new THREE.TubeGeometry(curve, 12, 0.06, 8, false);
    scaleTubeGeometryUVs(tube, curve.getLength(), 'water');
    const uv = tube.getAttribute('uv');
    let maxU = 0;
    let maxV = 0;
    for (let i = 0; i < uv.count; i += 1) {
      if (uv.getX(i) > maxU) maxU = uv.getX(i);
      if (uv.getY(i) > maxV) maxV = uv.getY(i);
    }
    expect(maxU).toBeCloseTo(4 * FLUID_MEDIUM_PRESETS.water.uvRepeatPerMeter, 2);
    expect(maxV).toBeCloseTo(FLUID_MEDIUM_PRESETS.water.radialRepeat, 2);
    tube.dispose();

    const collars = buildPipeCollarTransforms([
      {
        points: [
          [-2, 1, 0],
          [2, 1, 0],
        ],
        radius: 0.06,
      },
    ]);
    expect(collars.length).toBeGreaterThanOrEqual(2);
    for (const c of collars) {
      const qLen = Math.hypot(c.quaternion[0], c.quaternion[1], c.quaternion[2], c.quaternion[3]);
      expect(qLen).toBeCloseTo(1, 4);
      expect(c.radius).toBeGreaterThan(0.06);
    }
  });
});
