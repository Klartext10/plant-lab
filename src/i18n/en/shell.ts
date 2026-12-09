import type { ShellTranslations } from '../types';

export const shellEn: ShellTranslations = {
  meta: {
    htmlTitle: 'CARBOLITH · Modular On-Plant Bosch CO₂-to-Carbon System (Technical Reference Concept)',
    description:
      'Interactive engineering workbench for a modular on-plant CO₂ capture and Bosch conversion system producing solid carbon.',
  },
  brand: {
    name: 'CARBOLITH',
    subtitle: 'Modular On-Plant Bosch CO₂-to-Carbon System',
    referenceBadge: 'Technical Reference Concept',
  },
  header: {
    languageGroupLabel: 'Select language',
    langDeLabel: 'German',
    langEnLabel: 'English',
    themeToLightLabel: 'Switch to Light CleanTech mode',
    themeToDarkLabel: 'Switch to Dark Engineering mode',
    themeDarkShort: 'Dark',
    themeLightShort: 'Light',
    reactorModePrefix: 'Reactor',
    reactorSingleShort: '1-Stage',
    reactorSBoschShort: 's-Bosch (2-Stage)',
  },
  nav: {
    ariaLabel: 'Engineering Workbench Navigation',
    tabs: {
      'plant-explorer': {
        label: 'Plant Explorer (P&ID)',
        shortLabel: 'P&ID Plant',
        description: 'Interactive flowsheet, 6 modules & s-Bosch topology',
      },
      'plant-3d': {
        label: '3D Simulation',
        shortLabel: '3D Plant',
        description: '3D container plant, X-ray & real-time flows',
      },
      simulator: {
        label: 'On-Plant Simulator',
        shortLabel: 'Simulator',
        description: 'Stoichiometry, container sizing, OPEX & net CO₂',
      },
      thermodynamics: {
        label: 'Thermodynamics',
        shortLabel: 'Thermo',
        description: 'ΔH°(T), ΔG°(T), equilibria 350–850 °C & kinetics',
      },
      comparison: {
        label: 'Technology Comparison',
        shortLabel: 'Matrix',
        description: 'On-Plant Bosch vs. Classical CCS vs. Sabatier',
      },
      briefing: {
        label: 'Concept Briefing',
        shortLabel: 'Briefing',
        description: 'Audience briefing & engineering honesty',
      },
    },
    summaryTitle: 'Active Reference Configuration',
    massBalanceBadge: 'Mass Conservation: Input = Output',
  },
  kpi: {
    regionLabel: 'Live Plant Key Indicators',
    co2Label: 'CO₂ Capture',
    h2Label: 'Green H₂ Demand',
    carbonLabel: 'Solid Carbon C(s)',
    h2oLabel: 'Closed-Loop H₂O',
    powerLabel: 'Power Demand',
    netStatusLabel: 'Net CO₂ Balance',
    perTonnePrefix: 'Basis:',
    recoveredSuffix: 'recovered',
    statusNetSink: 'Net Sink',
    statusNearBreakeven: 'Near Break-Even',
    statusNetNegative: 'Alert: Net Positive',
    goToSimulatorLabel: 'Adjust in Simulator',
  },
  common: {
    skipToContent: 'Skip to main workbench content',
    referenceModelTag: 'Technical Reference Model',
    reactorModeLabel: 'Reactor Configuration',
    singleStage: 'Single-Stage Bosch Reactor',
    sBoschTwoStage: 'Two-Stage s-Bosch (RWGS + CFR)',
    massInEqualsOut: 'Input = Output (Δm = 0)',
    containersUnit: '40-ft containers',
    opexPerTonneLabel: 'Gross OPEX',
  },
  placeholders: {
    badge: 'Workbench Shell · Live State Active',
    activePresetLabel: 'Active Site Preset',
    liveSummaryHeading: 'Live Synchronized Balance Readout',
    views: {
      'plant-explorer': {
        heading: 'Plant Explorer (P&ID Control View)',
        intro:
          'Interactive flowsheet of the modular on-plant CO₂ capture and Bosch carbon-conversion system (U-100 to U-600), scaled live from the simulator.',
        milestoneNote:
          'Workbench view ready — full animated 2D isometric/P&ID SVG schematic and module inspector arrive in the Plant module.',
      },
      'plant-3d': {
        heading: '3D Plant Visualization & Real-Time Simulation',
        intro:
          'Spatial 3D visualization of the modular on-plant CO₂ capture and Bosch conversion system (U-100 to U-600) coupled to real-time mass-flow simulation.',
        milestoneNote:
          'Lazy route and WebGL lifecycle active — 3D modules, camera presets, X-ray mode, and live flows follow incrementally.',
      },
      simulator: {
        heading: 'On-Plant Balance & Sizing Simulator',
        intro:
          'Real-time calculation of reaction stoichiometry, electrolysis power demand, 40-ft modular container footprint, net CO₂ abatement, and OPEX corridor.',
        milestoneNote:
          'Workbench view ready — interactive sliders, site presets, and economics corridor arrive in the Simulator module.',
      },
      thermodynamics: {
        heading: 'Thermodynamics & Reaction Explorer',
        intro:
          'Reaction enthalpies, Gibbs free energies ΔG°(T), equilibrium shifts (Sabatier vs. Bosch vs. RWGS), and kinetics vs. coking risk across 350–850 °C.',
        milestoneNote:
          'Workbench view ready — interactive ΔG°(T) and species equilibrium chart arrive in the Thermodynamics module.',
      },
      comparison: {
        heading: 'Technology Comparison Matrix',
        intro:
          'Structured engineering benchmark comparing On-Plant Bosch conversion against classical pipeline CCS and Sabatier methanation (CO₂ → CH₄).',
        milestoneNote:
          'Workbench view ready — filterable criteria matrix and decision scenarios arrive in the Comparison module.',
      },
      briefing: {
        heading: 'Concept Briefing & Engineering Reality',
        intro:
          'Transparent engineering briefing for plant operators, process engineers, and investors covering coking, electricity intensity, gas purity, and carbon value chains.',
        milestoneNote:
          'Workbench view ready — audience tabs and engineering honesty cards arrive in the Briefing module.',
      },
    },
  },
};
