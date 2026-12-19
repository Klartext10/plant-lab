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
  hub: {
    title: 'Choose Your TUM Carbon Team',
    subtitle:
      'Selecting a department opens a tailored workspace containing the exact tools, KPIs, P&ID excerpts, and workstreams relevant to your team.',
    eyebrow: 'TUM Carbon Removal Initiative e.V. · Department Hub',
    backToPortalLabel: 'Back to Plant Lab',
    switchTeamLabel: 'Switch team',
    allTeamsLabel: 'All teams',
    teamsNavHeading: 'Teams (tumcarbon.com)',
    sharedToolsHeading: 'Shared Modules',
    sourceNoteBadge: 'Transparency · Website Source Status',
    sourceNoteTitle: 'Official Departments from tumcarbon.com — Honest Source Status',
    sourceNoteBody:
      'All 6 department names and listed member counts come directly from tumcarbon.com/team; role filters and postings come from tumcarbon.com/join-the-team and /jobs/*. The /technology subpage was not directly accessible during setup; tasks beyond public role descriptions are transparently flagged as website-derived placeholders.',
    categoryLeadership: 'Leadership & Operations',
    categoryEngineering: 'Engineering & Development',
    membersUnit: 'members (tumcarbon.com/team)',
    rolesLabel: 'Published roles',
    noRolesListed: 'No open role listed',
    stagesLabel: 'Process stages',
    modulesLabel: 'Included tools',
    enterCta: 'Open team workspace',
    sourceStatusLabels: {
      'website-verified': 'Roles & tasks verified',
      'website-derived-placeholder': 'Tasks derived from website',
    },
    moduleLabels: {
      executiveKpis: 'Executive KPIs',
      cdrFraming: 'CDR vs. Reduction',
      scaleHorizons: 'Scale Horizons',
      summaryExport: 'Briefing Export',
      technologyPillars: '3 Technology Pillars',
      sponsorFactsheet: 'Sponsor Fact Sheet',
      recruitingOverview: 'Recruiting & Onboarding',
      sorbentControls: 'Sorption Controls',
      moistureDiagnostics: 'H₂O Co-Adsorption',
      pidExplorer: 'P&ID Excerpt',
      interfaceEnvelope: 'Interface Envelopes',
      processSimulator: 'Balance Simulator',
      phaseDiagram: 'CO₂ Phase Diagram',
      dryIceBalance: 'Dry-Ice Balance',
      repositoryChecklist: 'Repository Checklist',
      sensorMatrix: 'Measurement & I/O Matrix',
      controlInterlocks: 'Control Loops & Interlocks',
      electricalBudget: 'Power Budget (kW)',
    },
    sharedStripTitle: 'Shared Plant Lab Tools',
    sharedStripIntro:
      'All team workspaces share the same live reference simulation. Open any full-width tool directly at any time:',
  },
  departments: {
    copySummaryLabel: 'Copy summary',
    copiedLabel: 'Copied',
    copyFailedLabel: 'Copy failed',
    placeholderTag: 'Derived placeholder',
    verifiedTag: 'Verified on tumcarbon.com',
    sourceLabel: 'Source status',
    openFullToolLabel: 'Open full view',
    teams: {
      'management-board': {
        subtitle: 'Strategic leadership, 250 ppm CO₂ vision & association governance',
        summary:
          'Steers TUM Carbon Removal Initiative e.V. toward the 250 ppm CO₂ long-term target, the TUM demonstrator pilot plant, and responsible CDR communication.',
        sourceNote:
          'Department name and 3 listed members come from tumcarbon.com/team; strategic framing from tumcarbon.com/about. Detailed tasks without a separate board job posting are marked as derived placeholders.',
        tasks: [
          'Overall steering of the pilot/demonstrator roadmap at TUM',
          'Framing Carbon Dioxide Removal (CDR) strictly as complement to emission cuts',
          'Knowledge transfer, responsible technology stewardship, and non-profit goals',
        ],
        moduleBadges: ['Executive KPIs', 'CDR vs. Reduction', 'Scale', 'Export'],
      },
      'operations-team': {
        subtitle: 'Fundraising, organization, partners & team building',
        summary:
          'Supports operations, fundraising (including Fundraising Officer), supporter outreach, and student recruiting in Munich.',
        sourceNote:
          'Department name and 2 listed members come from tumcarbon.com/team; "Operations Team" filter from /join-the-team and public Fundraising Officer posting. Funding and partner figures remain TBD.',
        tasks: [
          'Fundraising, sponsor communication, and project financing (amounts: TBD)',
          'Coordinating recurring meetings and longer-term sub-projects',
          'Onboarding new TUM students (≥ 8 h/week on site in Munich)',
        ],
        moduleBadges: ['3 Pillars', 'Sponsor Sheet', 'Recruiting', 'Export'],
      },
      'sorbent-development': {
        subtitle: 'Sorbent materials, air contact & regeneration behavior',
        summary:
          'Focuses on capturing CO₂ directly from ambient air (TC-100 Air Contactor) as well as thermal release and H₂O interaction in regeneration (TC-200).',
        sourceNote:
          'Department name and 7 listed members come from tumcarbon.com/team; "Sorbent Engineer" and "Sorbent Developer" roles from /join-the-team. Specific material formulations are not public and stay marked as placeholders.',
        tasks: [
          'Selecting and characterizing CO₂ sorbent materials (TBD)',
          'Evaluating air humidity, H₂O co-adsorption, and capture efficiency in TC-100',
          'Aligning desorption temperature and thermal energy (kWh_th/kg CO₂) for TC-200',
        ],
        moduleBadges: ['Sorption Controls', 'H₂O Diagnostics', 'P&ID TC-100/200'],
      },
      'process-team': {
        subtitle: 'Process design, simulation, CAD, CFD & plant construction',
        summary:
          'Develops, simulates, and builds the core processes behind the DAC plant — from CAD components and CFD simulations (Ansys) to process optimization and physical testing.',
        sourceNote:
          'Directly verified via tumcarbon.com/team (9 members), /join-the-team (5 open roles), and /jobs/cad.',
        tasks: [
          'CAD design and modeling of components for the process setup',
          'CFD simulations (Ansys) and process optimization for efficiency & safety',
          'Building, commissioning, and testing physical pilot setups (TC-100 to TC-400)',
        ],
        moduleBadges: ['P&ID Explorer', 'Interfaces', 'Balance Simulator'],
      },
      'storage-team': {
        subtitle: 'CO₂ liquefaction, dry-ice capture & long-term storage',
        summary:
          'Owns purification, cryogenic deposition as dry ice CO₂(s) (TC-300), and the modular, traceable long-term storage concept (TC-400).',
        sourceNote:
          'Department name and 6 listed members come from tumcarbon.com/team; "CO₂ Liquification Engineer" role from /join-the-team and public Food Technician / Meteorologist postings. Detailed parameters remain placeholders.',
        tasks: [
          'Thermodynamic design of liquefaction and desublimation below -78.5 °C / 1 bar',
          'Minimizing sublimation losses and analyzing CO₂ phase transitions',
          'Modular, deconstructable dry-ice storage and traceability concept',
        ],
        moduleBadges: ['CO₂ Phase Diagram', 'Dry-Ice Balance', 'Repository Check'],
      },
      'electronics-team': {
        subtitle: 'Sensing, circuit design & distributed control system',
        summary:
          'Builds sensing principles, PCBs (SMD / CNC board mill), electrical infrastructure, and the distributed control system (control theory) for the plant.',
        sourceNote:
          'Directly verified via tumcarbon.com/team (5 members), /join-the-team, /jobs/sensor-developer-student, and /jobs/control-theory-student.',
        tasks: [
          'Developing sensing principles and circuit boards (SMD, CNC PCB mill)',
          'Designing a distributed control system (Control Theory)',
          'Monitoring measurement points, electrical loads, and operating limits',
        ],
        moduleBadges: ['P&ID Explorer', 'Sensor Matrix', 'Control Loops', 'Power'],
      },
    },
    managementBoard: {
      kpisHeading: 'Reference KPIs for Board & Project Steering',
      annualRemovalLabel: 'Reference Annual Removal',
      netRemovalEfficiencyLabel: 'Net CDR Efficiency',
      climateTargetLabel: 'Vision Target (About)',
      cdrFramingTitle: 'Framing: CDR vs. Emission Reduction',
      cdrFramingBody:
        'Per tumcarbon.com/about, Carbon Dioxide Removal serves solely to offset non-preventable residual emissions — it must never replace energy decarbonization or resource efficiency.',
      cdrPoints: [
        'First principle: prevent emissions and decarbonize energy supply.',
        'Second principle: offset non-preventable residual emissions via measurable CDR.',
        'Long-term website vision: returning toward 250 ppm CO₂ in the atmosphere.',
      ],
      horizonsTitle: 'Scale Horizons & Unconfirmed Club Slots',
      exportTitle: 'Executive Summary (Reference Briefing)',
      exportIntro:
        'Compact text block for meetings, funding discussions, or status updates — explicitly flagged as reference data.',
      exportHeadingLine: 'TUM Carbon · Management Briefing (Reference Model — not confirmed measurements)',
    },
    operationsTeam: {
      pillarsTitle: '3 Technology Pillars (tumcarbon.com)',
      pillars: [
        {
          title: 'Scalability',
          body: 'Modular path from lab/demonstrator scale toward industrial transfer with improving efficiency at larger scale.',
        },
        {
          title: 'Traceability',
          body: 'Every tonne of captured CO₂ is intended to be precisely measured, documented, and certified for maximum transparency.',
        },
        {
          title: 'Flexibility',
          body: 'Dry ice CO₂(s) is transportable and storable; storage units are designed to be modular, deconstructable, and resource-saving.',
        },
      ],
      sponsorTitle: 'Sponsor & Partner Fact Sheet (Live Reference)',
      sponsorIntro:
        'Switch between reference scenarios to illustrate orders of magnitude during partner talks. All engineering numbers are calculation placeholders.',
      presetSwitchLabel: 'Reference scenario',
      fundingSlotsTitle: 'Open Funding & Project Metrics (TBD)',
      recruitingTitle: 'Recruiting & Onboarding (tumcarbon.com/join-the-team)',
      recruitingFacts: [
        'Location: On site in Munich (TUM campus environment), fluent English expected.',
        'Minimum commitment listed on website: at least 8 hours per week for continuous involvement.',
        'Bachelor and master thesis topics are welcomed on inquiry.',
      ],
      exportHeadingLine: 'TUM Carbon · Operations & Sponsoring Fact Sheet (Reference Model — funding data TBD)',
    },
    sorbentDevelopment: {
      controlsTitle: 'Sorption & Regeneration Parameters (Live)',
      controlsIntro:
        'Adjust ambient air and desorption inputs directly. Changes update the P&ID, balance simulator, and live KPI strip immediately.',
      diagnosticsTitle: 'H₂O Co-Adsorption & Regeneration Diagnostics',
      moistureContentLabel: 'Air Moisture Content (H₂O)',
      airToCo2Label: 'Air-to-CO₂ Mass Ratio',
      condensateLoadLabel: 'H₂O Condensate (TC-200)',
      desorptionHeatLabel: 'Regeneration Heat (TC-200)',
      pidFocusTitle: 'P&ID Excerpt: Air Contactor (TC-100) & Regeneration (TC-200)',
      pidFocusIntro:
        'Click TC-100 or TC-200 to inspect the connected streams and design envelopes.',
      openSimulatorLabel: 'Open full balance simulator',
    },
    processTeam: {
      pidTitle: 'Interactive P&ID Flowsheet (TC-100 to TC-400)',
      pidIntro:
        'Complete process pathway for optimization, CAD/CFD interface alignment, and pilot test setup.',
      envelopeTitle: 'Subsystem Interfaces & Design Envelopes',
      envelopeIntro:
        'Overview of temperature, pressure, and mass-flow windows per stage as a starting point for CAD assemblies and Ansys CFD boundary conditions.',
      colTag: 'Tag',
      colStage: 'Stage',
      colTemp: 'T Window (°C)',
      colPressure: 'p Window (bar)',
      colFlow: 'Live Mass Flow',
      colHook: 'CAD / CFD Slot',
      cadHookNote: 'Geometry & Δp curve TBD',
      simulatorTitle: 'Process & Balance Simulator (embedded)',
    },
    storageTeam: {
      balanceTitle: 'Dry-Ice Yield & Storage Balance (TC-300 / TC-400)',
      storedRateLabel: 'Stored CO₂(s)',
      slipRateLabel: 'CO₂ Recycle Slip',
      handlingLossLabel: 'Handling Sublimation Loss',
      cryoPowerLabel: 'Cryo Electrical Demand',
      checklistTitle: 'Long-Term Storage & Traceability Requirements',
      checklistItems: [
        'Operating point below the sublimation line (-78.5 °C at 1 bar) or controlled relative to triple point (5.18 bar).',
        'Modular, deconstructable, and resource-saving storage units per tumcarbon.com.',
        'Precise accounting and certification of every stored tonne of CO₂ (traceability).',
        'Open measurements (TBD): insulation heat ingress, real sublimation rate, target horizon ≥ 100 years.',
      ],
      thermoTitle: 'CO₂ Phase Diagram & Desublimation (embedded)',
    },
    electronicsTeam: {
      pidTitle: 'P&ID Measurement Overview (TC-100 to TC-400)',
      pidIntro:
        'Select any process stage on the flowsheet to highlight its relevant sensor and control signals.',
      sensorTableTitle: 'Measurement Point & I/O Matrix (Reference Model)',
      sensorTableIntro:
        'Proposed distributed measurement points aligned with /jobs/sensor-developer-student and /jobs/control-theory-student. Live values come from the active reference simulation.',
      colTag: 'Point',
      colStage: 'Stage',
      colSignal: 'Variable',
      colLiveValue: 'Live Reference',
      colPrinciple: 'Typical Principle',
      colRole: 'Control / Safety Role',
      interlocksTitle: 'Distributed Control Loops & Safety Interlocks',
      interlockOk: 'Within reference window',
      interlockWarn: 'Check limit',
      interlockFanLabel: 'Airflow Control (TC-100 Blower)',
      interlockRegenLabel: 'Desorption Temperature Loop (TC-200)',
      interlockCryoLabel: 'Phase Safety Check (CO₂(s) vs. Gas/Liquid)',
      interlockGridLabel: 'Net-CO₂ Gate (Grid Carbon Intensity)',
      electricalTitle: 'Electrical Power Budget (Reference)',
      blowerLabel: 'Blower / Air Contact',
      cryoLabel: 'Cryo Cooling / Liquefaction',
      bopLabel: 'Controls & Balance of Plant (BoP)',
      totalElecLabel: 'Total Electrical Power',
      sensors: [
        {
          tag: 'AI-101',
          stage: 'TC-100',
          signal: 'Ambient CO₂ Concentration',
          principle: 'NDIR CO₂ sensor (reference)',
          role: 'Feedforward input for airflow & balance',
        },
        {
          tag: 'TI/MI-102',
          stage: 'TC-100',
          signal: 'Air Temperature & Rel. Humidity',
          principle: 'Capacitive RH/T sensor',
          role: 'Dew-point & H₂O co-adsorption tracking',
        },
        {
          tag: 'FI-103',
          stage: 'TC-100',
          signal: 'Air Volumetric Flow',
          principle: 'Differential pressure / anemometer',
          role: 'PID blower speed control',
        },
        {
          tag: 'TI-201',
          stage: 'TC-200',
          signal: 'Regeneration Temperature',
          principle: 'PT100 / thermocouple',
          role: 'Temperature loop & overheat guard',
        },
        {
          tag: 'FI-202',
          stage: 'TC-200',
          signal: 'H₂O Condensate Flow',
          principle: 'Flow meter / load cell',
          role: 'Drying verification upstream of TC-300',
        },
        {
          tag: 'TI-301',
          stage: 'TC-300',
          signal: 'Cryo Temperature',
          principle: 'Cryo PT100 / Type K',
          role: 'Sublimation monitor (-78.5 °C)',
        },
        {
          tag: 'PI-302',
          stage: 'TC-300',
          signal: 'Deposition Pressure',
          principle: 'Absolute pressure transmitter',
          role: 'Triple-point guard (5.18 bar)',
        },
        {
          tag: 'WI-401',
          stage: 'TC-400',
          signal: 'Stored CO₂(s) Mass',
          principle: 'Load cell / batch logger',
          role: 'Traceability record & loss alarm',
        },
      ],
    },
  },
};
