import { describe, expect, it } from 'vitest';
import { COMPARISON_CRITERIA, COMPARISON_SCENARIOS } from '../comparisonData';
import { PLANT_MODULES, buildPlantTopology } from '../plantModel';
import { DEFAULT_SIMULATOR_INPUTS, simulatePlant } from '../simulatorEngine';
import {
  REACTION_METADATA,
  buildEquilibriumCurve,
  evaluateEquilibrium,
  evaluateThermoPoint,
} from '../thermodynamicsEngine';

describe('thermodynamicsEngine — CODATA, Hess law, crossovers & equilibrium solver', () => {
  it('reproduces CODATA 298.15 K standard reaction enthalpies', () => {
    const p25 = evaluateThermoPoint(25);
    expect(p25.reactions.bosch_overall.dH_kJmol).toBeCloseTo(-90.14, 1);
    expect(p25.reactions.bosch_liquid.dH_kJmol).toBeCloseTo(-178.15, 1);
    expect(p25.reactions.rwgs.dH_kJmol).toBeCloseTo(41.15, 1);
    expect(p25.reactions.co_hyd.dH_kJmol).toBeCloseTo(-131.3, 1);
    expect(p25.reactions.boudouard.dH_kJmol).toBeCloseTo(-172.45, 1);
    expect(p25.reactions.sabatier.dH_kJmol).toBeCloseTo(-165.01, 1);
    expect(REACTION_METADATA).toHaveLength(6);
  });

  it('satisfies exact Hess law across 350..850 °C for enthalpy and Gibbs free energy', () => {
    for (const tempC of [350, 450, 550, 650, 750, 850]) {
      const pt = evaluateThermoPoint(tempC);
      const dHResidual = Math.abs(
        pt.reactions.rwgs.dH_kJmol +
          pt.reactions.co_hyd.dH_kJmol -
          pt.reactions.bosch_overall.dH_kJmol,
      );
      const dHBoudResidual = Math.abs(
        2 * pt.reactions.rwgs.dH_kJmol +
          pt.reactions.boudouard.dH_kJmol -
          pt.reactions.bosch_overall.dH_kJmol,
      );
      const dGResidual = Math.abs(
        pt.reactions.rwgs.dG_kJmol +
          pt.reactions.co_hyd.dG_kJmol -
          pt.reactions.bosch_overall.dG_kJmol,
      );
      expect(dHResidual).toBeLessThan(1e-9);
      expect(dHBoudResidual).toBeLessThan(1e-9);
      expect(dGResidual).toBeLessThan(1e-9);
    }
  });

  it('exhibits exact ΔG° = 0 crossover temperatures (~589, 631, 674, 701, 823 °C)', () => {
    const checkCrossover = (
      rxn: 'sabatier' | 'bosch_overall' | 'co_hyd' | 'boudouard' | 'rwgs',
      expectedC: number,
      belowSign: -1 | 1,
    ) => {
      const below = evaluateThermoPoint(expectedC - 4).reactions[rxn].dG_kJmol;
      const above = evaluateThermoPoint(expectedC + 4).reactions[rxn].dG_kJmol;
      expect(Math.sign(below)).toBe(belowSign);
      expect(Math.sign(above)).toBe(-belowSign);
    };

    checkCrossover('sabatier', 589.3, -1);
    checkCrossover('bosch_overall', 630.9, -1);
    checkCrossover('co_hyd', 673.5, -1);
    checkCrossover('boudouard', 700.5, -1);
    checkCrossover('rwgs', 823.5, 1);
  });

  it('conserves carbon across equilibrium species and matches NIST/JANAF checkpoints', () => {
    for (const pressure of [1, 5] as const) {
      for (const mode of ['bosch-selective', 'full-cho', 's-bosch'] as const) {
        const curve = buildEquilibriumCurve(pressure, mode, 25);
        expect(curve.length).toBe(21);
        for (const pt of curve) {
          const sum = pt.cYieldPct + pt.coPct + pt.co2Pct + pt.ch4Pct;
          expect(sum).toBeCloseTo(100, 6);
        }
      }
    }

    // 1 bar bosch-selective checkpoints
    expect(evaluateEquilibrium(550, 1, 'bosch-selective').cYieldPct).toBeCloseTo(36.8, 0);
    expect(evaluateEquilibrium(639, 1, 'bosch-selective').cYieldPct).toBe(0);
    expect(evaluateEquilibrium(750, 1, 'bosch-selective').cYieldPct).toBe(0);

    // 5 bar bosch-selective checkpoints
    expect(evaluateEquilibrium(550, 5, 'bosch-selective').cYieldPct).toBeCloseTo(59.1, 0);
    expect(evaluateEquilibrium(718, 5, 'bosch-selective').cYieldPct).toBeLessThanOrEqual(2.5);
    expect(evaluateEquilibrium(725, 5, 'bosch-selective').cYieldPct).toBe(0);

    // s-Bosch at 550 °C, 1 bar improves solid carbon yield significantly
    const sBosch550 = evaluateEquilibrium(550, 1, 's-bosch');
    expect(sBosch550.cYieldPct).toBeCloseTo(57.5, 0);
    expect(sBosch550.stage1CoConversionPct).toBeCloseTo(65.46, 1);

    // full-cho produces more CH4 at 400 °C than 700 °C
    const full400 = evaluateEquilibrium(400, 1, 'full-cho');
    const full700 = evaluateEquilibrium(700, 1, 'full-cho');
    expect(full400.ch4Pct).toBeGreaterThan(full700.ch4Pct);

    // Kinetics increases monotonically with T; coking drops to 0 above deposition boundary
    let prevKin = 0;
    for (let tempC = 350; tempC <= 850; tempC += 50) {
      const res = evaluateThermoPoint(tempC, 1);
      expect(res.kineticsIndexPct).toBeGreaterThan(prevKin);
      prevKin = res.kineticsIndexPct;
    }
    expect(evaluateThermoPoint(750, 1).cokingRiskPct).toBe(0);
  });
});

describe('plantModel & comparisonData — topology, stream scaling & matrix contracts', () => {
  it('models 6 modules (U-100..U-600), 7 scaled streams, and single-stage vs s-Bosch shifts', () => {
    expect(PLANT_MODULES).toHaveLength(6);
    expect(PLANT_MODULES.map((m) => m.tag)).toEqual([
      'U-100',
      'U-200',
      'U-300',
      'U-400',
      'U-500',
      'U-600',
    ]);

    const inputsFullRecycle = { ...DEFAULT_SIMULATOR_INPUTS, waterRecoveryPct: 100 };
    const outSBosch = simulatePlant({ ...inputsFullRecycle, reactorMode: 's-bosch' });
    const outSingle = simulatePlant({ ...inputsFullRecycle, reactorMode: 'single-stage' });

    const topoSBosch = buildPlantTopology(
      { ...inputsFullRecycle, reactorMode: 's-bosch' },
      outSBosch,
    );
    const topoSingle = buildPlantTopology(
      { ...inputsFullRecycle, reactorMode: 'single-stage' },
      outSingle,
    );

    expect(topoSBosch.streams).toHaveLength(7);
    expect(topoSingle.streams).toHaveLength(7);

    const streamMap = (streams: typeof topoSBosch.streams) =>
      Object.fromEntries(streams.map((s) => [s.id, s]));

    const sB = streamMap(topoSBosch.streams);
    const s1 = streamMap(topoSingle.streams);

    expect(s1.syngas.massFlowKgPerHr!).toBeGreaterThan(sB.syngas.massFlowKgPerHr!);
    expect(sB.syngas.fromUnit).toBe('U-400A');
    expect(sB.syngas.toUnit).toBe('U-400B');
    expect(s1.syngas.fromUnit).toBe('U-500');
    expect(s1.syngas.toUnit).toBe('U-400');

    const massInKgH = sB.co2_pure.massFlowKgPerHr! + sB.green_h2.massFlowKgPerHr!;
    const massOutKgH = sB.solid_carbon.massFlowKgPerHr! + sB.h2o_recycle.massFlowKgPerHr!;
    expect(Math.abs(massInKgH - massOutKgH)).toBeLessThan(1e-9);
  });

  it('exposes 8 comparison criteria across all 4 categories and 4 decision scenarios', () => {
    expect(COMPARISON_CRITERIA).toHaveLength(8);
    const categories = new Set(COMPARISON_CRITERIA.map((c) => c.category));
    expect([...categories].sort()).toEqual(['economics', 'energy', 'permanence', 'process']);
    expect(COMPARISON_SCENARIOS).toHaveLength(4);
  });
});
