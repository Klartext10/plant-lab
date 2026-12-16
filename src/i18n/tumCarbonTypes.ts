import type {
  DataProvenance,
  TumCarbonDesignSlotId,
  TumCarbonFutureModuleId,
  TumCarbonScaleId,
  TumCarbonStageId,
  TumCarbonSubteamId,
  TumCarbonTabId,
} from '../domain/tumCarbonModel';

export interface TumCarbonTranslations {
  meta: {
    htmlTitle: string;
    description: string;
  };
  brand: {
    name: string;
    subtitle: string;
    referenceBadge: string;
  };
  portalCard: {
    sectionHeading: string;
    code: string;
    statusBadge: string;
    title: string;
    subtitle: string;
    formulaUnicode: string;
    envelopeHint: string;
    description: string;
    ctaLabel: string;
    specs: {
      pathwayLabel: string;
      pathwayValue: string;
      sublimationLabel: string;
      sublimationValue: string;
      targetLabel: string;
      targetValue: string;
      statusLabel: string;
      statusValue: string;
    };
    tags: readonly string[];
  };
  nav: {
    ariaLabel: string;
    tabs: Record<TumCarbonTabId, { label: string; shortLabel: string; description: string }>;
    summaryTitle: string;
    schemaLabel: string;
    stagesCountLabel: string;
    subteamsCountLabel: string;
    targetHorizonLabel: string;
    placeholderBadge: string;
  };
  disclaimer: {
    badge: string;
    title: string;
    body: string;
  };
  provenanceLabels: Record<DataProvenance, string>;
  overview: {
    title: string;
    subtitle: string;
    visionHeading: string;
    visionBody: string;
    constantsHeading: string;
    placeholdersHeading: string;
    tbdLabel: string;
    unconfirmedTag: string;
    horizonsHeading: string;
    horizons: Record<
      TumCarbonScaleId,
      {
        title: string;
        badge: string;
        summary: string;
        scopeNote: string;
      }
    >;
    futureModulesHeading: string;
    futureModulesIntro: string;
    futureModuleStatusLabel: string;
    futureModules: Record<
      TumCarbonFutureModuleId,
      {
        title: string;
        description: string;
        dataContractNote: string;
      }
    >;
    constantCards: {
      sublimation: { label: string; subtext: string };
      enthalpy: { label: string; subtext: string };
      triplePoint: { label: string; subtext: string };
      visionTarget: { label: string; subtext: string };
    };
    designSlots: Record<
      TumCarbonDesignSlotId,
      {
        label: string;
        placeholderHint: string;
      }
    >;
  };
  pathway: {
    title: string;
    subtitle: string;
    chainAriaLabel: string;
    inspectorTitle: string;
    tagLabel: string;
    roleLabel: string;
    speciesInLabel: string;
    speciesOutLabel: string;
    tempWindowLabel: string;
    pressureWindowLabel: string;
    thermoNoteLabel: string;
    placeholderNoteLabel: string;
    subteamsLabel: string;
    futureHooksLabel: string;
    tbdWindowLabel: string;
    stages: Record<
      TumCarbonStageId,
      {
        name: string;
        shortName: string;
        role: string;
        thermoNote: string;
        placeholderNote: string;
      }
    >;
  };
  subteams: {
    title: string;
    subtitle: string;
    filterAllLabel: string;
    statusBadge: string;
    focusLabel: string;
    stagesLabel: string;
    placeholdersHeading: string;
    integrationSlotLabel: string;
    areas: Record<
      TumCarbonSubteamId,
      {
        name: string;
        shortName: string;
        focus: string;
        integrationSlot: string;
        placeholderItems: readonly string[];
      }
    >;
  };
}
