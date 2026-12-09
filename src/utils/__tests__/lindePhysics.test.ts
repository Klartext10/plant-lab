import { describe, expect, it } from 'vitest';
import {
  AIR_JT_INVERSION_TEMP_1BAR_C,
  AIR_MASS_FRACTIONS,
  AIR_VOLUME_FRACTIONS_PCT,
  DEFAULT_LINDE_INPUTS,
  LINDE_BOILING_POINTS_C,
  LINDE_BOILING_STAGES,
  buildInversionCurve,
  buildPrecoolYieldCurve,
  buildPressureYieldCurve,
  computeInversionPressureBar,
  computeJtCoefficientKPerBar,
  computeJtDeltaTK,
  deriveLindeOperatingScenario,
  resolveLindeScenarioTransition,
  simulateLindePlant,
} from '../lindePhysics';

describe('lindePhysics: Mass Balance, Joule-Thomson Thermodynamics & Process Modes', () => {
  it('enforces exact 1,000 kg dry-air mass composition and strict annual conservation', () => {
    expect(AIR_VOLUME_FRACTIONS_PCT).toEqual({ n2: 78.1, o2: 20.9, ar: 0.93 });
    expect(AIR_MASS_FRACTIONS.n2 * 1000).toBeCloseTo(755.6, 5);
    expect(AIR_MASS_FRACTIONS.o2 * 1000).toBeCloseTo(231.6, 5);
    expect(AIR_MASS_FRACTIONS.ar * 1000).toBeCloseTo(12.8, 5);

    const out = simulateLindePlant(DEFAULT_LINDE_INPUTS);
    expect(out.perTonneAirKg.airInKg).toBe(1000);
    expect(out.perTonneAirKg.n2Kg).toBe(755.6);
    expect(out.perTonneAirKg.o2Kg).toBe(231.6);
    expect(out.perTonneAirKg.arKg).toBe(12.8);
    expect(out.perTonneAirKg.n2Kg + out.perTonneAirKg.o2Kg + out.perTonneAirKg.arKg).toBe(1000);
    expect(out.perTonneAirKg.deltaKg).toBe(0);

    expect(Math.abs(out.annual.massConservationDeltaTonnes)).toBeLessThan(1e-9);
    expect(
      out.annual.totalLiquidProductTonnesYr + out.annual.returnGasTonnesYr,
    ).toBeCloseTo(out.annual.airFeedTonnesYr, 9);
    expect(Math.abs(out.annual.productSumDeltaTonnes)).toBeLessThan(1e-9);
  });

  it('reproduces calibrated Simple Linde benchmarks (200 bar, 20 °C -> ~7–9 % yield, ~1.25–1.40 kWh/kg)', () => {
    const simpleOut = simulateLindePlant({
      presetId: 'custom',
      mode: 'simple-linde',
      annualAirTonnes: 100000,
      highPressureBar: 200,
      precoolTempC: 20,
    });

    expect(simpleOut.thermodynamics.liquidYieldPct).toBeGreaterThanOrEqual(7);
    expect(simpleOut.thermodynamics.liquidYieldPct).toBeLessThanOrEqual(9);
    expect(simpleOut.energy.specificEnergyKwhPerKgProduct).toBeGreaterThanOrEqual(1.25);
    expect(simpleOut.energy.specificEnergyKwhPerKgProduct).toBeLessThanOrEqual(1.4);
    expect(simpleOut.annual.liquidAirTonnesYr).toBeCloseTo(
      simpleOut.annual.totalLiquidProductTonnesYr,
      6,
    );
    expect(simpleOut.annual.loxTonnesYr).toBe(0);
    expect(simpleOut.annual.linTonnesYr).toBe(0);
  });

  it('reproduces calibrated Double Linde benchmarks (200 bar, -30 °C -> ~0.55–0.70 kWh/kg) and boiling points', () => {
    const doubleOut = simulateLindePlant(DEFAULT_LINDE_INPUTS);

    expect(doubleOut.thermodynamics.mediumPressureBar).toBeCloseTo(45, 5);
    expect(doubleOut.energy.specificEnergyKwhPerKgProduct).toBeGreaterThanOrEqual(0.55);
    expect(doubleOut.energy.specificEnergyKwhPerKgProduct).toBeLessThanOrEqual(0.7);
    expect(
      doubleOut.annual.loxTonnesYr + doubleOut.annual.linTonnesYr + doubleOut.annual.arTonnesYr,
    ).toBeCloseTo(doubleOut.annual.totalLiquidProductTonnesYr, 9);

    expect(LINDE_BOILING_POINTS_C.n2).toBe(-195.8);
    expect(LINDE_BOILING_POINTS_C.ar).toBe(-185.8);
    expect(LINDE_BOILING_POINTS_C.o2).toBe(-183.0);
    expect(LINDE_BOILING_STAGES.map((s) => s.id)).toEqual(['n2', 'ar', 'o2']);
  });

  it('models Joule-Thomson inversion (~330 °C), μ_JT ≈ 0.25 K/bar at 20 °C, and monotonic yield sensitivity', () => {
    expect(AIR_JT_INVERSION_TEMP_1BAR_C).toBe(330);
    const muAmbient = computeJtCoefficientKPerBar(20, 1);
    const muPrecooled = computeJtCoefficientKPerBar(-30, 1);
    const muAboveInversion = computeJtCoefficientKPerBar(360, 10);

    expect(muAmbient).toBeCloseTo(0.25, 2);
    expect(muPrecooled).toBeGreaterThan(muAmbient);
    expect(computeInversionPressureBar(330)).toBe(0);
    expect(muAboveInversion).toBeLessThan(0);

    const dt60 = computeJtDeltaTK(-30, 60, 1);
    const dt200 = computeJtDeltaTK(-30, 200, 1);
    expect(dt200).toBeGreaterThan(dt60);

    const pCurve = buildPressureYieldCurve(-30, 'double-linde', 25);
    expect(pCurve.length).toBeGreaterThan(5);
    for (let i = 1; i < pCurve.length; i++) {
      expect(pCurve[i].liquidYieldPct).toBeGreaterThan(pCurve[i - 1].liquidYieldPct);
    }

    const tCurve = buildPrecoolYieldCurve(200, 'double-linde', 10);
    for (let i = 1; i < tCurve.length; i++) {
      expect(tCurve[i].liquidYieldPct).toBeLessThan(tCurve[i - 1].liquidYieldPct);
    }

    const invCurve = buildInversionCurve();
    expect(invCurve[0].tempC).toBe(-168);
    expect(invCurve[invCurve.length - 1].tempC).toBe(330);
  });

  it('derives and resolves all 4 operating and fault scenarios deterministically', () => {
    expect(
      deriveLindeOperatingScenario({ highPressureBar: 200, isMolsiebIcing: false, isBlowdown: false }),
    ).toBe('optimal');
    expect(
      deriveLindeOperatingScenario({ highPressureBar: 60, isMolsiebIcing: false, isBlowdown: false }),
    ).toBe('low-pressure');
    expect(
      deriveLindeOperatingScenario({ highPressureBar: 200, isMolsiebIcing: true, isBlowdown: false }),
    ).toBe('molsieb-icing');
    expect(
      deriveLindeOperatingScenario({ highPressureBar: 200, isMolsiebIcing: true, isBlowdown: true }),
    ).toBe('blowdown');

    const optimal = resolveLindeScenarioTransition('optimal', {
      highPressureBar: 60,
      precoolTempC: 20,
      mode: 'simple-linde',
    });
    expect(optimal).toEqual({
      operatingScenario: 'optimal',
      highPressureBar: 200,
      precoolTempC: -30,
      mode: 'double-linde',
      isMolsiebIcing: false,
      isBlowdown: false,
      isFlowRunning: true,
    });

    const blowdown = resolveLindeScenarioTransition('blowdown', {
      highPressureBar: 200,
      precoolTempC: -30,
      mode: 'double-linde',
    });
    expect(blowdown.isBlowdown).toBe(true);
    expect(blowdown.isFlowRunning).toBe(false);
  });
});
