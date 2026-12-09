import type { LindeModuleId } from '../../domain/lindePlantModel';

export const LINDE_THERMO_MIN_C = -196;
export const LINDE_THERMO_MAX_C = 120;

export interface LindeThermographyStop {
  readonly tempC: number;
  readonly rgb: readonly [number, number, number];
  readonly hex: string;
}

export const LINDE_THERMO_STOPS: readonly LindeThermographyStop[] = [
  { tempC: -196, rgb: [30, 58, 138], hex: '#1e3a8a' },
  { tempC: -140, rgb: [2, 132, 199], hex: '#0284c7' },
  { tempC: -50, rgb: [6, 182, 212], hex: '#06b6d4' },
  { tempC: 20, rgb: [34, 197, 94], hex: '#22c55e' },
  { tempC: 75, rgb: [245, 158, 11], hex: '#f59e0b' },
  { tempC: 120, rgb: [239, 68, 68], hex: '#ef4444' },
];

export const LINDE_THERMO_GRADIENT_CSS =
  'linear-gradient(90deg, #1e3a8a 0%, #0284c7 18%, #06b6d4 46%, #22c55e 68%, #f59e0b 86%, #ef4444 100%)';

function toHexByte(channel: number): string {
  return Math.min(255, Math.max(0, Math.round(channel)))
    .toString(16)
    .padStart(2, '0');
}

export function lindeTempToThermalHex(tempC: number): string {
  const clamped = Number.isFinite(tempC)
    ? Math.min(LINDE_THERMO_MAX_C, Math.max(LINDE_THERMO_MIN_C, tempC))
    : 20;

  for (let i = 0; i < LINDE_THERMO_STOPS.length - 1; i += 1) {
    const low = LINDE_THERMO_STOPS[i];
    const high = LINDE_THERMO_STOPS[i + 1];
    if (clamped <= high.tempC) {
      const span = high.tempC - low.tempC;
      const t = span > 0 ? (clamped - low.tempC) / span : 0;
      const r = low.rgb[0] + (high.rgb[0] - low.rgb[0]) * t;
      const g = low.rgb[1] + (high.rgb[1] - low.rgb[1]) * t;
      const b = low.rgb[2] + (high.rgb[2] - low.rgb[2]) * t;
      return `#${toHexByte(r)}${toHexByte(g)}${toHexByte(b)}`;
    }
  }

  return LINDE_THERMO_STOPS[LINDE_THERMO_STOPS.length - 1].hex;
}

export function resolveLindeCompressorTempC(
  highPressureBar: number,
  isBlowdown: boolean,
): number {
  if (isBlowdown) return 35;
  const p = Number.isFinite(highPressureBar)
    ? Math.min(250, Math.max(50, highPressureBar))
    : 200;
  return Math.round(95 + (p - 50) * 0.125); // 200 bar -> ~114 °C, 250 bar -> 120 °C
}

export function resolveLindeModuleTempC(
  moduleId: LindeModuleId,
  highPressureBar: number,
  precoolTempC: number,
  isBlowdown: boolean,
): number {
  const compTemp = resolveLindeCompressorTempC(highPressureBar, isBlowdown);
  const safePrecool = Number.isFinite(precoolTempC)
    ? Math.min(35, Math.max(-50, precoolTempC))
    : -30;

  switch (moduleId) {
    case 'air-intake':
      return 20;
    case 'compressor':
      return compTemp;
    case 'molsieb':
      return isBlowdown ? 25 : safePrecool;
    case 'heat-exchanger':
      return isBlowdown ? -90 : -165;
    case 'jt-valve':
      return isBlowdown ? -80 : -194;
    case 'rectification-tanks':
      return -195;
  }
}

export function resolveLindePipeTempC(
  pipeId: string,
  highPressureBar: number,
  precoolTempC: number,
  isBlowdown: boolean,
): number {
  const compTemp = resolveLindeCompressorTempC(highPressureBar, isBlowdown);
  const safePrecool = Number.isFinite(precoolTempC)
    ? Math.min(35, Math.max(-50, precoolTempC))
    : -30;

  switch (pipeId) {
    case 'pipe-ambient-air':
      return 20;
    case 'pipe-compressed-hp':
      return compTemp;
    case 'pipe-purified-hp':
      return isBlowdown ? 22 : safePrecool;
    case 'pipe-cold-hp-to-jt':
      return isBlowdown ? -60 : -172;
    case 'pipe-jt-to-coldbox':
      return isBlowdown ? -60 : -194;
    case 'pipe-cold-return-gas':
      return isBlowdown ? -40 : -150;
    case 'pipe-lox-out':
      return -183;
    case 'pipe-lin-out':
      return -196;
    default:
      return 20;
  }
}

export function resolveLindeThermalEmissiveIntensity(tempC: number): number {
  const safe = Number.isFinite(tempC) ? tempC : 20;
  if (safe < -80) {
    return 0.25 + (Math.abs(safe + 80) / 116) * 0.25; // Deep cold cryogenics glow cleanly
  }
  const hotNorm = Math.min(1, Math.max(0, (safe - 20) / 100));
  return 0.14 + hotNorm * 0.48;
}
