import type { DataProvenance, TumCarbonStageId } from './tumCarbonModel';

export type TumCarbonPresetId =
  | 'demonstrator-ref'
  | 'lab-cryo-bench'
  | 'modular-pilot-ref'
  | 'custom';

export type TumCarbonCo2PhaseRegime =
  | 'solid-desublimation'
  | 'liquid-phase'
  | 'gas-no-deposition'
  | 'supercritical';

export type TumCarbonStreamId =
  | 'ambient_air'
  | 'depleted_air'
  | 'co2_wet'
  | 'h2o_condensate'
  | 'co2_dry'
  | 'co2_dry_ice'
  | 'co2_recycle'
  | 'co2_stored';

export type TumCarbonGridPresetId =
  | 'wind-solar'
  | 'eu-mix'
  | 'de-grid'
  | 'coal-heavy'
  | 'custom';

export interface TumCarbonSimulatorInputs {
  presetId: TumCarbonPresetId;
  targetCo2CaptureKgPerHr: number;
  ambientCo2Ppm: number;
  ambientTempC: number;
  relativeHumidityPct: number;
  dacCaptureEfficiencyPct: number;
  desorptionTempC: number;
  desorptionHeatMwhPerTCo2: number;
  cryoTempC: number;
  cryoPressureBar: number;
  handlingSublimationLossPct: number;
  operatingHoursPerYear: number;
  gridPresetId: TumCarbonGridPresetId;
  gridIntensityGCo2PerKwh: number;
}

export interface TumCarbonStreamSnapshot {
  id: TumCarbonStreamId;
  massFlowKgPerHr: number;
  tempHintC: number;
  species: string;
  fromStage: TumCarbonStageId | 'ambient';
  toStage: TumCarbonStageId | 'exhaust' | 'condensate' | 'sink';
}

export interface TumCarbonPhasePoint {
  tempC: number;
  pressureBar: number;
}

export interface TumCarbonYieldCurvePoint {
  tempC: number;
  equilibriumYieldPct: number;
  practicalYieldPct: number;
}

export interface TumCarbonSimulationOutput {
  provenance: Extract<DataProvenance, 'reference-placeholder'>;
  isReferenceSimulation: true;
  confirmedByTeam: false;
  massBalance: {
    dryAirKgPerHr: number;
    airCo2InKgPerHr: number;
    airH2oInKgPerHr: number;
    totalMassInKgPerHr: number;
    depletedAirKgPerHr: number;
    co2CapturedKgPerHr: number;
    h2oCondensateKgPerHr: number;
    co2DryKgPerHr: number;
    dryIceKgPerHr: number;
    co2RecycleSlipKgPerHr: number;
    handlingLossKgPerHr: number;
    storedCo2KgPerHr: number;
    totalMassOutKgPerHr: number;
    massConservationDeltaKgPerHr: number;
    airVolumetricFlowM3PerHr: number;
    airToCo2MassRatio: number;
  };
  cryo: {
    phaseRegime: TumCarbonCo2PhaseRegime;
    equilibriumSublimationPressureBar: number;
    sublimationTempAtPressureC: number;
    subcoolingMarginK: number;
    theoreticalYieldPct: number;
    dryIceYieldPct: number;
    cryoCop: number;
  };
  energy: {
    blowerElecKw: number;
    cryoThermalCoolingKw: number;
    cryoElecKw: number;
    bopElecKw: number;
    totalElecKw: number;
    desorptionThermalKw: number;
    annualElecMwhYr: number;
    annualThermalMwhYr: number;
    specificElecMwhPerTCo2Stored: number | null;
    specificThermalMwhPerTCo2Stored: number | null;
  };
  annual: {
    storedCo2TonnesYr: number;
    dryIceTonnesYr: number;
    capturedCo2TonnesYr: number;
    h2oCondensateTonnesYr: number;
  };
  emissions: {
    elecEmissionsTonnesYr: number;
    thermalEmissionsTonnesYr: number;
    netCo2RemovedTonnesYr: number;
    netRemovalEfficiencyPct: number;
    isNetCo2Negative: boolean;
  };
  scaleContext: {
    climateTargetCo2Ppm: 250;
    currentDeltaPpm: number;
    illustrativeGlobalDrawdownGtCo2: number;
    demonstratorAnnualShareFraction: number;
  };
  streams: readonly TumCarbonStreamSnapshot[];
}

export interface TumCarbonPresetConfig {
  id: Exclude<TumCarbonPresetId, 'custom'>;
  inputs: Omit<TumCarbonSimulatorInputs, 'presetId' | 'gridPresetId' | 'gridIntensityGCo2PerKwh'>;
}

export interface TumCarbonGridPresetConfig {
  id: Exclude<TumCarbonGridPresetId, 'custom'>;
  intensityGCo2PerKwh: number;
}

export const TUM_CARBON_CO2_CONSTANTS = {
  molarMassCo2GPerMol: 44.01,
  molarMassDryAirGPerMol: 28.97,
  sublimationTempCAt1Bar: -78.5,
  sublimationTempKAt1Bar: 194.65,
  sublimationPressureBar: 1.01325,
  triplePointTempC: -56.6,
  triplePointTempK: 216.55,
  triplePointPressureBar: 5.18,
  criticalPointTempC: 31.0,
  criticalPointTempK: 304.15,
  criticalPointPressureBar: 73.8,
  sublimationEnthalpyKjPerMol: 25.2,
  sublimationLatentHeatKjPerKg: 571.0,
  cpCo2GasKjPerKgK: 0.85,
  atmosphereGtCo2PerPpm: 7.81,
} as const;

export const TUM_CARBON_GRID_PRESETS: readonly TumCarbonGridPresetConfig[] = [
  { id: 'wind-solar', intensityGCo2PerKwh: 24 },
  { id: 'eu-mix', intensityGCo2PerKwh: 230 },
  { id: 'de-grid', intensityGCo2PerKwh: 380 },
  { id: 'coal-heavy', intensityGCo2PerKwh: 750 },
];

export const TUM_CARBON_PRESETS: readonly TumCarbonPresetConfig[] = [
  {
    id: 'demonstrator-ref',
    inputs: {
      targetCo2CaptureKgPerHr: 1.0,
      ambientCo2Ppm: 420,
      ambientTempC: 15,
      relativeHumidityPct: 55,
      dacCaptureEfficiencyPct: 70,
      desorptionTempC: 90,
      desorptionHeatMwhPerTCo2: 1.8,
      cryoTempC: -95,
      cryoPressureBar: 1.2,
      handlingSublimationLossPct: 5,
      operatingHoursPerYear: 4000,
    },
  },
  {
    id: 'lab-cryo-bench',
    inputs: {
      targetCo2CaptureKgPerHr: 0.25,
      ambientCo2Ppm: 420,
      ambientTempC: 20,
      relativeHumidityPct: 45,
      dacCaptureEfficiencyPct: 75,
      desorptionTempC: 85,
      desorptionHeatMwhPerTCo2: 2.0,
      cryoTempC: -105,
      cryoPressureBar: 1.5,
      handlingSublimationLossPct: 6,
      operatingHoursPerYear: 1500,
    },
  },
  {
    id: 'modular-pilot-ref',
    inputs: {
      targetCo2CaptureKgPerHr: 25.0,
      ambientCo2Ppm: 420,
      ambientTempC: 12,
      relativeHumidityPct: 65,
      dacCaptureEfficiencyPct: 72,
      desorptionTempC: 95,
      desorptionHeatMwhPerTCo2: 1.6,
      cryoTempC: -98,
      cryoPressureBar: 2.0,
      handlingSublimationLossPct: 3,
      operatingHoursPerYear: 8000,
    },
  },
];

export const DEFAULT_TUM_CARBON_INPUTS: TumCarbonSimulatorInputs = {
  presetId: 'demonstrator-ref',
  ...TUM_CARBON_PRESETS[0].inputs,
  gridPresetId: 'wind-solar',
  gridIntensityGCo2PerKwh: 24,
};

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampTumCarbonInputs(
  raw: TumCarbonSimulatorInputs,
): TumCarbonSimulatorInputs {
  return {
    presetId: raw.presetId,
    targetCo2CaptureKgPerHr: clamp(raw.targetCo2CaptureKgPerHr, 0.1, 250),
    ambientCo2Ppm: clamp(raw.ambientCo2Ppm, 350, 500),
    ambientTempC: clamp(raw.ambientTempC, -10, 40),
    relativeHumidityPct: clamp(raw.relativeHumidityPct, 10, 95),
    dacCaptureEfficiencyPct: clamp(raw.dacCaptureEfficiencyPct, 40, 85),
    desorptionTempC: clamp(raw.desorptionTempC, 60, 120),
    desorptionHeatMwhPerTCo2: clamp(raw.desorptionHeatMwhPerTCo2, 1.2, 2.6),
    cryoTempC: clamp(raw.cryoTempC, -120, 40),
    cryoPressureBar: clamp(raw.cryoPressureBar, 0.5, 80),
    handlingSublimationLossPct: clamp(raw.handlingSublimationLossPct, 0, 15),
    operatingHoursPerYear: clamp(raw.operatingHoursPerYear, 500, 8760),
    gridPresetId: raw.gridPresetId,
    gridIntensityGCo2PerKwh: clamp(raw.gridIntensityGCo2PerKwh, 0, 850),
  };
}

const B_SUB =
  Math.log(
    TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar /
      TUM_CARBON_CO2_CONSTANTS.sublimationPressureBar,
  ) /
  (1 / TUM_CARBON_CO2_CONSTANTS.sublimationTempKAt1Bar -
    1 / TUM_CARBON_CO2_CONSTANTS.triplePointTempK);

const B_VAP =
  Math.log(
    TUM_CARBON_CO2_CONSTANTS.criticalPointPressureBar /
      TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar,
  ) /
  (1 / TUM_CARBON_CO2_CONSTANTS.triplePointTempK -
    1 / TUM_CARBON_CO2_CONSTANTS.criticalPointTempK);

export function co2SublimationPressureBar(tempC: number): number {
  const tempK = Math.max(80, tempC + 273.15);
  return (
    TUM_CARBON_CO2_CONSTANTS.sublimationPressureBar *
    Math.exp(-B_SUB * (1 / tempK - 1 / TUM_CARBON_CO2_CONSTANTS.sublimationTempKAt1Bar))
  );
}

export function co2SublimationTempC(pressureBar: number): number {
  const safeP = Math.max(1e-4, pressureBar);
  const invT =
    1 / TUM_CARBON_CO2_CONSTANTS.sublimationTempKAt1Bar -
    Math.log(safeP / TUM_CARBON_CO2_CONSTANTS.sublimationPressureBar) / B_SUB;
  return 1 / invT - 273.15;
}

export function co2VaporPressureBar(tempC: number): number {
  const tempK = Math.max(180, tempC + 273.15);
  return (
    TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar *
    Math.exp(-B_VAP * (1 / tempK - 1 / TUM_CARBON_CO2_CONSTANTS.triplePointTempK))
  );
}

export function classifyCo2PhaseRegime(
  tempC: number,
  pressureBar: number,
): TumCarbonCo2PhaseRegime {
  if (
    tempC >= TUM_CARBON_CO2_CONSTANTS.criticalPointTempC &&
    pressureBar >= TUM_CARBON_CO2_CONSTANTS.criticalPointPressureBar
  ) {
    return 'supercritical';
  }
  if (tempC <= TUM_CARBON_CO2_CONSTANTS.triplePointTempC) {
    return pressureBar >= co2SublimationPressureBar(tempC) * 0.999
      ? 'solid-desublimation'
      : 'gas-no-deposition';
  }
  if (tempC < TUM_CARBON_CO2_CONSTANTS.criticalPointTempC) {
    return pressureBar >= co2VaporPressureBar(tempC)
      ? 'liquid-phase'
      : 'gas-no-deposition';
  }
  return 'gas-no-deposition';
}

export function computeAirMoistureKgPerKgDryAir(
  tempC: number,
  relativeHumidityPct: number,
  pressureBar = TUM_CARBON_CO2_CONSTANTS.sublimationPressureBar,
): number {
  const pSatHpa = 6.112 * Math.exp((17.62 * tempC) / (243.12 + tempC));
  const totalPressureHpa = pressureBar * 1000;
  const pVaporHpa = Math.min((relativeHumidityPct / 100) * pSatHpa, 0.9 * totalPressureHpa);
  return (0.62198 * pVaporHpa) / (totalPressureHpa - pVaporHpa);
}

export function buildSublimationCurvePoints(stepC = 2): readonly TumCarbonPhasePoint[] {
  const points: TumCarbonPhasePoint[] = [];
  for (let t = -120; t < TUM_CARBON_CO2_CONSTANTS.triplePointTempC; t += stepC) {
    points.push({ tempC: t, pressureBar: co2SublimationPressureBar(t) });
  }
  points.push({
    tempC: TUM_CARBON_CO2_CONSTANTS.triplePointTempC,
    pressureBar: TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar,
  });
  return points;
}

export function buildVaporCurvePoints(stepC = 2): readonly TumCarbonPhasePoint[] {
  const points: TumCarbonPhasePoint[] = [
    {
      tempC: TUM_CARBON_CO2_CONSTANTS.triplePointTempC,
      pressureBar: TUM_CARBON_CO2_CONSTANTS.triplePointPressureBar,
    },
  ];
  for (let t = -54; t < TUM_CARBON_CO2_CONSTANTS.criticalPointTempC; t += stepC) {
    points.push({ tempC: t, pressureBar: co2VaporPressureBar(t) });
  }
  points.push({
    tempC: TUM_CARBON_CO2_CONSTANTS.criticalPointTempC,
    pressureBar: TUM_CARBON_CO2_CONSTANTS.criticalPointPressureBar,
  });
  return points;
}

export function buildDesublimationYieldCurve(
  pressureBar: number,
  stepC = 2,
): readonly TumCarbonYieldCurvePoint[] {
  const safeP = clamp(pressureBar, 0.5, 80);
  const points: TumCarbonYieldCurvePoint[] = [];
  for (let t = -120; t <= -56; t += stepC) {
    const regime = classifyCo2PhaseRegime(t, safeP);
    if (regime === 'solid-desublimation') {
      const pSub = co2SublimationPressureBar(t);
      const eqFrac = Math.max(0, Math.min(1, 1 - pSub / safeP));
      const practicalFrac = Math.min(0.96, eqFrac * 0.95);
      points.push({
        tempC: t,
        equilibriumYieldPct: eqFrac * 100,
        practicalYieldPct: practicalFrac * 100,
      });
    } else {
      points.push({
        tempC: t,
        equilibriumYieldPct: 0,
        practicalYieldPct: 0,
      });
    }
  }
  return points;
}

export function simulateTumCarbonProcess(
  rawInputs: TumCarbonSimulatorInputs,
): TumCarbonSimulationOutput {
  const inputs = clampTumCarbonInputs(rawInputs);

  const co2MassFractionInDryAir =
    (inputs.ambientCo2Ppm * 1e-6 * TUM_CARBON_CO2_CONSTANTS.molarMassCo2GPerMol) /
    TUM_CARBON_CO2_CONSTANTS.molarMassDryAirGPerMol;

  const dacFrac = inputs.dacCaptureEfficiencyPct / 100;
  const co2CapturedKgPerHr = inputs.targetCo2CaptureKgPerHr;
  const dryAirKgPerHr = co2CapturedKgPerHr / (co2MassFractionInDryAir * dacFrac);
  const airCo2InKgPerHr = dryAirKgPerHr * co2MassFractionInDryAir;
  const inertDryAirKgPerHr = dryAirKgPerHr - airCo2InKgPerHr;

  const moistureRatio = computeAirMoistureKgPerKgDryAir(
    inputs.ambientTempC,
    inputs.relativeHumidityPct,
  );
  const airH2oInKgPerHr = dryAirKgPerHr * moistureRatio;
  const totalMassInKgPerHr = dryAirKgPerHr + airH2oInKgPerHr;

  // Co-adsorbed moisture carried to separation (reference scaling with ambient RH)
  const h2oPerCo2Ref = 1.2 + 1.6 * (inputs.relativeHumidityPct / 100);
  const h2oCondensateKgPerHr = Math.min(
    co2CapturedKgPerHr * h2oPerCo2Ref,
    0.5 * airH2oInKgPerHr,
  );

  const depletedAirKgPerHr =
    inertDryAirKgPerHr +
    (airCo2InKgPerHr - co2CapturedKgPerHr) +
    (airH2oInKgPerHr - h2oCondensateKgPerHr);

  const co2DryKgPerHr = co2CapturedKgPerHr;

  const phaseRegime = classifyCo2PhaseRegime(inputs.cryoTempC, inputs.cryoPressureBar);
  const equilibriumSublimationPressureBar = co2SublimationPressureBar(inputs.cryoTempC);
  const sublimationTempAtPressureC = co2SublimationTempC(inputs.cryoPressureBar);
  const subcoolingMarginK = sublimationTempAtPressureC - inputs.cryoTempC;

  let theoreticalYieldPct = 0;
  let dryIceYieldPct = 0;
  if (phaseRegime === 'solid-desublimation') {
    const eqFrac = Math.max(
      0,
      Math.min(1, 1 - equilibriumSublimationPressureBar / inputs.cryoPressureBar),
    );
    const practicalFrac = Math.min(0.96, eqFrac * 0.95);
    theoreticalYieldPct = eqFrac * 100;
    dryIceYieldPct = practicalFrac * 100;
  }

  const dryIceKgPerHr = co2DryKgPerHr * (dryIceYieldPct / 100);
  const co2RecycleSlipKgPerHr = co2DryKgPerHr - dryIceKgPerHr;
  const handlingLossKgPerHr = dryIceKgPerHr * (inputs.handlingSublimationLossPct / 100);
  const storedCo2KgPerHr = dryIceKgPerHr - handlingLossKgPerHr;

  const totalMassOutKgPerHr =
    depletedAirKgPerHr +
    h2oCondensateKgPerHr +
    co2RecycleSlipKgPerHr +
    handlingLossKgPerHr +
    storedCo2KgPerHr;
  const massConservationDeltaKgPerHr = Math.abs(totalMassInKgPerHr - totalMassOutKgPerHr);

  // Volumetric air flow & energy reference estimation
  const airDensityKgM3 =
    1.225 * (288.15 / (inputs.ambientTempC + 273.15));
  const airVolumetricFlowM3PerHr = totalMassInKgPerHr / airDensityKgM3;
  const airToCo2MassRatio = totalMassInKgPerHr / co2CapturedKgPerHr;

  // Blower power: 150 Pa contactor drop, 65% efficiency
  const blowerElecKw = ((airVolumetricFlowM3PerHr / 3600) * 150) / 0.65 / 1000;

  // Desorption thermal demand: 1 kg/h * 1 MWh/t = 1 kW
  const desorptionThermalKw = co2CapturedKgPerHr * inputs.desorptionHeatMwhPerTCo2;

  // Cryo cooling load & Carnot-scaled COP
  const sensibleCoolingKjPerHr =
    co2DryKgPerHr *
    TUM_CARBON_CO2_CONSTANTS.cpCo2GasKjPerKgK *
    Math.max(0, inputs.ambientTempC - inputs.cryoTempC);
  const latentCoolingKjPerHr =
    dryIceKgPerHr * TUM_CARBON_CO2_CONSTANTS.sublimationLatentHeatKjPerKg;
  const cryoThermalCoolingKw = (sensibleCoolingKjPerHr + latentCoolingKjPerHr) / 3600;

  const tColdK = inputs.cryoTempC + 273.15;
  const tHotK = Math.max(inputs.ambientTempC + 273.15, tColdK + 20);
  const copCarnot = tColdK / (tHotK - tColdK);
  const cryoCop = clamp(copCarnot * 0.28, 0.18, 2.5);
  const cryoElecKw = cryoThermalCoolingKw / cryoCop;

  // Auxiliary / vacuum / controls reference load
  const bopElecKw = 0.08 * (blowerElecKw + cryoElecKw) + co2CapturedKgPerHr * 0.06;
  const totalElecKw = blowerElecKw + cryoElecKw + bopElecKw;

  const annualElecMwhYr = (totalElecKw * inputs.operatingHoursPerYear) / 1000;
  const annualThermalMwhYr = (desorptionThermalKw * inputs.operatingHoursPerYear) / 1000;

  const capturedCo2TonnesYr = (co2CapturedKgPerHr * inputs.operatingHoursPerYear) / 1000;
  const dryIceTonnesYr = (dryIceKgPerHr * inputs.operatingHoursPerYear) / 1000;
  const storedCo2TonnesYr = (storedCo2KgPerHr * inputs.operatingHoursPerYear) / 1000;
  const h2oCondensateTonnesYr = (h2oCondensateKgPerHr * inputs.operatingHoursPerYear) / 1000;

  const specificElecMwhPerTCo2Stored =
    storedCo2KgPerHr > 0 ? totalElecKw / storedCo2KgPerHr : null;
  const specificThermalMwhPerTCo2Stored =
    storedCo2KgPerHr > 0 ? desorptionThermalKw / storedCo2KgPerHr : null;

  const gridFactorTCo2PerMwh = inputs.gridIntensityGCo2PerKwh / 1000;
  const elecEmissionsTonnesYr = annualElecMwhYr * gridFactorTCo2PerMwh;
  // Reference electrified heat-pump supply (COP 2.0) for thermal desorption emissions
  const thermalEmissionsTonnesYr = annualThermalMwhYr * gridFactorTCo2PerMwh * 0.5;
  const netCo2RemovedTonnesYr =
    storedCo2TonnesYr - elecEmissionsTonnesYr - thermalEmissionsTonnesYr;
  const netRemovalEfficiencyPct =
    storedCo2TonnesYr > 0 ? (netCo2RemovedTonnesYr / storedCo2TonnesYr) * 100 : 0;
  const isNetCo2Negative = netCo2RemovedTonnesYr <= 0;

  const currentDeltaPpm = Math.max(0, inputs.ambientCo2Ppm - 250);
  const illustrativeGlobalDrawdownGtCo2 =
    currentDeltaPpm * TUM_CARBON_CO2_CONSTANTS.atmosphereGtCo2PerPpm;
  const demonstratorAnnualShareFraction =
    illustrativeGlobalDrawdownGtCo2 > 0
      ? storedCo2TonnesYr / (illustrativeGlobalDrawdownGtCo2 * 1e9)
      : 0;

  const streams: readonly TumCarbonStreamSnapshot[] = [
    {
      id: 'ambient_air',
      massFlowKgPerHr: totalMassInKgPerHr,
      tempHintC: inputs.ambientTempC,
      species: 'CO₂, N₂, O₂, H₂O',
      fromStage: 'ambient',
      toStage: 'dac-intake',
    },
    {
      id: 'depleted_air',
      massFlowKgPerHr: depletedAirKgPerHr,
      tempHintC: inputs.ambientTempC,
      species: 'N₂, O₂, CO₂, H₂O',
      fromStage: 'dac-intake',
      toStage: 'exhaust',
    },
    {
      id: 'co2_wet',
      massFlowKgPerHr: co2CapturedKgPerHr + h2oCondensateKgPerHr,
      tempHintC: inputs.desorptionTempC,
      species: 'CO₂, H₂O',
      fromStage: 'dac-intake',
      toStage: 'co2-separation',
    },
    {
      id: 'h2o_condensate',
      massFlowKgPerHr: h2oCondensateKgPerHr,
      tempHintC: 25,
      species: 'H₂O(l)',
      fromStage: 'co2-separation',
      toStage: 'condensate',
    },
    {
      id: 'co2_dry',
      massFlowKgPerHr: co2DryKgPerHr,
      tempHintC: 25,
      species: 'CO₂(g)',
      fromStage: 'co2-separation',
      toStage: 'dry-ice-capture',
    },
    {
      id: 'co2_dry_ice',
      massFlowKgPerHr: dryIceKgPerHr,
      tempHintC: inputs.cryoTempC,
      species: 'CO₂(s)',
      fromStage: 'dry-ice-capture',
      toStage: 'permanent-storage',
    },
    {
      id: 'co2_recycle',
      massFlowKgPerHr: co2RecycleSlipKgPerHr,
      tempHintC: inputs.cryoTempC,
      species: 'CO₂(g)',
      fromStage: 'dry-ice-capture',
      toStage: 'co2-separation',
    },
    {
      id: 'co2_stored',
      massFlowKgPerHr: storedCo2KgPerHr,
      tempHintC: inputs.cryoTempC,
      species: 'CO₂(s)',
      fromStage: 'permanent-storage',
      toStage: 'sink',
    },
  ];

  return {
    provenance: 'reference-placeholder',
    isReferenceSimulation: true,
    confirmedByTeam: false,
    massBalance: {
      dryAirKgPerHr,
      airCo2InKgPerHr,
      airH2oInKgPerHr,
      totalMassInKgPerHr,
      depletedAirKgPerHr,
      co2CapturedKgPerHr,
      h2oCondensateKgPerHr,
      co2DryKgPerHr,
      dryIceKgPerHr,
      co2RecycleSlipKgPerHr,
      handlingLossKgPerHr,
      storedCo2KgPerHr,
      totalMassOutKgPerHr,
      massConservationDeltaKgPerHr,
      airVolumetricFlowM3PerHr,
      airToCo2MassRatio,
    },
    cryo: {
      phaseRegime,
      equilibriumSublimationPressureBar,
      sublimationTempAtPressureC,
      subcoolingMarginK,
      theoreticalYieldPct,
      dryIceYieldPct,
      cryoCop,
    },
    energy: {
      blowerElecKw,
      cryoThermalCoolingKw,
      cryoElecKw,
      bopElecKw,
      totalElecKw,
      desorptionThermalKw,
      annualElecMwhYr,
      annualThermalMwhYr,
      specificElecMwhPerTCo2Stored,
      specificThermalMwhPerTCo2Stored,
    },
    annual: {
      storedCo2TonnesYr,
      dryIceTonnesYr,
      capturedCo2TonnesYr,
      h2oCondensateTonnesYr,
    },
    emissions: {
      elecEmissionsTonnesYr,
      thermalEmissionsTonnesYr,
      netCo2RemovedTonnesYr,
      netRemovalEfficiencyPct,
      isNetCo2Negative,
    },
    scaleContext: {
      climateTargetCo2Ppm: 250,
      currentDeltaPpm,
      illustrativeGlobalDrawdownGtCo2,
      demonstratorAnnualShareFraction,
    },
    streams,
  };
}
