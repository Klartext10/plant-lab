import { describe, expect, it } from 'vitest';
import { de } from '../../i18n/de';
import { en } from '../../i18n/en';
import {
  TUM_CARBON_REFERENCE_MODEL,
  getStagesForSubteam,
  getTumCarbonStageById,
  getTumCarbonSubteamById,
  validateTumCarbonPlaceholderIntegrity,
} from '../tumCarbonModel';
import { buildTumCarbonTabPath, resolveRouteFromLocation } from '../../state/routing';

function collectLeafStrings(node: unknown): string[] {
  if (typeof node === 'string') return [node];
  if (Array.isArray(node)) return node.flatMap(collectLeafStrings);
  if (node !== null && typeof node === 'object') {
    return Object.values(node).flatMap(collectLeafStrings);
  }
  return [];
}

describe('TUM Carbon foundation domain model & routing', () => {
  it('defines ordered DAC -> dry-ice -> storage stages, 4 subteams, 250 ppm horizon, and 4 module hooks', () => {
    expect(TUM_CARBON_REFERENCE_MODEL.projectCode).toBe('PL-03 · TUM-CARBON');
    expect(TUM_CARBON_REFERENCE_MODEL.organizationName).toBe('TUM Carbon Removal Initiative e.V.');
    expect(TUM_CARBON_REFERENCE_MODEL.climateTargetCo2Ppm).toBe(250);

    expect(TUM_CARBON_REFERENCE_MODEL.pathwayStages.map((s) => s.tag)).toEqual([
      'TC-100',
      'TC-200',
      'TC-300',
      'TC-400',
    ]);
    expect(TUM_CARBON_REFERENCE_MODEL.pathwayStages.map((s) => s.order)).toEqual([1, 2, 3, 4]);

    expect(TUM_CARBON_REFERENCE_MODEL.subteams.map((a) => a.code)).toEqual([
      'ST-01',
      'ST-02',
      'ST-03',
      'ST-04',
    ]);

    expect(TUM_CARBON_REFERENCE_MODEL.scaleHorizons.map((h) => h.id)).toEqual([
      'demonstrator',
      'pilot-module',
      'target-horizon-250ppm',
    ]);
    const targetHorizon = TUM_CARBON_REFERENCE_MODEL.scaleHorizons[2];
    expect(targetHorizon.provenance).toBe('vision-target');
    expect(targetHorizon.isPlaceholder).toBe(false);
    expect(targetHorizon.targetAtmosphereCo2Ppm).toBe(250);

    expect(TUM_CARBON_REFERENCE_MODEL.futureModules).toHaveLength(4);
  });

  it('strictly preserves placeholder integrity with zero unconfirmed measurements or funding numbers', () => {
    expect(validateTumCarbonPlaceholderIntegrity(TUM_CARBON_REFERENCE_MODEL)).toBe(true);
    expect(TUM_CARBON_REFERENCE_MODEL.containsConfirmedTeamMeasurements).toBe(false);
    expect(TUM_CARBON_REFERENCE_MODEL.containsConfirmedFundingData).toBe(false);

    for (const slot of TUM_CARBON_REFERENCE_MODEL.designPlaceholders) {
      expect(slot.provenance).toBe('reference-placeholder');
      expect(slot.isPlaceholder).toBe(true);
      expect(slot.confirmedByTeam).toBe(false);
      expect(slot.value).toBeNull();
    }

    for (const stage of TUM_CARBON_REFERENCE_MODEL.pathwayStages) {
      expect(stage.confirmedByTeam).toBe(false);
    }
  });

  it('resolves stage and subteam cross-references consistently', () => {
    const dryIce = getTumCarbonStageById('dry-ice-capture');
    expect(dryIce.tag).toBe('TC-300');
    expect(dryIce.temperatureWindowC).toEqual([-110, -78.5]);

    const processThermo = getTumCarbonSubteamById('process-thermo');
    expect(processThermo.code).toBe('ST-01');

    const stagesForBalance = getStagesForSubteam('balance-storage');
    expect(stagesForBalance.map((s) => s.id)).toEqual(['permanent-storage']);

    const stagesForProcess = getStagesForSubteam('process-thermo');
    expect(stagesForProcess.map((s) => s.id)).toEqual([
      'dac-intake',
      'co2-separation',
      'dry-ice-capture',
    ]);
  });

  it('contains zero ASCII chemistry formula typos in model strings and DE/EN tumCarbon translations', () => {
    const asciiFormulaRe = /\b(CO2|H2O|H2|N2|O2)\b/;
    const allStrings = [
      ...collectLeafStrings(TUM_CARBON_REFERENCE_MODEL),
      ...collectLeafStrings(de.tumCarbon),
      ...collectLeafStrings(en.tumCarbon),
    ];

    for (const text of allStrings) {
      expect(asciiFormulaRe.test(text), `ASCII formula typo found in: "${text}"`).toBe(false);
    }
  });

  it('resolves /tum-carbon hub, team, and tab routes and preserves exact return shapes for /, /bosch, and /linde', () => {
    expect(buildTumCarbonTabPath('hub')).toBe('/tum-carbon');
    expect(buildTumCarbonTabPath('overview')).toBe('/tum-carbon/overview');
    expect(buildTumCarbonTabPath('pathway')).toBe('/tum-carbon/pathway');
    expect(buildTumCarbonTabPath('subteams')).toBe('/tum-carbon/subteams');

    expect(resolveRouteFromLocation('/tum-carbon', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'hub',
      tumCarbonTeam: null,
    });
    expect(resolveRouteFromLocation('/tum-carbon/overview', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'overview',
      tumCarbonTeam: null,
    });
    expect(resolveRouteFromLocation('/tum-carbon/pathway', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'pathway',
      tumCarbonTeam: null,
    });
    expect(resolveRouteFromLocation('/tum-carbon/subteams', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'subteams',
      tumCarbonTeam: null,
    });
    expect(resolveRouteFromLocation('/tum-carbon/process-team', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'overview',
      tumCarbonTeam: 'process-team',
    });
    expect(resolveRouteFromLocation('/tum-carbon/unknown-team', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'hub',
      tumCarbonTeam: null,
    });

    const portalRoute = resolveRouteFromLocation('/', '');
    expect(portalRoute).toEqual({ route: 'portal', tab: 'plant-explorer' });
    expect('tumCarbonTab' in portalRoute).toBe(false);
    expect('tumCarbonTeam' in portalRoute).toBe(false);

    const boschRoute = resolveRouteFromLocation('/bosch/simulator', '');
    expect(boschRoute).toEqual({ route: 'bosch', tab: 'simulator' });
    expect('tumCarbonTab' in boschRoute).toBe(false);
    expect('tumCarbonTeam' in boschRoute).toBe(false);

    const lindeRoute = resolveRouteFromLocation('/linde', '');
    expect(lindeRoute).toEqual({ route: 'linde', tab: 'plant-explorer' });
    expect('tumCarbonTab' in lindeRoute).toBe(false);
    expect('tumCarbonTeam' in lindeRoute).toBe(false);
  });
});
