import type {
  DataProvenance,
  TumCarbonDesignSlotId,
  TumCarbonFutureModuleId,
  TumCarbonScaleId,
  TumCarbonStageId,
  TumCarbonSubteamId,
  TumCarbonTabId,
} from '../domain/tumCarbonModel';
import type {
  TumCarbonTeamId,
  TumCarbonTeamSourceStatus,
} from '../domain/tumCarbonTeams';
import type {
  TumCarbonCo2PhaseRegime,
  TumCarbonGridPresetId,
  TumCarbonPresetId,
  TumCarbonStreamId,
} from '../domain/tumCarbonPhysics';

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
    liveRateLabel: string;
    phaseRegimeLabel: string;
    placeholderBadge: string;
  };
  kpi: {
    regionLabel: string;
    captureRateLabel: string;
    dryIceYieldLabel: string;
    cryoPointLabel: string;
    energyLabel: string;
    netBalanceLabel: string;
    statusNetSink: string;
    statusWarning: string;
    referenceTag: string;
    noDepositionShort: string;
    storedSuffix: string;
  };
  pid: {
    flowPlayLabel: string;
    flowPauseLabel: string;
    flowRunningState: string;
    flowPausedState: string;
    streamsFilterLabel: string;
    allStreamsLabel: string;
    svgAriaLabel: string;
    exhaustLabel: string;
    condensateLabel: string;
    recycleLabel: string;
    sinkLabel: string;
    liveFlowHeading: string;
    streams: Record<TumCarbonStreamId, { label: string; shortLabel: string; species: string }>;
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
  simulator: {
    title: string;
    subtitle: string;
    referenceBanner: string;
    presetsTitle: string;
    presets: Record<TumCarbonPresetId, { name: string; shortName: string; hint: string }>;
    controls: {
      captureRateLabel: string;
      captureRateHelp: string;
      ambientCo2Label: string;
      ambientCo2Help: string;
      ambientTempLabel: string;
      ambientTempHelp: string;
      relativeHumidityLabel: string;
      relativeHumidityHelp: string;
      dacEffLabel: string;
      dacEffHelp: string;
      desorptionTempLabel: string;
      desorptionTempHelp: string;
      desorptionHeatLabel: string;
      desorptionHeatHelp: string;
      cryoTempLabel: string;
      cryoTempHelp: string;
      cryoPressureLabel: string;
      cryoPressureHelp: string;
      handlingLossLabel: string;
      handlingLossHelp: string;
      operatingHoursLabel: string;
      operatingHoursHelp: string;
      gridMixLabel: string;
      gridIntensityLabel: string;
      gridIntensityHelp: string;
      resetLabel: string;
    };
    gridPresets: Record<TumCarbonGridPresetId, { name: string; hint: string }>;
    outputs: {
      massBalanceTitle: string;
      massConservationLabel: string;
      massConservationPass: string;
      inputLabel: string;
      outputLabel: string;
      dryAirLabel: string;
      airVolumeFlowLabel: string;
      airCo2MassRatioLabel: string;
      h2oCondensateLabel: string;
      co2CapturedLabel: string;
      dryIceLabel: string;
      recycleSlipLabel: string;
      handlingLossLabel: string;
      storedCo2Label: string;
      chartTitle: string;
      chartStreamsTitle: string;
      chartMoistureTitle: string;
      energyTitle: string;
      blowerElecLabel: string;
      cryoCoolingDutyLabel: string;
      cryoElecLabel: string;
      cryoCopLabel: string;
      bopElecLabel: string;
      totalElecLabel: string;
      desorptionHeatLabel: string;
      specificElecLabel: string;
      specificHeatLabel: string;
      netRemovalTitle: string;
      annualStoredLabel: string;
      elecEmissionsLabel: string;
      thermalEmissionsLabel: string;
      netRemovedLabel: string;
      netEfficiencyLabel: string;
      netWarningTitle: string;
      netWarningBody: string;
      noDepositionWarningTitle: string;
      noDepositionWarningBody: string;
      scaleContextTitle: string;
      scaleContextSubtitle: string;
      drawdownDeltaLabel: string;
      globalDrawdownLabel: string;
      annualShareLabel: string;
      scaleContextDisclaimer: string;
    };
  };
  thermo: {
    title: string;
    subtitle: string;
    plotModeLabel: string;
    plotPhaseLabel: string;
    plotYieldLabel: string;
    quickJumpsLabel: string;
    tempControlLabel: string;
    pressureControlLabel: string;
    regimeLabel: string;
    regimes: Record<TumCarbonCo2PhaseRegime, { label: string; explanation: string }>;
    readouts: {
      sublimationTempLabel: string;
      sublimationPressureLabel: string;
      subcoolingMarginLabel: string;
      theoreticalYieldLabel: string;
      practicalYieldLabel: string;
      cryoCopLabel: string;
      latentHeatLabel: string;
    };
    chart: {
      ariaLabel: string;
      phaseTitle: string;
      phaseSubtitle: string;
      yieldTitle: string;
      yieldSubtitle: string;
      axisTempLabel: string;
      axisPressureLabel: string;
      axisYieldLabel: string;
      regionSolid: string;
      regionLiquid: string;
      regionGas: string;
      regionSupercritical: string;
      markerSublimation: string;
      markerTriple: string;
      markerCritical: string;
      markerOperating: string;
      legendEquilibrium: string;
      legendPractical: string;
    };
    equationsTitle: string;
    equations: readonly [
      { title: string; formula: string; deltaH: string; note: string },
      { title: string; formula: string; deltaH: string; note: string },
      { title: string; formula: string; deltaH: string; note: string },
    ];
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
  hub: {
    title: string;
    subtitle: string;
    eyebrow: string;
    backToPortalLabel: string;
    switchTeamLabel: string;
    allTeamsLabel: string;
    teamsNavHeading: string;
    sharedToolsHeading: string;
    sourceNoteBadge: string;
    sourceNoteTitle: string;
    sourceNoteBody: string;
    categoryLeadership: string;
    categoryEngineering: string;
    membersUnit: string;
    rolesLabel: string;
    noRolesListed: string;
    stagesLabel: string;
    modulesLabel: string;
    enterCta: string;
    sourceStatusLabels: Record<TumCarbonTeamSourceStatus, string>;
    moduleLabels: {
      executiveKpis: string;
      cdrFraming: string;
      scaleHorizons: string;
      summaryExport: string;
      technologyPillars: string;
      sponsorFactsheet: string;
      recruitingOverview: string;
      sorbentControls: string;
      moistureDiagnostics: string;
      pidExplorer: string;
      interfaceEnvelope: string;
      processSimulator: string;
      phaseDiagram: string;
      dryIceBalance: string;
      repositoryChecklist: string;
      sensorMatrix: string;
      controlInterlocks: string;
      electricalBudget: string;
    };
    sharedStripTitle: string;
    sharedStripIntro: string;
  };
  departments: {
    copySummaryLabel: string;
    copiedLabel: string;
    copyFailedLabel: string;
    placeholderTag: string;
    verifiedTag: string;
    sourceLabel: string;
    openFullToolLabel: string;
    teams: Record<
      TumCarbonTeamId,
      {
        subtitle: string;
        summary: string;
        sourceNote: string;
        tasks: readonly string[];
        moduleBadges: readonly string[];
      }
    >;
    managementBoard: {
      kpisHeading: string;
      annualRemovalLabel: string;
      netRemovalEfficiencyLabel: string;
      climateTargetLabel: string;
      cdrFramingTitle: string;
      cdrFramingBody: string;
      cdrPoints: readonly [string, string, string];
      horizonsTitle: string;
      exportTitle: string;
      exportIntro: string;
      exportHeadingLine: string;
    };
    operationsTeam: {
      pillarsTitle: string;
      pillars: readonly [
        { title: string; body: string },
        { title: string; body: string },
        { title: string; body: string },
      ];
      sponsorTitle: string;
      sponsorIntro: string;
      presetSwitchLabel: string;
      fundingSlotsTitle: string;
      recruitingTitle: string;
      recruitingFacts: readonly [string, string, string];
      exportHeadingLine: string;
    };
    sorbentDevelopment: {
      controlsTitle: string;
      controlsIntro: string;
      diagnosticsTitle: string;
      moistureContentLabel: string;
      airToCo2Label: string;
      condensateLoadLabel: string;
      desorptionHeatLabel: string;
      pidFocusTitle: string;
      pidFocusIntro: string;
      openSimulatorLabel: string;
    };
    processTeam: {
      pidTitle: string;
      pidIntro: string;
      envelopeTitle: string;
      envelopeIntro: string;
      colTag: string;
      colStage: string;
      colTemp: string;
      colPressure: string;
      colFlow: string;
      colHook: string;
      cadHookNote: string;
      simulatorTitle: string;
    };
    storageTeam: {
      balanceTitle: string;
      storedRateLabel: string;
      slipRateLabel: string;
      handlingLossLabel: string;
      cryoPowerLabel: string;
      checklistTitle: string;
      checklistItems: readonly [string, string, string, string];
      thermoTitle: string;
    };
    electronicsTeam: {
      pidTitle: string;
      pidIntro: string;
      sensorTableTitle: string;
      sensorTableIntro: string;
      colTag: string;
      colStage: string;
      colSignal: string;
      colLiveValue: string;
      colPrinciple: string;
      colRole: string;
      interlocksTitle: string;
      interlockOk: string;
      interlockWarn: string;
      interlockFanLabel: string;
      interlockRegenLabel: string;
      interlockCryoLabel: string;
      interlockGridLabel: string;
      electricalTitle: string;
      blowerLabel: string;
      cryoLabel: string;
      bopLabel: string;
      totalElecLabel: string;
      sensors: readonly [
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
        {
          tag: string;
          stage: 'TC-100' | 'TC-200' | 'TC-300' | 'TC-400';
          signal: string;
          principle: string;
          role: string;
        },
      ];
    };
  };
}
