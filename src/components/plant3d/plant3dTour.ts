import type { PlantModuleId } from '../../domain/types';
import type { CameraGoal } from '../shared/viewportMath';

export interface ProcessTourStation {
  index: number;
  moduleId: PlantModuleId;
  tag: string;
  camera: CameraGoal;
}

export const TOUR_AUTOPLAY_INTERVAL_MS = 5500;

export const PROCESS_TOUR_STATIONS: readonly ProcessTourStation[] = [
  {
    index: 0,
    moduleId: 'flue-gas-treatment',
    tag: 'U-100',
    camera: {
      position: [-8.4, 4.3, 1.8],
      target: [-5.4, 1.2, -2.1],
    },
  },
  {
    index: 1,
    moduleId: 'co2-capture',
    tag: 'U-200',
    camera: {
      position: [-1.9, 4.7, 2.6],
      target: [-1.8, 1.4, -2.1],
    },
  },
  {
    index: 2,
    moduleId: 'electrolyzer-water-loop',
    tag: 'U-300',
    camera: {
      position: [-5.4, 4.2, 6.2],
      target: [-2.0, 1.1, 2.3],
    },
  },
  {
    index: 3,
    moduleId: 'bosch-reactor',
    tag: 'U-400',
    camera: {
      position: [5.2, 4.4, 2.0],
      target: [2.1, 1.4, -2.1],
    },
  },
  {
    index: 4,
    moduleId: 'heat-exchanger-condenser',
    tag: 'U-500',
    camera: {
      position: [5.4, 4.1, 6.1],
      target: [2.1, 1.1, 2.3],
    },
  },
  {
    index: 5,
    moduleId: 'carbon-discharge',
    tag: 'U-600',
    camera: {
      position: [9.2, 4.5, 4.1],
      target: [5.7, 1.4, -0.1],
    },
  },
];

export function getProcessTourStation(index: number): ProcessTourStation {
  if (!Number.isFinite(index)) {
    return PROCESS_TOUR_STATIONS[0];
  }
  const clamped = Math.min(
    PROCESS_TOUR_STATIONS.length - 1,
    Math.max(0, Math.round(index)),
  );
  return PROCESS_TOUR_STATIONS[clamped];
}
