import type { TranslationDictionary } from './types';
import { lindeDe } from './de/linde';
import { plant3dDe } from './de/plant3d';
import { plantSimulatorDe } from './de/plantSimulator';
import { shellDe } from './de/shell';
import { thermoMatrixBriefingDe } from './de/thermoMatrixBriefing';
import { tumCarbonDe } from './de/tumCarbon';

export const de: TranslationDictionary = {
  shell: shellDe,
  plantSimulator: plantSimulatorDe,
  thermoMatrixBriefing: thermoMatrixBriefingDe,
  plant3d: plant3dDe,
  linde: lindeDe,
  tumCarbon: tumCarbonDe,
};
