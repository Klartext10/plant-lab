import type { LindeCameraPresetId, LindeValve3DId } from '../components/linde3d/linde3dLayout';
import type { ValveActuatorType, ValveState } from '../domain/types';
import type {
  LindeComparisonCategoryId,
  LindeComparisonCriterionId,
  LindeComparisonScenarioId,
  LindeComparisonTechId,
} from '../domain/lindeComparisonData';
import type { LindeModuleId, LindeStreamId } from '../domain/lindePlantModel';
import type {
  LindeIndustryPresetId,
  LindeOperatingScenarioId,
  LindeProcessMode,
} from '../utils/lindePhysics';
import type { LindeTabId } from '../state/routing';

export interface LindeTranslations {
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
    modePrefix: string;
    simpleShort: string;
    doubleShort: string;
    copyLinkAriaLabel: string;
  };
  nav: {
    ariaLabel: string;
    tabs: Record<LindeTabId, { label: string; shortLabel: string; description: string }>;
    summaryTitle: string;
    modulesUnitLabel: string;
    specificEnergyLabel: string;
    massBalanceBadge: string;
  };
  kpi: {
    regionLabel: string;
    airFeedLabel: string;
    pressureJtLabel: string;
    liquidYieldLabel: string;
    productsLabel: string;
    liquidAirSubLabel: string;
    powerLabel: string;
    statusLabel: string;
    precoolPrefix: string;
    perKgProductSuffix: string;
    statusOptimal: string;
    statusLowPressure: string;
    statusIcing: string;
    statusBlowdown: string;
  };
  common: {
    modeLabel: string;
    simpleLindeFull: string;
    doubleLindeFull: string;
    referenceModelTag: string;
  };
  scenarios: Record<
    LindeOperatingScenarioId,
    {
      label: string;
      shortLabel: string;
      description: string;
      warningTitle: string;
      warningBody: string;
    }
  >;
  explorer: {
    title: string;
    subtitle: string;
    badge: string;
    toolbar: {
      modeLabel: string;
      simpleLabel: string;
      doubleLabel: string;
      scenarioLabel: string;
      flowPlayLabel: string;
      flowPauseLabel: string;
      allStreamsLabel: string;
      streamsFilterLabel: string;
      faultResetLabel: string;
    };
    schematic: {
      ariaLabel: string;
      quickSelectTitle: string;
      coldboxBadge: string;
      coldboxZoneLabel: string;
    };
    inspector: {
      title: string;
      operatingRangeLabel: string;
      functionLabel: string;
      materialsLabel: string;
      connectedStreamsLabel: string;
      coldboxInternalBadge: string;
      ambientUnitBadge: string;
    };
    modules: Record<
      LindeModuleId,
      {
        name: string;
        shortName: string;
        summary: string;
      }
    >;
    streams: Record<
      LindeStreamId,
      {
        name: string;
        shortLabel: string;
      }
    >;
  };
  simulator: {
    title: string;
    subtitle: string;
    referenceNotice: string;
    presetsTitle: string;
    presets: Record<
      LindeIndustryPresetId,
      {
        name: string;
        shortName: string;
        scaleHint: string;
        purityNote: string;
        note: string;
      }
    >;
    controls: {
      resetLabel: string;
      modeLabel: string;
      annualAirLabel: string;
      annualAirHelp: string;
      highPressureLabel: string;
      highPressureHelp: string;
      precoolTempLabel: string;
      precoolTempHelp: string;
      scenariosLabel: string;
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
    };
    outputs: {
      massBalanceTitle: string;
      massConservationPass: string;
      massConservationLabel: string;
      perTonneTitle: string;
      annualTitle: string;
      airInLabel: string;
      n2Label: string;
      o2Label: string;
      arLabel: string;
      liquidProductLabel: string;
      returnGasLabel: string;
      liquidAirLabel: string;
      loxOutLabel: string;
      linOutLabel: string;
      arOutLabel: string;
      energyTitle: string;
      compressorPowerLabel: string;
      precoolPowerLabel: string;
      bopPowerLabel: string;
      totalElecLabel: string;
      specificEnergyLabel: string;
      avgPowerLabel: string;
      sizingTitle: string;
      totalModulesLabel: string;
      moduleUnit: string;
      footprintLabel: string;
      compressorTrainsLabel: string;
      molsiebSkidsLabel: string;
      coldboxModulesLabel: string;
      cryoTanksLabel: string;
      sizingDisclaimer: string;
    };
    chart: {
      title: string;
      massInOutSubtitle: string;
      energyBreakdownSubtitle: string;
      legendAirFeed: string;
      legendReturnGas: string;
      legendLox: string;
      legendLin: string;
      legendAr: string;
      legendLiquidAir: string;
      elecCompressor: string;
      elecPrecooler: string;
      elecBop: string;
    };
  };
  thermo: {
    title: string;
    subtitle: string;
    badge: string;
    equations: {
      title: string;
      jtTitle: string;
      jtFormula: string;
      jtNote: string;
      inversionTitle: string;
      inversionFormula: string;
      inversionNote: string;
      yieldTitle: string;
      yieldFormula: string;
      yieldNote: string;
      boilingTitle: string;
      boilingFormula: string;
      boilingNote: string;
    };
    controls: {
      plotModeLabel: string;
      plotYieldPressure: string;
      plotInversion: string;
      plotBoiling: string;
      pressureLabel: string;
      precoolLabel: string;
      modeLabel: string;
      jumpLowLabel: string;
      jumpMidLabel: string;
      jumpOptLabel: string;
      jumpMaxLabel: string;
      jumpPrecoolColdLabel: string;
      jumpPrecoolOptLabel: string;
      jumpPrecoolWarmLabel: string;
    };
    readouts: {
      jtCoeffLabel: string;
      jtDeltaTLabel: string;
      liquidYieldLabel: string;
      inversionPressureLabel: string;
      specificEnergyLabel: string;
      regimeLabel: string;
      regimeCooling: string;
      regimeWarming: string;
      regimeSubcooling: string;
    };
    chart: {
      ariaLabel: string;
      xAxisPressure: string;
      xAxisTemp: string;
      yAxisYield: string;
      yAxisDeltaT: string;
      yAxisInversionP: string;
      boilingTitle: string;
      boilingSubtitle: string;
      operatingPointLabel: string;
      coolingZoneLabel: string;
      warmingZoneLabel: string;
      yieldCurveLabel: string;
      deltaTCurveLabel: string;
      inversionCurveLabel: string;
    };
    honesty: {
      title: string;
      items: Record<
        'exergy' | 'icing' | 'claude' | 'argon',
        {
          title: string;
          metric: string;
          problem: string;
          mitigation: string;
        }
      >;
    };
  };
  comparison: {
    title: string;
    subtitle: string;
    badge: string;
    filters: Record<LindeComparisonCategoryId, string> & {
      categoryLabel: string;
      scenarioLabel: string;
    };
    columns: Record<LindeComparisonTechId, string> & {
      criterion: string;
    };
    rows: Record<
      LindeComparisonCriterionId,
      {
        criterion: string;
        detailNote: string;
      }
    >;
    scenarios: Record<
      LindeComparisonScenarioId,
      {
        label: string;
        takeaway: string;
      }
    >;
  };
  plant3dPlaceholder: {
    badge: string;
    title: string;
    subtitle: string;
    phase1Note: string;
    telemetryTitle: string;
    upcomingTitle: string;
    upcomingItems: readonly string[];
    goToPidLabel: string;
    goToSimLabel: string;
  };
  plant3d: {
    title: string;
    subtitle: string;
    badge: string;
    controls: {
      modeLabel: string;
      xrayLabel: string;
      xrayActiveLabel: string;
      thermographyLabel: string;
      thermographyActiveLabel: string;
      qualityLabel: string;
      qualityHigh: string;
      qualityEco: string;
      cameraPresetsLabel: string;
      modulesBarLabel: string;
      orbitHint: string;
      fullscreenEnterLabel: string;
      fullscreenExitLabel: string;
      fullscreenControlsTitle: string;
      fullscreenControlsCloseLabel: string;
      fullscreenControlsOpenLabel: string;
      tourStartLabel: string;
      tourRunningLabel: string;
    };
    camera: Record<LindeCameraPresetId, string>;
    stage: {
      canvasAriaLabel: string;
      readyTitle: string;
      readyBody: string;
      webglReadyBadge: string;
      fallbackTitle: string;
      fallbackBody: string;
      disposalNote: string;
    };
    simulation: {
      controlsAriaLabel: string;
      playLabel: string;
      pauseLabel: string;
      airLabel: string;
      pressureLabel: string;
      precoolLabel: string;
      layersLabel: string;
      streamShortLabels: Record<LindeStreamId, string>;
    };
    scenarios: {
      sectionLabel: string;
      resetToOptimalLabel: string;
      blowdownBadge: string;
      blowdownMiniLabel: string;
      items: Record<
        LindeOperatingScenarioId,
        {
          label: string;
          meta: string;
          hudWarning: string;
        }
      >;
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
      stations: Record<
        LindeModuleId,
        {
          title: string;
          facts: readonly [string, string, string];
        }
      >;
    };
    thermography: {
      legendTitle: string;
      coldLabel: string;
      midLabel: string;
      hotLabel: string;
      compressorReadoutLabel: string;
      coldboxReadoutLabel: string;
    };
    hud: {
      panelTitle: string;
      dragHandleLabel: string;
      minimizeLabel: string;
      expandLabel: string;
      closeLabel: string;
      reopenLabel: string;
      valvesLabel: string;
      openShort: string;
      throttledShort: string;
      closedShort: string;
      airLabel: string;
      jtLabel: string;
      yieldLabel: string;
      productsLabel: string;
      powerLabel: string;
    };
    inspector: {
      selectedBadge: string;
      closeLabel: string;
      operatingRangeLabel: string;
      functionLabel: string;
      materialsLabel: string;
      coldboxInsideNote: string;
    };
    valves: {
      sectionTitle: string;
      statusLabel: string;
      actuatorLabel: string;
      streamLabel: string;
      flowRateLabel: string;
      states: Record<ValveState, string>;
      actuators: Record<ValveActuatorType, string>;
      items: Record<LindeValve3DId, { name: string; role: string }>;
    };
    summary: {
      title: string;
      modeLabel: string;
      airThroughputLabel: string;
      liquidYieldLabel: string;
      cryoProductsLabel: string;
      modulesLabel: string;
      footerLabel: string;
      footerNote: string;
    };
  };
  modes: Record<LindeProcessMode, string>;
}
