export type Language = 'de' | 'en';
export type ThemeMode = 'dark' | 'light';
export type WorkbenchTabId =
  | 'plant-explorer'
  | 'plant-3d'
  | 'simulator'
  | 'thermodynamics'
  | 'comparison'
  | 'briefing';
export type ReactorMode = 'single-stage' | 's-bosch';

export type PlantModuleId =
  | 'flue-gas-treatment'
  | 'co2-capture'
  | 'electrolyzer-water-loop'
  | 'bosch-reactor'
  | 'heat-exchanger-condenser'
  | 'carbon-discharge';

export type StreamId =
  | 'flue_gas'
  | 'co2_pure'
  | 'green_h2'
  | 'syngas'
  | 'h2o_recycle'
  | 'solid_carbon'
  | 'waste_heat';

export type IndustryPresetId = 'cement' | 'steel' | 'biogas' | 'sme-chp' | 'custom';
export type CaptureTechId = 'amine' | 'psa-membrane';
export type GridMixPresetId = 'wind-solar' | 'eu-mix' | 'de-grid' | 'coal-heavy' | 'custom';
export type CarbonProductTierId = 'storage' | 'concrete-asphalt' | 'carbon-black' | 'battery-graphite';

export interface SimulatorInputs {
  presetId: IndustryPresetId;
  annualCo2Tonnes: number; // 500 .. 50000 t/a
  electrolyzerKwhPerKgH2: number; // 50 .. 55 kWh/kg H₂ (default 52.5)
  captureTech: CaptureTechId; // 'amine' | 'psa-membrane'
  wasteHeatCoveragePct: number; // 0 .. 100 %
  waterRecoveryPct: number; // 80 .. 100 % (default 95)
  bulkDensityKgM3: number; // 300 .. 600 kg/m³ (default 450)
  electricityPriceEurPerMwh: number; // 10 .. 200 €/MWh (default 45)
  gridPresetId: GridMixPresetId;
  gridIntensityGCo2PerKwh: number; // 0 .. 850 g CO₂e/kWh (default 24)
  reactorMode: ReactorMode; // synced with P&ID Explorer (default 's-bosch')
  showReferenceCorridor: boolean; // toggleable EU-ETS & C valorization corridor
  etsPriceEurPerTCo2: number; // 40 .. 150 €/t CO₂ (default 82)
  carbonProductTier: CarbonProductTierId; // default 'concrete-asphalt'
  carbonPriceEurPerTC: number; // preset-linked €/t C (default 100)
}

export interface SimulationOutput {
  perTonneCo2Kg: { co2In: number; h2In: number; cOut: number; h2oOut: number };
  annual: {
    co2InputTonnes: number;
    h2InputTonnes: number;
    carbonOutputTonnes: number;
    h2oLoopTonnes: number;
    makeupWaterM3Yr: number;
    massConservationDeltaTonnes: number; // |in - out| < 1e-9 (satisfies < 1e-6)
    carbonBulkVolumeM3Yr: number;
    carbonTrueVolumeM3Yr: number;
  };
  energy: {
    electrolyzerMwhYr: number;
    electrolyzerMw: number; // at 8000 h/yr
    captureElecMwhYr: number;
    captureNetHeatMwhThYr: number;
    boschBopMwhYr: number;
    totalElecMwhYr: number;
    specificElecMwhPerTCo2: number;
  };
  sizing: {
    electrolyzerContainers: number;
    capturePretreatContainers: number;
    reactorCarbonContainers: number;
    totalContainers40Ft: number;
    footprintM2: number;
  };
  emissions: {
    elecEmissionsTonnesYr: number;
    thermalEmissionsTonnesYr: number;
    netCo2AbatedTonnesYr: number;
    netAbatementPct: number;
    breakevenGridIntensityGPerKwh: number;
    /** True when netCo2AbatedTonnesYr <= 0 (net-emitting above grid break-even). */
    isNetCo2Negative: boolean;
  };
  economics: {
    elecCostEurYr: number;
    heatCostEurYr: number;
    consumablesCostEurYr: number;
    totalOpexEurYr: number;
    totalOpexEurPerTCo2: number;
    etsAvoidanceEurPerTCo2: number;
    carbonRevenueEurPerTCo2: number;
    netCostAfterCorridorEurPerTCo2: number;
  };
}

// --- Preset & Reference Config Contracts ---
export interface IndustryPresetConfig {
  id: Exclude<IndustryPresetId, 'custom'>;
  defaultAnnualCo2Tonnes: number;
  flueGasCo2VolPct: number;
  isBiogenic: boolean;
  recommendedCaptureTech: CaptureTechId;
  defaultWasteHeatCoveragePct: number;
  so2PpmRange: string;
  labelDe: string;
  labelEn: string;
  impuritiesDe: string;
  impuritiesEn: string;
}

export interface GridMixPresetConfig {
  id: Exclude<GridMixPresetId, 'custom'>;
  intensityGCo2PerKwh: number;
  defaultPriceEurPerMwh: number;
  sourceNote: string;
  labelDe: string;
  labelEn: string;
}

export interface CarbonProductTierConfig {
  id: CarbonProductTierId;
  defaultPriceEurPerTC: number;
  minPriceEurPerTC: number;
  maxPriceEurPerTC: number;
  requiresPostPurification: boolean;
  labelDe: string;
  labelEn: string;
  caveatDe: string;
  caveatEn: string;
}

// --- Thermodynamics Engine Contracts ---
export type ReactionId =
  | 'bosch_overall'
  | 'bosch_liquid'
  | 'rwgs'
  | 'co_hyd'
  | 'boudouard'
  | 'sabatier';

export type ThermoEquilibriumMode = 'bosch-selective' | 'full-cho' | 's-bosch';
export type ThermoPressureBar = 1 | 5;
export type ThermoRegimeId = 'sabatier-kinetic-limit' | 'bosch-window' | 'rwgs-gasification';

export interface ReactionMetadata {
  id: ReactionId;
  equationUnicode: string;
  isOverall: boolean;
  dH298KjMol: number;
  dG298KjMol: number;
  dS298JMolK: number;
  crossoverTempC: number | null;
  nameDe: string;
  nameEn: string;
  noteDe: string;
  noteEn: string;
}

export interface ReactionThermoValues {
  dH_kJmol: number;
  dG_kJmol: number;
  dS_JmolK: number;
  log10Kp: number;
  isSpontaneous: boolean;
}

export interface ThermoPointResult {
  tempC: number;
  tempK: number;
  regime: ThermoRegimeId;
  reactions: Record<ReactionId, ReactionThermoValues>;
  kineticsIndexPct: number;
  cokingRiskPct: number;
}

export interface EquilibriumSpeciesPoint {
  tempC: number;
  pressureBar: ThermoPressureBar;
  mode: ThermoEquilibriumMode;
  cYieldPct: number;
  coPct: number;
  co2Pct: number;
  ch4Pct: number;
  h2MolPerMolCo2: number;
  h2oMolPerMolCo2: number;
  stage1CoConversionPct?: number;
  isKineticallyLimited: boolean;
}

// --- Plant Topology & Stream Contracts ---
export interface PlantReactorStageSpec {
  tag: string;
  nameDe: string;
  nameEn: string;
  tempRange: string;
  pressureRange: string;
  noteDe: string;
  noteEn: string;
}

export interface PlantModuleSpec {
  id: PlantModuleId;
  tag: string;
  nameDe: string;
  nameEn: string;
  tempRange: string;
  pressureRange: string;
  reactionUnicode: string | null;
  functionDe: string;
  functionEn: string;
  catalystsMaterialsDe: string;
  catalystsMaterialsEn: string;
  engineeringNotesDe: string;
  engineeringNotesEn: string;
  connectedStreams: StreamId[];
  sboschStages?: PlantReactorStageSpec[];
}

export interface StreamFlowSpec {
  id: StreamId;
  labelDe: string;
  labelEn: string;
  fromUnit: string;
  toUnit: string;
  visibleInModes: ReactorMode[];
  massFlowKgPerHr: number | null;
  annualTonnesPerYr: number | null;
  thermalPowerMw: number | null;
  unitLabel: string;
  compositionNoteDe: string;
  compositionNoteEn: string;
}

export interface PlantTopologySnapshot {
  reactorMode: ReactorMode;
  modules: PlantModuleSpec[];
  streams: StreamFlowSpec[];
}

// --- Comparison Matrix Contracts ---
export type ComparisonCategoryId = 'all' | 'permanence' | 'energy' | 'process' | 'economics';
export type ComparisonScenarioId = 'balanced' | 'no-pipeline' | 'surplus-power' | 'permanent-sink';
export type ComparisonTechId = 'bosch' | 'ccs' | 'sabatier';
export type CriterionRating = 'advantage' | 'neutral' | 'constraint';
export type ComparisonCriterionId =
  | 'storage-permanence'
  | 'pipeline-dependency'
  | 'h2-electricity-demand'
  | 'water-balance'
  | 'catalyst-process-challenges'
  | 'thermal-integration'
  | 'product-valorization'
  | 'trl-modularity';

export interface ComparisonTechCell {
  headlineDe: string;
  headlineEn: string;
  detailDe: string;
  detailEn: string;
  rating: CriterionRating;
}

export interface ComparisonCriterion {
  id: ComparisonCriterionId;
  category: Exclude<ComparisonCategoryId, 'all'>;
  titleDe: string;
  titleEn: string;
  bosch: ComparisonTechCell;
  ccs: ComparisonTechCell;
  sabatier: ComparisonTechCell;
  highlightedInScenarios: ComparisonScenarioId[];
}

export interface ComparisonScenario {
  id: ComparisonScenarioId;
  labelDe: string;
  labelEn: string;
  takeawayDe: string;
  takeawayEn: string;
  recommendedTech: ComparisonTechId;
}

export type Valve3DId =
  | 'v-201-co2'
  | 'v-301-h2'
  | 'v-401-sbosch'
  | 'v-402-recycle'
  | 'v-501-h2o'
  | 'v-601-carbon';

export type ValveState = 'open' | 'throttled' | 'closed';

export type ValveActuatorType = 'control' | 'handwheel' | 'lockhopper';

export type OperatingScenarioId =
  | 'optimal'
  | 'cold-sabatier'
  | 'hot-rwgs'
  | 'emergency-shutdown';


