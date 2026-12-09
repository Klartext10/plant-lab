import { evaluateThermoPoint } from './thermodynamicsEngine';
import type { OperatingScenarioId, ReactorMode } from './types';

export type { OperatingScenarioId };

export type OperatingScenarioSeverity = 'normal' | 'warning' | 'danger';

export interface OperatingScenarioSpec {
  id: OperatingScenarioId;
  targetTempC: number | null;
  targetReactorMode: ReactorMode | null;
  isFlowRunning: boolean;
  isEmergencyShutdown: boolean;
  severity: OperatingScenarioSeverity;
}

export interface OperatingScenarioTransition {
  operatingScenario: OperatingScenarioId;
  reactorTempC: number;
  reactorMode: ReactorMode;
  isFlowRunning: boolean;
  isEmergencyShutdown: boolean;
}

export const OPERATING_SCENARIO_ORDER: readonly OperatingScenarioId[] = [
  'optimal',
  'cold-sabatier',
  'hot-rwgs',
  'emergency-shutdown',
];

export const OPERATING_SCENARIOS: Record<OperatingScenarioId, OperatingScenarioSpec> = {
  optimal: {
    id: 'optimal',
    targetTempC: 580,
    targetReactorMode: 's-bosch',
    isFlowRunning: true,
    isEmergencyShutdown: false,
    severity: 'normal',
  },
  'cold-sabatier': {
    id: 'cold-sabatier',
    targetTempC: 400,
    targetReactorMode: null,
    isFlowRunning: true,
    isEmergencyShutdown: false,
    severity: 'warning',
  },
  'hot-rwgs': {
    id: 'hot-rwgs',
    targetTempC: 800,
    targetReactorMode: null,
    isFlowRunning: true,
    isEmergencyShutdown: false,
    severity: 'warning',
  },
  'emergency-shutdown': {
    id: 'emergency-shutdown',
    targetTempC: null,
    targetReactorMode: null,
    isFlowRunning: false,
    isEmergencyShutdown: true,
    severity: 'danger',
  },
};

export function isOperatingScenarioId(value: string | null | undefined): value is OperatingScenarioId {
  if (!value) return false;
  return (OPERATING_SCENARIO_ORDER as readonly string[]).includes(value);
}

export function deriveOperatingScenarioFromState({
  reactorTempC,
  isEmergencyShutdown,
}: {
  reactorTempC: number;
  isEmergencyShutdown: boolean;
}): OperatingScenarioId {
  if (isEmergencyShutdown) {
    return 'emergency-shutdown';
  }
  const { regime } = evaluateThermoPoint(reactorTempC, 1);
  if (regime === 'sabatier-kinetic-limit') {
    return 'cold-sabatier';
  }
  if (regime === 'rwgs-gasification') {
    return 'hot-rwgs';
  }
  return 'optimal';
}

export function resolveOperatingScenarioTransition(
  scenarioId: OperatingScenarioId,
  current: { reactorTempC: number; reactorMode: ReactorMode },
): OperatingScenarioTransition {
  const spec = OPERATING_SCENARIOS[scenarioId];
  return {
    operatingScenario: scenarioId,
    reactorTempC: spec.targetTempC ?? current.reactorTempC,
    reactorMode: spec.targetReactorMode ?? current.reactorMode,
    isFlowRunning: spec.isFlowRunning,
    isEmergencyShutdown: spec.isEmergencyShutdown,
  };
}
