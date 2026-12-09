import {
  CARBON_TRUE_DENSITY_KG_M3,
  C_PER_CO2_MASS,
  H2O_PER_CO2_MASS,
  H2_PER_CO2_MASS,
  OPERATING_HOURS_PER_YEAR,
} from './chemistryConstants';
import type {
  CarbonProductTierConfig,
  CarbonProductTierId,
  GridMixPresetConfig,
  GridMixPresetId,
  IndustryPresetConfig,
  IndustryPresetId,
  SimulationOutput,
  SimulatorInputs,
} from './types';

export const INDUSTRY_PRESETS: Record<Exclude<IndustryPresetId, 'custom'>, IndustryPresetConfig> = {
  cement: {
    id: 'cement',
    defaultAnnualCo2Tonnes: 15000,
    flueGasCo2VolPct: 20,
    isBiogenic: false,
    recommendedCaptureTech: 'amine',
    defaultWasteHeatCoveragePct: 35,
    so2PpmRange: '50–300 ppm',
    labelDe: 'Zementwerk (Klinkerofen)',
    labelEn: 'Cement Plant (Kiln Flue Gas)',
    impuritiesDe: '50–300 ppm SO₂, NOₓ, Feinstaub, ~6–10 Vol.-% O₂',
    impuritiesEn: '50–300 ppm SO₂, NOₓ, particulate dust, ~6–10 vol% O₂',
  },
  steel: {
    id: 'steel',
    defaultAnnualCo2Tonnes: 25000,
    flueGasCo2VolPct: 22,
    isBiogenic: false,
    recommendedCaptureTech: 'psa-membrane',
    defaultWasteHeatCoveragePct: 50,
    so2PpmRange: 'H₂S/COS + Spuren SO₂',
    labelDe: 'Stahlwerk & Gießerei',
    labelEn: 'Steelworks & Foundry',
    impuritiesDe: 'H₂S/COS, Spuren SO₂, CO-Begleitgas, Metallstäube',
    impuritiesEn: 'H₂S/COS, trace SO₂, accompanying CO, metallic particulates',
  },
  biogas: {
    id: 'biogas',
    defaultAnnualCo2Tonnes: 3500,
    flueGasCo2VolPct: 40,
    isBiogenic: true,
    recommendedCaptureTech: 'psa-membrane',
    defaultWasteHeatCoveragePct: 100,
    so2PpmRange: '50–2.000 ppm H₂S',
    labelDe: 'Biogas- & Chemie-Aufbereitung',
    labelEn: 'Biogas & Chemical Upgrading',
    impuritiesDe: '50–2.000 ppm H₂S, Siloxane, Wasserdampf (biogenes CO₂)',
    impuritiesEn: '50–2,000 ppm H₂S, siloxanes, moisture (biogenic CO₂)',
  },
  'sme-chp': {
    id: 'sme-chp',
    defaultAnnualCo2Tonnes: 1500,
    flueGasCo2VolPct: 8,
    isBiogenic: false,
    recommendedCaptureTech: 'amine',
    defaultWasteHeatCoveragePct: 60,
    so2PpmRange: '< 10 ppm SO₂',
    labelDe: 'KMU-Heizkraftwerk (BHKW)',
    labelEn: 'SME Combined Heat & Power',
    impuritiesDe: '< 10 ppm SO₂, NOₓ, 8–12 Vol.-% O₂ im Abgas',
    impuritiesEn: '< 10 ppm SO₂, NOₓ, 8–12 vol% O₂ in exhaust gas',
  },
};

export const GRID_MIX_PRESETS: Record<Exclude<GridMixPresetId, 'custom'>, GridMixPresetConfig> = {
  'wind-solar': {
    id: 'wind-solar',
    intensityGCo2PerKwh: 24,
    defaultPriceEurPerMwh: 45,
    sourceNote: 'IPCC AR5 WG3 / Wind-PV PPA (11–48 g CO₂e/kWh)',
    labelDe: 'Wind-/PV-Überschussstrom (PPA)',
    labelEn: 'Wind/Solar Surplus Power (PPA)',
  },
  'eu-mix': {
    id: 'eu-mix',
    intensityGCo2PerKwh: 178.5,
    defaultPriceEurPerMwh: 85,
    sourceNote: 'EEA 2025 EU-27 Strommix (178,5 g CO₂e/kWh)',
    labelDe: 'EU-27 Strommix (Durchschnitt)',
    labelEn: 'EU-27 Grid Mix (Average)',
  },
  'de-grid': {
    id: 'de-grid',
    intensityGCo2PerKwh: 352,
    defaultPriceEurPerMwh: 105,
    sourceNote: 'UBA 16/2026 DE-Mix direkt 352 g (406 g inkl. Vorkette)',
    labelDe: 'Deutscher Strommix (UBA 2025)',
    labelEn: 'German Grid Mix (UBA 2025)',
  },
  'coal-heavy': {
    id: 'coal-heavy',
    intensityGCo2PerKwh: 820,
    defaultPriceEurPerMwh: 95,
    sourceNote: 'IPCC Kohlenstaub-Kraftwerk (~820 g CO₂e/kWh)',
    labelDe: 'Kohlestrom-Netz (Referenz-Warnfall)',
    labelEn: 'Coal-Heavy Grid (Warning Case)',
  },
};

export const CARBON_PRODUCT_TIERS: Record<CarbonProductTierId, CarbonProductTierConfig> = {
  storage: {
    id: 'storage',
    defaultPriceEurPerTC: 0,
    minPriceEurPerTC: 0,
    maxPriceEurPerTC: 0,
    requiresPostPurification: false,
    labelDe: 'Dauerhafte Deponie-/Monolithlagerung',
    labelEn: 'Permanent Vault / Monolith Storage',
    caveatDe: 'Keine Erlöse; sichere, volumenarme Lagerung ohne Leckagerisiko.',
    caveatEn: 'Zero revenue; safe low-volume dry storage without leakage risk.',
  },
  'concrete-asphalt': {
    id: 'concrete-asphalt',
    defaultPriceEurPerTC: 100,
    minPriceEurPerTC: 50,
    maxPriceEurPerTC: 150,
    requiresPostPurification: false,
    labelDe: 'Zuschlagstoff Beton / Asphalt',
    labelEn: 'Concrete / Asphalt Mineral Additive',
    caveatDe: 'Direkte Nutzung des Roh-Kohlenstoffs nach Fe-Magnetabscheidung möglich.',
    caveatEn: 'Direct utilization of raw solid carbon possible after magnetic Fe separation.',
  },
  'carbon-black': {
    id: 'carbon-black',
    defaultPriceEurPerTC: 1100,
    minPriceEurPerTC: 850,
    maxPriceEurPerTC: 1300,
    requiresPostPurification: true,
    labelDe: 'Industrieruß (Carbon Black, nachgereinigt)',
    labelEn: 'Industrial Carbon Black (Purified)',
    caveatDe: 'Erfordert Magnetabscheidung & Säurewäsche zur Katalysator-Entfernung.',
    caveatEn: 'Requires magnetic separation & acid washing to remove catalyst residues.',
  },
  'battery-graphite': {
    id: 'battery-graphite',
    defaultPriceEurPerTC: 3800,
    minPriceEurPerTC: 3500,
    maxPriceEurPerTC: 4800,
    requiresPostPurification: true,
    labelDe: 'Batterie-Anodengraphit (aufbereitet)',
    labelEn: 'Battery Anode Graphite (Upgraded)',
    caveatDe: 'Erfordert Säurelaugung & Hochtemperatur-Graphitierung (>2.500 °C).',
    caveatEn: 'Requires acid leaching & high-temperature graphitization (>2,500 °C).',
  },
};

export const DEFAULT_SIMULATOR_INPUTS: SimulatorInputs = {
  presetId: 'cement',
  annualCo2Tonnes: 15000,
  electrolyzerKwhPerKgH2: 52.5,
  captureTech: 'amine',
  wasteHeatCoveragePct: 35,
  waterRecoveryPct: 95,
  bulkDensityKgM3: 450,
  electricityPriceEurPerMwh: 45,
  gridPresetId: 'wind-solar',
  gridIntensityGCo2PerKwh: 24,
  reactorMode: 's-bosch',
  showReferenceCorridor: true,
  etsPriceEurPerTCo2: 82,
  carbonProductTier: 'concrete-asphalt',
  carbonPriceEurPerTC: 100,
};

const MEA_GROSS_HEAT_MWH_TH_PER_T = 3.5 / 3.6;
const NG_BOILER_EF_G_PER_KWHTH = 224;
const STEAM_PRICE_EUR_PER_MWHTH = 35;

function assertFinite(value: number, name: string): number {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
  return value;
}

function assertPositiveFinite(value: number, name: string): number {
  assertFinite(value, name);
  if (value <= 0) {
    throw new RangeError(`${name} must be strictly positive`);
  }
  return value;
}

function clampRange(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export interface BoschMassBalance {
  co2InKg: number;
  h2InKg: number;
  carbonOutKg: number;
  h2oOutKg: number;
  totalInKg: number;
  totalOutKg: number;
  conservationDeltaKg: number;
}

export function calculateBoschMassBalance(co2MassKg: number): BoschMassBalance {
  const co2InKg = assertPositiveFinite(co2MassKg, 'co2MassKg');
  const h2InKg = co2InKg * H2_PER_CO2_MASS;
  const carbonOutKg = co2InKg * C_PER_CO2_MASS;
  const h2oOutKg = co2InKg * H2O_PER_CO2_MASS;
  const totalInKg = co2InKg + h2InKg;
  const totalOutKg = carbonOutKg + h2oOutKg;
  return {
    co2InKg,
    h2InKg,
    carbonOutKg,
    h2oOutKg,
    totalInKg,
    totalOutKg,
    conservationDeltaKg: Math.abs(totalInKg - totalOutKg),
  };
}

export function simulatePlant(inputs: SimulatorInputs): SimulationOutput {
  const co2InputTonnes = assertPositiveFinite(inputs.annualCo2Tonnes, 'annualCo2Tonnes');
  const electrolyzerKwhPerKgH2 = assertPositiveFinite(
    inputs.electrolyzerKwhPerKgH2,
    'electrolyzerKwhPerKgH2',
  );
  const bulkDensityKgM3 = assertPositiveFinite(inputs.bulkDensityKgM3, 'bulkDensityKgM3');

  const wasteHeatCoveragePct = clampRange(
    assertFinite(inputs.wasteHeatCoveragePct, 'wasteHeatCoveragePct'),
    0,
    100,
  );
  const waterRecoveryPct = clampRange(
    assertFinite(inputs.waterRecoveryPct, 'waterRecoveryPct'),
    0,
    100,
  );
  const electricityPriceEurPerMwh = Math.max(
    0,
    assertFinite(inputs.electricityPriceEurPerMwh, 'electricityPriceEurPerMwh'),
  );
  const gridIntensityGCo2PerKwh = Math.max(
    0,
    assertFinite(inputs.gridIntensityGCo2PerKwh, 'gridIntensityGCo2PerKwh'),
  );
  const etsPriceEurPerTCo2 = Math.max(
    0,
    assertFinite(inputs.etsPriceEurPerTCo2, 'etsPriceEurPerTCo2'),
  );
  const carbonPriceEurPerTC = Math.max(
    0,
    assertFinite(inputs.carbonPriceEurPerTC, 'carbonPriceEurPerTC'),
  );

  // 1. Stoichiometry & exact mass conservation
  const perTonneCo2Kg = {
    co2In: 1000,
    h2In: 1000 * H2_PER_CO2_MASS,
    cOut: 1000 * C_PER_CO2_MASS,
    h2oOut: 1000 * H2O_PER_CO2_MASS,
  };

  const h2InputTonnes = co2InputTonnes * H2_PER_CO2_MASS;
  const carbonOutputTonnes = co2InputTonnes * C_PER_CO2_MASS;
  const h2oLoopTonnes = co2InputTonnes * H2O_PER_CO2_MASS;
  const massConservationDeltaTonnes = Math.abs(
    co2InputTonnes + h2InputTonnes - (carbonOutputTonnes + h2oLoopTonnes),
  );
  const makeupWaterM3Yr = h2oLoopTonnes * (1 - waterRecoveryPct / 100);
  const carbonBulkVolumeM3Yr = (carbonOutputTonnes * 1000) / bulkDensityKgM3;
  const carbonTrueVolumeM3Yr = (carbonOutputTonnes * 1000) / CARBON_TRUE_DENSITY_KG_M3;

  // 2. Energy demand
  const electrolyzerMwhYr = h2InputTonnes * electrolyzerKwhPerKgH2;
  const electrolyzerMw = electrolyzerMwhYr / OPERATING_HOURS_PER_YEAR;
  const captureElecMwhYr = co2InputTonnes * (inputs.captureTech === 'amine' ? 0.15 : 0.22);
  const captureNetHeatMwhThYr =
    inputs.captureTech === 'amine'
      ? co2InputTonnes * MEA_GROSS_HEAT_MWH_TH_PER_T * (1 - wasteHeatCoveragePct / 100)
      : 0;
  const boschBopMwhYr = co2InputTonnes * (inputs.reactorMode === 's-bosch' ? 0.3 : 0.45);
  const totalElecMwhYr = electrolyzerMwhYr + captureElecMwhYr + boschBopMwhYr;
  const specificElecMwhPerTCo2 = totalElecMwhYr / co2InputTonnes;

  // 3. 40-ft ISO container technical reference sizing
  const electrolyzerContainers = Math.max(1, Math.ceil(electrolyzerMw / 2.2));
  const capturePretreatContainers = Math.max(1, Math.ceil(co2InputTonnes / 12000));
  const reactorCarbonContainers = Math.max(1, Math.ceil(co2InputTonnes / 15000));
  const totalContainers40Ft =
    electrolyzerContainers + capturePretreatContainers + reactorCarbonContainers;
  const footprintM2 = totalContainers40Ft * 45;

  // 4. Net-CO₂ abatement & break-even grid intensity
  const elecEmissionsTonnesYr = totalElecMwhYr * (gridIntensityGCo2PerKwh / 1000);
  const thermalEmissionsTonnesYr = captureNetHeatMwhThYr * (NG_BOILER_EF_G_PER_KWHTH / 1000);
  const netCo2AbatedTonnesYr = co2InputTonnes - elecEmissionsTonnesYr - thermalEmissionsTonnesYr;
  const netAbatementPct = (netCo2AbatedTonnesYr / co2InputTonnes) * 100;
  const thermalEmPerT = (captureNetHeatMwhThYr / co2InputTonnes) * (NG_BOILER_EF_G_PER_KWHTH / 1000);
  const breakevenGridIntensityGPerKwh = Math.max(
    0,
    (1000 * (1 - thermalEmPerT)) / specificElecMwhPerTCo2,
  );
  const isNetCo2Negative = netCo2AbatedTonnesYr <= 0;

  // 5. OPEX & toggleable reference corridor (€/t CO₂)
  const consumablesPerT = 4.0 + (inputs.captureTech === 'amine' ? 6.0 : 3.0);
  const elecCostEurYr = totalElecMwhYr * electricityPriceEurPerMwh;
  const heatCostEurYr = captureNetHeatMwhThYr * STEAM_PRICE_EUR_PER_MWHTH;
  const consumablesCostEurYr = co2InputTonnes * consumablesPerT;
  const totalOpexEurYr = elecCostEurYr + heatCostEurYr + consumablesCostEurYr;
  const totalOpexEurPerTCo2 = totalOpexEurYr / co2InputTonnes;

  // EU-ETS avoidance credit applies strictly to positive net-abated CO₂
  const etsAvoidanceEurPerTCo2 =
    (Math.max(0, netCo2AbatedTonnesYr) * etsPriceEurPerTCo2) / co2InputTonnes;
  const carbonRevenueEurPerTCo2 = (carbonOutputTonnes * carbonPriceEurPerTC) / co2InputTonnes;
  const netCostAfterCorridorEurPerTCo2 =
    totalOpexEurPerTCo2 - etsAvoidanceEurPerTCo2 - carbonRevenueEurPerTCo2;

  return {
    perTonneCo2Kg,
    annual: {
      co2InputTonnes,
      h2InputTonnes,
      carbonOutputTonnes,
      h2oLoopTonnes,
      makeupWaterM3Yr,
      massConservationDeltaTonnes,
      carbonBulkVolumeM3Yr,
      carbonTrueVolumeM3Yr,
    },
    energy: {
      electrolyzerMwhYr,
      electrolyzerMw,
      captureElecMwhYr,
      captureNetHeatMwhThYr,
      boschBopMwhYr,
      totalElecMwhYr,
      specificElecMwhPerTCo2,
    },
    sizing: {
      electrolyzerContainers,
      capturePretreatContainers,
      reactorCarbonContainers,
      totalContainers40Ft,
      footprintM2,
    },
    emissions: {
      elecEmissionsTonnesYr,
      thermalEmissionsTonnesYr,
      netCo2AbatedTonnesYr,
      netAbatementPct,
      breakevenGridIntensityGPerKwh,
      isNetCo2Negative,
    },
    economics: {
      elecCostEurYr,
      heatCostEurYr,
      consumablesCostEurYr,
      totalOpexEurYr,
      totalOpexEurPerTCo2,
      etsAvoidanceEurPerTCo2,
      carbonRevenueEurPerTCo2,
      netCostAfterCorridorEurPerTCo2,
    },
  };
}
