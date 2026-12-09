import {
  OPERATING_SCENARIOS,
  deriveOperatingScenarioFromState,
  isOperatingScenarioId,
  type OperatingScenarioId,
} from '../domain/operatingScenarios';
import {
  DEFAULT_SIMULATOR_INPUTS,
  GRID_MIX_PRESETS,
  INDUSTRY_PRESETS,
} from '../domain/simulatorEngine';
import type { GridMixPresetId, IndustryPresetId, SimulatorInputs } from '../domain/types';

export const BOSCH_URL_PARAM_KEYS = [
  'co2',
  'temp',
  'mode',
  'preset',
  'state',
  'grid',
  'price',
] as const;

export const CO2_MIN = 500;
export const CO2_MAX = 50000;
export const TEMP_MIN = 350;
export const TEMP_MAX = 850;
export const DEFAULT_REACTOR_TEMP_C = 580;
export const PRICE_MIN = 10;
export const PRICE_MAX = 200;

export interface BoschUrlStateSnapshot {
  inputs: SimulatorInputs;
  reactorTempC: number;
  operatingScenario: OperatingScenarioId;
  isEmergencyShutdown: boolean;
  isFlowRunning: boolean;
}

export interface ParsedBoschUrlResult extends BoschUrlStateSnapshot {
  hasAnyBoschParam: boolean;
}

const VALID_PRESET_IDS: ReadonlySet<IndustryPresetId> = new Set([
  'cement',
  'steel',
  'biogas',
  'sme-chp',
  'custom',
]);

const VALID_GRID_PRESET_IDS: ReadonlySet<GridMixPresetId> = new Set([
  'wind-solar',
  'eu-mix',
  'de-grid',
  'coal-heavy',
  'custom',
]);

function parseStrictFiniteNumber(raw: string | null): number | null {
  if (raw === null) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

function clampAndRound(value: number, min: number, max: number): number {
  return Math.round(Math.min(max, Math.max(min, value)));
}

export function clampReactorTempC(tempC: number): number {
  if (!Number.isFinite(tempC)) return DEFAULT_REACTOR_TEMP_C;
  return clampAndRound(tempC, TEMP_MIN, TEMP_MAX);
}

export function parseBoschUrlParams(search: string): ParsedBoschUrlResult {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(cleanSearch);
  const hasAnyBoschParam = BOSCH_URL_PARAM_KEYS.some((key) => params.has(key));

  const inputs: SimulatorInputs = { ...DEFAULT_SIMULATOR_INPUTS };
  let reactorTempC = DEFAULT_REACTOR_TEMP_C;
  let isEmergencyShutdown = false;
  let isFlowRunning = true;

  // 1. Site Preset
  const rawPreset = params.get('preset')?.trim().toLowerCase();
  if (rawPreset && VALID_PRESET_IDS.has(rawPreset as IndustryPresetId)) {
    const presetId = rawPreset as IndustryPresetId;
    if (presetId === 'custom') {
      inputs.presetId = 'custom';
    } else {
      const preset = INDUSTRY_PRESETS[presetId];
      inputs.presetId = presetId;
      inputs.annualCo2Tonnes = preset.defaultAnnualCo2Tonnes;
      inputs.captureTech = preset.recommendedCaptureTech;
      inputs.wasteHeatCoveragePct = preset.defaultWasteHeatCoveragePct;
    }
  }

  // 2. Grid Mix Preset
  const rawGrid = params.get('grid')?.trim().toLowerCase();
  if (rawGrid && VALID_GRID_PRESET_IDS.has(rawGrid as GridMixPresetId)) {
    const gridId = rawGrid as GridMixPresetId;
    if (gridId === 'custom') {
      inputs.gridPresetId = 'custom';
    } else {
      const gridPreset = GRID_MIX_PRESETS[gridId];
      inputs.gridPresetId = gridId;
      inputs.gridIntensityGCo2PerKwh = gridPreset.intensityGCo2PerKwh;
      inputs.electricityPriceEurPerMwh = gridPreset.defaultPriceEurPerMwh;
    }
  }

  // 3. CO2 Throughput
  const parsedCo2 = parseStrictFiniteNumber(params.get('co2'));
  if (parsedCo2 !== null) {
    const clampedCo2 = clampAndRound(parsedCo2, CO2_MIN, CO2_MAX);
    inputs.annualCo2Tonnes = clampedCo2;
    if (
      inputs.presetId !== 'custom' &&
      clampedCo2 !== INDUSTRY_PRESETS[inputs.presetId].defaultAnnualCo2Tonnes
    ) {
      inputs.presetId = 'custom';
    }
  }

  // 4. Electricity Price
  const parsedPrice = parseStrictFiniteNumber(params.get('price'));
  if (parsedPrice !== null) {
    inputs.electricityPriceEurPerMwh = clampAndRound(parsedPrice, PRICE_MIN, PRICE_MAX);
  }

  // 5. Reactor Mode
  const rawMode = params.get('mode')?.trim().toLowerCase();
  let hasValidMode = false;
  if (rawMode === 'sbosch' || rawMode === 's-bosch') {
    inputs.reactorMode = 's-bosch';
    hasValidMode = true;
  } else if (rawMode === 'bosch' || rawMode === 'single-stage' || rawMode === 'single') {
    inputs.reactorMode = 'single-stage';
    hasValidMode = true;
  }

  // 6. Reactor Temperature
  const parsedTemp = parseStrictFiniteNumber(params.get('temp'));
  let hasValidTemp = false;
  if (parsedTemp !== null) {
    reactorTempC = clampAndRound(parsedTemp, TEMP_MIN, TEMP_MAX);
    hasValidTemp = true;
  }

  // 7. Operating Scenario State
  const rawState = params.get('state')?.trim().toLowerCase();
  if (isOperatingScenarioId(rawState)) {
    if (rawState === 'emergency-shutdown') {
      isEmergencyShutdown = true;
      isFlowRunning = false;
    } else if (!hasValidTemp) {
      const targetTemp = OPERATING_SCENARIOS[rawState].targetTempC;
      if (targetTemp !== null) {
        reactorTempC = clampReactorTempC(targetTemp);
      }
      if (rawState === 'optimal' && !hasValidMode) {
        inputs.reactorMode = 's-bosch';
      }
    }
  }

  const operatingScenario = deriveOperatingScenarioFromState({
    reactorTempC,
    isEmergencyShutdown,
  });

  return {
    inputs,
    reactorTempC,
    operatingScenario,
    isEmergencyShutdown,
    isFlowRunning,
    hasAnyBoschParam,
  };
}

export function isDefaultBoschUrlState(state: BoschUrlStateSnapshot): boolean {
  return (
    Math.round(state.inputs.annualCo2Tonnes) === DEFAULT_SIMULATOR_INPUTS.annualCo2Tonnes &&
    state.inputs.presetId === DEFAULT_SIMULATOR_INPUTS.presetId &&
    state.inputs.reactorMode === DEFAULT_SIMULATOR_INPUTS.reactorMode &&
    state.inputs.gridPresetId === DEFAULT_SIMULATOR_INPUTS.gridPresetId &&
    Math.round(state.inputs.electricityPriceEurPerMwh) ===
      DEFAULT_SIMULATOR_INPUTS.electricityPriceEurPerMwh &&
    Math.round(state.reactorTempC) === DEFAULT_REACTOR_TEMP_C &&
    !state.isEmergencyShutdown
  );
}

export function serializeBoschUrlParams(
  state: BoschUrlStateSnapshot,
  options?: { includeDefaults?: boolean },
): URLSearchParams {
  const params = new URLSearchParams();
  if (!options?.includeDefaults && isDefaultBoschUrlState(state)) {
    return params;
  }

  params.set('co2', String(Math.round(state.inputs.annualCo2Tonnes)));
  params.set('temp', String(Math.round(state.reactorTempC)));
  params.set('mode', state.inputs.reactorMode === 's-bosch' ? 'sbosch' : 'bosch');
  params.set('preset', state.inputs.presetId);

  if (state.operatingScenario !== 'optimal') {
    params.set('state', state.operatingScenario);
  }

  if (state.inputs.gridPresetId !== DEFAULT_SIMULATOR_INPUTS.gridPresetId) {
    params.set('grid', state.inputs.gridPresetId);
  }

  const expectedGridDefaultPrice =
    state.inputs.gridPresetId === 'custom'
      ? DEFAULT_SIMULATOR_INPUTS.electricityPriceEurPerMwh
      : GRID_MIX_PRESETS[state.inputs.gridPresetId].defaultPriceEurPerMwh;

  if (Math.round(state.inputs.electricityPriceEurPerMwh) !== expectedGridDefaultPrice) {
    params.set('price', String(Math.round(state.inputs.electricityPriceEurPerMwh)));
  }

  return params;
}

export function stripBoschUrlParams(search: string): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  for (const key of BOSCH_URL_PARAM_KEYS) {
    params.delete(key);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function mergeBoschUrlSearch(
  existingSearch: string,
  state: BoschUrlStateSnapshot,
  options?: { includeDefaults?: boolean },
): string {
  const baseParams = new URLSearchParams(
    existingSearch.startsWith('?') ? existingSearch.slice(1) : existingSearch,
  );
  for (const key of BOSCH_URL_PARAM_KEYS) {
    baseParams.delete(key);
  }
  baseParams.delete('tab');

  const boschParams = serializeBoschUrlParams(state, options);
  for (const [k, v] of boschParams.entries()) {
    baseParams.set(k, v);
  }

  const qs = baseParams.toString();
  return qs ? `?${qs}` : '';
}

export function buildShareableBoschUrl(
  pathname: string,
  state: BoschUrlStateSnapshot,
  existingSearch = '',
  origin = '',
): string {
  const normalized = pathname.trim();
  const targetPath = !normalized || normalized === '/' ? '/bosch' : normalized;
  const query = mergeBoschUrlSearch(existingSearch, state, { includeDefaults: true });
  if (origin && origin !== 'null') {
    return `${origin}${targetPath}${query}`;
  }
  return `${targetPath}${query}`;
}
