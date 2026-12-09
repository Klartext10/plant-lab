import type {
  PlantModuleId,
  ReactorMode,
  StreamId,
  ThermoRegimeId,
  Valve3DId,
  ValveActuatorType,
  ValveState,
} from '../../domain/types';
import type { Plant3DThemePalette } from './themePalette3d';

export type CameraPresetId = 'overview' | 'reactor' | 'electrolysis' | 'carbon';

export type Vec3Tuple = readonly [number, number, number];

export interface CameraPresetConfig {
  id: CameraPresetId;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface Module3DLayoutSpec {
  id: PlantModuleId;
  position: Vec3Tuple;
  footprint: readonly [number, number];
  height: number;
  accentKey: keyof Plant3DThemePalette;
}

export interface PipeRoute3D {
  id: string;
  streamId: StreamId;
  accentKey: keyof Plant3DThemePalette;
  radius: number;
  points: readonly Vec3Tuple[];
}

export interface Valve3DSpec {
  id: Valve3DId;
  tag: string;
  streamId: StreamId;
  moduleId: PlantModuleId;
  pipeId: string;
  position: Vec3Tuple;
  rotation: Vec3Tuple;
  actuatorType: ValveActuatorType;
}

export interface ValveRuntimeStatus {
  state: ValveState;
  openingPct: number;
}

export interface PipeFlange3D {
  id: string;
  position: Vec3Tuple;
  axisDir: Vec3Tuple;
  radius: number;
}

export interface PipeSupport3D {
  id: string;
  x: number;
  z: number;
  topY: number;
}

export interface StreamVisualParams {
  flowFactor: number;
  speedMultiplier: number;
  activeDensityRatio: number;
}

export interface ReactorThermalVisual {
  glowColor: string;
  ringColor: string;
  emissiveIntensity: number;
  lightIntensity: number;
}

export const STREAM_LAYER_ORDER: readonly StreamId[] = [
  'co2_pure',
  'green_h2',
  'syngas',
  'h2o_recycle',
  'solid_carbon',
  'flue_gas',
  'waste_heat',
];

export const DEFAULT_ACTIVE_LAYERS: Readonly<Record<StreamId, boolean>> = {
  flue_gas: true,
  co2_pure: true,
  green_h2: true,
  syngas: true,
  h2o_recycle: true,
  solid_carbon: true,
  waste_heat: true,
};

export const ORBIT_LIMITS = {
  minDistance: 4,
  maxDistance: 26,
  minPolarAngle: 0.2,
  maxPolarAngle: Math.PI / 2 - 0.06,
} as const;

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  overview: {
    id: 'overview',
    position: [0.5, 9.5, 14.5],
    target: [0.2, 1.0, 0.0],
  },
  reactor: {
    id: 'reactor',
    position: [5.4, 4.4, 2.2],
    target: [2.1, 1.4, -2.1],
  },
  electrolysis: {
    id: 'electrolysis',
    position: [-5.8, 4.2, 6.4],
    target: [-2.0, 1.1, 2.3],
  },
  carbon: {
    id: 'carbon',
    position: [9.6, 4.6, 4.4],
    target: [5.7, 1.5, -0.1],
  },
};

export const MODULE_3D_LAYOUT: Record<PlantModuleId, Module3DLayoutSpec> = {
  'flue-gas-treatment': {
    id: 'flue-gas-treatment',
    position: [-5.4, 0, -2.1],
    footprint: [2.8, 2.4],
    height: 2.3,
    accentKey: 'accentThermal',
  },
  'co2-capture': {
    id: 'co2-capture',
    position: [-1.8, 0, -2.1],
    footprint: [3.0, 2.6],
    height: 2.75,
    accentKey: 'accentPrimary',
  },
  'electrolyzer-water-loop': {
    id: 'electrolyzer-water-loop',
    position: [-2.0, 0, 2.3],
    footprint: [3.2, 2.4],
    height: 2.1,
    accentKey: 'accentHydrogen',
  },
  'bosch-reactor': {
    id: 'bosch-reactor',
    position: [2.1, 0, -2.1],
    footprint: [3.6, 2.8],
    height: 2.6,
    accentKey: 'accentSyngas',
  },
  'heat-exchanger-condenser': {
    id: 'heat-exchanger-condenser',
    position: [2.1, 0, 2.3],
    footprint: [3.0, 2.4],
    height: 2.05,
    accentKey: 'accentHeat',
  },
  'carbon-discharge': {
    id: 'carbon-discharge',
    position: [5.7, 0, -0.1],
    footprint: [2.6, 2.6],
    height: 2.9,
    accentKey: 'accentCarbon',
  },
};

export function buildPipeRoutes3D(reactorMode: ReactorMode): PipeRoute3D[] {
  const isSBosch = reactorMode === 's-bosch';

  const routes: PipeRoute3D[] = [
    {
      id: 'pipe-flue-gas',
      streamId: 'flue_gas',
      accentKey: 'accentThermal',
      radius: 0.085,
      points: [
        [-4.05, 1.25, -2.1],
        [-3.25, 1.25, -2.1],
      ],
    },
    {
      id: 'pipe-co2-pure',
      streamId: 'co2_pure',
      accentKey: 'accentPrimary',
      radius: 0.075,
      points: isSBosch
        ? [
            [-0.35, 1.45, -2.1],
            [0.45, 1.45, -2.1],
            [0.95, 1.45, -2.1],
          ]
        : [
            [-0.35, 1.45, -2.1],
            [1.35, 1.45, -2.1],
          ],
    },
    {
      id: 'pipe-green-h2',
      streamId: 'green_h2',
      accentKey: 'accentHydrogen',
      radius: 0.068,
      points: isSBosch
        ? [
            [-0.45, 1.2, 2.0],
            [0.15, 1.2, 2.0],
            [0.15, 1.2, -1.65],
            [0.95, 1.2, -1.65],
          ]
        : [
            [-0.45, 1.2, 2.0],
            [0.15, 1.2, 2.0],
            [0.15, 1.2, -1.65],
            [1.45, 1.2, -1.65],
          ],
    },
    {
      id: 'pipe-syngas-recycle',
      streamId: 'syngas',
      accentKey: 'accentSyngas',
      radius: 0.07,
      points: isSBosch
        ? [
            [2.1, 1.35, 1.15],
            [2.1, 1.35, 0.2],
            [3.15, 1.35, 0.2],
            [3.15, 1.35, -1.4],
          ]
        : [
            [1.75, 1.35, 1.15],
            [1.75, 1.35, -1.3],
          ],
    },
    {
      id: 'pipe-reactor-to-condenser',
      streamId: 'h2o_recycle',
      accentKey: 'accentH2o',
      radius: 0.075,
      points: isSBosch
        ? [
            [3.25, 1.0, -1.3],
            [3.25, 0.95, 0.4],
            [2.65, 0.95, 0.4],
            [2.65, 0.95, 1.25],
          ]
        : [
            [2.55, 1.0, -1.3],
            [2.55, 0.95, 1.25],
          ],
    },
    {
      id: 'pipe-h2o-return',
      streamId: 'h2o_recycle',
      accentKey: 'accentH2o',
      radius: 0.07,
      points: [
        [0.65, 0.85, 2.55],
        [-0.45, 0.85, 2.55],
      ],
    },
    {
      id: 'pipe-solid-carbon',
      streamId: 'solid_carbon',
      accentKey: 'accentCarbon',
      radius: 0.085,
      points: isSBosch
        ? [
            [3.55, 1.1, -2.1],
            [4.55, 1.1, -2.1],
            [4.55, 1.1, -0.1],
            [4.9, 1.1, -0.1],
          ]
        : [
            [2.85, 1.1, -2.1],
            [4.55, 1.1, -2.1],
            [4.55, 1.1, -0.1],
            [4.9, 1.1, -0.1],
          ],
    },
    {
      id: 'pipe-waste-heat',
      streamId: 'waste_heat',
      accentKey: 'accentHeat',
      radius: 0.065,
      points: [
        [0.65, 1.65, 1.85],
        [-0.55, 1.65, 1.85],
        [-0.55, 1.65, -1.3],
        [-1.15, 1.65, -1.3],
      ],
    },
  ];

  if (isSBosch) {
    routes.push(
      {
        id: 'pipe-sbosch-rwgs-to-ko',
        streamId: 'syngas',
        accentKey: 'accentSyngas',
        radius: 0.072,
        points: [
          [1.35, 1.7, -2.1],
          [1.82, 1.7, -2.1],
        ],
      },
      {
        id: 'pipe-sbosch-ko-to-cfr',
        streamId: 'syngas',
        accentKey: 'accentSyngas',
        radius: 0.072,
        points: [
          [2.38, 1.7, -2.1],
          [2.85, 1.7, -2.1],
        ],
      },
      {
        id: 'pipe-sbosch-ko-drain',
        streamId: 'h2o_recycle',
        accentKey: 'accentH2o',
        radius: 0.055,
        points: [
          [2.1, 0.72, -1.85],
          [2.1, 0.65, 0.5],
          [0.35, 0.65, 0.5],
          [0.35, 0.65, 2.55],
          [-0.45, 0.65, 2.55],
        ],
      },
    );
  }

  return routes;
}

export function buildValves3D(reactorMode: ReactorMode): Valve3DSpec[] {
  const isSBosch = reactorMode === 's-bosch';

  return [
    {
      id: 'v-201-co2',
      tag: 'V-201',
      streamId: 'co2_pure',
      moduleId: 'co2-capture',
      pipeId: 'pipe-co2-pure',
      position: [0.35, 1.45, -2.1],
      rotation: [0, 0, Math.PI / 2],
      actuatorType: 'control',
    },
    {
      id: 'v-301-h2',
      tag: 'V-301',
      streamId: 'green_h2',
      moduleId: 'electrolyzer-water-loop',
      pipeId: 'pipe-green-h2',
      position: [0.15, 1.2, 0.2],
      rotation: [Math.PI / 2, 0, 0],
      actuatorType: 'control',
    },
    {
      id: 'v-401-sbosch',
      tag: 'V-401',
      streamId: 'syngas',
      moduleId: 'bosch-reactor',
      pipeId: isSBosch ? 'pipe-sbosch-ko-to-cfr' : 'pipe-syngas-recycle',
      position: isSBosch ? [2.58, 1.7, -2.1] : [2.1, 2.45, -2.1],
      rotation: [0, 0, Math.PI / 2],
      actuatorType: 'control',
    },
    {
      id: 'v-402-recycle',
      tag: 'V-402',
      streamId: 'syngas',
      moduleId: 'bosch-reactor',
      pipeId: 'pipe-syngas-recycle',
      position: isSBosch ? [3.15, 1.35, -0.55] : [1.75, 1.35, -0.05],
      rotation: [Math.PI / 2, 0, 0],
      actuatorType: 'handwheel',
    },
    {
      id: 'v-501-h2o',
      tag: 'V-501',
      streamId: 'h2o_recycle',
      moduleId: 'heat-exchanger-condenser',
      pipeId: 'pipe-h2o-return',
      position: [0.1, 0.85, 2.55],
      rotation: [0, 0, Math.PI / 2],
      actuatorType: 'handwheel',
    },
    {
      id: 'v-601-carbon',
      tag: 'V-601',
      streamId: 'solid_carbon',
      moduleId: 'carbon-discharge',
      pipeId: 'pipe-solid-carbon',
      position: [4.55, 1.1, -1.05],
      rotation: [Math.PI / 2, 0, 0],
      actuatorType: 'lockhopper',
    },
  ];
}

export function resolveValveStates({
  reactorMode,
  isPlaying,
  activeLayers,
  regime,
}: {
  reactorMode: ReactorMode;
  isPlaying: boolean;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  regime: ThermoRegimeId;
}): Record<Valve3DId, ValveRuntimeStatus> {
  const resolveStreamHold = (openingWhenActive: number, throttledState: ValveState = 'open'): ValveRuntimeStatus => {
    if (!isPlaying) {
      return { state: 'throttled', openingPct: 0 };
    }
    return { state: throttledState, openingPct: openingWhenActive };
  };

  return {
    'v-201-co2': !activeLayers.co2_pure
      ? { state: 'closed', openingPct: 0 }
      : resolveStreamHold(100, 'open'),
    'v-301-h2': !activeLayers.green_h2
      ? { state: 'closed', openingPct: 0 }
      : resolveStreamHold(100, 'open'),
    'v-401-sbosch':
      !activeLayers.syngas || reactorMode === 'single-stage'
        ? { state: 'closed', openingPct: 0 }
        : resolveStreamHold(100, 'open'),
    'v-402-recycle': !activeLayers.syngas
      ? { state: 'closed', openingPct: 0 }
      : reactorMode === 's-bosch'
        ? resolveStreamHold(35, 'throttled')
        : resolveStreamHold(100, 'open'),
    'v-501-h2o': !activeLayers.h2o_recycle
      ? { state: 'closed', openingPct: 0 }
      : resolveStreamHold(100, 'open'),
    'v-601-carbon': !activeLayers.solid_carbon
      ? { state: 'closed', openingPct: 0 }
      : regime === 'bosch-window'
        ? resolveStreamHold(100, 'open')
        : resolveStreamHold(25, 'throttled'),
  };
}

export function computeStreamVisualParams(annualCo2Tonnes: number): StreamVisualParams {
  const minT = 500;
  const maxT = 50000;
  const clamped = Number.isFinite(annualCo2Tonnes)
    ? Math.min(maxT, Math.max(minT, annualCo2Tonnes))
    : minT;
  const logSpan = Math.log10(maxT) - Math.log10(minT);
  const flowFactor = Math.min(1, Math.max(0, (Math.log10(clamped) - Math.log10(minT)) / logSpan));

  return {
    flowFactor,
    speedMultiplier: 0.45 + flowFactor * 1.75,
    activeDensityRatio: 0.35 + flowFactor * 0.65,
  };
}

function normalizeDirection(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz);
  if (len <= 1e-6) return [1, 0, 0];
  return [dx / len, dy / len, dz / len];
}

export function buildPipeFlanges3D(routes: readonly PipeRoute3D[]): PipeFlange3D[] {
  const flanges: PipeFlange3D[] = [];

  for (const route of routes) {
    if (route.points.length < 2) continue;
    const first = route.points[0];
    const second = route.points[1];
    const last = route.points[route.points.length - 1];
    const prev = route.points[route.points.length - 2];

    flanges.push(
      {
        id: `${route.id}-flange-start`,
        position: first,
        axisDir: normalizeDirection(first, second),
        radius: route.radius * 1.65,
      },
      {
        id: `${route.id}-flange-end`,
        position: last,
        axisDir: normalizeDirection(prev, last),
        radius: route.radius * 1.65,
      },
    );
  }

  return flanges;
}

export function buildPipeSupports3D(reactorMode: ReactorMode): PipeSupport3D[] {
  const supports: PipeSupport3D[] = [
    { id: 'sup-h2-north', x: 0.15, z: 0.95, topY: 1.15 },
    { id: 'sup-h2-south', x: 0.15, z: -0.75, topY: 1.15 },
    { id: 'sup-carbon-a', x: 4.55, z: -1.6, topY: 1.04 },
    { id: 'sup-carbon-b', x: 4.55, z: -0.45, topY: 1.04 },
    { id: 'sup-waste-heat', x: -0.55, z: 0.25, topY: 1.6 },
    { id: 'sup-h2o-return', x: 0.1, z: 2.55, topY: 0.8 },
  ];

  if (reactorMode === 's-bosch') {
    supports.push({ id: 'sup-ko-drain', x: 2.1, z: -0.45, topY: 0.6 });
  }

  return supports;
}

export function resolveReactorThermalVisual(
  reactorTempC: number,
  regime: ThermoRegimeId,
  palette: Plant3DThemePalette,
): ReactorThermalVisual {
  const clampedT = Number.isFinite(reactorTempC)
    ? Math.min(850, Math.max(350, reactorTempC))
    : 580;
  const tNorm = (clampedT - 350) / 500;

  if (regime === 'sabatier-kinetic-limit') {
    return {
      glowColor: palette.accentSabatier,
      ringColor: palette.accentThermal,
      emissiveIntensity: 0.22 + tNorm * 0.22,
      lightIntensity: 0.9,
    };
  }

  if (regime === 'bosch-window') {
    return {
      glowColor: palette.accentSyngas,
      ringColor: palette.accentPrimary,
      emissiveIntensity: 0.36 + Math.max(0, tNorm - 0.28) * 0.32,
      lightIntensity: 1.25,
    };
  }

  return {
    glowColor: palette.accentHeat,
    ringColor: palette.accentDanger,
    emissiveIntensity: 0.58 + Math.max(0, tNorm - 0.7) * 0.55,
    lightIntensity: 1.65,
  };
}

export interface HudPosition {
  x: number;
  y: number;
}

export interface HudBounds {
  containerWidth: number;
  containerHeight: number;
  panelWidth: number;
  panelHeight: number;
  padding?: number;
}

export const DEFAULT_HUD_POSITION: HudPosition = { x: 10, y: 10 };

export function clampHudPosition(pos: HudPosition, bounds: HudBounds): HudPosition {
  const pad = bounds.padding ?? 8;
  const safeX = Number.isFinite(pos.x) ? pos.x : DEFAULT_HUD_POSITION.x;
  const safeY = Number.isFinite(pos.y) ? pos.y : DEFAULT_HUD_POSITION.y;

  if (bounds.containerWidth <= 0 || bounds.containerHeight <= 0) {
    return {
      x: Math.max(pad, Math.round(safeX)),
      y: Math.max(pad, Math.round(safeY)),
    };
  }

  const maxX = Math.max(pad, bounds.containerWidth - Math.max(0, bounds.panelWidth) - pad);
  const maxY = Math.max(pad, bounds.containerHeight - Math.max(0, bounds.panelHeight) - pad);

  return {
    x: Math.min(maxX, Math.max(pad, Math.round(safeX))),
    y: Math.min(maxY, Math.max(pad, Math.round(safeY))),
  };
}

export const CAMERA_FLY_BOUNDS = {
  minX: -18,
  maxX: 18,
  minY: 0.75,
  maxY: 16,
  minZ: -16,
  maxZ: 18,
  minTargetY: 0.1,
  baseSpeed: 7.5,
  boostMultiplier: 2.1,
  verticalSpeed: 5.5,
  dampingRate: 9.0,
} as const;

export type FlightKeyId =
  | 'ArrowUp'
  | 'ArrowDown'
  | 'ArrowLeft'
  | 'ArrowRight'
  | 'PageUp'
  | 'PageDown'
  | 'KeyE'
  | 'KeyQ';

export function normalizeFlightKey(key: string, code?: string): FlightKeyId | null {
  if (
    key === 'ArrowUp' ||
    key === 'ArrowDown' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight' ||
    key === 'PageUp' ||
    key === 'PageDown'
  ) {
    return key;
  }
  if (code === 'KeyE' || key === 'e' || key === 'E') {
    return 'KeyE';
  }
  if (code === 'KeyQ' || key === 'q' || key === 'Q') {
    return 'KeyQ';
  }
  return null;
}

export function shouldIgnoreFlightKeyEvent(target: EventTarget | null): boolean {
  if (!target || typeof (target as { tagName?: unknown }).tagName !== 'string') {
    return false;
  }
  const el = target as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
    return true;
  }
  if (typeof el.closest === 'function') {
    if (
      el.closest(
        '[data-testid="plant3d-hud-drag-handle"], [role="tablist"], [role="radiogroup"], [role="slider"]',
      )
    ) {
      return true;
    }
  }
  return false;
}

export function computeClampedFlightStep(
  cameraPos: Vec3Tuple,
  targetPos: Vec3Tuple,
  rawDelta: Vec3Tuple,
): { camera: Vec3Tuple; target: Vec3Tuple; appliedDelta: Vec3Tuple } {
  const minDx = Math.max(CAMERA_FLY_BOUNDS.minX - cameraPos[0], CAMERA_FLY_BOUNDS.minX - targetPos[0]);
  const maxDx = Math.min(CAMERA_FLY_BOUNDS.maxX - cameraPos[0], CAMERA_FLY_BOUNDS.maxX - targetPos[0]);

  const minDy = Math.max(
    CAMERA_FLY_BOUNDS.minY - cameraPos[1],
    CAMERA_FLY_BOUNDS.minTargetY - targetPos[1],
  );
  const maxDy = CAMERA_FLY_BOUNDS.maxY - cameraPos[1];

  const minDz = Math.max(CAMERA_FLY_BOUNDS.minZ - cameraPos[2], CAMERA_FLY_BOUNDS.minZ - targetPos[2]);
  const maxDz = Math.min(CAMERA_FLY_BOUNDS.maxZ - cameraPos[2], CAMERA_FLY_BOUNDS.maxZ - targetPos[2]);

  const clampAxis = (val: number, lo: number, hi: number): number => {
    if (lo > hi) return 0;
    return Math.min(hi, Math.max(lo, val));
  };

  const dx = clampAxis(rawDelta[0], minDx, maxDx);
  const dy = clampAxis(rawDelta[1], minDy, maxDy);
  const dz = clampAxis(rawDelta[2], minDz, maxDz);

  return {
    camera: [cameraPos[0] + dx, cameraPos[1] + dy, cameraPos[2] + dz],
    target: [targetPos[0] + dx, targetPos[1] + dy, targetPos[2] + dz],
    appliedDelta: [dx, dy, dz],
  };
}



