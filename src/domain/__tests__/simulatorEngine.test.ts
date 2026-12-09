import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SIMULATOR_INPUTS,
  GRID_MIX_PRESETS,
  INDUSTRY_PRESETS,
  calculateBoschMassBalance,
  simulatePlant,
} from '../simulatorEngine';

describe('simulatorEngine — stoichiometry, energy, sizing, emissions & economics', () => {
  it('reproduces exact IUPAC 2021 stoichiometric mass balance per 1,000 kg CO₂', () => {
    const balance = calculateBoschMassBalance(1000);
    expect(balance.co2InKg).toBe(1000);
    expect(balance.h2InKg).toBeCloseTo(91.6176, 2);
    expect(balance.carbonOutKg).toBeCloseTo(272.9214, 2);
    expect(balance.h2oOutKg).toBeCloseTo(818.6962, 2);
    expect(balance.conservationDeltaKg).toBeLessThan(1e-9);
    expect(() => calculateBoschMassBalance(0)).toThrow(RangeError);
    expect(() => calculateBoschMassBalance(-50)).toThrow(RangeError);

    const out = simulatePlant(DEFAULT_SIMULATOR_INPUTS);
    expect(out.perTonneCo2Kg.co2In).toBe(1000);
    expect(out.perTonneCo2Kg.h2In).toBeCloseTo(91.6176, 2);
    expect(out.perTonneCo2Kg.cOut).toBeCloseTo(272.9214, 2);
    expect(out.perTonneCo2Kg.h2oOut).toBeCloseTo(818.6962, 2);

    const massDelta = Math.abs(
      out.perTonneCo2Kg.co2In +
        out.perTonneCo2Kg.h2In -
        (out.perTonneCo2Kg.cOut + out.perTonneCo2Kg.h2oOut),
    );
    expect(massDelta).toBeLessThan(1e-9);
  });

  it('conserves mass identically (|in - out| < 1e-9) across 500 to 50,000 t/a', () => {
    const scales = [500, 1500, 3500, 15000, 25000, 50000];
    for (const annualCo2Tonnes of scales) {
      const out = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, annualCo2Tonnes });
      expect(out.annual.massConservationDeltaTonnes).toBeLessThan(1e-9);
      expect(out.sizing.totalContainers40Ft).toBeGreaterThanOrEqual(3);
    }
  });

  it('computes electrolyzer energy (4.58–5.04 MWh/t CO₂), MW at 8000 h/yr, and monotonic containers', () => {
    for (const kwhPerKg of [50, 52.5, 55]) {
      const out = simulatePlant({
        ...DEFAULT_SIMULATOR_INPUTS,
        electrolyzerKwhPerKgH2: kwhPerKg,
      });
      const elecPerT = out.energy.electrolyzerMwhYr / out.annual.co2InputTonnes;
      expect(elecPerT).toBeGreaterThanOrEqual(4.58);
      expect(elecPerT).toBeLessThanOrEqual(5.05);
      expect(out.energy.electrolyzerMw).toBeCloseTo(out.energy.electrolyzerMwhYr / 8000, 10);
    }

    let prevContainers = 0;
    for (const annualCo2Tonnes of [500, 1500, 3500, 15000, 25000, 50000]) {
      const out = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, annualCo2Tonnes });
      expect(out.sizing.totalContainers40Ft).toBeGreaterThanOrEqual(prevContainers);
      prevContainers = out.sizing.totalContainers40Ft;
    }
  });

  it('scales bulk carbon volume inversely with density and exceeds skeletal true volume', () => {
    const out450 = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, bulkDensityKgM3: 450 });
    const out300 = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, bulkDensityKgM3: 300 });
    expect(out450.annual.carbonBulkVolumeM3Yr).toBeGreaterThan(out450.annual.carbonTrueVolumeM3Yr);
    expect(out300.annual.carbonBulkVolumeM3Yr / out450.annual.carbonBulkVolumeM3Yr).toBeCloseTo(
      450 / 300,
      9,
    );
  });

  it('identifies net-CO₂ positive sink vs. net-negative alert above grid break-even', () => {
    const windOut = simulatePlant({
      ...DEFAULT_SIMULATOR_INPUTS,
      gridIntensityGCo2PerKwh: GRID_MIX_PRESETS['wind-solar'].intensityGCo2PerKwh,
    });
    expect(windOut.emissions.netAbatementPct).toBeGreaterThan(70);
    expect(windOut.emissions.isNetCo2Negative).toBe(false);
    expect(windOut.economics.etsAvoidanceEurPerTCo2).toBeGreaterThan(0);

    for (const gridKey of ['de-grid', 'coal-heavy'] as const) {
      const fossilOut = simulatePlant({
        ...DEFAULT_SIMULATOR_INPUTS,
        gridPresetId: gridKey,
        gridIntensityGCo2PerKwh: GRID_MIX_PRESETS[gridKey].intensityGCo2PerKwh,
      });
      expect(fossilOut.emissions.netAbatementPct).toBeLessThan(0);
      expect(fossilOut.emissions.isNetCo2Negative).toBe(true);
      expect(fossilOut.economics.etsAvoidanceEurPerTCo2).toBe(0);
    }

    const zeroThermalSBosch = simulatePlant({
      ...DEFAULT_SIMULATOR_INPUTS,
      wasteHeatCoveragePct: 100,
      reactorMode: 's-bosch',
    });
    expect(zeroThermalSBosch.emissions.breakevenGridIntensityGPerKwh).toBeCloseTo(190.1, 0);

    const zeroThermalSingle = simulatePlant({
      ...DEFAULT_SIMULATOR_INPUTS,
      wasteHeatCoveragePct: 100,
      reactorMode: 'single-stage',
    });
    expect(zeroThermalSingle.emissions.breakevenGridIntensityGPerKwh).toBeCloseTo(184.8, 0);
  });

  it('supports all 4 industrial presets and lowers net corridor cost monotonically with ETS/C price', () => {
    for (const key of ['cement', 'steel', 'biogas', 'sme-chp'] as const) {
      const preset = INDUSTRY_PRESETS[key];
      const out = simulatePlant({
        ...DEFAULT_SIMULATOR_INPUTS,
        presetId: key,
        annualCo2Tonnes: preset.defaultAnnualCo2Tonnes,
        captureTech: preset.recommendedCaptureTech,
        wasteHeatCoveragePct: preset.defaultWasteHeatCoveragePct,
      });
      expect(out.annual.co2InputTonnes).toBe(preset.defaultAnnualCo2Tonnes);
      expect(out.annual.massConservationDeltaTonnes).toBeLessThan(1e-9);
    }

    const base = simulatePlant(DEFAULT_SIMULATOR_INPUTS);
    const higherEts = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, etsPriceEurPerTCo2: 130 });
    const higherCarbon = simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, carbonPriceEurPerTC: 500 });
    expect(higherEts.economics.netCostAfterCorridorEurPerTCo2).toBeLessThan(
      base.economics.netCostAfterCorridorEurPerTCo2,
    );
    expect(higherCarbon.economics.netCostAfterCorridorEurPerTCo2).toBeLessThan(
      base.economics.netCostAfterCorridorEurPerTCo2,
    );
  });

  it('throws RangeError on non-positive or NaN domain inputs', () => {
    expect(() =>
      simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, annualCo2Tonnes: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, annualCo2Tonnes: -100 }),
    ).toThrow(RangeError);
    expect(() =>
      simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, annualCo2Tonnes: Number.NaN }),
    ).toThrow(RangeError);
    expect(() =>
      simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, bulkDensityKgM3: 0 }),
    ).toThrow(RangeError);
    expect(() =>
      simulatePlant({ ...DEFAULT_SIMULATOR_INPUTS, electrolyzerKwhPerKgH2: -5 }),
    ).toThrow(RangeError);
  });
});
