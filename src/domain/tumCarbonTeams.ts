import type { TumCarbonStageId } from './tumCarbonModel';

export type TumCarbonTeamId =
  | 'management-board'
  | 'operations-team'
  | 'sorbent-development'
  | 'process-team'
  | 'storage-team'
  | 'electronics-team';

export type TumCarbonTeamCategory = 'leadership-operations' | 'engineering';

export type TumCarbonTeamSourceStatus =
  | 'website-verified'
  | 'website-derived-placeholder';

export type TumCarbonWorkspaceModuleId =
  | 'executive-kpis'
  | 'cdr-framing'
  | 'scale-horizons'
  | 'summary-export'
  | 'technology-pillars'
  | 'sponsor-factsheet'
  | 'recruiting-overview'
  | 'sorbent-controls'
  | 'moisture-diagnostics'
  | 'pid-explorer'
  | 'interface-envelope'
  | 'process-simulator'
  | 'phase-diagram'
  | 'dry-ice-balance'
  | 'repository-checklist'
  | 'sensor-matrix'
  | 'control-interlocks'
  | 'electrical-budget';

export interface TumCarbonTeamDefinition {
  readonly id: TumCarbonTeamId;
  readonly code: 'TC-MB' | 'TC-OPS' | 'TC-SRB' | 'TC-PRC' | 'TC-STG' | 'TC-ELC';
  readonly officialName: string;
  readonly category: TumCarbonTeamCategory;
  readonly listedMembersOnWebsite: number;
  readonly sourceStatus: TumCarbonTeamSourceStatus;
  readonly primaryStages: readonly TumCarbonStageId[];
  readonly defaultStageId: TumCarbonStageId;
  readonly websiteRoles: readonly string[];
  readonly workspaceModules: readonly TumCarbonWorkspaceModuleId[];
}

export const TUM_CARBON_TEAM_IDS: readonly TumCarbonTeamId[] = [
  'management-board',
  'operations-team',
  'sorbent-development',
  'process-team',
  'storage-team',
  'electronics-team',
] as const;

/**
 * Official department registry derived strictly from https://www.tumcarbon.com/team,
 * /about, /join-the-team, and linked job descriptions.
 * Note: /technology could not be fetched directly during setup and any tasks beyond
 * publicly described role listings are explicitly flagged as website-derived placeholders.
 */
export const TUM_CARBON_TEAMS: readonly TumCarbonTeamDefinition[] = [
  {
    id: 'management-board',
    code: 'TC-MB',
    officialName: 'Management Board',
    category: 'leadership-operations',
    listedMembersOnWebsite: 3,
    sourceStatus: 'website-derived-placeholder',
    primaryStages: ['dac-intake', 'co2-separation', 'dry-ice-capture', 'permanent-storage'],
    defaultStageId: 'dac-intake',
    websiteRoles: [],
    workspaceModules: ['executive-kpis', 'cdr-framing', 'scale-horizons', 'summary-export'],
  },
  {
    id: 'operations-team',
    code: 'TC-OPS',
    officialName: 'Operations Team',
    category: 'leadership-operations',
    listedMembersOnWebsite: 2,
    sourceStatus: 'website-derived-placeholder',
    primaryStages: ['permanent-storage'],
    defaultStageId: 'permanent-storage',
    websiteRoles: ['Fundraising Officer'],
    workspaceModules: ['technology-pillars', 'sponsor-factsheet', 'recruiting-overview'],
  },
  {
    id: 'sorbent-development',
    code: 'TC-SRB',
    officialName: 'Sorbent Development',
    category: 'engineering',
    listedMembersOnWebsite: 7,
    sourceStatus: 'website-derived-placeholder',
    primaryStages: ['dac-intake', 'co2-separation'],
    defaultStageId: 'dac-intake',
    websiteRoles: ['Sorbent Engineer', 'Sorbent Developer'],
    workspaceModules: ['sorbent-controls', 'moisture-diagnostics', 'pid-explorer'],
  },
  {
    id: 'process-team',
    code: 'TC-PRC',
    officialName: 'Process Team',
    category: 'engineering',
    listedMembersOnWebsite: 9,
    sourceStatus: 'website-verified',
    primaryStages: ['dac-intake', 'co2-separation', 'dry-ice-capture', 'permanent-storage'],
    defaultStageId: 'co2-separation',
    websiteRoles: [
      'Building and Testing',
      'CAD',
      'Process Optimization',
      'CFD Simulations (Ansys)',
      'Engineer / Plant Construction',
    ],
    workspaceModules: ['pid-explorer', 'interface-envelope', 'process-simulator'],
  },
  {
    id: 'storage-team',
    code: 'TC-STG',
    officialName: 'Storage Team',
    category: 'engineering',
    listedMembersOnWebsite: 6,
    sourceStatus: 'website-derived-placeholder',
    primaryStages: ['dry-ice-capture', 'permanent-storage'],
    defaultStageId: 'dry-ice-capture',
    websiteRoles: ['CO₂ Liquification Engineer', 'Food Technician', 'Meteorologist'],
    workspaceModules: ['phase-diagram', 'dry-ice-balance', 'repository-checklist'],
  },
  {
    id: 'electronics-team',
    code: 'TC-ELC',
    officialName: 'Electronics Team',
    category: 'engineering',
    listedMembersOnWebsite: 5,
    sourceStatus: 'website-verified',
    primaryStages: ['dac-intake', 'co2-separation', 'dry-ice-capture', 'permanent-storage'],
    defaultStageId: 'dry-ice-capture',
    websiteRoles: ['Electrical Engineer', 'Control Theory Student', 'Sensor Developer'],
    workspaceModules: ['pid-explorer', 'sensor-matrix', 'control-interlocks', 'electrical-budget'],
  },
] as const;

export const TUM_CARBON_TOTAL_LISTED_MEMBERS: number = TUM_CARBON_TEAMS.reduce(
  (sum, team) => sum + team.listedMembersOnWebsite,
  0,
);

export function isTumCarbonTeamId(value: string | null | undefined): value is TumCarbonTeamId {
  if (!value) return false;
  return (TUM_CARBON_TEAM_IDS as readonly string[]).includes(value);
}

export function getTumCarbonTeamById(id: TumCarbonTeamId): TumCarbonTeamDefinition {
  const found = TUM_CARBON_TEAMS.find((team) => team.id === id);
  if (!found) {
    throw new Error(`Unknown TUM Carbon team: ${id}`);
  }
  return found;
}
