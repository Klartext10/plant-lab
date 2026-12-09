import type { Language } from '../domain/types';

const formatterCache = new Map<string, Intl.NumberFormat>();

function getNumberFormatter(locale: string, minFrac: number, maxFrac: number): Intl.NumberFormat {
  const key = `${locale}:${minFrac}:${maxFrac}`;
  let cached = formatterCache.get(key);
  if (!cached) {
    cached = new Intl.NumberFormat(locale, {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    });
    formatterCache.set(key, cached);
  }
  return cached;
}

export function formatNumber(
  value: number,
  lang: Language,
  decimals = 1,
  minDecimals = decimals,
): string {
  if (!Number.isFinite(value)) return '—';
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  return getNumberFormatter(lang === 'de' ? 'de-DE' : 'en-US', minDecimals, decimals).format(
    safeValue,
  );
}

export function formatInteger(value: number, lang: Language): string {
  return formatNumber(value, lang, 0, 0);
}

export function formatMassKg(value: number, lang: Language, decimals = 1): string {
  return `${formatNumber(value, lang, decimals)} kg`;
}

export function formatMassTonnesYr(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} t/a`;
}

export function formatMassFlowKgH(value: number, lang: Language, decimals = 1): string {
  return `${formatNumber(value, lang, decimals)} kg/h`;
}

export function formatVolumeM3Yr(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} m³/a`;
}

export function formatEnergyMwh(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} MWh`;
}

export function formatEnergyMwhYr(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} MWh/a`;
}

export function formatSpecificEnergyKwhKg(value: number, lang: Language, decimals = 1): string {
  return `${formatNumber(value, lang, decimals)} kWh/kg`;
}

export function formatSpecificEnergyMwhT(value: number, lang: Language, decimals = 2): string {
  return `${formatNumber(value, lang, decimals)} MWh/t CO₂`;
}

export function formatPowerMw(value: number, lang: Language, decimals = 2): string {
  return `${formatNumber(value, lang, decimals)} MW`;
}

export function formatCurrencyEurPerTCo2(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} €/t CO₂`;
}

export function formatCurrencyEurPerMwh(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} €/MWh`;
}

export function formatCurrencyEurPerTC(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} €/t C`;
}

export function formatTemperatureC(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} °C`;
}

export function formatEnthalpyKjMol(
  value: number,
  lang: Language,
  decimals = 1,
  showPlusSign = false,
): string {
  const formatted = formatNumber(value, lang, decimals);
  const prefix = showPlusSign && value > 0 && !formatted.startsWith('-') ? '+' : '';
  return `${prefix}${formatted} kJ/mol`;
}

export function formatPercent(
  value: number,
  lang: Language,
  decimals = 1,
  showPlusSign = false,
): string {
  const formatted = formatNumber(value, lang, decimals);
  const prefix = showPlusSign && value > 0 && !formatted.startsWith('-') ? '+' : '';
  return lang === 'de' ? `${prefix}${formatted} %` : `${prefix}${formatted}%`;
}

export function formatGridIntensity(value: number, lang: Language, decimals = 0): string {
  return `${formatNumber(value, lang, decimals)} g CO₂e/kWh`;
}
