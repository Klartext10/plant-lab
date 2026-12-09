import type { PlantModuleId, StreamId } from '../../domain/types';

export const THERMOGRAPHY_MIN_C = 30;
export const THERMOGRAPHY_MAX_C = 850;

export interface ThermographyStop {
  readonly tempC: number;
  readonly rgb: readonly [number, number, number];
  readonly hex: string;
}

export const THERMOGRAPHY_STOPS: readonly ThermographyStop[] = [
  { tempC: 30, rgb: [29, 78, 216], hex: '#1d4ed8' },
  { tempC: 120, rgb: [6, 182, 212], hex: '#06b6d4' },
  { tempC: 280, rgb: [34, 197, 94], hex: '#22c55e' },
  { tempC: 460, rgb: [234, 179, 8], hex: '#eab308' },
  { tempC: 640, rgb: [249, 115, 22], hex: '#f97316' },
  { tempC: 850, rgb: [239, 68, 68], hex: '#ef4444' },
];

export const THERMOGRAPHY_GRADIENT_CSS =
  'linear-gradient(90deg, #1d4ed8 0%, #06b6d4 14%, #22c55e 33%, #eab308 55%, #f97316 76%, #ef4444 100%)';

function clampReactorTemp(tempC: number): number {
  if (!Number.isFinite(tempC)) return 580;
  return Math.min(850, Math.max(350, Math.round(tempC)));
}

function toHexByte(channel: number): string {
  return Math.min(255, Math.max(0, Math.round(channel)))
    .toString(16)
    .padStart(2, '0');
}

export function temperatureToThermalHex(tempC: number): string {
  const clamped = Number.isFinite(tempC)
    ? Math.min(THERMOGRAPHY_MAX_C, Math.max(THERMOGRAPHY_MIN_C, tempC))
    : THERMOGRAPHY_MIN_C;

  for (let i = 0; i < THERMOGRAPHY_STOPS.length - 1; i += 1) {
    const low = THERMOGRAPHY_STOPS[i];
    const high = THERMOGRAPHY_STOPS[i + 1];
    if (clamped <= high.tempC) {
      const span = high.tempC - low.tempC;
      const t = span > 0 ? (clamped - low.tempC) / span : 0;
      const r = low.rgb[0] + (high.rgb[0] - low.rgb[0]) * t;
      const g = low.rgb[1] + (high.rgb[1] - low.rgb[1]) * t;
      const b = low.rgb[2] + (high.rgb[2] - low.rgb[2]) * t;
      return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
    }
  }

  return THERMOGRAPHY_STOPS[THERMOGRAPHY_STOPS.length - 1].hex;
}

export function resolveModuleTempC(moduleId: PlantModuleId, reactorTempC: number): number {
  const clampedReactor = clampReactorTemp(reactorTempC);
  switch (moduleId) {
    case 'flue-gas-treatment':
      return 110;
    case 'co2-capture':
      return 120;
    case 'electrolyzer-water-loop':
      return 70;
    case 'bosch-reactor':
      return clampedReactor;
    case 'heat-exchanger-condenser':
      return Math.round(95 + (clampedReactor - 350) * 0.42);
    case 'carbon-discharge':
      return 45;
  }
}

export function resolvePipeTempC(
  pipeId: string,
  streamId: StreamId,
  reactorTempC: number,
): number {
  const clampedReactor = clampReactorTemp(reactorTempC);
  switch (pipeId) {
    case 'pipe-h2o-return':
    case 'pipe-sbosch-ko-drain':
      return 40;
    case 'pipe-co2-pure':
      return 60;
    case 'pipe-green-h2':
      return 75;
    case 'pipe-flue-gas':
      return 125;
    case 'pipe-solid-carbon':
      return Math.round(90 + (clampedReactor - 350) * 0.16);
    case 'pipe-waste-heat':
      return Math.round(165 + (clampedReactor - 350) * 0.22);
    case 'pipe-reactor-to-condenser':
      return Math.round(clampedReactor * 0.78);
    case 'pipe-syngas-recycle':
      return Math.round(clampedReactor * 0.84);
    case 'pipe-sbosch-rwgs-to-ko':
      return Math.min(850, Math.round(Math.max(clampedReactor, 760)));
    case 'pipe-sbosch-ko-to-cfr':
      return Math.round(clampedReactor * 0.68);
  }

  switch (streamId) {
    case 'h2o_recycle':
      return 45;
    case 'green_h2':
      return 75;
    case 'co2_pure':
      return 60;
    case 'flue_gas':
      return 120;
    case 'solid_carbon':
      return 110;
    case 'waste_heat':
      return 210;
    case 'syngas':
      return Math.round(clampedReactor * 0.8);
  }
}

export function resolveThermographyEmissiveIntensity(tempC: number): number {
  const safeTemp = Number.isFinite(tempC) ? tempC : THERMOGRAPHY_MIN_C;
  const norm = Math.min(
    1,
    Math.max(0, (safeTemp - THERMOGRAPHY_MIN_C) / (THERMOGRAPHY_MAX_C - THERMOGRAPHY_MIN_C)),
  );
  return 0.12 + norm * 0.48;
}
