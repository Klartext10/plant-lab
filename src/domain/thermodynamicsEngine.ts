import {
  CODATA_298,
  JANAF_GRAPHITE_G_KJMOL,
  JANAF_GRAPHITE_T_K,
  KELVIN_OFFSET,
  R_GAS_KJ_MOL_K,
  SHOMATE_SPECIES,
  T_REF_K,
  type GasShomateSpecies,
  type ShomateSegment,
} from './chemistryConstants';
import type {
  EquilibriumSpeciesPoint,
  ReactionId,
  ReactionMetadata,
  ReactionThermoValues,
  ThermoEquilibriumMode,
  ThermoPointResult,
  ThermoPressureBar,
  ThermoRegimeId,
} from './types';

interface CubicSplineCoefficients {
  readonly x: readonly number[];
  readonly a: readonly number[];
  readonly b: readonly number[];
  readonly c: readonly number[];
  readonly d: readonly number[];
}

function buildNaturalCubicSpline(
  x: readonly number[],
  y: readonly number[],
): CubicSplineCoefficients {
  const n = x.length;
  const h: number[] = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    h[i] = x[i + 1] - x[i];
  }

  const alpha: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    alpha[i] =
      (3 / h[i]) * (y[i + 1] - y[i]) - (3 / h[i - 1]) * (y[i] - y[i - 1]);
  }

  const l: number[] = new Array(n).fill(1);
  const mu: number[] = new Array(n).fill(0);
  const z: number[] = new Array(n).fill(0);

  for (let i = 1; i < n - 1; i++) {
    l[i] = 2 * (x[i + 1] - x[i - 1]) - h[i - 1] * mu[i - 1];
    mu[i] = h[i] / l[i];
    z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
  }

  const c: number[] = new Array(n).fill(0);
  const b: number[] = new Array(n - 1).fill(0);
  const d: number[] = new Array(n - 1).fill(0);

  for (let j = n - 2; j >= 0; j--) {
    c[j] = z[j] - mu[j] * c[j + 1];
    b[j] = (y[j + 1] - y[j]) / h[j] - (h[j] * (c[j + 1] + 2 * c[j])) / 3;
    d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
  }

  return { x, a: y, b, c, d };
}

const GRAPHITE_SPLINE = buildNaturalCubicSpline(
  JANAF_GRAPHITE_T_K,
  JANAF_GRAPHITE_G_KJMOL,
);

interface SpeciesThermo {
  readonly H: number; // kJ/mol
  readonly S: number; // J/(mol*K)
  readonly G: number; // kJ/mol
}

function evaluateGraphite(tempK: number): SpeciesThermo {
  if (Math.abs(tempK - T_REF_K) <= 0.01) {
    const { dHf298, S298 } = CODATA_298.C;
    return { H: dHf298, S: S298, G: dHf298 - (tempK * S298) / 1000 };
  }

  const { x, a, b, c, d } = GRAPHITE_SPLINE;
  const tClamped = Math.min(x[x.length - 1], Math.max(x[0], tempK));

  let idx = x.length - 2;
  for (let i = 0; i < x.length - 1; i++) {
    if (tClamped <= x[i + 1]) {
      idx = i;
      break;
    }
  }

  const dx = tClamped - x[idx];
  const G = a[idx] + b[idx] * dx + c[idx] * dx ** 2 + d[idx] * dx ** 3;
  const dGdT = b[idx] + 2 * c[idx] * dx + 3 * d[idx] * dx ** 2;
  const S = -dGdT * 1000;
  const H = G + (tClamped * S) / 1000;
  return { H, S, G };
}

function selectShomateSegment(
  segments: readonly ShomateSegment[],
  tempK: number,
): ShomateSegment {
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (tempK <= seg.tMax || i === segments.length - 1) {
      return seg;
    }
  }
  return segments[0];
}

function evaluateShomateSpecies(
  species: GasShomateSpecies,
  tempK: number,
): SpeciesThermo {
  if (Math.abs(tempK - T_REF_K) <= 0.01) {
    const ref = CODATA_298[species];
    return {
      H: ref.dHf298,
      S: ref.S298,
      G: ref.dHf298 - (tempK * ref.S298) / 1000,
    };
  }

  if (species === 'H2O_l' && tempK > 500) {
    // Above 500 K liquid water is outside NIST range; keep 298.15 K standard-state liquid ref
    const ref = CODATA_298.H2O_l;
    return {
      H: ref.dHf298,
      S: ref.S298,
      G: ref.dHf298 - (T_REF_K * ref.S298) / 1000,
    };
  }

  const seg = selectShomateSegment(SHOMATE_SPECIES[species], tempK);
  const t = tempK / 1000;
  const H =
    seg.F +
    seg.A * t +
    (seg.B / 2) * t ** 2 +
    (seg.C / 3) * t ** 3 +
    (seg.D / 4) * t ** 4 -
    seg.E / t;
  const S =
    seg.A * Math.log(t) +
    seg.B * t +
    (seg.C / 2) * t ** 2 +
    (seg.D / 3) * t ** 3 -
    seg.E / (2 * t ** 2) +
    seg.G;
  const G = H - (tempK * S) / 1000;
  return { H, S, G };
}

function computeReactionValues(
  dH: number,
  dS: number,
  dG: number,
  tempK: number,
): ReactionThermoValues {
  const lnKp = -dG / (R_GAS_KJ_MOL_K * tempK);
  return {
    dH_kJmol: dH,
    dG_kJmol: dG,
    dS_JmolK: dS,
    log10Kp: lnKp / Math.LN10,
    isSpontaneous: dG < 0,
  };
}

function evaluateReactionsAtTempK(
  tempK: number,
): Record<ReactionId, ReactionThermoValues> {
  const co2 = evaluateShomateSpecies('CO2', tempK);
  const h2 = evaluateShomateSpecies('H2', tempK);
  const co = evaluateShomateSpecies('CO', tempK);
  const ch4 = evaluateShomateSpecies('CH4', tempK);
  const h2oG = evaluateShomateSpecies('H2O_g', tempK);
  const h2oL = evaluateShomateSpecies('H2O_l', tempK);
  const cGr = evaluateGraphite(tempK);

  // CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O(g)
  const bosch_overall = computeReactionValues(
    cGr.H + 2 * h2oG.H - co2.H - 2 * h2.H,
    cGr.S + 2 * h2oG.S - co2.S - 2 * h2.S,
    cGr.G + 2 * h2oG.G - co2.G - 2 * h2.G,
    tempK,
  );

  // CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O(l) (liquid standard-state reference at 298.15 K if T > 500 K)
  const liqTempK = tempK > 500 ? T_REF_K : tempK;
  const cLiq = tempK > 500 ? evaluateGraphite(T_REF_K) : cGr;
  const co2Liq = tempK > 500 ? evaluateShomateSpecies('CO2', T_REF_K) : co2;
  const h2Liq = tempK > 500 ? evaluateShomateSpecies('H2', T_REF_K) : h2;
  const bosch_liquid = computeReactionValues(
    cLiq.H + 2 * h2oL.H - co2Liq.H - 2 * h2Liq.H,
    cLiq.S + 2 * h2oL.S - co2Liq.S - 2 * h2Liq.S,
    cLiq.G + 2 * h2oL.G - co2Liq.G - 2 * h2Liq.G,
    liqTempK,
  );

  // CO₂ + H₂ ⇌ CO + H₂O(g)
  const rwgs = computeReactionValues(
    co.H + h2oG.H - co2.H - h2.H,
    co.S + h2oG.S - co2.S - h2.S,
    co.G + h2oG.G - co2.G - h2.G,
    tempK,
  );

  // CO + H₂ ⇌ C(s) + H₂O(g)
  const co_hyd = computeReactionValues(
    cGr.H + h2oG.H - co.H - h2.H,
    cGr.S + h2oG.S - co.S - h2.S,
    cGr.G + h2oG.G - co.G - h2.G,
    tempK,
  );

  // 2 CO ⇌ C(s) + CO₂
  const boudouard = computeReactionValues(
    cGr.H + co2.H - 2 * co.H,
    cGr.S + co2.S - 2 * co.S,
    cGr.G + co2.G - 2 * co.G,
    tempK,
  );

  // CO₂ + 4 H₂ ⇌ CH₄ + 2 H₂O(g)
  const sabatier = computeReactionValues(
    ch4.H + 2 * h2oG.H - co2.H - 4 * h2.H,
    ch4.S + 2 * h2oG.S - co2.S - 4 * h2.S,
    ch4.G + 2 * h2oG.G - co2.G - 4 * h2.G,
    tempK,
  );

  return {
    bosch_overall,
    bosch_liquid,
    rwgs,
    co_hyd,
    boudouard,
    sabatier,
  };
}

function classifyRegime(tempC: number): ThermoRegimeId {
  if (tempC < 490) return 'sabatier-kinetic-limit';
  if (tempC <= 700) return 'bosch-window';
  return 'rwgs-gasification';
}

// --- Exact 1D Equilibrium Solver Helpers ---
interface GasRwgsSolution {
  nCO2: number;
  nCO: number;
  nH2: number;
  nH2O: number;
  nTotal: number;
}

function solveGasRwgs(
  cTot: number,
  hTot: number,
  oTot: number,
  kRwgs: number,
): GasRwgsSolution {
  const w = hTot / 2;
  const xMin = Math.max(0, 2 * cTot - oTot);
  const xMax = Math.min(cTot, w - oTot + 2 * cTot);

  let lo = xMin;
  let hi = Math.max(xMin, xMax);

  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi);
    const nCO = mid;
    const nCO2 = cTot - mid;
    const nH2O = oTot - 2 * cTot + mid;
    const nH2 = w - oTot + 2 * cTot - mid;
    const f = nCO * nH2O - kRwgs * nCO2 * nH2;
    if (f < 0) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const nCO = 0.5 * (lo + hi);
  const nCO2 = Math.max(0, cTot - nCO);
  const nH2O = Math.max(0, oTot - 2 * cTot + nCO);
  const nH2 = Math.max(0, w - nH2O);
  const nTotal = nCO2 + nCO + nH2 + nH2O;
  return { nCO2, nCO, nH2, nH2O, nTotal };
}

function carbonActivity(
  kBoud: number,
  pressureBar: number,
  nCO: number,
  nCO2: number,
  nTotal: number,
): number {
  if (nCO <= 0) return 0;
  if (nCO2 <= 1e-18) return Number.POSITIVE_INFINITY;
  const yCO = nCO / nTotal;
  const yCO2 = nCO2 / nTotal;
  return (kBoud * pressureBar * yCO * yCO) / yCO2;
}

interface CoreEquilibriumResult {
  cYieldPct: number;
  coPct: number;
  co2Pct: number;
  ch4Pct: number;
  h2MolPerMolCo2: number;
  h2oMolPerMolCo2: number;
}

function solveBoschSelectiveCore(
  cTot: number,
  hTot: number,
  oTot: number,
  pressureBar: ThermoPressureBar,
  kRwgs: number,
  kBoud: number,
  kCohyd: number,
): CoreEquilibriumResult {
  const gas = solveGasRwgs(cTot, hTot, oTot, kRwgs);
  const aC = carbonActivity(kBoud, pressureBar, gas.nCO, gas.nCO2, gas.nTotal);

  if (aC <= 1) {
    return {
      cYieldPct: 0,
      coPct: (gas.nCO / cTot) * 100,
      co2Pct: (gas.nCO2 / cTot) * 100,
      ch4Pct: 0,
      h2MolPerMolCo2: gas.nH2,
      h2oMolPerMolCo2: gas.nH2O,
    };
  }

  const w = hTot / 2;
  const targetRatio = oTot / w;
  const kpBoud = kBoud * pressureBar;
  const kpCohyd = kCohyd * pressureBar;
  const yUpper = (-1 + Math.sqrt(1 + 4 * kpBoud)) / (2 * kpBoud);

  let lo = 1e-14;
  let hi = yUpper * (1 - 1e-14);

  for (let iter = 0; iter < 80; iter++) {
    const yCO = 0.5 * (lo + hi);
    const yCO2 = kpBoud * yCO * yCO;
    const yH2 = (1 - yCO - yCO2) / (1 + kpCohyd * yCO);
    const yH2O = kpCohyd * yCO * yH2;
    const ratio = (2 * yCO2 + yCO + yH2O) / (yH2 + yH2O);
    if (ratio < targetRatio) {
      lo = yCO;
    } else {
      hi = yCO;
    }
  }

  const yCO = 0.5 * (lo + hi);
  const yCO2 = kpBoud * yCO * yCO;
  const yH2 = (1 - yCO - yCO2) / (1 + kpCohyd * yCO);
  const yH2O = kpCohyd * yCO * yH2;

  const nG = w / (yH2 + yH2O);
  const nCO = yCO * nG;
  const nCO2 = yCO2 * nG;
  const nH2 = yH2 * nG;
  const nH2O = yH2O * nG;
  const nC = Math.max(0, cTot - nCO - nCO2);

  return {
    cYieldPct: (nC / cTot) * 100,
    coPct: (nCO / cTot) * 100,
    co2Pct: (nCO2 / cTot) * 100,
    ch4Pct: 0,
    h2MolPerMolCo2: nH2,
    h2oMolPerMolCo2: nH2O,
  };
}

function solveFullChoCore(
  cTot: number,
  hTot: number,
  oTot: number,
  pressureBar: ThermoPressureBar,
  kRwgs: number,
  kBoud: number,
  kCohyd: number,
  kSab: number,
  kMeth: number,
): CoreEquilibriumResult {
  // 1. Solve gas-phase C-H-O equilibrium (n_C = 0) by bisecting m = n_CH4
  const mMax = Math.min(cTot, hTot / 4, (hTot / 2 - oTot + 2 * cTot) / 4);
  let mLo = 0;
  let mHi = Math.max(0, mMax);

  for (let iter = 0; iter < 80; iter++) {
    const m = 0.5 * (mLo + mHi);
    const gas = solveGasRwgs(cTot - m, hTot - 4 * m, oTot, kRwgs);
    const nG = gas.nTotal + m;
    const lhs = m * gas.nH2O * gas.nH2O * nG * nG;
    const rhs = kSab * pressureBar * pressureBar * gas.nCO2 * gas.nH2 ** 4;
    if (lhs < rhs) {
      mLo = m;
    } else {
      mHi = m;
    }
  }

  const m = 0.5 * (mLo + mHi);
  const gas = solveGasRwgs(cTot - m, hTot - 4 * m, oTot, kRwgs);
  const nTotalGas = gas.nTotal + m;
  const aC = carbonActivity(kBoud, pressureBar, gas.nCO, gas.nCO2, nTotalGas);

  if (aC <= 1) {
    return {
      cYieldPct: 0,
      coPct: (gas.nCO / cTot) * 100,
      co2Pct: (gas.nCO2 / cTot) * 100,
      ch4Pct: (m / cTot) * 100,
      h2MolPerMolCo2: gas.nH2,
      h2oMolPerMolCo2: gas.nH2O,
    };
  }

  // 2. Solid carbon deposited (a_C = 1); bisect y_CO
  const targetRatio = oTot / hTot;
  const kpBoud = kBoud * pressureBar;
  const kpCohyd = kCohyd * pressureBar;
  const kpMeth = kMeth * pressureBar;
  const yUpper = (-1 + Math.sqrt(1 + 4 * kpBoud)) / (2 * kpBoud);

  let lo = 1e-14;
  let hi = yUpper * (1 - 1e-14);

  const evalSolidCho = (yCO: number) => {
    const yCO2 = kpBoud * yCO * yCO;
    const cRem = Math.max(0, 1 - yCO - yCO2);
    const bTerm = 1 + kpCohyd * yCO;
    const yH2 =
      kpMeth > 1e-18
        ? (-bTerm + Math.sqrt(bTerm * bTerm + 4 * kpMeth * cRem)) / (2 * kpMeth)
        : cRem / bTerm;
    const yH2O = kpCohyd * yCO * yH2;
    const yCH4 = kpMeth * yH2 * yH2;
    return { yCO, yCO2, yH2, yH2O, yCH4 };
  };

  for (let iter = 0; iter < 80; iter++) {
    const mid = 0.5 * (lo + hi);
    const st = evalSolidCho(mid);
    const hAtoms = 2 * st.yH2 + 2 * st.yH2O + 4 * st.yCH4;
    const ratio = (2 * st.yCO2 + st.yCO + st.yH2O) / hAtoms;
    if (ratio < targetRatio) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const st = evalSolidCho(0.5 * (lo + hi));
  const nG = hTot / (2 * st.yH2 + 2 * st.yH2O + 4 * st.yCH4);
  const nCO = st.yCO * nG;
  const nCO2 = st.yCO2 * nG;
  const nCH4 = st.yCH4 * nG;
  const nH2 = st.yH2 * nG;
  const nH2O = st.yH2O * nG;
  const nC = Math.max(0, cTot - nCO - nCO2 - nCH4);

  return {
    cYieldPct: (nC / cTot) * 100,
    coPct: (nCO / cTot) * 100,
    co2Pct: (nCO2 / cTot) * 100,
    ch4Pct: (nCH4 / cTot) * 100,
    h2MolPerMolCo2: nH2,
    h2oMolPerMolCo2: nH2O,
  };
}

// Stage-1 RWGS at 800 °C, 1 bar on 1 mol CO₂ + 2 mol H₂ for s-Bosch
const S1_TEMP_K = 800 + KELVIN_OFFSET;
const S1_REACTIONS = evaluateReactionsAtTempK(S1_TEMP_K);
const S1_K_RWGS = Math.exp(-S1_REACTIONS.rwgs.dG_kJmol / (R_GAS_KJ_MOL_K * S1_TEMP_K));
const S1_GAS = solveGasRwgs(1.0, 4.0, 2.0, S1_K_RWGS);
const S1_CO_CONVERSION_PCT = (S1_GAS.nCO / 1.0) * 100;
const S2_DRY_H_TOT = 2 * S1_GAS.nH2;
const S2_DRY_O_TOT = 2.0 - S1_GAS.nH2O;

const CODATA_298_REACTIONS = evaluateReactionsAtTempK(T_REF_K);

export const REACTION_METADATA: readonly ReactionMetadata[] = [
  {
    id: 'bosch_overall',
    equationUnicode: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
    isOverall: true,
    dH298KjMol: CODATA_298_REACTIONS.bosch_overall.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.bosch_overall.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.bosch_overall.dS_JmolK,
    crossoverTempC: 630.9,
    nameDe: 'Bosch-Gesamtreaktion (Dampf)',
    nameEn: 'Overall Bosch Reaction (Steam)',
    noteDe: 'Exotherme Gesamtreaktion; ΔG°(T) kippt bei ~631 °C (1 bar) ins Endergonische.',
    noteEn: 'Exothermic overall synthesis; ΔG°(T) crosses 0 kJ/mol near 631 °C (1 bar).',
  },
  {
    id: 'bosch_liquid',
    equationUnicode: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(l)',
    isOverall: true,
    dH298KjMol: CODATA_298_REACTIONS.bosch_liquid.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.bosch_liquid.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.bosch_liquid.dS_JmolK,
    crossoverTempC: null,
    nameDe: 'Bosch-Gesamtreaktion (mit Kondensation H₂O(l))',
    nameEn: 'Overall Bosch Reaction (Liquid H₂O Reference)',
    noteDe: 'Inkl. Kondensationsenthalpie (-44,0 kJ/mol H₂O) bei 25 °C Standardzustand.',
    noteEn: 'Includes steam condensation enthalpy (-44.0 kJ/mol H₂O) at 25 °C standard state.',
  },
  {
    id: 'rwgs',
    equationUnicode: 'CO₂(g) + H₂(g) ⇌ CO(g) + H₂O(g)',
    isOverall: false,
    dH298KjMol: CODATA_298_REACTIONS.rwgs.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.rwgs.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.rwgs.dS_JmolK,
    crossoverTempC: 823.5,
    nameDe: 'Reverse Water-Gas Shift (RWGS)',
    nameEn: 'Reverse Water-Gas Shift (RWGS)',
    noteDe: 'Endotherm; bildet bei hohen Temperaturen (>700–850 °C) das CO-Zwischenprodukt.',
    noteEn: 'Endothermic step forming CO intermediate at elevated temperatures (>700–850 °C).',
  },
  {
    id: 'co_hyd',
    equationUnicode: 'CO(g) + H₂(g) ⇌ C(s) + H₂O(g)',
    isOverall: false,
    dH298KjMol: CODATA_298_REACTIONS.co_hyd.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.co_hyd.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.co_hyd.dS_JmolK,
    crossoverTempC: 673.5,
    nameDe: 'CO-Hydrierung / CO-Reduktion',
    nameEn: 'CO Hydrogenation / Reduction',
    noteDe: 'Stark exotherme Hauptstufe der Kohlenstoffabscheidung im s-Bosch-CFR (~550 °C).',
    noteEn: 'Strongly exothermic carbon formation step in the s-Bosch stage-2 reactor (~550 °C).',
  },
  {
    id: 'boudouard',
    equationUnicode: '2 CO(g) ⇌ C(s) + CO₂(g)',
    isOverall: false,
    dH298KjMol: CODATA_298_REACTIONS.boudouard.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.boudouard.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.boudouard.dS_JmolK,
    crossoverTempC: 700.5,
    nameDe: 'Boudouard-Gleichgewicht',
    nameEn: 'Boudouard Equilibrium',
    noteDe: 'Disproportionierung von CO zu C(s) + CO₂ unterhalb ~701 °C (1 bar).',
    noteEn: 'CO disproportionation to C(s) + CO₂ favored below ~701 °C (1 bar).',
  },
  {
    id: 'sabatier',
    equationUnicode: 'CO₂(g) + 4 H₂(g) ⇌ CH₄(g) + 2 H₂O(g)',
    isOverall: false,
    dH298KjMol: CODATA_298_REACTIONS.sabatier.dH_kJmol,
    dG298KjMol: CODATA_298_REACTIONS.sabatier.dG_kJmol,
    dS298JMolK: CODATA_298_REACTIONS.sabatier.dS_JmolK,
    crossoverTempC: 589.3,
    nameDe: 'Sabatier-Nebenreaktion (Methanisierung)',
    nameEn: 'Sabatier Side Reaction (Methanation)',
    noteDe: 'Konkurrenzreaktion unter ~550 °C (insb. an Ni); erfordert Selektivitätssteuerung.',
    noteEn: 'Competing methanation below ~550 °C (especially on Ni); requires selective catalysis.',
  },
];

export function evaluateEquilibrium(
  tempC: number,
  pressureBar: ThermoPressureBar,
  mode: ThermoEquilibriumMode,
): EquilibriumSpeciesPoint {
  const tempK = tempC + KELVIN_OFFSET;
  const rxns = evaluateReactionsAtTempK(tempK);

  const kRwgs = Math.exp(-rxns.rwgs.dG_kJmol / (R_GAS_KJ_MOL_K * tempK));
  const kBoud = Math.exp(-rxns.boudouard.dG_kJmol / (R_GAS_KJ_MOL_K * tempK));
  const kCohyd = Math.exp(-rxns.co_hyd.dG_kJmol / (R_GAS_KJ_MOL_K * tempK));
  const kSab = Math.exp(-rxns.sabatier.dG_kJmol / (R_GAS_KJ_MOL_K * tempK));

  const co2 = evaluateShomateSpecies('CO2', tempK);
  const h2 = evaluateShomateSpecies('H2', tempK);
  const ch4 = evaluateShomateSpecies('CH4', tempK);
  const cGr = evaluateGraphite(tempK);
  const dGMeth = ch4.G - cGr.G - 2 * h2.G;
  const kMeth = Math.exp(-dGMeth / (R_GAS_KJ_MOL_K * tempK));
  // Reference co2 keeps unused check clean if unused; actually dG_sab - dG_bosch === dG_meth
  void co2;

  let core: CoreEquilibriumResult;
  let stage1CoConversionPct: number | undefined;

  if (mode === 'bosch-selective') {
    core = solveBoschSelectiveCore(1.0, 4.0, 2.0, pressureBar, kRwgs, kBoud, kCohyd);
  } else if (mode === 'full-cho') {
    core = solveFullChoCore(1.0, 4.0, 2.0, pressureBar, kRwgs, kBoud, kCohyd, kSab, kMeth);
  } else {
    core = solveBoschSelectiveCore(
      1.0,
      S2_DRY_H_TOT,
      S2_DRY_O_TOT,
      pressureBar,
      kRwgs,
      kBoud,
      kCohyd,
    );
    stage1CoConversionPct = S1_CO_CONVERSION_PCT;
  }

  return {
    tempC,
    pressureBar,
    mode,
    cYieldPct: core.cYieldPct,
    coPct: core.coPct,
    co2Pct: core.co2Pct,
    ch4Pct: core.ch4Pct,
    h2MolPerMolCo2: core.h2MolPerMolCo2,
    h2oMolPerMolCo2: core.h2oMolPerMolCo2,
    stage1CoConversionPct,
    isKineticallyLimited: tempC < 480,
  };
}

export function evaluateThermoPoint(
  tempC: number,
  pressureBar: ThermoPressureBar = 1,
): ThermoPointResult {
  const tempK = tempC + KELVIN_OFFSET;
  const reactions = evaluateReactionsAtTempK(tempK);
  const regime = classifyRegime(tempC);
  const kineticsIndexPct = 100 / (1 + Math.exp(-(tempC - 515) / 55));

  const eqBosch = evaluateEquilibrium(tempC, pressureBar, 'bosch-selective');
  const cokingRiskPct =
    eqBosch.cYieldPct <= 0
      ? 0
      : Math.min(100, 3.2 * (eqBosch.cYieldPct / 100) * kineticsIndexPct);

  return {
    tempC,
    tempK,
    regime,
    reactions,
    kineticsIndexPct,
    cokingRiskPct,
  };
}

export function buildEquilibriumCurve(
  pressureBar: ThermoPressureBar,
  mode: ThermoEquilibriumMode,
  stepC = 10,
): EquilibriumSpeciesPoint[] {
  const points: EquilibriumSpeciesPoint[] = [];
  for (let tempC = 350; tempC <= 850; tempC += stepC) {
    points.push(evaluateEquilibrium(tempC, pressureBar, mode));
  }
  return points;
}
