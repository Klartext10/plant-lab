import type { LindeModuleId } from '../../domain/lindePlantModel';
import type { CameraGoal } from '../shared/viewportMath';

export interface LindeTourStation {
  readonly index: number;
  readonly moduleId: LindeModuleId;
  readonly tag: string;
  readonly camera: CameraGoal;
}

export const LINDE_TOUR_AUTOPLAY_INTERVAL_MS = 6500;

export const LINDE_TOUR_STATIONS: readonly LindeTourStation[] = [
  {
    index: 0,
    moduleId: 'air-intake',
    tag: 'L-100',
    camera: {
      position: [-8.4, 3.0, 4.9],
      target: [-6.2, 1.2, 1.5],
    },
  },
  {
    index: 1,
    moduleId: 'compressor',
    tag: 'L-200',
    camera: {
      position: [-4.9, 3.4, 5.8],
      target: [-3.4, 1.2, 1.5],
    },
  },
  {
    index: 2,
    moduleId: 'molsieb',
    tag: 'L-300',
    camera: {
      position: [-1.8, 3.5, 5.9],
      target: [-0.8, 1.4, 1.5],
    },
  },
  {
    index: 3,
    moduleId: 'heat-exchanger',
    tag: 'L-400',
    camera: {
      position: [4.2, 4.6, 5.6],
      target: [2.0, 2.5, -0.5],
    },
  },
  {
    index: 4,
    moduleId: 'jt-valve',
    tag: 'L-500',
    camera: {
      position: [3.8, 2.8, 5.2],
      target: [2.0, 1.3, 2.1],
    },
  },
  {
    index: 5,
    moduleId: 'rectification-tanks',
    tag: 'L-600',
    camera: {
      position: [8.6, 4.2, 5.4],
      target: [5.6, 2.0, 0.4],
    },
  },
];

export function getLindeTourStation(index: number): LindeTourStation {
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  const clamped = Math.min(LINDE_TOUR_STATIONS.length - 1, Math.max(0, safe));
  return LINDE_TOUR_STATIONS[clamped];
}
