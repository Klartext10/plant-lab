import type { TumCarbonTranslations } from '../tumCarbonTypes';

export const tumCarbonEn: TumCarbonTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · TUM Carbon (Technical Foundation & Simulator)',
    description:
      'Type-safe technical foundation, P&ID flowsheet, mass/energy simulator, and CO₂ phase diagram for Direct Air Capture (DAC) → dry ice CO₂(s) → long-term storage.',
  },
  brand: {
    name: 'TUM CARBON',
    subtitle: 'DAC → Dry-Ice Capture → Long-Term Storage',
    referenceBadge: 'Foundation · Placeholder Reference Model',
  },
  portalCard: {
    sectionHeading: 'University Initiative & Technical Foundation',
    code: 'PL-03 · TUM-CARBON',
    statusBadge: 'Foundation · Reference Model',
    title: 'TUM Carbon Removal Initiative e.V.',
    subtitle: 'Direct Air Capture (DAC) → Dry Ice (CO₂(s)) → Storage',
    formulaUnicode: 'Air (CO₂, N₂, O₂, H₂O) → CO₂(g) → CO₂(s) [-78.5 °C] → Sink',
    envelopeHint: 'Demonstrator perspective · 250 ppm CO₂ climate horizon · no H₂ input required',
    description:
      'Extensible foundation featuring an interactive P&ID flowsheet, mass/energy balance simulator, and CO₂ phase model. All sizing and reference outputs remain transparent calculation placeholders without unverified team or funding claims.',
    ctaLabel: 'Open TUM Carbon Foundation',
    specs: {
      pathwayLabel: 'Process Pathway',
      pathwayValue: 'DAC → CO₂(s) → Storage',
      sublimationLabel: 'Sublimation (1 bar)',
      sublimationValue: '-78.5 °C (ΔH° = 25.2 kJ/mol)',
      targetLabel: 'Long-Term Vision',
      targetValue: '250 ppm CO₂ (Atmosphere)',
      statusLabel: 'Data Provenance',
      statusValue: 'Technical Reference Model / TBD',
    },
    tags: [
      'Interactive P&ID Explorer',
      'DAC & Cryo Simulator',
      'CO₂ Phase Thermodynamics',
      '250 ppm CO₂ Horizon',
    ],
  },
  nav: {
    ariaLabel: 'TUM Carbon Foundation Navigation',
    tabs: {
      overview: {
        label: 'Overview & Design Slots',
        shortLabel: 'Overview',
        description: '250 ppm CO₂ horizon, physical constants & placeholder structure',
      },
      pathway: {
        label: 'P&ID & Process Pathway',
        shortLabel: 'P&ID Pathway',
        description: 'Interactive flowsheet TC-100 to TC-400 & live streams',
      },
      simulator: {
        label: 'Process & Balance Simulator',
        shortLabel: 'Simulator',
        description: 'DAC air flow, H₂O drying, cryo COP & net CO₂ balance',
      },
      thermodynamics: {
        label: 'CO₂ Phase & Thermodynamics',
        shortLabel: 'Thermo',
        description: 'p-T phase diagram, sublimation -78.5 °C & yield curve',
      },
      subteams: {
        label: 'Subteam Workstreams',
        shortLabel: 'Subteams',
        description: 'Responsibilities, data slots & future expansion hooks',
      },
    },
    summaryTitle: 'Foundation & Live Reference',
    schemaLabel: 'Model Schema',
    stagesCountLabel: 'Pathway Stages',
    subteamsCountLabel: 'Subteam Slots',
    targetHorizonLabel: 'Climate Horizon',
    liveRateLabel: 'Reference Storage',
    phaseRegimeLabel: 'Phase Regime',
    placeholderBadge: 'Reference placeholders only · zero fabricated measurements',
  },
  kpi: {
    regionLabel: 'TUM Carbon Live Reference Indicators',
    captureRateLabel: 'DAC CO₂ Capture',
    dryIceYieldLabel: 'Dry Ice CO₂(s)',
    cryoPointLabel: 'Cryo Operating Point',
    energyLabel: 'Reference Power',
    netBalanceLabel: 'Net CO₂ Removal',
    statusNetSink: 'Net Sink',
    statusWarning: 'Alert: No Net Removal',
    referenceTag: 'Reference Simulation',
    noDepositionShort: 'No CO₂(s) Deposition',
    storedSuffix: 'stored',
  },
  pid: {
    flowPlayLabel: 'Start flow',
    flowPauseLabel: 'Pause flow',
    flowRunningState: 'Flow active',
    flowPausedState: 'Flow paused',
    streamsFilterLabel: 'Stream Filter',
    allStreamsLabel: 'All Streams',
    svgAriaLabel: 'Interactive P&ID flowsheet for TUM Carbon stages TC-100 through TC-400',
    exhaustLabel: 'Exhaust Air (CO₂-depleted)',
    condensateLabel: 'H₂O Condensate',
    recycleLabel: 'CO₂(g) Recycle',
    sinkLabel: 'Permanent Sink',
    liveFlowHeading: 'Live Stage Mass Flows (Reference Simulation)',
    streams: {
      ambient_air: {
        label: 'Ambient Air Intake',
        shortLabel: 'Ambient Air',
        species: 'CO₂, N₂, O₂, H₂O',
      },
      depleted_air: {
        label: 'CO₂-Depleted Exhaust Air',
        shortLabel: 'Exhaust Air',
        species: 'N₂, O₂, CO₂, H₂O',
      },
      co2_wet: {
        label: 'Wet CO₂ Desorbate',
        shortLabel: 'CO₂ + H₂O',
        species: 'CO₂, H₂O',
      },
      h2o_condensate: {
        label: 'Separated H₂O Condensate',
        shortLabel: 'H₂O Condensate',
        species: 'H₂O(l)',
      },
      co2_dry: {
        label: 'Dried CO₂(g)',
        shortLabel: 'Dry CO₂(g)',
        species: 'CO₂(g)',
      },
      co2_dry_ice: {
        label: 'Deposited Dry Ice CO₂(s)',
        shortLabel: 'Dry Ice CO₂(s)',
        species: 'CO₂(s)',
      },
      co2_recycle: {
        label: 'Uncondensed CO₂(g) Recycle',
        shortLabel: 'CO₂ Recycle',
        species: 'CO₂(g)',
      },
      co2_stored: {
        label: 'Permanently Stored CO₂(s)',
        shortLabel: 'CO₂ Stored',
        species: 'CO₂(s)',
      },
    },
  },
  disclaimer: {
    badge: 'Technical Reference Model · Placeholders',
    title: 'Transparency Notice: Structural Foundation Without Unverified Team or Measurement Data',
    body: 'This module establishes the type-safe system architecture, mass/energy balances, and CO₂ phase physics for future simulations, 3D views, and demonstrator data of TUM Carbon Removal Initiative e.V. Physical CO₂ properties reflect standard reference constants; all sizing, energy, capacity, and funding/budget values are deliberately marked as unconfirmed reference placeholders.',
  },
  provenanceLabels: {
    'physical-constant': 'Physical Substance Constant',
    'reference-placeholder': 'Technical Reference Model / Placeholder',
    'vision-target': 'Long-Term Climate Target Horizon',
  },
  overview: {
    title: 'TUM Carbon · Technical Foundation & Target Architecture',
    subtitle:
      'Clear separation between established physical CO₂ constants, the long-term 250 ppm CO₂ climate horizon, and unconfirmed demonstrator sizing placeholders.',
    visionHeading: 'Technical Pathway & Role Within Plant Lab',
    visionBody:
      'In contrast to H₂-driven Bosch conversion or cryogenic air separation, the TUM Carbon pathway investigates physical CO₂ capture from ambient air (DAC with N₂, O₂, H₂O, and CO₂), cryogenic deposition as dry ice CO₂(s), and downstream durable storage options. This foundation defines shared contracts, units, and subteam hooks for upcoming build stages.',
    constantsHeading: 'Physical CO₂ Reference Constants & Climate Target Anchor',
    placeholdersHeading: 'Placeholder Slots for Demonstrator Sizing (Unconfirmed)',
    tbdLabel: 'TBD (Placeholder)',
    unconfirmedTag: 'Not yet confirmed by subteam',
    horizonsHeading: 'Scale Horizons: From Demonstrator Toward 250 ppm CO₂',
    horizons: {
      demonstrator: {
        title: '1 · Demonstrator Rig',
        badge: 'Placeholder Slot · Demonstrator',
        summary:
          'Functional laboratory and demonstrator setup covering air intake, CO₂ enrichment, and controlled dry-ice deposition.',
        scopeNote:
          'Specific mass flows, power demands, and physical dimensions remain open until CAD and process sheets are integrated.',
      },
      'pilot-module': {
        title: '2 · Modular Pilot Scaling',
        badge: 'Placeholder Slot · Pilot Scale',
        summary:
          'Transferability of process units toward reproducible system boundaries and integrated heat/cold recovery.',
        scopeNote:
          'Depends on validated demonstrator test runs and coupling with storage and net-balance models.',
      },
      'target-horizon-250ppm': {
        title: '3 · Long-Term 250 ppm CO₂ Horizon',
        badge: 'Climate Vision · Perspective',
        summary:
          'Framing durable carbon removal toward pre-industrial atmospheric levels of 250 ppm CO₂ as an overarching north star.',
        scopeNote:
          'Not a guaranteed plant performance claim, but a normative benchmark for lifecycle and scaling evaluations.',
      },
    },
    futureModulesHeading: 'Prepared Expansion Hooks in Plant Lab',
    futureModulesIntro:
      'Each hook indicates which upcoming engineering modules attach directly to this domain contract without touching existing Bosch or Linde code.',
    futureModuleStatusLabel: 'Planned Expansion Hook',
    futureModules: {
      'process-simulator': {
        title: 'Balance & Process Simulator',
        description:
          'Mass and energy balances across TC-100 through TC-400 including H₂O removal and refrigeration load.',
        dataContractNote: 'Active in Simulator tab · linked to Live KPIs.',
      },
      'scene-3d-demonstrator': {
        title: '3D Demonstrator View',
        description:
          'Interactive 3D assembly visualization for the DAC unit, cryogenic cooling loop, and dry-ice collector.',
        dataContractNote: 'Connected to subteam ST-02 (Mechanics / CAD) & TC-100/TC-300.',
      },
      'subteam-scenarios': {
        title: 'Subteam Scenarios & Balance Comparisons',
        description:
          'Comparative assessment of storage pathways, site boundary conditions, and scaling trajectories toward 250 ppm CO₂.',
        dataContractNote: 'Connected to subteams ST-03 & ST-04.',
      },
      'demonstrator-telemetry': {
        title: 'Demonstrator Data & Test Runs',
        description:
          'Structured ingestion slot for verified temperature, pressure, and mass-flow records from physical campaigns.',
        dataContractNote: 'Activated only once confirmedByTeam = true.',
      },
    },
    constantCards: {
      sublimation: {
        label: 'CO₂ Sublimation (1 bar)',
        subtext: 'Phase transition CO₂(g) ⇌ CO₂(s) at standard atmospheric pressure',
      },
      enthalpy: {
        label: 'Sublimation Enthalpy ΔH°',
        subtext: 'Standard physical enthalpy (kJ/mol) for CO₂(s) → CO₂(g)',
      },
      triplePoint: {
        label: 'CO₂ Triple Point',
        subtext: 'Lower boundary for liquid CO₂ vs. direct gas-to-solid deposition',
      },
      visionTarget: {
        label: 'Long-Term Atmospheric Horizon',
        subtext: 'Benchmark compared against current ambient air (~420 ppm CO₂)',
      },
    },
    designSlots: {
      'demonstrator-capture-rate': {
        label: 'Demonstrator Capture Rate',
        placeholderHint: 'Placeholder for planned CO₂ mass-flow sizing (not yet confirmed).',
      },
      'electrical-power-demand': {
        label: 'Electrical Power Demand',
        placeholderHint: 'Placeholder for blowers, compressors, and chiller loads (not yet confirmed).',
      },
      'thermal-regeneration-demand': {
        label: 'Thermal Regeneration Demand',
        placeholderHint: 'Placeholder for desorption or sorbent heating at TC-200 (not yet confirmed).',
      },
      'dry-ice-conversion-yield': {
        label: 'Dry-Ice Deposition Yield',
        placeholderHint: 'Placeholder for CO₂(s) recovery ratio at TC-300 (not yet confirmed).',
      },
      'storage-verification-horizon': {
        label: 'Storage Verification Horizon',
        placeholderHint: 'Placeholder for permanence and accounting period at TC-400 (not yet confirmed).',
      },
      'project-funding-budget': {
        label: 'Funding & Budget Envelope',
        placeholderHint: 'Placeholder with zero fabricated club, grant, or sponsor figures.',
      },
    },
  },
  pathway: {
    title: 'P&ID Explorer & Process Pathway: DAC → Dry Ice → Storage',
    subtitle:
      'Click any stage in the P&ID flowsheet (TC-100 to TC-400) or filter individual streams to inspect live reference mass flows and thermodynamic constraints.',
    chainAriaLabel: 'TUM Carbon Process Stages',
    inspectorTitle: 'Stage Inspector',
    tagLabel: 'Unit Tag',
    roleLabel: 'Process Function',
    speciesInLabel: 'Inlet Species',
    speciesOutLabel: 'Outlet Species',
    tempWindowLabel: 'Temperature Window (Reference)',
    pressureWindowLabel: 'Pressure Window (Reference)',
    thermoNoteLabel: 'Thermodynamic Context',
    placeholderNoteLabel: 'Reference Model Note',
    subteamsLabel: 'Assigned Subteam Slots',
    futureHooksLabel: 'Prepared Module Hooks',
    tbdWindowLabel: 'TBD · depends on selected storage pathway',
    stages: {
      'dac-intake': {
        name: 'Ambient Air Intake & DAC Contactor',
        shortName: 'DAC Contactor',
        role: 'Intake of ambient air (N₂, O₂, H₂O, CO₂) across a sorbent or contactor stage.',
        thermoNote:
          'Very dilute inlet CO₂ (~420 ppm) requires high air volumetric flow at low pressure drop; H₂O moisture management is critical ahead of cold stages.',
        placeholderNote:
          'Temperature (-10 to 40 °C) and pressure (0.95–1.05 bar) windows act solely as general ambient reference bounds.',
      },
      'co2-separation': {
        name: 'CO₂ Separation & Gas Conditioning',
        shortName: 'CO₂ Separation',
        role: 'Desorption or enrichment of captured CO₂ together with removal of residual moisture (H₂O).',
        thermoNote:
          'Drying before cryogenic cooling avoids ice clogging; desorption ΔH° and thermal integration largely govern total energy demand.',
        placeholderNote:
          'The displayed window (60–120 °C / 0.1–1.5 bar) is a non-binding reference placeholder until the sorbent technology is finalized.',
      },
      'dry-ice-capture': {
        name: 'Cryogenic Dry-Ice Deposition (CO₂(s))',
        shortName: 'Dry Ice CO₂(s)',
        role: 'Deposition of gaseous CO₂ into solid dry ice CO₂(s) via refrigeration or controlled expansion.',
        thermoNote:
          'At 1 bar, CO₂ sublimates/desublimates directly at -78.5 °C (ΔH° = 25.2 kJ/mol); liquid CO₂ occurs only above the triple point (5.18 bar, -56.6 °C).',
        placeholderNote:
          'Shown operating bands (-110 to -78.5 °C / 1–6 bar) are reference bounds rather than validated demonstrator test readings.',
      },
      'permanent-storage': {
        name: 'Handling & Long-Term CO₂ Storage',
        shortName: 'Long-Term Storage',
        role: 'Transfer, transport interface, and durable sequestration of captured carbon as a net sink.',
        thermoNote:
          'Net balance accounting requires a closed boundary covering electricity grid intensity through verified storage permanence.',
        placeholderNote:
          'Storage medium, logistics, and verification timeframe remain explicit TBD placeholders without unverified commitments.',
      },
    },
  },
  simulator: {
    title: 'TUM Carbon · Process & Balance Simulator (Reference Model)',
    subtitle:
      'Parametric mass and energy balance for Direct Air Capture, H₂O removal, cryogenic CO₂(s) deposition, and net CO₂ removal under configurable grid intensity.',
    referenceBanner:
      'Hypothetical reference simulation · zero verified demonstrator measurements or association claims',
    presetsTitle: 'Reference Scenarios (Placeholders)',
    presets: {
      'demonstrator-ref': {
        name: 'Demonstrator Reference (1 kg/h)',
        shortName: 'Demonstrator 1 kg/h',
        hint: '1.0 kg CO₂/h · -95 °C / 1.2 bar · 4,000 h/yr',
      },
      'lab-cryo-bench': {
        name: 'Lab Cryo Test Bench (0.25 kg/h)',
        shortName: 'Lab Bench',
        hint: '0.25 kg CO₂/h · -105 °C / 1.5 bar · 1,500 h/yr',
      },
      'modular-pilot-ref': {
        name: 'Modular Pilot Scale (25 kg/h)',
        shortName: 'Pilot Scale 25 kg/h',
        hint: '25.0 kg CO₂/h · -98 °C / 2.0 bar · 8,000 h/yr',
      },
      custom: {
        name: 'Custom Parameters',
        shortName: 'Custom',
        hint: 'Manually tuned reference parameters',
      },
    },
    controls: {
      captureRateLabel: 'Target CO₂ Capture Rate (DAC)',
      captureRateHelp: 'Hourly CO₂ capture before H₂O drying and cryogenic losses.',
      ambientCo2Label: 'Ambient CO₂ Concentration',
      ambientCo2Help: 'Reference air ~420 ppm; drives the required air-to-CO₂ mass ratio.',
      ambientTempLabel: 'Ambient Air Temperature',
      ambientTempHelp: 'Affects air density, moisture saturation (H₂O), and chiller temperature lift.',
      relativeHumidityLabel: 'Relative Humidity',
      relativeHumidityHelp: 'Determines ambient H₂O load and drying/condensate duty.',
      dacEffLabel: 'DAC Single-Pass Capture Efficiency',
      dacEffHelp: 'Fraction of incoming ambient CO₂ captured by the contactor.',
      desorptionTempLabel: 'Desorption Temperature (TC-200)',
      desorptionTempHelp: 'Reference temperature for sorbent regeneration and CO₂ release.',
      desorptionHeatLabel: 'Specific Regeneration Heat (TC-200)',
      desorptionHeatHelp: 'Thermal energy demand per tonne of desorbed CO₂.',
      cryoTempLabel: 'Cryo Deposition Temperature (TC-300)',
      cryoTempHelp: 'Must remain below the sublimation line for direct CO₂(s) formation.',
      cryoPressureLabel: 'Cryo Operating Pressure (TC-300)',
      cryoPressureHelp: 'Increases pressure ratio above 1 bar to boost desublimation capture.',
      handlingLossLabel: 'Handling / Sublimation Loss (TC-400)',
      handlingLossHelp: 'Reference loss between dry-ice discharge and storage handover.',
      operatingHoursLabel: 'Reference Operating Hours per Year',
      operatingHoursHelp: 'Scales hourly mass and energy rates to annual totals.',
      gridMixLabel: 'Electricity Grid Mix',
      gridIntensityLabel: 'Grid Carbon Intensity',
      gridIntensityHelp: 'Determines indirect emissions from blowers, chiller, and heat supply.',
      resetLabel: 'Reset Reference Values',
    },
    gridPresets: {
      'wind-solar': {
        name: 'Wind & Solar (Direct)',
        hint: '24 g CO₂e/kWh',
      },
      'eu-mix': {
        name: 'EU Grid Mix (Reference)',
        hint: '230 g CO₂e/kWh',
      },
      'de-grid': {
        name: 'German Grid Mix (Reference)',
        hint: '380 g CO₂e/kWh',
      },
      'coal-heavy': {
        name: 'Fossil-Heavy Grid (Stress Test)',
        hint: '750 g CO₂e/kWh',
      },
      custom: {
        name: 'Custom Grid Mix',
        hint: 'User-specified factor',
      },
    },
    outputs: {
      massBalanceTitle: 'Hourly Mass Balance (TC-100 to TC-400)',
      massConservationLabel: 'Mass Conservation |Input - Output|',
      massConservationPass: 'Balance Closed',
      inputLabel: 'Total Input (Air + H₂O)',
      outputLabel: 'Total Output (Exhaust + Condensate + CO₂)',
      dryAirLabel: 'Dry Air Mass Flow',
      airVolumeFlowLabel: 'Air Volumetric Flow (Intake)',
      airCo2MassRatioLabel: 'Air / CO₂ Mass Ratio',
      h2oCondensateLabel: 'H₂O Condensate (TC-200)',
      co2CapturedLabel: 'Desorbed CO₂ (TC-200 → TC-300)',
      dryIceLabel: 'Dry Ice CO₂(s) Formed (TC-300)',
      recycleSlipLabel: 'CO₂(g) Uncondensed Recycle',
      handlingLossLabel: 'Sublimation Loss (TC-400)',
      storedCo2Label: 'Net Stored CO₂(s)',
      chartTitle: 'Mass Stream Cascade & Moisture Load',
      chartStreamsTitle: 'CO₂ Cascade Across Stages (kg/h)',
      chartMoistureTitle: 'CO₂ vs. H₂O Condensate (kg/h)',
      energyTitle: 'Energy Demand & Cryo Cooling Duty (Reference Model)',
      blowerElecLabel: 'DAC Contactor Blower Power (Elec.)',
      cryoCoolingDutyLabel: 'Cryo Cooling Duty (Sensible + ΔH°)',
      cryoElecLabel: 'Cryocooler Electrical Power',
      cryoCopLabel: 'Effective Cryo COP (Carnot-scaled)',
      bopElecLabel: 'Auxiliaries & Vacuum (BOP)',
      totalElecLabel: 'Total Electrical Power',
      desorptionHeatLabel: 'Thermal Desorption Duty',
      specificElecLabel: 'Specific Power per t CO₂ Stored',
      specificHeatLabel: 'Specific Heat per t CO₂ Stored',
      netRemovalTitle: 'Annual Balance & Net CO₂ Removal (System Boundary)',
      annualStoredLabel: 'Annually Stored CO₂(s)',
      elecEmissionsLabel: 'Indirect Electricity Emissions',
      thermalEmissionsLabel: 'Indirect Heat Emissions (Ref. Heat Pump)',
      netRemovedLabel: 'Net CO₂ Removed per Year',
      netEfficiencyLabel: 'Net Sink Efficiency',
      netWarningTitle: 'Warning: No Net CO₂ Removal at Current Operating Point',
      netWarningBody:
        'Indirect emissions from electricity and heat equal or exceed the stored CO₂, or no solid CO₂(s) is being deposited.',
      noDepositionWarningTitle: 'Notice: Zero Dry-Ice Deposition in Active Phase Regime',
      noDepositionWarningBody:
        'At the selected cryo temperature and pressure, solid CO₂(s) cannot form. Lower the temperature below the sublimation curve (e.g. ≤ -85 °C at 1 bar).',
      scaleContextTitle: 'Context Toward Long-Term 250 ppm CO₂ Horizon',
      scaleContextSubtitle:
        'Order-of-magnitude framing without implying any association or deployment commitment.',
      drawdownDeltaLabel: 'Gap from Ambient Air to 250 ppm CO₂',
      globalDrawdownLabel: 'Global Drawdown Order (~7.81 Gt CO₂/ppm)',
      annualShareLabel: 'Annual Share of This Reference Setup',
      scaleContextDisclaimer:
        'Demonstrator and pilot rigs prove process physics and controls; atmospheric ppm changes require massive multi-plant scaling.',
    },
  },
  thermo: {
    title: 'CO₂ Phase Behavior & Cryogenic Thermodynamics',
    subtitle:
      'Interactive CO₂ pressure-temperature phase diagram (sublimation -78.5 °C at 1.01 bar, triple point -56.6 °C / 5.18 bar, critical point 31.0 °C / 73.8 bar) and desublimation yield.',
    plotModeLabel: 'Plot Mode',
    plotPhaseLabel: 'p-T Phase Diagram',
    plotYieldLabel: 'Dry-Ice Yield (T)',
    quickJumpsLabel: 'Reference Operating Points',
    tempControlLabel: 'Cryo Temperature (TC-300)',
    pressureControlLabel: 'Cryo Pressure (TC-300)',
    regimeLabel: 'Active Phase Regime',
    regimes: {
      'solid-desublimation': {
        label: 'Solid Desublimation (CO₂(s))',
        explanation:
          'Below the triple point and above the sublimation pressure curve, CO₂(g) deposits directly as solid dry ice CO₂(s) (ΔH° = 25.2 kJ/mol).',
      },
      'liquid-phase': {
        label: 'Liquid Phase (CO₂(l) · no dry ice)',
        explanation:
          'Above 5.18 bar and between -56.6 °C and 31.0 °C, CO₂ condenses into liquid rather than solid; dry ice forms only after expansion below the triple point.',
      },
      'gas-no-deposition': {
        label: 'Gas Phase (CO₂(g) · no deposition)',
        explanation:
          'The operating point lies below the sublimation/vapor curve: CO₂ remains gaseous and dry-ice yield is 0%.',
      },
      supercritical: {
        label: 'Supercritical Fluid (CO₂(sc))',
        explanation:
          'Above 31.0 °C and 73.8 bar, CO₂ forms a supercritical fluid CO₂(sc) — relevant for geological injection rather than direct dry-ice capture.',
      },
    },
    readouts: {
      sublimationTempLabel: 'Sublimation Temp. at Operating Pressure',
      sublimationPressureLabel: 'Sublimation Pressure at Operating Temp.',
      subcoolingMarginLabel: 'Subcooling Margin ΔT Below Sublimation',
      theoreticalYieldLabel: 'Theoretical Equilibrium Yield',
      practicalYieldLabel: 'Model Dry-Ice Yield CO₂(s)',
      cryoCopLabel: 'Carnot-Scaled Cryo COP',
      latentHeatLabel: 'Sublimation Enthalpy ΔH°',
    },
    chart: {
      ariaLabel: 'Interactive CO₂ phase diagram and desublimation yield chart',
      phaseTitle: 'CO₂ Phase Diagram (log p vs. T) with Operating Point',
      phaseSubtitle: 'Clausius-Clapeyron reference curves anchored at sublimation, triple, and critical points',
      yieldTitle: 'Desublimation Yield CO₂(g) → CO₂(s) vs. Temperature',
      yieldSubtitle: 'Evaluated at active cryo operating pressure below the triple point (-56.6 °C)',
      axisTempLabel: 'Temperature (°C)',
      axisPressureLabel: 'Pressure (bar, log)',
      axisYieldLabel: 'Dry-Ice Yield (%)',
      regionSolid: 'CO₂(s) Solid',
      regionLiquid: 'CO₂(l) Liquid',
      regionGas: 'CO₂(g) Gas',
      regionSupercritical: 'CO₂(sc)',
      markerSublimation: '1 atm (-78.5 °C)',
      markerTriple: 'Triple Point (-56.6 °C / 5.18 bar)',
      markerCritical: 'Critical Point (31.0 °C / 73.8 bar)',
      markerOperating: 'Operating Point',
      legendEquilibrium: 'Equilibrium Limit (1 - p_sub / p)',
      legendPractical: 'Reference Model (95% approach factor)',
    },
    equationsTitle: 'Key Phase & Conditioning Transitions',
    equations: [
      {
        title: 'Direct Desublimation to Dry Ice',
        formula: 'CO₂(g) ⇌ CO₂(s)',
        deltaH: 'ΔH° = -25.2 kJ/mol (-571 kJ/kg)',
        note: 'Exothermic deposition starting at -78.5 °C (1 bar); refrigeration must reject latent heat at cryogenic temperature.',
      },
      {
        title: 'Triple Point & Liquefaction Boundary',
        formula: 'CO₂(s) ⇌ CO₂(l) ⇌ CO₂(g)',
        deltaH: 'T_tr = -56.6 °C · p_tr = 5.18 bar',
        note: 'Liquid CO₂(l) exists only above 5.18 bar; throttling liquid CO₂ produces dry-ice snow plus flash gas.',
      },
      {
        title: 'Moisture Removal Ahead of Cryo Stage',
        formula: 'H₂O(g) → H₂O(l) / H₂O(s)',
        deltaH: 'ΔH°_cond ≈ -44.0 kJ/mol H₂O',
        note: 'Without drying in TC-200, ambient moisture (H₂O) freezes at 0 °C and blocks cryogenic heat exchangers.',
      },
    ],
  },
  subteams: {
    title: 'Subteam Workstreams & Interfaces',
    subtitle:
      'Structured placeholder domains for TUM Carbon Removal Initiative e.V. — prepared for upcoming scenarios, CAD assemblies, and test-rig telemetry.',
    filterAllLabel: 'All Workstreams',
    statusBadge: 'Foundation Placeholder',
    focusLabel: 'Technical Focus',
    stagesLabel: 'Mapped Process Stages',
    placeholdersHeading: 'Prepared Work & Data Slots',
    integrationSlotLabel: 'Planned Plant Lab Integration',
    areas: {
      'process-thermo': {
        name: 'Process & Thermodynamics',
        shortName: 'Process & Thermo',
        focus:
          'Sorption/desorption, H₂O drying, cryogenic CO₂(s) phase transitions, and coupling of ΔH° with energy balances.',
        integrationSlot: 'Process Simulator & Thermodynamic Curves (TC-100 to TC-300)',
        placeholderItems: [
          'Mass and energy balance contract for DAC desorption and refrigeration (TBD)',
          'Impact of ambient H₂O humidity on icing risk and parasitic energy load (TBD)',
          'Parameter interface for confirmed lab and sorbent characterization data',
        ],
      },
      'mechanics-cad-demonstrator': {
        name: 'Mechanics / CAD / Demonstrator',
        shortName: 'Mechanics & CAD',
        focus:
          'Physical demonstrator engineering, heat-exchanger geometry, thermal insulation, and dry-ice discharge.',
        integrationSlot: '3D Demonstrator Scene & Sensor Placement (TC-100 to TC-300)',
        placeholderItems: [
          'Assembly hierarchy for upcoming 3D/glTF demonstrator models (TBD)',
          'Envelope, mass, and material placeholders without fabricated CAD dimensions',
          'Anchor points for temperature, pressure, and mass-flow instrumentation',
        ],
      },
      'balance-storage': {
        name: 'Balance & Storage',
        shortName: 'Balance & Storage',
        focus:
          'System boundaries, net CO₂ removal (LCA/balance), CO₂(s) storage routes, and scaling toward 250 ppm CO₂.',
        integrationSlot: 'Net-Sink Calculator & Scenario Matrix (TC-400 & System Level)',
        placeholderItems: [
          'System-boundary slot for electricity carbon intensity, embodied energy, and net removal (TBD)',
          'Comparison matrix for geological, mineral, and product storage pathways',
          'Scaling bridge from demonstrator scale toward the 250 ppm CO₂ climate horizon',
        ],
      },
      'outreach-sponsors': {
        name: 'Outreach / Sponsors',
        shortName: 'Outreach & Sponsors',
        focus:
          'Clear presentation of the engineering pathway for partners, sponsors, students, and non-specialist audiences.',
        integrationSlot: 'Briefing Mode & Transparent Milestone Communication',
        placeholderItems: [
          'Release slot for verified partner, funding, and association milestones (TBD)',
          'Accessible explanation of DAC → CO₂(s) → storage without exaggerated claims',
          'Strict separation between verified facts and technical model assumptions',
        ],
      },
    },
  },
};
