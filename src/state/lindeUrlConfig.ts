import {
  DEFAULT_LINDE_INPUTS,
  LINDE_AIR_MAX,
  LINDE_AIR_MIN,
  LINDE_INDUSTRY_PRESETS,
  LINDE_PRECOOL_MAX,
  LINDE_PRECOOL_MIN,
  LINDE_PRESSURE_MAX,
  LINDE_PRESSURE_MIN,
  deriveLindeOperatingScenario,
  isLindeOperatingScenarioId,
  resolveLindeScenarioTransition,
  type LindeIndustryPresetId,
  type LindeOperatingScenarioId,
  type LindeSimulatorInputs,
} from '../utils/lindePhysics';

export const LINDE_URL_PARAM_KEYS = ['air', 'p', 'precool', 'mode', 'preset', 'state'] as const;

export interface LindeUrlStateSnapshot {
  inputs: LindeSimulatorInputs;
  operatingScenario: LindeOperatingScenarioId;
  isMolsiebIcing: boolean;
  isBlowdown: boolean;
  isFlowRunning: boolean;
}

export interface ParsedLindeUrlResult extends LindeUrlStateSnapshot {
  hasAnyLindeParam: boolean;
}

const VALID_LINDE_PRESET_IDS: ReadonlySet<LindeIndustryPresetId> = new Set([
  'steel-oxyfuel',
  'hospital-o2',
  'chemical-n2',
  'semiconductor-n2',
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

export function clampLindeAirTonnes(airTonnes: number): number {
  if (!Number.isFinite(airTonnes)) return DEFAULT_LINDE_INPUTS.annualAirTonnes;
  return clampAndRound(airTonnes, LINDE_AIR_MIN, LINDE_AIR_MAX);
}

export function clampLindePressureBar(pressureBar: number): number {
  if (!Number.isFinite(pressureBar)) return DEFAULT_LINDE_INPUTS.highPressureBar;
  return clampAndRound(pressureBar, LINDE_PRESSURE_MIN, LINDE_PRESSURE_MAX);
}

export function clampLindePrecoolTempC(precoolTempC: number): number {
  if (!Number.isFinite(precoolTempC)) return DEFAULT_LINDE_INPUTS.precoolTempC;
  return clampAndRound(precoolTempC, LINDE_PRECOOL_MIN, LINDE_PRECOOL_MAX);
}

export function parseLindeUrlParams(search: string): ParsedLindeUrlResult {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(cleanSearch);
  const hasAnyLindeParam = LINDE_URL_PARAM_KEYS.some((key) => params.has(key));

  const inputs: LindeSimulatorInputs = { ...DEFAULT_LINDE_INPUTS };
  let isMolsiebIcing = false;
  let isBlowdown = false;
  let isFlowRunning = true;

  // 1. Preset
  const rawPreset = params.get('preset')?.trim().toLowerCase();
  if (rawPreset && VALID_LINDE_PRESET_IDS.has(rawPreset as LindeIndustryPresetId)) {
    const presetId = rawPreset as LindeIndustryPresetId;
    if (presetId === 'custom') {
      inputs.presetId = 'custom';
    } else {
      const preset = LINDE_INDUSTRY_PRESETS[presetId];
      inputs.presetId = presetId;
      inputs.annualAirTonnes = preset.defaultAnnualAirTonnes;
      inputs.highPressureBar = preset.defaultHighPressureBar;
      inputs.precoolTempC = preset.defaultPrecoolTempC;
      inputs.mode = preset.recommendedMode;
    }
  }

  // 2. Process mode
  const rawMode = params.get('mode')?.trim().toLowerCase();
  let hasValidMode = false;
  if (rawMode === 'simple-linde' || rawMode === 'simple') {
    inputs.mode = 'simple-linde';
    hasValidMode = true;
  } else if (rawMode === 'double-linde' || rawMode === 'double') {
    inputs.mode = 'double-linde';
    hasValidMode = true;
  }

  // 3. Annual air feed (t/a)
  const parsedAir = parseStrictFiniteNumber(params.get('air'));
  if (parsedAir !== null) {
    const clampedAir = clampLindeAirTonnes(parsedAir);
    inputs.annualAirTonnes = clampedAir;
    if (
      inputs.presetId !== 'custom' &&
      clampedAir !== LINDE_INDUSTRY_PRESETS[inputs.presetId].defaultAnnualAirTonnes
    ) {
      inputs.presetId = 'custom';
    }
  }

  // 4. High pressure (bar)
  const parsedPressure = parseStrictFiniteNumber(params.get('p'));
  let hasValidPressure = false;
  if (parsedPressure !== null) {
    const clampedP = clampLindePressureBar(parsedPressure);
    inputs.highPressureBar = clampedP;
    hasValidPressure = true;
    if (
      inputs.presetId !== 'custom' &&
      clampedP !== LINDE_INDUSTRY_PRESETS[inputs.presetId].defaultHighPressureBar
    ) {
      inputs.presetId = 'custom';
    }
  }

  // 5. Precooling temperature (°C)
  const parsedPrecool = parseStrictFiniteNumber(params.get('precool'));
  let hasValidPrecool = false;
  if (parsedPrecool !== null) {
    const clampedPrecool = clampLindePrecoolTempC(parsedPrecool);
    inputs.precoolTempC = clampedPrecool;
    hasValidPrecool = true;
    if (
      inputs.presetId !== 'custom' &&
      clampedPrecool !== LINDE_INDUSTRY_PRESETS[inputs.presetId].defaultPrecoolTempC
    ) {
      inputs.presetId = 'custom';
    }
  }

  // 6. Operating scenario state
  const rawState = params.get('state')?.trim().toLowerCase();
  if (isLindeOperatingScenarioId(rawState)) {
    const transition = resolveLindeScenarioTransition(rawState, {
      highPressureBar: inputs.highPressureBar,
      precoolTempC: inputs.precoolTempC,
      mode: inputs.mode,
    });
    if (rawState === 'blowdown') {
      isBlowdown = true;
      isFlowRunning = false;
    } else if (rawState === 'molsieb-icing') {
      isMolsiebIcing = true;
      isFlowRunning = true;
    } else if (rawState === 'low-pressure') {
      if (!hasValidPressure) {
        inputs.highPressureBar = transition.highPressureBar;
      }
    } else if (rawState === 'optimal') {
      if (!hasValidPressure) inputs.highPressureBar = transition.highPressureBar;
      if (!hasValidPrecool) inputs.precoolTempC = transition.precoolTempC;
      if (!hasValidMode) inputs.mode = transition.mode;
    }
  }

  const operatingScenario = deriveLindeOperatingScenario({
    highPressureBar: inputs.highPressureBar,
    isMolsiebIcing,
    isBlowdown,
  });

  return {
    inputs,
    operatingScenario,
    isMolsiebIcing,
    isBlowdown,
    isFlowRunning,
    hasAnyLindeParam,
  };
}

export function isDefaultLindeUrlState(state: LindeUrlStateSnapshot): boolean {
  return (
    Math.round(state.inputs.annualAirTonnes) === DEFAULT_LINDE_INPUTS.annualAirTonnes &&
    Math.round(state.inputs.highPressureBar) === DEFAULT_LINDE_INPUTS.highPressureBar &&
    Math.round(state.inputs.precoolTempC) === DEFAULT_LINDE_INPUTS.precoolTempC &&
    state.inputs.mode === DEFAULT_LINDE_INPUTS.mode &&
    state.inputs.presetId === DEFAULT_LINDE_INPUTS.presetId &&
    !state.isMolsiebIcing &&
    !state.isBlowdown
  );
}

export function serializeLindeUrlParams(
  state: LindeUrlStateSnapshot,
  options?: { includeDefaults?: boolean },
): URLSearchParams {
  const params = new URLSearchParams();
  if (!options?.includeDefaults && isDefaultLindeUrlState(state)) {
    return params;
  }

  params.set('air', String(Math.round(state.inputs.annualAirTonnes)));
  params.set('p', String(Math.round(state.inputs.highPressureBar)));
  params.set('precool', String(Math.round(state.inputs.precoolTempC)));
  params.set('mode', state.inputs.mode);
  params.set('preset', state.inputs.presetId);

  if (state.operatingScenario !== 'optimal') {
    params.set('state', state.operatingScenario);
  }

  return params;
}

export function stripLindeUrlParams(search: string): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  for (const key of LINDE_URL_PARAM_KEYS) {
    params.delete(key);
  }
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function mergeLindeUrlSearch(
  existingSearch: string,
  state: LindeUrlStateSnapshot,
  options?: { includeDefaults?: boolean },
): string {
  const baseParams = new URLSearchParams(
    existingSearch.startsWith('?') ? existingSearch.slice(1) : existingSearch,
  );
  for (const key of LINDE_URL_PARAM_KEYS) {
    baseParams.delete(key);
  }
  baseParams.delete('tab');

  const lindeParams = serializeLindeUrlParams(state, options);
  for (const [k, v] of lindeParams.entries()) {
    baseParams.set(k, v);
  }

  const qs = baseParams.toString();
  return qs ? `?${qs}` : '';
}

export function buildShareableLindeUrl(
  pathname: string,
  state: LindeUrlStateSnapshot,
  existingSearch = '',
  origin = '',
): string {
  const normalized = pathname.trim();
  const targetPath = !normalized || normalized === '/' ? '/linde' : normalized;
  const query = mergeLindeUrlSearch(existingSearch, state, { includeDefaults: true });
  if (origin && origin !== 'null') {
    return `${origin}${targetPath}${query}`;
  }
  return `${targetPath}${query}`;
}
