import { describe, expect, it } from 'vitest';
import { de } from '../../i18n/de';
import { en } from '../../i18n/en';
import {
  formatCurrencyEurPerMwh,
  formatCurrencyEurPerTCo2,
  formatEnergyMwhYr,
  formatEnthalpyKjMol,
  formatMassKg,
  formatMassTonnesYr,
  formatNumber,
  formatSpecificEnergyKwhKg,
  formatTemperatureC,
} from '../../i18n/formatters';

function collectLeafStrings(node: unknown, prefix = ''): Array<{ path: string; value: string }> {
  if (typeof node === 'string') {
    return [{ path: prefix, value: node }];
  }
  if (Array.isArray(node)) {
    return node.flatMap((item, idx) => collectLeafStrings(item, `${prefix}[${idx}]`));
  }
  if (node !== null && typeof node === 'object') {
    return Object.keys(node)
      .sort()
      .flatMap((key) =>
        collectLeafStrings(
          (node as Record<string, unknown>)[key],
          prefix ? `${prefix}.${key}` : key,
        ),
      );
  }
  return [];
}

function assertStructuralParity(deNode: unknown, enNode: unknown, path = 'root'): void {
  expect(typeof deNode, `type mismatch at ${path}`).toBe(typeof enNode);
  if (Array.isArray(deNode)) {
    expect(Array.isArray(enNode), `array mismatch at ${path}`).toBe(true);
    const enArr = enNode as unknown[];
    expect(deNode.length, `array length mismatch at ${path}`).toBe(enArr.length);
    for (let i = 0; i < deNode.length; i++) {
      assertStructuralParity(deNode[i], enArr[i], `${path}[${i}]`);
    }
    return;
  }
  if (deNode !== null && typeof deNode === 'object') {
    const deKeys = Object.keys(deNode).sort();
    const enKeys = Object.keys(enNode as Record<string, unknown>).sort();
    expect(deKeys, `key mismatch at ${path}`).toEqual(enKeys);
    for (const key of deKeys) {
      assertStructuralParity(
        (deNode as Record<string, unknown>)[key],
        (enNode as Record<string, unknown>)[key],
        `${path}.${key}`,
      );
    }
  }
}

describe('i18n parity, chemical typography & locale formatters', () => {
  it('maintains 100% structural key and array parity between DE and EN', () => {
    assertStructuralParity(de, en);
  });

  it('contains zero empty strings and zero plaintext CO2/H2/H2O typos across DE and EN', () => {
    const asciiFormulaRe = /\b(CO2|H2O|H2S|H2|CH4|SO2|O2|Fe3C)\b/;
    const asciiDeltaRe = /ΔH°298/;

    for (const [locale, dict] of [
      ['de', de],
      ['en', en],
    ] as const) {
      const leaves = collectLeafStrings(dict);
      expect(leaves.length).toBeGreaterThan(150);

      let joined = '';
      for (const { path, value } of leaves) {
        expect(value.trim().length, `empty translation at ${locale}.${path}`).toBeGreaterThan(0);
        expect(
          asciiFormulaRe.test(value),
          `plaintext formula typo in ${locale}.${path}: "${value}"`,
        ).toBe(false);
        expect(
          asciiDeltaRe.test(value),
          `plaintext ΔH°298 typo in ${locale}.${path}: "${value}"`,
        ).toBe(false);
        joined += ` ${value}`;
      }

      expect(joined).toContain('CO₂');
      expect(joined).toContain('H₂');
      expect(joined).toContain('H₂O');
      expect(joined).toContain('ΔH°₂₉₈');
    }
  });

  it('formats numbers, units, enthalpies, and negative zero deterministically per locale', () => {
    expect(formatMassKg(1000, 'de')).toBe('1.000,0 kg');
    expect(formatMassKg(1000, 'en')).toBe('1,000.0 kg');
    expect(formatMassTonnesYr(15000, 'de')).toBe('15.000 t/a');
    expect(formatMassTonnesYr(15000, 'en')).toBe('15,000 t/a');
    expect(formatEnergyMwhYr(72300, 'de')).toBe('72.300 MWh/a');
    expect(formatEnergyMwhYr(72300, 'en')).toBe('72,300 MWh/a');
    expect(formatSpecificEnergyKwhKg(52.5, 'de')).toBe('52,5 kWh/kg');
    expect(formatSpecificEnergyKwhKg(52.5, 'en')).toBe('52.5 kWh/kg');
    expect(formatCurrencyEurPerTCo2(82, 'de')).toBe('82 €/t CO₂');
    expect(formatCurrencyEurPerMwh(45, 'en')).toBe('45 €/MWh');
    expect(formatTemperatureC(600, 'de')).toBe('600 °C');
    expect(formatEnthalpyKjMol(-90.1, 'de')).toBe('-90,1 kJ/mol');
    expect(formatEnthalpyKjMol(-90.1, 'en')).toBe('-90.1 kJ/mol');
    expect(formatEnthalpyKjMol(41.2, 'de', 1, true)).toBe('+41,2 kJ/mol');
    expect(formatNumber(-0.001, 'de', 1)).toBe('0,0');
  });
});
