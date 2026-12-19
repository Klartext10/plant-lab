import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TUM_CARBON_INPUTS,
  TUM_CARBON_PRESETS,
  buildDesublimationYieldCurve,
  classifyCo2PhaseRegime,
  co2SublimationPressureBar,
  co2SublimationTempC,
  co2VaporPressureBar,
  simulateTumCarbonProcess,
} from '../tumCarbonPhysics';
import { buildTumCarbonTabPath, resolveRouteFromLocation } from '../../state/routing';

describe('TUM Carbon CO₂ Phase Physics, Mass Balance & Routing', () => {
  it('anchors CO₂ sublimation and vapor-liquid curves accurately at 1 atm, triple point, and critical point', () => {
    expect(co2SublimationPressureBar(-78.5)).toBeCloseTo(1.01325, 4);
    expect(co2SublimationTempC(1.01325)).toBeCloseTo(-78.5, 4);
    expect(co2SublimationPressureBar(-56.6)).toBeCloseTo(5.18, 4);
    expect(co2SublimationTempC(5.18)).toBeCloseTo(-56.6, 4);
    expect(co2VaporPressureBar(-56.6)).toBeCloseTo(5.18, 4);
    expect(co2VaporPressureBar(31.0)).toBeCloseTo(73.8, 4);

    const yieldCurve = buildDesublimationYieldCurve(1.5, 5);
    expect(yieldCurve[0].practicalYieldPct).toBeGreaterThan(80);
    expect(yieldCurve[yieldCurve.length - 1].practicalYieldPct).toBe(0);
  });

  it('classifies CO₂ phase regimes consistently across solid, gas, liquid, and supercritical zones', () => {
    expect(classifyCo2PhaseRegime(-95, 1.2)).toBe('solid-desublimation');
    expect(classifyCo2PhaseRegime(-65, 1.0)).toBe('gas-no-deposition');
    expect(classifyCo2PhaseRegime(-20, 25)).toBe('liquid-phase');
    expect(classifyCo2PhaseRegime(35, 80)).toBe('supercritical');
  });

  it('maintains strict mass conservation (|in - out| < 1e-9) across all presets and edge conditions', () => {
    for (const preset of TUM_CARBON_PRESETS) {
      const output = simulateTumCarbonProcess({
        ...DEFAULT_TUM_CARBON_INPUTS,
        ...preset.inputs,
        presetId: preset.id,
      });
      expect(output.massBalance.massConservationDeltaKgPerHr).toBeLessThan(1e-9);
      expect(output.cryo.phaseRegime).toBe('solid-desublimation');
      expect(output.massBalance.dryIceKgPerHr).toBeGreaterThan(0);
      expect(output.isReferenceSimulation).toBe(true);
      expect(output.provenance).toBe('reference-placeholder');
      expect(output.confirmedByTeam).toBe(false);
    }

    // Edge case 1: High humidity & gas-phase (0% dry ice deposition)
    const gasEdge = simulateTumCarbonProcess({
      ...DEFAULT_TUM_CARBON_INPUTS,
      ambientTempC: 35,
      relativeHumidityPct: 95,
      cryoTempC: -60,
      cryoPressureBar: 1.0,
    });
    expect(gasEdge.massBalance.massConservationDeltaKgPerHr).toBeLessThan(1e-9);
    expect(gasEdge.cryo.phaseRegime).toBe('gas-no-deposition');
    expect(gasEdge.cryo.dryIceYieldPct).toBe(0);
    expect(gasEdge.massBalance.dryIceKgPerHr).toBe(0);
    expect(gasEdge.energy.specificElecMwhPerTCo2Stored).toBeNull();
    expect(gasEdge.emissions.isNetCo2Negative).toBe(true);
  });

  it('flags net-CO₂-negative operation at high grid intensity vs. net sink on renewable power', () => {
    const cleanOutput = simulateTumCarbonProcess({
      ...DEFAULT_TUM_CARBON_INPUTS,
      gridIntensityGCo2PerKwh: 24,
    });
    expect(cleanOutput.emissions.isNetCo2Negative).toBe(false);
    expect(cleanOutput.emissions.netCo2RemovedTonnesYr).toBeGreaterThan(0);

    const dirtyOutput = simulateTumCarbonProcess({
      ...DEFAULT_TUM_CARBON_INPUTS,
      gridIntensityGCo2PerKwh: 850,
    });
    expect(dirtyOutput.emissions.isNetCo2Negative).toBe(true);
    expect(dirtyOutput.emissions.netCo2RemovedTonnesYr).toBeLessThanOrEqual(0);
  });

  it('resolves /tum-carbon/simulator and /tum-carbon/thermodynamics routes cleanly', () => {
    expect(buildTumCarbonTabPath('simulator')).toBe('/tum-carbon/simulator');
    expect(buildTumCarbonTabPath('thermodynamics')).toBe('/tum-carbon/thermodynamics');

    expect(resolveRouteFromLocation('/tum-carbon/simulator', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'simulator',
      tumCarbonTeam: null,
    });
    expect(resolveRouteFromLocation('/tum-carbon/thermodynamics', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'thermodynamics',
      tumCarbonTeam: null,
    });
  });
});
