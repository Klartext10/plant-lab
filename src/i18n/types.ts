import type {
  CarbonProductTierId,
  ComparisonCategoryId,
  ComparisonCriterionId,
  ComparisonScenarioId,
  GridMixPresetId,
  IndustryPresetId,
  OperatingScenarioId,
  PlantModuleId,
  StreamId,
  ThermoRegimeId,
  Valve3DId,
  ValveActuatorType,
  ValveState,
  WorkbenchTabId,
} from '../domain/types';

export interface ShellTranslations {
  meta: {
    htmlTitle: string;
    description: string;
  };
  brand: {
    name: string;
    subtitle: string;
    referenceBadge: string;
  };
  header: {
    languageGroupLabel: string;
    langDeLabel: string;
    langEnLabel: string;
    themeToLightLabel: string;
    themeToDarkLabel: string;
    themeDarkShort: string;
    themeLightShort: string;
    reactorModePrefix: string;
    reactorSingleShort: string;
    reactorSBoschShort: string;
    copyLinkLabel: string;
    linkCopiedLabel: string;
    copyLinkAriaLabel: string;
  };
  nav: {
    ariaLabel: string;
    backToPortal: string;
    backToPortalAria: string;
    tabs: Record<WorkbenchTabId, { label: string; shortLabel: string; description: string }>;
    summaryTitle: string;
    massBalanceBadge: string;
  };
  portal: {
    htmlTitle: string;
    brandName: string;
    brandSubtitle: string;
    badge: string;
    heroTitle: string;
    heroSubtitle: string;
    sectionHeading: string;
    statusActive: string;
    statusPlanned: string;
    comingSoonNote: string;
    openExternalLabel: string;
    statsLabelActive: string;
    statsLabelPlanned: string;
    footerNote: string;
    specs: {
      tempLabel: string;
      pressureLabel: string;
      productsLabel: string;
      energyLabel: string;
    };
  };
  kpi: {
    regionLabel: string;
    co2Label: string;
    h2Label: string;
    carbonLabel: string;
    h2oLabel: string;
    powerLabel: string;
    netStatusLabel: string;
    perTonnePrefix: string;
    recoveredSuffix: string;
    statusNetSink: string;
    statusNearBreakeven: string;
    statusNetNegative: string;
    goToSimulatorLabel: string;
  };
  common: {
    skipToContent: string;
    referenceModelTag: string;
    reactorModeLabel: string;
    singleStage: string;
    sBoschTwoStage: string;
    massInEqualsOut: string;
    containersUnit: string;
    opexPerTonneLabel: string;
  };
  placeholders: {
    badge: string;
    activePresetLabel: string;
    liveSummaryHeading: string;
    views: Record<WorkbenchTabId, { heading: string; intro: string; milestoneNote: string }>;
  };
}

export interface PlantModuleCopy {
  tag: string;
  name: string;
  shortName: string;
  summary: string;
  operatingRange: string;
  reactionEquation: string;
  catalystsMaterials: string;
  engineeringNotes: string;
  sBoschStageNotes: string;
}

export interface StreamCopy {
  name: string;
  shortLabel: string;
  species: string;
  phaseLabel: string;
  description: string;
}

export interface PlantSimulatorTranslations {
  plantExplorer: {
    title: string;
    subtitle: string;
    badge: string;
    toolbar: {
      reactorModeLabel: string;
      singleStageLabel: string;
      singleStageShort: string;
      sBoschLabel: string;
      sBoschShort: string;
      flowPlayLabel: string;
      flowPauseLabel: string;
      flowRunningState: string;
      flowPausedState: string;
      streamsFilterLabel: string;
      allStreamsLabel: string;
      resetSelectionLabel: string;
      shutdownBannerTitle: string;
      shutdownResetLabel: string;
    };
    schematic: {
      ariaLabel: string;
      flueGasSourceLabel: string;
      depletedGasLabel: string;
      oxygenCoProductLabel: string;
      carbonOutputLabel: string;
      heatExportLabel: string;
      stage1Label: string;
      knockoutLabel: string;
      stage2Label: string;
      recycleLoopLabel: string;
      quickSelectTitle: string;
    };
    inspector: {
      title: string;
      selectPrompt: string;
      functionLabel: string;
      operatingRangeLabel: string;
      reactionLabel: string;
      catalystsLabel: string;
      liveFlowLabel: string;
      connectedStreamsLabel: string;
      engineeringRealityLabel: string;
      sBoschDetailLabel: string;
      stageTabs: {
        rwgs: string;
        knockout: string;
        cfr: string;
      };
      massFlowUnit: string;
      noFlowLabel: string;
    };
    modules: Record<PlantModuleId, PlantModuleCopy>;
    streams: Record<StreamId, StreamCopy>;
  };
  simulator: {
    title: string;
    subtitle: string;
    referenceNotice: string;
    presetsTitle: string;
    presets: Record<
      IndustryPresetId,
      {
        name: string;
        shortName: string;
        flueCo2Pct: string;
        typicalImpurities: string;
        note: string;
      }
    >;
    controls: {
      annualCo2Label: string;
      annualCo2Help: string;
      electrolyzerLabel: string;
      electrolyzerHelp: string;
      captureTechLabel: string;
      captureAmineLabel: string;
      capturePsaLabel: string;
      wasteHeatLabel: string;
      waterRecoveryLabel: string;
      bulkDensityLabel: string;
      elecPriceLabel: string;
      gridMixLabel: string;
      gridIntensityLabel: string;
      reactorModeLabel: string;
      resetLabel: string;
    };
    gridPresets: Record<GridMixPresetId, { name: string; factorHint: string }>;
    outputs: {
      massBalanceTitle: string;
      massConservationLabel: string;
      massConservationPass: string;
      perTonneTitle: string;
      annualTitle: string;
      inputLabel: string;
      outputLabel: string;
      co2InLabel: string;
      h2InLabel: string;
      carbonOutLabel: string;
      h2oLoopLabel: string;
      makeupWaterLabel: string;
      carbonBulkVolLabel: string;
      carbonTrueVolLabel: string;
      energyTitle: string;
      electrolyzerPowerLabel: string;
      electrolyzerEnergyLabel: string;
      captureElecLabel: string;
      captureHeatLabel: string;
      boschBopLabel: string;
      totalElecLabel: string;
      specificElecLabel: string;
      sizingTitle: string;
      sizingDisclaimer: string;
      electrolyzerContainersLabel: string;
      captureContainersLabel: string;
      reactorContainersLabel: string;
      totalContainersLabel: string;
      footprintLabel: string;
      containerUnit: string;
      emissionsTitle: string;
      elecEmissionsLabel: string;
      thermalEmissionsLabel: string;
      netAbatedLabel: string;
      netAbatementPctLabel: string;
      breakevenLabel: string;
      netNegativeAlertTitle: string;
      netNegativeAlertBody: string;
      netPositiveStatus: string;
      nearBreakevenStatus: string;
      economicsTitle: string;
      elecCostLabel: string;
      heatCostLabel: string;
      consumablesCostLabel: string;
      totalOpexAnnualLabel: string;
      totalOpexPerTLabel: string;
      corridorToggleLabel: string;
      corridorDisclaimer: string;
      etsPriceLabel: string;
      etsCreditLabel: string;
      carbonTierLabel: string;
      carbonPriceLabel: string;
      carbonRevenueLabel: string;
      netAfterCorridorLabel: string;
    };
    carbonTiers: Record<
      CarbonProductTierId,
      { name: string; priceRangeHint: string; qualityCaveat: string }
    >;
    chart: {
      title: string;
      massInOutSubtitle: string;
      energyBreakdownSubtitle: string;
      legendCo2: string;
      legendH2: string;
      legendCarbon: string;
      legendH2o: string;
      legendElec: string;
    };
    export: {
      barAriaLabel: string;
      csvLabel: string;
      printLabel: string;
      datasheetTitle: string;
      datasheetSubtitle: string;
      parametersTitle: string;
      equationsTitle: string;
      assumptionsTitle: string;
      assumptionsBody: string;
      scenarioLabel: string;
      reactorTempLabel: string;
      scenarioNames: Record<OperatingScenarioId, string>;
    };
  };
}

export interface ThermoMatrixBriefingTranslations {
  thermo: {
    title: string;
    subtitle: string;
    controls: {
      modeLabel: string;
      modeOverall: string;
      modeSubreactions: string;
      plotModeLabel: string;
      plotFate: string;
      plotGibbs: string;
      pressureLabel: string;
      pressure1Bar: string;
      pressure5Bar: string;
      equilibriumModeLabel: string;
      eqBoschSelective: string;
      eqFullCho: string;
      eqSBosch: string;
      tempLabel: string;
      jump400Label: string;
      jump580Label: string;
      jump760Label: string;
    };
    equations: {
      overallTitle: string;
      overallGasLabel: string;
      overallLiquidLabel: string;
      overallGasEq: string;
      overallLiquidEq: string;
      overallNote: string;
      subReactionsTitle: string;
      hessCheckLabel: string;
      hessCheckNote: string;
      reactions: Record<
        'boschGas' | 'rwgs' | 'coHyd' | 'boudouard' | 'sabatier',
        { name: string; equation: string; enthalpyLabel: string; tag: string; note: string }
      >;
    };
    chart: {
      fateTitle: string;
      gibbsTitle: string;
      xAxisLabel: string;
      yAxisPctLabel: string;
      yAxisGibbsLabel: string;
      kineticsStripTitle: string;
      cSolidSeries: string;
      ch4Series: string;
      coSeries: string;
      kineticsSeries: string;
      cokingRiskSeries: string;
      zeroLineLabel: string;
      optimalWindowLabel: string;
      sabatierZoneLabel: string;
      rwgsZoneLabel: string;
      crossoverLabel: string;
    };
    regimes: Record<ThermoRegimeId, { badge: string; summary: string }>;
    catalysts: {
      title: string;
      sBoschAdvantageTitle: string;
      sBoschAdvantageBody: string;
      items: Record<
        'fe' | 'ni' | 'co' | 'ru',
        { symbol: string; name: string; role: string; limitation: string }
      >;
    };
    readouts: {
      tempLabel: string;
      dGLabel: string;
      dHLabel: string;
      logKpLabel: string;
      cYieldLabel: string;
      ch4Label: string;
      coLabel: string;
      kineticsLabel: string;
      cokingLabel: string;
    };
  };
  comparison: {
    title: string;
    subtitle: string;
    filters: {
      categoryLabel: string;
      all: string;
      permanence: string;
      energy: string;
      process: string;
      economics: string;
      scenarioLabel: string;
    };
    scenarios: Record<ComparisonScenarioId, { label: string; takeaway: string }>;
    columns: {
      criterion: string;
      bosch: string;
      ccs: string;
      sabatier: string;
      notesLabel: string;
    };
    rows: Record<
      ComparisonCriterionId,
      {
        category: Exclude<ComparisonCategoryId, 'all'>;
        criterion: string;
        bosch: string;
        ccs: string;
        sabatier: string;
        detailNote: string;
      }
    >;
  };
  briefing: {
    title: string;
    subtitle: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    audiences: Record<
      'operators' | 'engineers' | 'investors',
      {
        tabLabel: string;
        headline: string;
        summary: string;
        points: readonly [string, string, string, string];
      }
    >;
    honestySectionTitle: string;
    honestyCards: Record<
      'coking' | 'electricity' | 'purity' | 'carbonQuality',
      { title: string; metric: string; problem: string; mitigation: string }
    >;
    referenceModelTitle: string;
    referenceModelPoints: readonly [string, string, string];
  };
}

export interface Plant3DTranslations {
  title: string;
  subtitle: string;
  badge: string;
  loading: {
    title: string;
    description: string;
  };
  error: {
    title: string;
    body: string;
    retryLabel: string;
  };
  stage: {
    canvasAriaLabel: string;
    webglReadyBadge: string;
    readyTitle: string;
    readyBody: string;
    fallbackTitle: string;
    fallbackBody: string;
    disposalNote: string;
  };
  summary: {
    title: string;
    reactorModeLabel: string;
    co2ThroughputLabel: string;
    carbonYieldLabel: string;
    h2oLoopLabel: string;
    containersLabel: string;
    nextMilestoneLabel: string;
    nextMilestoneNote: string;
  };
  controls: {
    reactorTopologyLabel: string;
    cameraPresetsLabel: string;
    xrayLabel: string;
    xrayActiveLabel: string;
    thermographyLabel: string;
    thermographyActiveLabel: string;
    tourStartLabel: string;
    tourRunningLabel: string;
    modulesBarLabel: string;
    orbitHint: string;
    fullscreenEnterLabel: string;
    fullscreenExitLabel: string;
    fullscreenControlsTitle: string;
    fullscreenControlsCloseLabel: string;
    fullscreenControlsOpenLabel: string;
    qualityLabel: string;
    qualityHigh: string;
    qualityEco: string;
  };
  camera: {
    overview: string;
    reactor: string;
    electrolysis: string;
    carbon: string;
  };
  inspector: {
    closeLabel: string;
    selectHint: string;
    functionLabel: string;
    operatingRangeLabel: string;
    reactionLabel: string;
    catalystsLabel: string;
    engineeringNotesLabel: string;
    sBoschStagesLabel: string;
    selectedBadge: string;
  };
  simulation: {
    controlsAriaLabel: string;
    co2Label: string;
    tempLabel: string;
    playLabel: string;
    pauseLabel: string;
    layersLabel: string;
    jump400: string;
    jump580: string;
    jump760: string;
    streamShortLabels: Record<StreamId, string>;
  };
  scenarios: {
    sectionLabel: string;
    items: Record<OperatingScenarioId, { label: string; meta: string; hudWarning: string }>;
    shutdownBadge: string;
    shutdownMiniLabel: string;
    resetToOptimalLabel: string;
  };
  tour: {
    ariaLabel: string;
    stepPrefix: string;
    prevLabel: string;
    nextLabel: string;
    autoPlayOnLabel: string;
    autoPlayOffLabel: string;
    exitLabel: string;
    manualPausedHint: string;
    stations: Record<PlantModuleId, { title: string; facts: readonly [string, string, string] }>;
  };
  thermography: {
    legendTitle: string;
    coldLabel: string;
    midLabel: string;
    hotLabel: string;
    reactorReadoutLabel: string;
  };
  hud: {
    panelTitle: string;
    dragHandleLabel: string;
    minimizeLabel: string;
    expandLabel: string;
    closeLabel: string;
    reopenLabel: string;
    regimeLabel: string;
    valvesLabel: string;
    openShort: string;
    throttledShort: string;
    closedShort: string;
    co2Label: string;
    h2Label: string;
    carbonLabel: string;
    h2oLabel: string;
    powerLabel: string;
  };
  valves: {
    sectionTitle: string;
    selectedBadge: string;
    statusLabel: string;
    actuatorLabel: string;
    streamLabel: string;
    flowRateLabel: string;
    openModuleLabel: string;
    states: Record<ValveState, string>;
    actuators: Record<ValveActuatorType, string>;
    items: Record<Valve3DId, { name: string; role: string }>;
  };
}

import type { LindeTranslations } from './lindeTypes';
import type { TumCarbonTranslations } from './tumCarbonTypes';

export interface TranslationDictionary {
  shell: ShellTranslations;
  plantSimulator: PlantSimulatorTranslations;
  thermoMatrixBriefing: ThermoMatrixBriefingTranslations;
  plant3d: Plant3DTranslations;
  linde: LindeTranslations;
  tumCarbon: TumCarbonTranslations;
}
