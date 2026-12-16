export type TumCarbonTabId =
  | 'overview'
  | 'pathway'
  | 'simulator'
  | 'thermodynamics'
  | 'subteams';

export type DataProvenance = 'physical-constant' | 'reference-placeholder' | 'vision-target';

export type TumCarbonStageId =
  | 'dac-intake'
  | 'co2-separation'
  | 'dry-ice-capture'
  | 'permanent-storage';

export type TumCarbonSubteamId =
  | 'process-thermo'
  | 'mechanics-cad-demonstrator'
  | 'balance-storage'
  | 'outreach-sponsors';

export type TumCarbonScaleId = 'demonstrator' | 'pilot-module' | 'target-horizon-250ppm';

export type TumCarbonFutureModuleId =
  | 'process-simulator'
  | 'scene-3d-demonstrator'
  | 'subteam-scenarios'
  | 'demonstrator-telemetry';

export type TumCarbonDesignSlotId =
  | 'demonstrator-capture-rate'
  | 'electrical-power-demand'
  | 'thermal-regeneration-demand'
  | 'dry-ice-conversion-yield'
  | 'storage-verification-horizon'
  | 'project-funding-budget';

export interface TumCarbonPhysicalConstants {
  readonly co2MolarMassGPerMol: 44.01;
  readonly co2SublimationTempCAt1Bar: -78.5;
  readonly co2TriplePointTempC: -56.6;
  readonly co2TriplePointPressureBar: 5.18;
  readonly co2SublimationEnthalpyKjPerMol: 25.2;
  readonly ambientAirCo2ReferencePpm: 420;
}

export interface TumCarbonPathwayStage {
  readonly id: TumCarbonStageId;
  readonly order: 1 | 2 | 3 | 4;
  readonly tag: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
  readonly inputSpecies: readonly string[];
  readonly outputSpecies: readonly string[];
  readonly temperatureWindowC: readonly [number, number] | null;
  readonly pressureWindowBar: readonly [number, number] | null;
  readonly provenance: DataProvenance;
  readonly isPlaceholder: boolean;
  readonly confirmedByTeam: false;
  readonly primarySubteams: readonly TumCarbonSubteamId[];
  readonly plannedModuleHooks: readonly TumCarbonFutureModuleId[];
}

export interface TumCarbonDesignPlaceholder {
  readonly id: TumCarbonDesignSlotId;
  readonly provenance: 'reference-placeholder';
  readonly isPlaceholder: true;
  readonly confirmedByTeam: false;
  readonly value: null;
  readonly unit: string;
  readonly relatedStage: TumCarbonStageId | 'system';
  readonly ownerSubteam: TumCarbonSubteamId;
}

export interface TumCarbonSubteamArea {
  readonly id: TumCarbonSubteamId;
  readonly code: 'ST-01' | 'ST-02' | 'ST-03' | 'ST-04';
  readonly status: 'foundation-placeholder';
  readonly relatedStages: readonly TumCarbonStageId[];
  readonly plannedCapabilities: readonly TumCarbonFutureModuleId[];
}

export interface TumCarbonScaleHorizon {
  readonly id: TumCarbonScaleId;
  readonly order: 1 | 2 | 3;
  readonly provenance: DataProvenance;
  readonly isPlaceholder: boolean;
  readonly confirmedByTeam: false;
  readonly targetAtmosphereCo2Ppm?: number;
}

export interface TumCarbonFutureModuleSlot {
  readonly id: TumCarbonFutureModuleId;
  readonly status: 'planned-hook';
  readonly dependsOnSubteams: readonly TumCarbonSubteamId[];
}

export interface TumCarbonReferenceModel {
  readonly projectCode: 'PL-03 · TUM-CARBON';
  readonly organizationName: 'TUM Carbon Removal Initiative e.V.';
  readonly schemaVersion: '0.1.0-foundation';
  readonly modelStatus: 'reference-foundation';
  readonly containsConfirmedTeamMeasurements: false;
  readonly containsConfirmedFundingData: false;
  readonly climateTargetCo2Ppm: 250;
  readonly physicalConstants: TumCarbonPhysicalConstants;
  readonly pathwayStages: readonly TumCarbonPathwayStage[];
  readonly subteams: readonly TumCarbonSubteamArea[];
  readonly scaleHorizons: readonly TumCarbonScaleHorizon[];
  readonly designPlaceholders: readonly TumCarbonDesignPlaceholder[];
  readonly futureModules: readonly TumCarbonFutureModuleSlot[];
}

export const TUM_CARBON_TAB_ORDER: readonly TumCarbonTabId[] = [
  'overview',
  'pathway',
  'simulator',
  'thermodynamics',
  'subteams',
] as const;

export const TUM_CARBON_REFERENCE_MODEL: TumCarbonReferenceModel = {
  projectCode: 'PL-03 · TUM-CARBON',
  organizationName: 'TUM Carbon Removal Initiative e.V.',
  schemaVersion: '0.1.0-foundation',
  modelStatus: 'reference-foundation',
  containsConfirmedTeamMeasurements: false,
  containsConfirmedFundingData: false,
  climateTargetCo2Ppm: 250,
  physicalConstants: {
    co2MolarMassGPerMol: 44.01,
    co2SublimationTempCAt1Bar: -78.5,
    co2TriplePointTempC: -56.6,
    co2TriplePointPressureBar: 5.18,
    co2SublimationEnthalpyKjPerMol: 25.2,
    ambientAirCo2ReferencePpm: 420,
  },
  pathwayStages: [
    {
      id: 'dac-intake',
      order: 1,
      tag: 'TC-100',
      inputSpecies: ['CO₂', 'N₂', 'O₂', 'H₂O'],
      outputSpecies: ['CO₂', 'H₂O', 'N₂', 'O₂'],
      temperatureWindowC: [-10, 40],
      pressureWindowBar: [0.95, 1.05],
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      primarySubteams: ['process-thermo', 'mechanics-cad-demonstrator'],
      plannedModuleHooks: ['process-simulator', 'scene-3d-demonstrator', 'demonstrator-telemetry'],
    },
    {
      id: 'co2-separation',
      order: 2,
      tag: 'TC-200',
      inputSpecies: ['CO₂', 'H₂O', 'N₂', 'O₂'],
      outputSpecies: ['CO₂', 'H₂O'],
      temperatureWindowC: [60, 120],
      pressureWindowBar: [0.1, 1.5],
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      primarySubteams: ['process-thermo', 'mechanics-cad-demonstrator'],
      plannedModuleHooks: ['process-simulator', 'demonstrator-telemetry'],
    },
    {
      id: 'dry-ice-capture',
      order: 3,
      tag: 'TC-300',
      inputSpecies: ['CO₂'],
      outputSpecies: ['CO₂(s)', 'CO₂'],
      temperatureWindowC: [-110, -78.5],
      pressureWindowBar: [1, 6],
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      primarySubteams: ['process-thermo', 'mechanics-cad-demonstrator'],
      plannedModuleHooks: ['process-simulator', 'scene-3d-demonstrator', 'demonstrator-telemetry'],
    },
    {
      id: 'permanent-storage',
      order: 4,
      tag: 'TC-400',
      inputSpecies: ['CO₂(s)'],
      outputSpecies: ['CO₂(s)'],
      temperatureWindowC: null,
      pressureWindowBar: null,
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      primarySubteams: ['balance-storage', 'outreach-sponsors'],
      plannedModuleHooks: ['subteam-scenarios', 'process-simulator'],
    },
  ],
  subteams: [
    {
      id: 'process-thermo',
      code: 'ST-01',
      status: 'foundation-placeholder',
      relatedStages: ['dac-intake', 'co2-separation', 'dry-ice-capture'],
      plannedCapabilities: ['process-simulator', 'demonstrator-telemetry'],
    },
    {
      id: 'mechanics-cad-demonstrator',
      code: 'ST-02',
      status: 'foundation-placeholder',
      relatedStages: ['dac-intake', 'co2-separation', 'dry-ice-capture'],
      plannedCapabilities: ['scene-3d-demonstrator', 'demonstrator-telemetry'],
    },
    {
      id: 'balance-storage',
      code: 'ST-03',
      status: 'foundation-placeholder',
      relatedStages: ['permanent-storage'],
      plannedCapabilities: ['process-simulator', 'subteam-scenarios'],
    },
    {
      id: 'outreach-sponsors',
      code: 'ST-04',
      status: 'foundation-placeholder',
      relatedStages: ['permanent-storage'],
      plannedCapabilities: ['subteam-scenarios'],
    },
  ],
  scaleHorizons: [
    {
      id: 'demonstrator',
      order: 1,
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
    },
    {
      id: 'pilot-module',
      order: 2,
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
    },
    {
      id: 'target-horizon-250ppm',
      order: 3,
      provenance: 'vision-target',
      isPlaceholder: false,
      confirmedByTeam: false,
      targetAtmosphereCo2Ppm: 250,
    },
  ],
  designPlaceholders: [
    {
      id: 'demonstrator-capture-rate',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: 'kg CO₂/h',
      relatedStage: 'dac-intake',
      ownerSubteam: 'process-thermo',
    },
    {
      id: 'electrical-power-demand',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: 'kW',
      relatedStage: 'system',
      ownerSubteam: 'process-thermo',
    },
    {
      id: 'thermal-regeneration-demand',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: 'kW_th',
      relatedStage: 'co2-separation',
      ownerSubteam: 'process-thermo',
    },
    {
      id: 'dry-ice-conversion-yield',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: '%',
      relatedStage: 'dry-ice-capture',
      ownerSubteam: 'mechanics-cad-demonstrator',
    },
    {
      id: 'storage-verification-horizon',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: 'a',
      relatedStage: 'permanent-storage',
      ownerSubteam: 'balance-storage',
    },
    {
      id: 'project-funding-budget',
      provenance: 'reference-placeholder',
      isPlaceholder: true,
      confirmedByTeam: false,
      value: null,
      unit: 'EUR',
      relatedStage: 'system',
      ownerSubteam: 'outreach-sponsors',
    },
  ],
  futureModules: [
    {
      id: 'process-simulator',
      status: 'planned-hook',
      dependsOnSubteams: ['process-thermo', 'balance-storage'],
    },
    {
      id: 'scene-3d-demonstrator',
      status: 'planned-hook',
      dependsOnSubteams: ['mechanics-cad-demonstrator', 'process-thermo'],
    },
    {
      id: 'subteam-scenarios',
      status: 'planned-hook',
      dependsOnSubteams: ['balance-storage', 'outreach-sponsors'],
    },
    {
      id: 'demonstrator-telemetry',
      status: 'planned-hook',
      dependsOnSubteams: ['process-thermo', 'mechanics-cad-demonstrator'],
    },
  ],
};

export function getTumCarbonStageById(id: TumCarbonStageId): TumCarbonPathwayStage {
  const stage = TUM_CARBON_REFERENCE_MODEL.pathwayStages.find((item) => item.id === id);
  if (!stage) {
    throw new Error(`Unknown TUM Carbon pathway stage: ${id}`);
  }
  return stage;
}

export function getTumCarbonSubteamById(id: TumCarbonSubteamId): TumCarbonSubteamArea {
  const area = TUM_CARBON_REFERENCE_MODEL.subteams.find((item) => item.id === id);
  if (!area) {
    throw new Error(`Unknown TUM Carbon subteam area: ${id}`);
  }
  return area;
}

export function getStagesForSubteam(
  subteamId: TumCarbonSubteamId,
): readonly TumCarbonPathwayStage[] {
  return TUM_CARBON_REFERENCE_MODEL.pathwayStages.filter((stage) =>
    stage.primarySubteams.includes(subteamId),
  );
}

export function validateTumCarbonPlaceholderIntegrity(model: TumCarbonReferenceModel): boolean {
  if (model.containsConfirmedTeamMeasurements !== false) {
    return false;
  }
  if (model.containsConfirmedFundingData !== false) {
    return false;
  }
  const placeholdersValid = model.designPlaceholders.every(
    (slot) =>
      slot.provenance === 'reference-placeholder' &&
      slot.isPlaceholder === true &&
      slot.confirmedByTeam === false &&
      slot.value === null,
  );
  if (!placeholdersValid) {
    return false;
  }
  const stagesValid = model.pathwayStages.every(
    (stage) => stage.confirmedByTeam === false,
  );
  if (!stagesValid) {
    return false;
  }
  return model.scaleHorizons.every((horizon) => horizon.confirmedByTeam === false);
}
