import type { LindeModuleId, LindeStreamId } from '../../domain/lindePlantModel';
import type { ThemeMode, ValveActuatorType, ValveState } from '../../domain/types';
import {
  DEFAULT_CAMERA_FLY_BOUNDS,
  GRAPHICS_QUALITY_PRESETS,
  type CameraFlyBounds,
  type CameraGoal,
  type GraphicsQuality,
  type OrbitLimitsConfig,
  type Vec3Tuple,
} from '../shared/viewportMath';
import type { LindeOperatingScenarioId, LindeProcessMode } from '../../utils/lindePhysics';
import type { Plant3DThemePalette } from '../plant3d/themePalette3d';

export { GRAPHICS_QUALITY_PRESETS, type GraphicsQuality };

export interface LindeMaterialPalette {
  padBase: string;
  padCurb: string;
  skidDeck: string;
  skidRim: string;
  steelHousing: string;
  steelLight: string;
  coldboxCladding: string;
  coldboxFrame: string;
  cryoTankOuter: string;
}

const DARK_LINDE_MATERIAL_PALETTE: LindeMaterialPalette = {
  padBase: '#263244',
  padCurb: '#475569',
  skidDeck: '#334155',
  skidRim: '#64748b',
  steelHousing: '#64748b',
  steelLight: '#94a3b8',
  coldboxCladding: '#7c8fa6',
  coldboxFrame: '#cbd5e1',
  cryoTankOuter: '#e2e8f0',
};

const LIGHT_LINDE_MATERIAL_PALETTE: LindeMaterialPalette = {
  padBase: '#cbd5e1',
  padCurb: '#94a3b8',
  skidDeck: '#dbe4ef',
  skidRim: '#94a3b8',
  steelHousing: '#94a3b8',
  steelLight: '#cbd5e1',
  coldboxCladding: '#cbd5e1',
  coldboxFrame: '#64748b',
  cryoTankOuter: '#f8fafc',
};

export function resolveLindeMaterialPalette(theme: ThemeMode = 'dark'): LindeMaterialPalette {
  return theme === 'light'
    ? { ...LIGHT_LINDE_MATERIAL_PALETTE }
    : { ...DARK_LINDE_MATERIAL_PALETTE };
}

export type LindeCameraPresetId = 'overview' | 'compressor' | 'coldbox' | 'cryotanks';

export type LindeValve3DId =
  | 'v-101-intake'
  | 'v-201-hp'
  | 'v-301-molsieb'
  | 'v-501-jt'
  | 'v-502-blowdown'
  | 'v-601-cryo';

export interface LindeValveRuntimeStatus {
  state: ValveState;
  openingPct: number;
}

export interface LindeValve3DSpec {
  id: LindeValve3DId;
  tag: string;
  moduleId: LindeModuleId;
  streamId: LindeStreamId;
  actuatorType: ValveActuatorType;
  position: Vec3Tuple;
  rotation: Vec3Tuple;
}

export interface LindeModule3DLayoutSpec {
  id: LindeModuleId;
  tag: string;
  position: Vec3Tuple;
  footprint: readonly [number, number];
  height: number;
}

export interface LindePipeRoute3D {
  id: string;
  streamId: LindeStreamId;
  colorHex: string;
  radius: number;
  points: readonly Vec3Tuple[];
  visibleInModes: readonly LindeProcessMode[];
}

export interface LindePipeFlange3D {
  id: string;
  position: Vec3Tuple;
  axisDir: Vec3Tuple;
  radius: number;
}

export const LINDE_CAMERA_PRESETS: Record<LindeCameraPresetId, CameraGoal> = {
  overview: {
    position: [0.4, 7.6, 12.6],
    target: [0.2, 1.8, 0.4],
  },
  compressor: {
    position: [-4.6, 3.6, 6.4],
    target: [-3.4, 1.3, 1.4],
  },
  coldbox: {
    position: [4.2, 4.4, 6.2],
    target: [2.0, 2.4, 0.2],
  },
  cryotanks: {
    position: [8.4, 4.2, 5.8],
    target: [5.6, 2.0, 0.4],
  },
};

export const LINDE_ORBIT_LIMITS: OrbitLimitsConfig = {
  minDistance: 3.2,
  maxDistance: 24,
  minPolarAngle: 0.14,
  maxPolarAngle: Math.PI / 2 - 0.05,
};

export const LINDE_FLY_BOUNDS: CameraFlyBounds = {
  ...DEFAULT_CAMERA_FLY_BOUNDS,
  minX: -20,
  maxX: 20,
  maxY: 18,
};

export const LINDE_MODULE_POSITIONS: Record<LindeModuleId, Vec3Tuple> = {
  'air-intake': [-6.2, 0, 1.5],
  compressor: [-3.4, 0, 1.5],
  molsieb: [-0.8, 0, 1.5],
  'heat-exchanger': [2.0, 0, -0.5],
  'jt-valve': [2.0, 0, 2.1],
  'rectification-tanks': [5.6, 0, 0.4],
};

export const LINDE_MODULE_3D_LAYOUT: readonly LindeModule3DLayoutSpec[] = [
  {
    id: 'air-intake',
    tag: 'L-100',
    position: LINDE_MODULE_POSITIONS['air-intake'],
    footprint: [1.8, 1.8],
    height: 2.3,
  },
  {
    id: 'compressor',
    tag: 'L-200',
    position: LINDE_MODULE_POSITIONS.compressor,
    footprint: [2.5, 2.1],
    height: 2.2,
  },
  {
    id: 'molsieb',
    tag: 'L-300',
    position: LINDE_MODULE_POSITIONS.molsieb,
    footprint: [2.1, 2.3],
    height: 2.8,
  },
  {
    id: 'heat-exchanger',
    tag: 'L-400',
    position: LINDE_MODULE_POSITIONS['heat-exchanger'],
    footprint: [2.4, 2.4],
    height: 5.2,
  },
  {
    id: 'jt-valve',
    tag: 'L-500',
    position: LINDE_MODULE_POSITIONS['jt-valve'],
    footprint: [1.9, 1.8],
    height: 2.5,
  },
  {
    id: 'rectification-tanks',
    tag: 'L-600',
    position: LINDE_MODULE_POSITIONS['rectification-tanks'],
    footprint: [3.4, 3.6],
    height: 4.6,
  },
];

export const LINDE_VALVES_3D: readonly LindeValve3DSpec[] = [
  {
    id: 'v-101-intake',
    tag: 'V-101',
    moduleId: 'air-intake',
    streamId: 'ambient_air',
    actuatorType: 'handwheel',
    position: [-4.9, 1.15, 1.5],
    rotation: [0, 0, Math.PI / 2],
  },
  {
    id: 'v-201-hp',
    tag: 'V-201',
    moduleId: 'compressor',
    streamId: 'compressed_air',
    actuatorType: 'control',
    position: [-2.1, 1.25, 1.5],
    rotation: [0, 0, Math.PI / 2],
  },
  {
    id: 'v-301-molsieb',
    tag: 'V-301',
    moduleId: 'molsieb',
    streamId: 'purified_air',
    actuatorType: 'control',
    position: [0.55, 1.45, 0.5],
    rotation: [0, 0, Math.PI / 2],
  },
  {
    id: 'v-501-jt',
    tag: 'V-501',
    moduleId: 'jt-valve',
    streamId: 'cold_hp_air',
    actuatorType: 'control',
    position: [2.0, 1.65, 1.45],
    rotation: [Math.PI / 2, 0, 0],
  },
  {
    id: 'v-502-blowdown',
    tag: 'V-502',
    moduleId: 'jt-valve',
    streamId: 'compressed_air',
    actuatorType: 'lockhopper',
    position: [0.65, 2.55, 1.5],
    rotation: [0, 0, 0],
  },
  {
    id: 'v-601-cryo',
    tag: 'V-601',
    moduleId: 'rectification-tanks',
    streamId: 'lox_liquid',
    actuatorType: 'handwheel',
    position: [3.9, 1.1, 0.9],
    rotation: [0, 0, Math.PI / 2],
  },
];

export const LINDE_STREAM_LAYER_ORDER: readonly LindeStreamId[] = [
  'ambient_air',
  'compressed_air',
  'purified_air',
  'cold_hp_air',
  'cold_return_gas',
  'lox_liquid',
  'lin_liquid',
];

export const DEFAULT_LINDE_ACTIVE_LAYERS: Record<LindeStreamId, boolean> = {
  ambient_air: true,
  compressed_air: true,
  purified_air: true,
  cold_hp_air: true,
  cold_return_gas: true,
  lox_liquid: true,
  lin_liquid: true,
};

export const LINDE_STREAM_COLOR_FALLBACKS: Record<LindeStreamId, string> = {
  ambient_air: '#cbd5e1',
  compressed_air: '#f59e0b',
  purified_air: '#2dd4bf',
  cold_hp_air: '#22d3ee',
  cold_return_gas: '#38bdf8',
  lox_liquid: '#2563eb',
  lin_liquid: '#bae6fd',
};

export function resolveLindeStreamColor(
  streamId: LindeStreamId,
  palette?: Plant3DThemePalette,
): string {
  if (!palette) return LINDE_STREAM_COLOR_FALLBACKS[streamId];
  switch (streamId) {
    case 'ambient_air':
      return palette.accentCarbon;
    case 'compressed_air':
      return palette.accentThermal;
    case 'purified_air':
      return palette.accentSyngas;
    case 'cold_hp_air':
      return palette.accentPrimary;
    case 'cold_return_gas':
      return palette.focusRing;
    case 'lox_liquid':
      return palette.accentH2o;
    case 'lin_liquid':
      return '#bae6fd';
  }
}

export function resolveLindeValveStates({
  mode,
  operatingScenario,
  isPlaying,
  activeLayers,
}: {
  mode: LindeProcessMode;
  operatingScenario: LindeOperatingScenarioId;
  isPlaying: boolean;
  activeLayers: Readonly<Record<LindeStreamId, boolean>>;
}): Record<LindeValve3DId, LindeValveRuntimeStatus> {
  if (operatingScenario === 'blowdown') {
    return {
      'v-101-intake': { state: 'closed', openingPct: 0 },
      'v-201-hp': { state: 'closed', openingPct: 0 },
      'v-301-molsieb': { state: 'closed', openingPct: 0 },
      'v-501-jt': { state: 'closed', openingPct: 0 },
      'v-502-blowdown': { state: 'open', openingPct: 100 },
      'v-601-cryo': { state: 'closed', openingPct: 0 },
    };
  }

  if (!isPlaying) {
    return {
      'v-101-intake': { state: 'closed', openingPct: 0 },
      'v-201-hp': { state: 'closed', openingPct: 0 },
      'v-301-molsieb': { state: 'closed', openingPct: 0 },
      'v-501-jt': { state: 'closed', openingPct: 0 },
      'v-502-blowdown': { state: 'closed', openingPct: 0 },
      'v-601-cryo': { state: 'closed', openingPct: 0 },
    };
  }

  if (operatingScenario === 'molsieb-icing') {
    return {
      'v-101-intake': activeLayers.ambient_air
        ? { state: 'throttled', openingPct: 50 }
        : { state: 'closed', openingPct: 0 },
      'v-201-hp': activeLayers.compressed_air
        ? { state: 'throttled', openingPct: 50 }
        : { state: 'closed', openingPct: 0 },
      'v-301-molsieb': activeLayers.purified_air
        ? { state: 'throttled', openingPct: 35 }
        : { state: 'closed', openingPct: 0 },
      'v-501-jt': activeLayers.cold_hp_air
        ? { state: 'throttled', openingPct: 35 }
        : { state: 'closed', openingPct: 0 },
      'v-502-blowdown': { state: 'closed', openingPct: 0 },
      'v-601-cryo': activeLayers.lox_liquid
        ? { state: 'throttled', openingPct: 35 }
        : { state: 'closed', openingPct: 0 },
    };
  }

  if (operatingScenario === 'low-pressure') {
    return {
      'v-101-intake': activeLayers.ambient_air
        ? { state: 'open', openingPct: 100 }
        : { state: 'closed', openingPct: 0 },
      'v-201-hp': activeLayers.compressed_air
        ? { state: 'throttled', openingPct: 45 }
        : { state: 'closed', openingPct: 0 },
      'v-301-molsieb': activeLayers.purified_air
        ? { state: 'open', openingPct: 100 }
        : { state: 'closed', openingPct: 0 },
      'v-501-jt': activeLayers.cold_hp_air
        ? { state: 'throttled', openingPct: 45 }
        : { state: 'closed', openingPct: 0 },
      'v-502-blowdown': { state: 'closed', openingPct: 0 },
      'v-601-cryo': activeLayers.lox_liquid
        ? { state: 'throttled', openingPct: 35 }
        : { state: 'closed', openingPct: 0 },
    };
  }

  return {
    'v-101-intake': activeLayers.ambient_air
      ? { state: 'open', openingPct: 100 }
      : { state: 'closed', openingPct: 0 },
    'v-201-hp': activeLayers.compressed_air
      ? { state: 'open', openingPct: 100 }
      : { state: 'closed', openingPct: 0 },
    'v-301-molsieb': activeLayers.purified_air
      ? { state: 'open', openingPct: 100 }
      : { state: 'closed', openingPct: 0 },
    'v-501-jt': activeLayers.cold_hp_air
      ? { state: 'open', openingPct: 100 }
      : { state: 'closed', openingPct: 0 },
    'v-502-blowdown': { state: 'closed', openingPct: 0 },
    'v-601-cryo':
      activeLayers.lox_liquid && (mode === 'double-linde' || activeLayers.lox_liquid)
        ? { state: 'open', openingPct: 100 }
        : { state: 'closed', openingPct: 0 },
  };
}

export function buildLindePipeRoutes3D(mode: LindeProcessMode): LindePipeRoute3D[] {
  const routes: LindePipeRoute3D[] = [
    {
      id: 'pipe-ambient-air',
      streamId: 'ambient_air',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.ambient_air,
      radius: 0.068,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [-5.62, 1.15, 1.5],
        [-4.9, 1.15, 1.5],
        [-4.12, 1.15, 1.5],
      ],
    },
    {
      id: 'pipe-compressed-hp',
      streamId: 'compressed_air',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.compressed_air,
      radius: 0.06,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [-2.42, 1.25, 1.5],
        [-2.1, 1.25, 1.5],
        [-1.32, 1.25, 1.5],
      ],
    },
    {
      id: 'pipe-purified-hp',
      streamId: 'purified_air',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.purified_air,
      radius: 0.056,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [-0.02, 1.25, 1.5],
        [0.55, 1.45, 0.5],
        [0.92, 1.45, -0.35],
        [1.52, 2.6, -0.5],
      ],
    },
    {
      id: 'pipe-cold-hp-to-jt',
      streamId: 'cold_hp_air',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.cold_hp_air,
      radius: 0.052,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [1.55, 1.65, -0.15],
        [1.55, 1.65, 1.05],
        [2.0, 1.65, 1.45],
        [2.0, 1.65, 2.0],
      ],
    },
    {
      id: 'pipe-jt-to-coldbox',
      streamId: 'cold_hp_air',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.cold_hp_air,
      radius: 0.052,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [2.35, 1.25, 2.1],
        [2.45, 1.25, 0.75],
        [2.4, 2.15, -0.5],
      ],
    },
    {
      id: 'pipe-cold-return-gas',
      streamId: 'cold_return_gas',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.cold_return_gas,
      radius: 0.058,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [2.35, 4.45, -0.5],
        [1.85, 4.45, -0.5],
        [1.52, 3.25, -0.5],
        [0.92, 2.25, -0.35],
        [-0.32, 2.25, 0.85],
        [-0.32, 1.52, 1.15],
      ],
    },
    {
      id: 'pipe-lox-out',
      streamId: 'lox_liquid',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.lox_liquid,
      radius: 0.054,
      visibleInModes: ['simple-linde', 'double-linde'],
      points: [
        [2.65, 1.1, 0.05],
        [3.08, 1.1, 0.05],
        [3.9, 1.1, 0.9],
        [4.3, 1.1, 1.08],
      ],
    },
    {
      id: 'pipe-lin-out',
      streamId: 'lin_liquid',
      colorHex: LINDE_STREAM_COLOR_FALLBACKS.lin_liquid,
      radius: 0.052,
      visibleInModes: ['double-linde'],
      points: [
        [2.65, 3.85, -0.5],
        [3.7, 3.85, -0.5],
        [4.22, 1.55, -0.42],
        [4.35, 1.55, -0.42],
      ],
    },
  ];

  return routes.filter((route) => route.visibleInModes.includes(mode));
}

function normalizeLindeDirection(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len <= 1e-6) return [1, 0, 0];
  return [dx / len, dy / len, dz / len];
}

export function buildLindePipeFlanges3D(routes: readonly LindePipeRoute3D[]): LindePipeFlange3D[] {
  const flanges: LindePipeFlange3D[] = [];

  for (const route of routes) {
    if (route.points.length < 2) continue;
    const first = route.points[0];
    const second = route.points[1];
    const last = route.points[route.points.length - 1];
    const prev = route.points[route.points.length - 2];

    const startDir = normalizeLindeDirection(first, second);
    const endDir = normalizeLindeDirection(prev, last);
    const inset = 0.03;

    flanges.push(
      {
        id: `${route.id}-flange-start`,
        position: [
          first[0] + startDir[0] * inset,
          first[1] + startDir[1] * inset,
          first[2] + startDir[2] * inset,
        ],
        axisDir: startDir,
        radius: route.radius * 1.68,
      },
      {
        id: `${route.id}-flange-end`,
        position: [
          last[0] - endDir[0] * inset,
          last[1] - endDir[1] * inset,
          last[2] - endDir[2] * inset,
        ],
        axisDir: endDir,
        radius: route.radius * 1.68,
      },
    );
  }

  return flanges;
}

export interface LindeStreamVisualParams {
  speedMultiplier: number;
  gasDensityRatio: number;
  liquidDensityRatio: number;
}

export function computeLindeStreamVisualParams(
  annualAirTonnes: number,
  liquidYieldPct: number,
  operatingScenario: LindeOperatingScenarioId,
): LindeStreamVisualParams {
  if (operatingScenario === 'blowdown') {
    return { speedMultiplier: 0, gasDensityRatio: 0, liquidDensityRatio: 0 };
  }
  const safeAir = Number.isFinite(annualAirTonnes) ? Math.min(400000, Math.max(8000, annualAirTonnes)) : 160000;
  const airNorm = (safeAir - 8000) / (400000 - 8000);
  const icingFactor = operatingScenario === 'molsieb-icing' ? 0.35 : 1;
  const yieldNorm = Math.min(1, Math.max(0.2, liquidYieldPct / 20));

  return {
    speedMultiplier: (0.7 + airNorm * 1.15) * (operatingScenario === 'molsieb-icing' ? 0.45 : 1),
    gasDensityRatio: Math.min(1, Math.max(0.25, (0.35 + airNorm * 0.65) * icingFactor)),
    liquidDensityRatio: Math.min(1, Math.max(0.2, (0.35 + airNorm * 0.65) * yieldNorm * icingFactor)),
  };
}
