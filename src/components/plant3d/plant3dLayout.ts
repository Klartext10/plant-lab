import type { PlantModuleId, ReactorMode, StreamId } from '../../domain/types';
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
