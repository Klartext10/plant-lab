export type LindeProcessMode = 'simple-linde' | 'double-linde';

export type LindeIndustryPresetId =
  | 'steel-oxyfuel'
  | 'hospital-o2'
  | 'chemical-n2'
  | 'semiconductor-n2'
  | 'custom';

export type LindeOperatingScenarioId =
  | 'optimal'
  | 'low-pressure'
  | 'molsieb-icing'
  | 'blowdown';

export interface LindeSimulatorInputs {
  presetId: LindeIndustryPresetId;
  mode: LindeProcessMode;
  annualAirTonnes: number; // 8,000 .. 400,000 t/a
  highPressureBar: number; // 50 .. 250 bar (default 200 bar)
  precoolTempC: number; // -50 .. +35 °C (default -30 °C)
}

export interface LindeIndustryPresetConfig {
  id: Exclude<LindeIndustryPresetId, 'custom'>;
  defaultAnnualAirTonnes: number;
  defaultHighPressureBar: number;
  defaultPrecoolTempC: number;
  recommendedMode: LindeProcessMode;
  targetPurityNote: string;
}

export interface LindePerTonneAirBalance {
  airInKg: number;
  n2Kg: number;
  o2Kg: number;
  arKg: number;
  sumOutKg: number;
  deltaKg: number;
}

export interface LindeSimulationOutput {
  perTonneAirKg: LindePerTonneAirBalance;
  annual: {
    airFeedTonnesYr: number;
    airFeedKgPerHr: number;
    n2FeedTonnesYr: number;
    o2FeedTonnesYr: number;
    arFeedTonnesYr: number;
    totalLiquidProductTonnesYr: number;
    returnGasTonnesYr: number;
    liquidAirTonnesYr: number;
    loxTonnesYr: number;
    linTonnesYr: number;
    arTonnesYr: number;
    massConservationDeltaTonnes: number;
    productSumDeltaTonnes: number;
  };
  thermodynamics: {
    liquidYieldFraction: number;
    liquidYieldPct: number;
    jtCoeffKPerBar: number;
    jtDeltaTK: number;
    inversionPressureBar: number;
    isCoolingRegime: boolean;
    mediumPressureBar: number;
    postThrottleTempC: number;
  };
  energy: {
    compressorElecMwhYr: number;
    precoolerElecMwhYr: number;
    bopElecMwhYr: number;
    totalElecMwhYr: number;
    avgElecPowerMw: number;
    specificEnergyKwhPerKgProduct: number;
  };
  sizing: {
    compressorTrains: number;
    molsiebSkids: number;
    coldboxModules: number;
    cryoTankCount: number;
    totalPlantModules: number;
    estimatedFootprintM2: number;
  };
}

export interface LindeBoilingStage {
  id: 'n2' | 'ar' | 'o2';
  species: 'N₂' | 'Ar' | 'O₂';
  boilingPointC: number;
  boilingPointK: number;
  volumeFractionPct: number;
  massFractionPct: number;
  columnDrawStageDe: string;
  columnDrawStageEn: string;
}

export const LINDE_OPERATING_HOURS_YR = 8000;

export const AIR_VOLUME_FRACTIONS_PCT = {
  n2: 78.1,
  o2: 20.9,
  ar: 0.93,
} as const;

export const AIR_MASS_FRACTIONS = {
  n2: 0.7556,
  o2: 0.2316,
  ar: 0.0128,
} as const;

export const LINDE_BOILING_POINTS_C = {
  n2: -195.8,
  ar: -185.8,
  o2: -183.0,
  air: -194.3,
} as const;

export const AIR_JT_INVERSION_TEMP_1BAR_C = 330; // ~603.15 K
export const AIR_JT_INVERSION_TEMP_1BAR_K = 603.15;

export const LINDE_AIR_MIN = 8000;
export const LINDE_AIR_MAX = 400000;
export const LINDE_PRESSURE_MIN = 50;
export const LINDE_PRESSURE_MAX = 250;
export const LINDE_PRECOOL_MIN = -50;
export const LINDE_PRECOOL_MAX = 35;

export const LINDE_INDUSTRY_PRESETS: Record<
  Exclude<LindeIndustryPresetId, 'custom'>,
  LindeIndustryPresetConfig
> = {
  'steel-oxyfuel': {
    id: 'steel-oxyfuel',
    defaultAnnualAirTonnes: 160000,
    defaultHighPressureBar: 200,
    defaultPrecoolTempC: -30,
    recommendedMode: 'double-linde',
    targetPurityNote: 'LOX ≥ 99,5 % O₂ · LIN-Schutzgas',
  },
  'hospital-o2': {
    id: 'hospital-o2',
    defaultAnnualAirTonnes: 24000,
    defaultHighPressureBar: 180,
    defaultPrecoolTempC: -25,
    recommendedMode: 'double-linde',
    targetPurityNote: 'Medizin-LOX ≥ 99,5 % O₂',
  },
  'chemical-n2': {
    id: 'chemical-n2',
    defaultAnnualAirTonnes: 100000,
    defaultHighPressureBar: 200,
    defaultPrecoolTempC: -30,
    recommendedMode: 'double-linde',
    targetPurityNote: 'LIN-Inertisierung ≥ 99,99 % N₂',
  },
  'semiconductor-n2': {
    id: 'semiconductor-n2',
    defaultAnnualAirTonnes: 60000,
    defaultHighPressureBar: 210,
    defaultPrecoolTempC: -35,
    recommendedMode: 'double-linde',
    targetPurityNote: 'Reinst-LIN ≥ 99,9999 % N₂ (< 1 ppm O₂/H₂O)',
  },
};

export const DEFAULT_LINDE_INPUTS: LindeSimulatorInputs = {
  presetId: 'steel-oxyfuel',
  mode: 'double-linde',
  annualAirTonnes: LINDE_INDUSTRY_PRESETS['steel-oxyfuel'].defaultAnnualAirTonnes,
  highPressureBar: LINDE_INDUSTRY_PRESETS['steel-oxyfuel'].defaultHighPressureBar,
  precoolTempC: LINDE_INDUSTRY_PRESETS['steel-oxyfuel'].defaultPrecoolTempC,
};

export const LINDE_BOILING_STAGES: readonly LindeBoilingStage[] = [
  {
    id: 'n2',
    species: 'N₂',
    boilingPointC: -195.8,
    boilingPointK: 77.35,
    volumeFractionPct: 78.1,
    massFractionPct: 75.56,
    columnDrawStageDe: 'Kopf der Niederdrucksäule (~1,2 bar)',
    columnDrawStageEn: 'Top of low-pressure column (~1.2 bar)',
  },
  {
    id: 'ar',
    species: 'Ar',
    boilingPointC: -185.8,
    boilingPointK: 87.35,
    volumeFractionPct: 0.93,
    massFractionPct: 1.28,
    columnDrawStageDe: 'Seitenabzug / Rohargon-Seitenkolonne',
    columnDrawStageEn: 'Side draw / crude argon side column',
  },
  {
    id: 'o2',
    species: 'O₂',
    boilingPointC: -183.0,
    boilingPointK: 90.15,
    volumeFractionPct: 20.9,
    massFractionPct: 23.16,
    columnDrawStageDe: 'Sumpf der Niederdrucksäule (~1,3 bar)',
    columnDrawStageEn: 'Sump of low-pressure column (~1.3 bar)',
  },
];

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampLindeInputs(inputs: LindeSimulatorInputs): LindeSimulatorInputs {
  return {
    ...inputs,
    annualAirTonnes: clamp(
      Number.isFinite(inputs.annualAirTonnes)
        ? inputs.annualAirTonnes
        : DEFAULT_LINDE_INPUTS.annualAirTonnes,
      LINDE_AIR_MIN,
      LINDE_AIR_MAX,
    ),
    highPressureBar: clamp(
      Number.isFinite(inputs.highPressureBar)
        ? inputs.highPressureBar
        : DEFAULT_LINDE_INPUTS.highPressureBar,
      LINDE_PRESSURE_MIN,
      LINDE_PRESSURE_MAX,
    ),
    precoolTempC: clamp(
      Number.isFinite(inputs.precoolTempC)
        ? inputs.precoolTempC
        : DEFAULT_LINDE_INPUTS.precoolTempC,
      LINDE_PRECOOL_MIN,
      LINDE_PRECOOL_MAX,
    ),
  };
}

/**
 * Joule-Thomson inversion pressure p_inv(T) for dry air (reduced correlation around Tc = 132.5 K).
 * Crosses zero near +330 °C (upper branch) and -168 °C (lower branch), peaking around ~377 bar.
 */
export function computeInversionPressureBar(tempC: number): number {
  const tempK = Math.max(40, tempC + 273.15);
  const tr = tempK / 132.5;
  const f = -tr + 5.342 - 3.596 / tr;
  return Math.max(0, 243.5 * f);
}

/**
 * Joule-Thomson coefficient μ_JT = (∂T/∂p)_h [K/bar] for dry air.
 * Calibrated to ~0.25 K/bar at 20 °C & 1 bar, increasing at lower temperatures,
 * passing through 0 at the inversion curve, and turning negative above +330 °C.
 */
export function computeJtCoefficientKPerBar(tempC: number, pressureBar: number): number {
  const tempK = Math.max(85, tempC + 273.15);
  const pInv = computeInversionPressureBar(tempC);
  if (pInv <= 0) {
    return -0.05 * (Math.max(0, tempK - AIR_JT_INVERSION_TEMP_1BAR_K) / 100 + pressureBar / 200);
  }
  const mu0 =
    0.25 *
    Math.pow(293.15 / tempK, 1.45) *
    ((AIR_JT_INVERSION_TEMP_1BAR_K - tempK) / (AIR_JT_INVERSION_TEMP_1BAR_K - 293.15));
  return mu0 * (1 - pressureBar / pInv);
}

/**
 * Integrates actual isenthalpic temperature drop ΔT_JT [K] across throttling from highPressureBar to lowPressureBar.
 * Positive values indicate cooling.
 */
export function computeJtDeltaTK(
  precoolTempC: number,
  highPressureBar: number,
  lowPressureBar = 1,
): number {
  if (highPressureBar <= lowPressureBar) return 0;
  const steps = 20;
  const dp = (highPressureBar - lowPressureBar) / steps;
  let currentTempC = precoolTempC;
  for (let i = 0; i < steps; i++) {
    const pMid = highPressureBar - (i + 0.5) * dp;
    const mu = computeJtCoefficientKPerBar(currentTempC, pMid);
    currentTempC -= mu * dp;
  }
  return precoolTempC - currentTempC;
}

/**
 * Computes isothermal enthalpy drop Δh_T [kJ/kg] between 1 bar and highPressureBar at precoolTempC.
 */
export function computeIsothermalEnthalpyDropKjKg(
  precoolTempC: number,
  highPressureBar: number,
): number {
  if (highPressureBar <= 1) return 0;
  const cpAirKjKgK = 1.01;
  const steps = 20;
  const dp = (highPressureBar - 1) / steps;
  let enthalpyDrop = 0;
  for (let i = 0; i < steps; i++) {
    const pMid = 1 + (i + 0.5) * dp;
    const mu = computeJtCoefficientKPerBar(precoolTempC, pMid);
    enthalpyDrop += cpAirKjKgK * mu * dp;
  }
  return enthalpyDrop;
}

export function simulateLindePlant(rawInputs: LindeSimulatorInputs): LindeSimulationOutput {
  const inputs = clampLindeInputs(rawInputs);
  const { annualAirTonnes, highPressureBar, precoolTempC, mode } = inputs;

  const precoolTempK = precoolTempC + 273.15;
  const pInvBar = computeInversionPressureBar(precoolTempC);
  const jtCoeffKPerBar = computeJtCoefficientKPerBar(precoolTempC, highPressureBar);
  const jtDeltaTK = computeJtDeltaTK(precoolTempC, highPressureBar, 1);
  const deltaHIsoKjKg = computeIsothermalEnthalpyDropKjKg(precoolTempC, highPressureBar);

  // First-law cold-box energy balance: y_L = (Δh_T - q_loss) / (h_return - h_liquid)
  const deltaHLiqKjKg = 1.01 * (precoolTempK - 78.85) + 205.0;
  const qLossKjKg = mode === 'double-linde' ? 1.8 : 2.0;
  const liquidYieldFraction = clamp((deltaHIsoKjKg - qLossKjKg) / deltaHLiqKjKg, 0.005, 0.35);
  const liquidYieldPct = liquidYieldFraction * 100;

  // Specific work per kg feed air [kWh/kg_air]
  const wPrecoolKwhPerKgAir =
    precoolTempC < 15 ? (1.01 * (15 - precoolTempC)) / (2.6 * 3600) : 0;
  const wBopKwhPerKgAir = 0.0045;
  const mediumPressureBar = mode === 'double-linde' ? Math.min(45, highPressureBar * 0.45) : 1;

  let wCompKwhPerKgAir: number;
  if (mode === 'simple-linde') {
    wCompKwhPerKgAir = 0.105 * (Math.log(highPressureBar) / Math.log(200));
  } else {
    const fLp = Math.min(0.45, Math.max(0.2, liquidYieldFraction + 0.07));
    wCompKwhPerKgAir =
      ((0.28705 * 293.15) / (0.66 * 3600)) *
      (fLp * Math.log(highPressureBar) + (1 - fLp) * Math.log(highPressureBar / mediumPressureBar));
  }

  // Exact 1,000 kg dry-air reference mass balance
  const perTonneAirKg: LindePerTonneAirBalance = {
    airInKg: 1000,
    n2Kg: 755.6,
    o2Kg: 231.6,
    arKg: 12.8,
    sumOutKg: 1000,
    deltaKg: 0,
  };

  // Annual mass balance (strict conservation)
  const airFeedTonnesYr = annualAirTonnes;
  const airFeedKgPerHr = (airFeedTonnesYr * 1000) / LINDE_OPERATING_HOURS_YR;
  const n2FeedTonnesYr = airFeedTonnesYr * AIR_MASS_FRACTIONS.n2;
  const o2FeedTonnesYr = airFeedTonnesYr * AIR_MASS_FRACTIONS.o2;
  const arFeedTonnesYr = airFeedTonnesYr - n2FeedTonnesYr - o2FeedTonnesYr;

  const totalLiquidProductTonnesYr = airFeedTonnesYr * liquidYieldFraction;
  const returnGasTonnesYr = airFeedTonnesYr - totalLiquidProductTonnesYr;

  let liquidAirTonnesYr = 0;
  let loxTonnesYr = 0;
  let linTonnesYr = 0;
  let arTonnesYr = 0;

  if (mode === 'simple-linde') {
    liquidAirTonnesYr = totalLiquidProductTonnesYr;
  } else {
    loxTonnesYr = totalLiquidProductTonnesYr * AIR_MASS_FRACTIONS.o2;
    linTonnesYr = totalLiquidProductTonnesYr * AIR_MASS_FRACTIONS.n2;
    arTonnesYr = totalLiquidProductTonnesYr - loxTonnesYr - linTonnesYr;
  }

  const massConservationDeltaTonnes =
    totalLiquidProductTonnesYr + returnGasTonnesYr - airFeedTonnesYr;
  const productSumDeltaTonnes =
    mode === 'simple-linde'
      ? liquidAirTonnesYr - totalLiquidProductTonnesYr
      : loxTonnesYr + linTonnesYr + arTonnesYr - totalLiquidProductTonnesYr;

  // Annual electricity demand & specific energy per kg liquid product
  // Note: 1 tonne/yr * 1 kWh/kg = 1 MWh/yr
  const compressorElecMwhYr = airFeedTonnesYr * wCompKwhPerKgAir;
  const precoolerElecMwhYr = airFeedTonnesYr * wPrecoolKwhPerKgAir;
  const bopElecMwhYr = airFeedTonnesYr * wBopKwhPerKgAir;
  const totalElecMwhYr = compressorElecMwhYr + precoolerElecMwhYr + bopElecMwhYr;
  const avgElecPowerMw = totalElecMwhYr / LINDE_OPERATING_HOURS_YR;
  const specificEnergyKwhPerKgProduct = totalElecMwhYr / totalLiquidProductTonnesYr;

  // Post-throttle temperature indicator inside the cold box
  const postThrottleTempC =
    mode === 'double-linde' ? LINDE_BOILING_POINTS_C.air : Math.max(-194.3, -155 - jtDeltaTK * 0.9);

  // Technical reference sizing (explicitly labeled as reference model)
  const compressorTrains = Math.max(1, Math.ceil(airFeedKgPerHr / 12000));
  const molsiebSkids = compressorTrains; // Twin adsorber skids per train
  const coldboxModules =
    mode === 'double-linde'
      ? Math.max(2, Math.ceil(airFeedKgPerHr / 14000) + 1)
      : Math.max(1, Math.ceil(airFeedKgPerHr / 18000));
  const cryoTankCount =
    mode === 'double-linde'
      ? Math.max(2, Math.ceil((totalLiquidProductTonnesYr / 8000) * 1.1))
      : Math.max(1, Math.ceil(totalLiquidProductTonnesYr / 8000));
  const totalPlantModules = compressorTrains + molsiebSkids + coldboxModules + cryoTankCount;
  const estimatedFootprintM2 =
    compressorTrains * 75 + molsiebSkids * 36 + coldboxModules * 55 + cryoTankCount * 42;

  return {
    perTonneAirKg,
    annual: {
      airFeedTonnesYr,
      airFeedKgPerHr,
      n2FeedTonnesYr,
      o2FeedTonnesYr,
      arFeedTonnesYr,
      totalLiquidProductTonnesYr,
      returnGasTonnesYr,
      liquidAirTonnesYr,
      loxTonnesYr,
      linTonnesYr,
      arTonnesYr,
      massConservationDeltaTonnes,
      productSumDeltaTonnes,
    },
    thermodynamics: {
      liquidYieldFraction,
      liquidYieldPct,
      jtCoeffKPerBar,
      jtDeltaTK,
      inversionPressureBar: pInvBar,
      isCoolingRegime: jtDeltaTK > 0,
      mediumPressureBar,
      postThrottleTempC,
    },
    energy: {
      compressorElecMwhYr,
      precoolerElecMwhYr,
      bopElecMwhYr,
      totalElecMwhYr,
      avgElecPowerMw,
      specificEnergyKwhPerKgProduct,
    },
    sizing: {
      compressorTrains,
      molsiebSkids,
      coldboxModules,
      cryoTankCount,
      totalPlantModules,
      estimatedFootprintM2,
    },
  };
}

export function deriveLindeOperatingScenario(params: {
  highPressureBar: number;
  isMolsiebIcing: boolean;
  isBlowdown: boolean;
}): LindeOperatingScenarioId {
  if (params.isBlowdown) return 'blowdown';
  if (params.isMolsiebIcing) return 'molsieb-icing';
  if (params.highPressureBar < 100) return 'low-pressure';
  return 'optimal';
}

export interface LindeScenarioTransition {
  operatingScenario: LindeOperatingScenarioId;
  highPressureBar: number;
  precoolTempC: number;
  mode: LindeProcessMode;
  isMolsiebIcing: boolean;
  isBlowdown: boolean;
  isFlowRunning: boolean;
}

export function resolveLindeScenarioTransition(
  scenario: LindeOperatingScenarioId,
  current: {
    highPressureBar: number;
    precoolTempC: number;
    mode: LindeProcessMode;
  },
): LindeScenarioTransition {
  switch (scenario) {
    case 'optimal':
      return {
        operatingScenario: 'optimal',
        highPressureBar: 200,
        precoolTempC: -30,
        mode: 'double-linde',
        isMolsiebIcing: false,
        isBlowdown: false,
        isFlowRunning: true,
      };
    case 'low-pressure':
      return {
        operatingScenario: 'low-pressure',
        highPressureBar: 60,
        precoolTempC: current.precoolTempC,
        mode: current.mode,
        isMolsiebIcing: false,
        isBlowdown: false,
        isFlowRunning: true,
      };
    case 'molsieb-icing':
      return {
        operatingScenario: 'molsieb-icing',
        highPressureBar: current.highPressureBar,
        precoolTempC: current.precoolTempC,
        mode: current.mode,
        isMolsiebIcing: true,
        isBlowdown: false,
        isFlowRunning: true,
      };
    case 'blowdown':
      return {
        operatingScenario: 'blowdown',
        highPressureBar: current.highPressureBar,
        precoolTempC: current.precoolTempC,
        mode: current.mode,
        isMolsiebIcing: false,
        isBlowdown: true,
        isFlowRunning: false,
      };
  }
}

export function isLindeOperatingScenarioId(raw: string | undefined): raw is LindeOperatingScenarioId {
  return (
    raw === 'optimal' ||
    raw === 'low-pressure' ||
    raw === 'molsieb-icing' ||
    raw === 'blowdown'
  );
}

export interface PressureYieldPoint {
  pressureBar: number;
  liquidYieldPct: number;
  jtDeltaTK: number;
  specificEnergyKwhPerKg: number;
}

export function buildPressureYieldCurve(
  precoolTempC: number,
  mode: LindeProcessMode,
  stepBar = 10,
): PressureYieldPoint[] {
  const points: PressureYieldPoint[] = [];
  for (let p = LINDE_PRESSURE_MIN; p <= LINDE_PRESSURE_MAX; p += stepBar) {
    const out = simulateLindePlant({
      ...DEFAULT_LINDE_INPUTS,
      mode,
      highPressureBar: p,
      precoolTempC,
    });
    points.push({
      pressureBar: p,
      liquidYieldPct: out.thermodynamics.liquidYieldPct,
      jtDeltaTK: out.thermodynamics.jtDeltaTK,
      specificEnergyKwhPerKg: out.energy.specificEnergyKwhPerKgProduct,
    });
  }
  return points;
}

export interface PrecoolYieldPoint {
  precoolTempC: number;
  liquidYieldPct: number;
  jtDeltaTK: number;
  specificEnergyKwhPerKg: number;
}

export function buildPrecoolYieldCurve(
  highPressureBar: number,
  mode: LindeProcessMode,
  stepC = 5,
): PrecoolYieldPoint[] {
  const points: PrecoolYieldPoint[] = [];
  for (let tempC = LINDE_PRECOOL_MIN; tempC <= LINDE_PRECOOL_MAX; tempC += stepC) {
    const out = simulateLindePlant({
      ...DEFAULT_LINDE_INPUTS,
      mode,
      highPressureBar,
      precoolTempC: tempC,
    });
    points.push({
      precoolTempC: tempC,
      liquidYieldPct: out.thermodynamics.liquidYieldPct,
      jtDeltaTK: out.thermodynamics.jtDeltaTK,
      specificEnergyKwhPerKg: out.energy.specificEnergyKwhPerKgProduct,
    });
  }
  return points;
}

export interface InversionCurvePoint {
  tempC: number;
  inversionPressureBar: number;
}

export function buildInversionCurve(): InversionCurvePoint[] {
  const points: InversionCurvePoint[] = [];
  for (let tempC = -168; tempC <= 330; tempC += 6) {
    points.push({
      tempC,
      inversionPressureBar: computeInversionPressureBar(tempC),
    });
  }
  if (points[points.length - 1]?.tempC !== 330) {
    points.push({ tempC: 330, inversionPressureBar: computeInversionPressureBar(330) });
  }
  return points;
}
