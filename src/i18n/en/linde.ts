import type { LindeTranslations } from '../lindeTypes';

export const lindeEn: LindeTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · Linde Process (CRYO-LINDE)',
    description:
      'Interactive engineering workbench for cryogenic air liquefaction and air separation via the Linde process.',
  },
  brand: {
    name: 'CRYO-LINDE',
    subtitle: 'Cryogenic Air Liquefaction & Air Separation',
    referenceBadge: 'Technical Reference Model',
  },
  header: {
    modePrefix: 'Process',
    simpleShort: 'Simple Linde',
    doubleShort: 'Double Linde',
    copyLinkAriaLabel: 'Copy current Linde configuration as a shareable link',
  },
  nav: {
    ariaLabel: 'Linde Workbench Navigation',
    tabs: {
      'plant-explorer': {
        label: 'Plant Explorer (P&ID)',
        shortLabel: 'P&ID Plant',
        description: 'Interactive flowsheet, 6 units, mol-sieve & coldbox',
      },
      'plant-3d': {
        label: '3D Simulation',
        shortLabel: '3D Coldbox',
        description: '3D plant twin, coldbox X-ray & thermography',
      },
      simulator: {
        label: 'On-Plant Simulator',
        shortLabel: 'Simulator',
        description: 'Mass balance (N₂/O₂/Ar), Joule-Thomson & power demand',
      },
      thermodynamics: {
        label: 'JT Thermodynamics',
        shortLabel: 'Thermodynamics',
        description: 'Joule-Thomson, inversion curve & boiling stages',
      },
      comparison: {
        label: 'Technology Comparison',
        shortLabel: 'Comparison',
        description: 'Simple Linde vs. Double Linde vs. Claude vs. PSA',
      },
    },
    summaryTitle: 'Active Linde Configuration',
    modulesUnitLabel: 'Plant modules',
    specificEnergyLabel: 'Spec. energy',
    massBalanceBadge: 'Mass conservation: Input = Output',
  },
  kpi: {
    regionLabel: 'Live Linde Plant KPIs',
    airFeedLabel: 'Air Throughput',
    pressureJtLabel: 'HP & JT-ΔT',
    liquidYieldLabel: 'Liquid Yield',
    productsLabel: 'LOX / LIN Cryo Output',
    liquidAirSubLabel: 'Liquid Air',
    powerLabel: 'Compressor Power',
    statusLabel: 'Operating State',
    precoolPrefix: 'Precooling',
    perKgProductSuffix: '/ kg product',
    statusOptimal: 'Optimal Operation',
    statusLowPressure: 'Low Pressure',
    statusIcing: 'Mol-Sieve Icing',
    statusBlowdown: 'Emergency Blowdown',
  },
  common: {
    modeLabel: 'Process mode',
    simpleLindeFull: 'Simple Linde Process (Liquid Air)',
    doubleLindeFull: 'Double Linde with Precooling & Rectification',
    referenceModelTag: 'Technical Reference Model',
  },
  scenarios: {
    optimal: {
      label: 'Optimal Operation (Double Linde)',
      shortLabel: 'Optimal (200 bar)',
      description: '200 bar, -30 °C precooling, active rectification into LOX (O₂) and LIN (N₂).',
      warningTitle: 'Optimal operation active',
      warningBody: 'Double column separates N₂ (-195.8 °C), Ar (-185.8 °C), and O₂ (-183.0 °C) cleanly.',
    },
    'low-pressure': {
      label: 'Low Pressure / Low Yield',
      shortLabel: 'Low Pressure (60 bar)',
      description: 'Reduced high pressure (60 bar): weak Joule-Thomson effect, sharply lower liquid yield.',
      warningTitle: 'Warning: Low-Pressure Operation (60 bar)',
      warningBody:
        'Reduced pressure drop lowers isothermal enthalpy drop Δh_T — liquid yield drops sharply while specific power per kg product increases.',
    },
    'molsieb-icing': {
      label: 'Molecular Sieve Breakthrough / Icing',
      shortLabel: 'Mol-Sieve Icing',
      description: 'H₂O/CO₂ breakthrough into coldbox: ice/dry-ice fouling in HX, throttled flow.',
      warningTitle: 'Fault: Mol-Sieve Breakthrough & Coldbox Icing',
      warningBody:
        'Residual H₂O (< 0 °C) and CO₂ (< -78.5 °C) freeze inside the counterflow exchanger (L-400). Pressure drop rises and throughput is throttled to 35%.',
    },
    blowdown: {
      label: 'Emergency Shutdown / Blowdown',
      shortLabel: 'Emergency / Blowdown',
      description: 'Compressor off, main valves closed, vent valve open — process flow halted.',
      warningTitle: 'EMERGENCY SHUTDOWN / BLOWDOWN ACTIVE',
      warningBody:
        'Multi-stage compressor tripped, high-pressure isolation valves closed, and blowdown vent opened for depressurization. Process streams are halted.',
    },
  },
  explorer: {
    title: 'Linde Plant Explorer (2D P&ID)',
    subtitle:
      'Interactive flowsheet of the 6 cryogenic unit operations (L-100 to L-600) from intake filtration to double-column rectification & cryo tanks.',
    badge: '6 Modules · Coldbox Topology',
    toolbar: {
      modeLabel: 'Process mode',
      simpleLabel: 'Simple Linde',
      doubleLabel: 'Double Linde',
      scenarioLabel: 'Operating State',
      flowPlayLabel: 'Start flow',
      flowPauseLabel: 'Pause flow',
      allStreamsLabel: 'All streams',
      streamsFilterLabel: 'Stream filter',
      faultResetLabel: 'Reset to optimal operation',
    },
    schematic: {
      ariaLabel: 'Interactive Linde process P&ID schematic with six modules',
      quickSelectTitle: 'Quick Select Units (L-100 to L-600)',
      coldboxBadge: 'Insulated Coldbox (Perlite)',
      coldboxZoneLabel: 'Cryogenic zone (-30 to -196 °C)',
    },
    inspector: {
      title: 'Unit Inspector',
      operatingRangeLabel: 'Temperature & Pressure Envelope',
      functionLabel: 'Process Function',
      materialsLabel: 'Materials & Equipment',
      connectedStreamsLabel: 'Connected Process Streams',
      coldboxInternalBadge: 'Inside Coldbox',
      ambientUnitBadge: 'Warm-End / Skid',
    },
    modules: {
      'air-intake': {
        name: 'Air Intake & Particulate Filtration',
        shortName: 'Intake Filter',
        summary: 'Removes fine dust, aerosols, and soot upstream of compressor suction.',
      },
      compressor: {
        name: 'Multi-Stage Compressor & Intercooling',
        shortName: 'Compressor',
        summary: 'Multi-stage compression (1 → 200 bar) with interstage heat rejection.',
      },
      molsieb: {
        name: 'Molecular Sieve Purification & Precooler',
        shortName: 'Mol-Sieve & Chiller',
        summary: 'Complete H₂O & CO₂ removal against freezing plus chiller precooling.',
      },
      'heat-exchanger': {
        name: 'Counterflow Heat Exchanger (Coldbox)',
        shortName: 'Counterflow HX',
        summary: 'Regenerative cooling of HP air against returning cold tail gas.',
      },
      'jt-valve': {
        name: 'Joule-Thomson Throttle Valve & Separator',
        shortName: 'JT Throttle Valve',
        summary: 'Isenthalpic throttling (h = const.) to ~-194 °C yielding partial liquefaction.',
      },
      'rectification-tanks': {
        name: 'Linde Double Column & Cryo Tanks',
        shortName: 'Double Column & Tanks',
        summary: 'Boiling-point separation (N₂, Ar, O₂) & vacuum-insulated storage tanks.',
      },
    },
    streams: {
      ambient_air: { name: 'Filtered Ambient Air', shortLabel: 'Intake Air' },
      compressed_air: { name: 'Compressed Process Air', shortLabel: 'Compressed Air' },
      purified_air: { name: 'Dry, CO₂-free HP Air', shortLabel: 'Purified HP Air' },
      cold_hp_air: { name: 'Subcooled HP Gas to JT Valve', shortLabel: 'Cold HP to JT' },
      cold_return_gas: { name: 'Cold Return Gas / MP Recycle', shortLabel: 'Cold Return Gas' },
      lox_liquid: { name: 'Liquid Oxygen LOX (O₂) / Liquid Air', shortLabel: 'LOX / Liquid Air' },
      lin_liquid: { name: 'Liquid Nitrogen LIN (N₂)', shortLabel: 'LIN (N₂)' },
    },
  },
  simulator: {
    title: 'On-Plant Linde Simulator & Sizing',
    subtitle:
      'Live calculation of the exact air mass balance (N₂, O₂, Ar), Joule-Thomson liquid yield, electrical compressor work, and reference coldbox sizing.',
    referenceNotice:
      'Technical reference model based on real-gas Joule-Thomson thermodynamics and strict mass conservation (8,000 full-load hours/year).',
    presetsTitle: 'Industry Presets',
    presets: {
      'steel-oxyfuel': {
        name: 'Steelmill / Oxy-Fuel (LOX Focus)',
        shortName: 'Steelmill / Oxy-Fuel',
        scaleHint: '160,000 t air/yr',
        purityNote: 'LOX ≥ 99.5% O₂ + LIN',
        note: 'Large Double-Linde ASU (200 bar, -30 °C) supplying oxy-fuel burners and BOF steelmaking.',
      },
      'hospital-o2': {
        name: 'Hospital / Medical O₂',
        shortName: 'Hospital / Medical O₂',
        scaleHint: '24,000 t air/yr',
        purityNote: 'Medical LOX ≥ 99.5% O₂',
        note: 'Compact cryogenic supply plant generating medical-grade liquid oxygen (LOX) with tank buffering.',
      },
      'chemical-n2': {
        name: 'Chemicals / Inert Gas N₂',
        shortName: 'Chemicals / Inert N₂',
        scaleHint: '100,000 t air/yr',
        purityNote: 'LIN ≥ 99.99% N₂',
        note: 'Continuous nitrogen blanketing and liquid backup for chemical reactors and tank farms.',
      },
      'semiconductor-n2': {
        name: 'Semiconductors / UHP N₂',
        shortName: 'Semiconductor / UHP N₂',
        scaleHint: '60,000 t air/yr',
        purityNote: 'UHP LIN ≥ 99.9999% N₂',
        note: 'Ultra-high-purity cryogenic nitrogen (< 1 ppm O₂/H₂O) for wafer fabs and lithography.',
      },
      custom: {
        name: 'Custom Configuration',
        shortName: 'Custom',
        scaleHint: 'Manual parameters',
        purityNote: 'User-defined envelope',
        note: 'Manually adjusted air feed, high pressure, or precooling temperature.',
      },
    },
    controls: {
      resetLabel: 'Reset',
      modeLabel: 'Process Mode',
      annualAirLabel: 'Air Throughput (dry, purified)',
      annualAirHelp: 'Scales compressor trains, mol-sieve skids, coldbox, and annual output at 8,000 h/yr.',
      highPressureLabel: 'Compressor Discharge Pressure',
      highPressureHelp: 'Drives JT cooling ΔT and isothermal enthalpy drop Δh_T (50–250 bar).',
      precoolTempLabel: 'Precooling Temperature ahead of HX',
      precoolTempHelp: 'Lower precooling (-50 to +35 °C) raises μ_JT and liquid fraction markedly.',
      scenariosLabel: 'Operating & Fault Preset',
    },
    export: {
      barAriaLabel: 'Datasheet Export & Link Sharing',
      csvLabel: 'Export CSV',
      printLabel: 'Print / PDF Datasheet',
      datasheetTitle: 'Plant Lab · CRYO-LINDE Engineering Datasheet',
      datasheetSubtitle:
        'Cryogenic Air Liquefaction & Rectification (Technical Reference Model · 8,000 h/yr)',
      parametersTitle: 'Active Operating Parameters',
      equationsTitle: 'Thermodynamic Basis & Mass Balance',
      assumptionsTitle: 'Model Assumptions & Boundaries',
      assumptionsBody:
        'Dry, CO₂-free air (78.1% N₂, 20.9% O₂, 0.93% Ar = 755.6 kg N₂ + 231.6 kg O₂ + 12.8 kg Ar per 1,000 kg). 8,000 full-load hours/year. Module counts are engineering reference estimates without vendor-specific plot engineering.',
      scenarioLabel: 'Operating state',
    },
    outputs: {
      massBalanceTitle: 'Exact Air & Cryo Product Mass Balance',
      massConservationPass: 'Mass conservation satisfied (Δm = 0)',
      massConservationLabel: 'Mass balance Input (Air) vs. Output (Liquid Product + Return Gas)',
      perTonneTitle: 'Component / Stream',
      annualTitle: 'Annual Balance (8,000 h/yr)',
      airInLabel: 'Feed Air (dry, purified)',
      n2Label: 'Nitrogen fraction (N₂ · 78.1 vol%)',
      o2Label: 'Oxygen fraction (O₂ · 20.9 vol%)',
      arLabel: 'Argon fraction (Ar · 0.93 vol%)',
      liquidProductLabel: 'Total Cryogenic Liquid Output',
      returnGasLabel: 'Cold Return Gas (to Counterflow HX)',
      liquidAirLabel: 'Liquid Air Output (Simple Linde)',
      loxOutLabel: 'Liquid Oxygen LOX (O₂ · -183.0 °C)',
      linOutLabel: 'Liquid Nitrogen LIN (N₂ · -195.8 °C)',
      arOutLabel: 'Argon Fraction (Ar · -185.8 °C)',
      energyTitle: 'Electrical Power & Energy Demand',
      compressorPowerLabel: 'Main Compressor',
      precoolPowerLabel: 'Precooling Chiller',
      bopPowerLabel: 'Mol-Sieve & Auxiliaries',
      totalElecLabel: 'Total Electricity Demand',
      specificEnergyLabel: 'Spec. Energy Demand',
      avgPowerLabel: 'Average Electrical Load',
      sizingTitle: 'Estimated Plant Modules',
      totalModulesLabel: 'Total Plant Modules',
      moduleUnit: 'modules',
      footprintLabel: 'Estimated Footprint',
      compressorTrainsLabel: 'Compressor Trains',
      molsiebSkidsLabel: 'Mol-Sieve Skids',
      coldboxModulesLabel: 'Coldbox Modules',
      cryoTanksLabel: 'Cryo Tanks',
      sizingDisclaimer:
        'Note (Technical Reference Model): Module counts and footprint are heuristic engineering estimates and do not replace vendor plot-plan design.',
    },
    chart: {
      title: 'Mass Flow & Electricity Breakdown',
      massInOutSubtitle: 'Mass flow (Air → Cryo Product + Return Gas)',
      energyBreakdownSubtitle: 'Power breakdown (MWh/yr)',
      legendAirFeed: 'Air Feed',
      legendReturnGas: 'Return Gas',
      legendLox: 'LOX (O₂)',
      legendLin: 'LIN (N₂)',
      legendAr: 'Ar',
      legendLiquidAir: 'Liquid Air',
      elecCompressor: 'Compressor',
      elecPrecooler: 'Precooler',
      elecBop: 'Mol-Sieve / BoP',
    },
  },
  thermo: {
    title: 'Joule-Thomson Thermodynamics & Rectification',
    subtitle:
      'Analysis of isenthalpic throttling (h = const.), the air inversion curve, sensitivity of liquid yield to high pressure & precooling, and boiling-point separation.',
    badge: 'Joule-Thomson · h = const.',
    equations: {
      title: 'Fundamental Thermodynamic Equations',
      jtTitle: 'Joule-Thomson Effect (Isenthalpic)',
      jtFormula: 'h = const. · μ_JT = (∂T / ∂p)_h > 0 below T_inv',
      jtNote:
        'At ambient pressure, air exhibits an inversion temperature near +330 °C (603 K). At 20 °C, μ_JT ≈ 0.25 K/bar and increases substantially at lower precooling temperatures.',
      inversionTitle: 'Inversion Curve & Cooling Dome',
      inversionFormula: 'p < p_inv(T) ⇒ Cooling · p > p_inv(T) ⇒ Warming',
      inversionNote:
        'Only inside the inversion dome do intermolecular attractions dominate during throttling, producing cooling rather than warming.',
      yieldTitle: 'Coldbox First-Law Yield',
      yieldFormula: 'y_L = (h(1 bar, T_pre) − h(p_HP, T_pre) − q_loss) / (h_ret − h_liq)',
      yieldNote:
        'Liquid yield y_L depends directly on the isothermal enthalpy drop Δh_T across compression pressure minus heat-leak losses q_loss.',
      boilingTitle: 'Boiling-Point Separation (1 bar)',
      boilingFormula: 'N₂: -195.8 °C · Ar: -185.8 °C · O₂: -183.0 °C',
      boilingNote:
        'N₂ boils 12.8 K below O₂ and rises to the LP column top; Ar lies just 2.8 K below O₂ and requires a dedicated crude argon side column.',
    },
    controls: {
      plotModeLabel: 'Chart View',
      plotYieldPressure: 'Yield & ΔT vs. Pressure',
      plotInversion: 'Inversion Curve (T–p)',
      plotBoiling: 'Boiling Stages (N₂/Ar/O₂)',
      pressureLabel: 'High Pressure (50–250 bar)',
      precoolLabel: 'Precooling Temperature (-50 to +35 °C)',
      modeLabel: 'Process Mode',
      jumpLowLabel: '60 bar (Low)',
      jumpMidLabel: '150 bar',
      jumpOptLabel: '200 bar (Design)',
      jumpMaxLabel: '250 bar (Max)',
      jumpPrecoolColdLabel: '-50 °C',
      jumpPrecoolOptLabel: '-30 °C (Design)',
      jumpPrecoolWarmLabel: '+20 °C (Ambient)',
    },
    readouts: {
      jtCoeffLabel: 'μ_JT (HP Inlet State)',
      jtDeltaTLabel: 'JT Cooling ΔT',
      liquidYieldLabel: 'Liquid Yield y_L',
      inversionPressureLabel: 'Inversion Pressure p_inv(T)',
      specificEnergyLabel: 'Spec. Energy Demand',
      regimeLabel: 'Thermal Regime',
      regimeCooling: 'Cooling Zone (μ_JT > 0)',
      regimeWarming: 'Warming (Outside Inversion)',
      regimeSubcooling: 'Deep Precooling',
    },
    chart: {
      ariaLabel: 'Interactive Joule-Thomson and air separation thermodynamics chart',
      xAxisPressure: 'High Pressure p_HP [bar]',
      xAxisTemp: 'Temperature T [°C]',
      yAxisYield: 'Liquid Yield y_L [%]',
      yAxisDeltaT: 'JT Cooling ΔT [K]',
      yAxisInversionP: 'Pressure p [bar]',
      boilingTitle: 'Normal Boiling Points of Air Components at 1.013 bar (Double-Column Cuts)',
      boilingSubtitle: 'Boiling Temperature [°C] · Mass Share per 1,000 kg Air',
      operatingPointLabel: 'Active Operating Point',
      coolingZoneLabel: 'Cooling Zone (μ_JT > 0)',
      warmingZoneLabel: 'Warming Zone (μ_JT < 0)',
      yieldCurveLabel: 'Liquid Yield y_L (%)',
      deltaTCurveLabel: 'JT Temperature Drop ΔT (K)',
      inversionCurveLabel: 'Air Inversion Curve (μ_JT = 0)',
    },
    honesty: {
      title: 'Scientific Honesty & Process Limits',
      items: {
        exergy: {
          title: 'High Exergy Destruction at the JT Valve',
          metric: 'Δs > 0 · zero shaft work',
          problem:
            'Isenthalpic throttling (h = const.) is thermodynamically irreversible and dissipates mechanical compression exergy without work recovery.',
          mitigation:
            'Double Linde (medium-pressure recycle) and the Claude process (expansion turbine) reduce power demand by up to 50–65%.',
        },
        icing: {
          title: 'Freezing Risk from Residual H₂O & CO₂',
          metric: 'H₂O < 0.1 ppm · CO₂ < 1 ppm',
          problem:
            'Water freezes at 0 °C and CO₂ deposits as dry ice at -78.5 °C — plugging narrow brazed-aluminum plate-fin exchanger channels.',
          mitigation:
            'Twin regenerating zeolite molecular sieves (L-300) are mandatory upstream of the coldbox.',
        },
        claude: {
          title: 'Why the Claude Cycle Adds an Expansion Turbine',
          metric: '30–60 bar vs. 200 bar',
          problem:
            'Pure Linde requires ~200 bar because ambient Joule-Thomson cooling relies on a small real-gas enthalpy deviation.',
          mitigation:
            'In the Claude cycle, a bypass stream expands through a cryogenic turbine extracting work (Δh > 0), lowering pressure to ~40 bar.',
        },
        argon: {
          title: 'Narrow Boiling-Point Gap Between Argon & O₂',
          metric: 'ΔT_bp (O₂ − Ar) = 2.8 K',
          problem:
            'At -185.8 °C (Ar) vs. -183.0 °C (O₂), volatility differences are tiny so a basic column plateaus near ~95% O₂.',
          mitigation:
            'High-stage-count trays/packing with a crude argon side column achieve > 99.5% LOX plus merchant argon.',
        },
      },
    },
  },
  comparison: {
    title: 'Air Separation Technology Comparison Matrix',
    subtitle:
      'Systematic engineering comparison between Simple Linde, Double Linde (ASU), Claude with expansion turbine, and PSA/Membrane air separation.',
    badge: 'Simple Linde · Double Linde · Claude · PSA/Membrane',
    filters: {
      categoryLabel: 'Category',
      scenarioLabel: 'Deployment Scenario',
      all: 'All Criteria',
      purity: 'Purity & Liquids',
      energy: 'Energy & Pressure',
      operation: 'Operation & Complexity',
      scale: 'Scale & Fit',
    },
    columns: {
      criterion: 'Criterion',
      simpleLinde: 'Simple Linde',
      doubleLinde: 'Double Linde (ASU)',
      claude: 'Claude (Turbine)',
      psaMembrane: 'PSA / Membrane',
    },
    rows: {
      purity: {
        criterion: 'Product Purity',
        detailNote: 'Achievable separation sharpness for O₂, N₂, and Ar',
      },
      energy: {
        criterion: 'Specific Energy Demand',
        detailNote: 'Electricity per kg cryo liquid or per Nm³ product gas',
      },
      liquidCapability: {
        criterion: 'Liquid Product Capability',
        detailNote: 'Ability to produce storable cryogenic liquids (LOX/LIN)',
      },
      complexity: {
        criterion: 'Complexity & Maintenance',
        detailNote: 'Equipment count, prepurification sensitivity & rotating machinery',
      },
      scale: {
        criterion: 'Typical Plant Scale',
        detailNote: 'Economically viable industrial capacity range',
      },
      pressureCycle: {
        criterion: 'Pressure Level & Cooling Principle',
        detailNote: 'Discharge pressure and refrigeration mechanism',
      },
      startupFlex: {
        criterion: 'Startup Time & Load Flexibility',
        detailNote: 'Coldbox thermal inertia vs. modular intermittent cycling',
      },
    },
    scenarios: {
      balanced: {
        label: 'Balanced Industrial Air Separation (O₂ + N₂)',
        takeaway:
          'Double Linde (ASU) combines high purity (> 99.5% O₂ / > 99.99% N₂) with robust double-column rectification without sensitive high-speed cryogenic expanders.',
      },
      'liquid-cryo': {
        label: 'Maximum Liquid Output (LOX / LIN Tanker Fleet)',
        takeaway:
          'For dedicated large liquefiers, the Claude cycle beats pure JT throttling in specific electricity demand by extracting shaft work in a cold expansion turbine.',
      },
      'large-asu': {
        label: 'Steelworks & Bulk Chemicals (8,000 h/yr Baseload)',
        takeaway:
          'Double-Linde / cryogenic double columns reliably supply high-purity oxygen, nitrogen, and optional argon at multi-100 t/d industrial scale.',
      },
      'onsite-gas': {
        label: 'Decentralized On-Site Gas (SME / Clinic)',
        takeaway:
          'When liquid storage and > 95% O₂ ultra-purity are not required, PSA/membrane skids offer lowest complexity and start-up within minutes.',
      },
    },
  },
  plant3dPlaceholder: {
    badge: 'Phase 1 active · 3D Twin in Phase 2',
    title: '3D Linde Plant & Coldbox (Phase 2 Preview)',
    subtitle:
      'All 2D P&ID, simulator, thermodynamics, and comparison modules are live and coupled. The full interactive 3D twin built on the shared 3D shell follows in Phase 2.',
    phase1Note:
      'All simulator and P&ID parameters are already synchronized live via URL state and LindePlantContext.',
    telemetryTitle: 'Live Synchronized Plant Telemetry',
    upcomingTitle: 'Planned Phase 2 Scope',
    upcomingItems: [
      '6 spatial 3D units: intake filter, multi-stage compressor, twin mol-sieve, perlite coldbox with X-ray cutaway for counterflow HX & double column, JT valve, and cryo tanks (LOX/LIN).',
      'Coupled InstancedMesh process streams with temperature color gradient (warm yellow/orange → cold cyan → deep cryo blue/white).',
      'Borderless fullscreen game mode, collapsible glass side drawer, draggable/minimizable valve HUD & arrow-key flight controls on the shared 3D shell.',
      'Thermography mode (+120 °C compressor down to -196 °C coldbox), guided 6-station tour & 4 operating/fault presets.',
    ],
    goToPidLabel: 'Open 2D P&ID Explorer',
    goToSimLabel: 'Open On-Plant Simulator',
  },
  modes: {
    'simple-linde': 'Simple Linde Process',
    'double-linde': 'Double Linde with Rectification',
  },
};
