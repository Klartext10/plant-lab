import type { TumCarbonTranslations } from '../tumCarbonTypes';

export const tumCarbonEn: TumCarbonTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · TUM Carbon (Technical Foundation)',
    description:
      'Type-safe technical foundation and reference model for the Direct Air Capture (DAC) → dry ice / separation → long-term storage pathway of TUM Carbon Removal Initiative e.V.',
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
      'Extensible foundation for the TUM Carbon Removal Initiative e.V. process pathway. All sizing, energy, and capacity entries are strictly marked as placeholders until verified subteam and demonstrator figures are supplied.',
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
      '4-Stage Pathway',
      '4 Subteam Workstreams',
      'Demonstrator Placeholders',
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
        label: 'Process Pathway (DAC → CO₂(s))',
        shortLabel: 'Pathway',
        description: '4 stages from ambient intake to long-term storage',
      },
      subteams: {
        label: 'Subteam Workstreams',
        shortLabel: 'Subteams',
        description: 'Responsibilities, data slots & future expansion hooks',
      },
    },
    summaryTitle: 'Foundation Status',
    schemaLabel: 'Model Schema',
    stagesCountLabel: 'Pathway Stages',
    subteamsCountLabel: 'Subteam Slots',
    targetHorizonLabel: 'Climate Horizon',
    placeholderBadge: 'Reference placeholders only · zero fabricated measurements',
  },
  disclaimer: {
    badge: 'Technical Reference Model · Placeholders',
    title: 'Transparency Notice: Structural Foundation Without Unverified Team or Measurement Data',
    body: 'This module establishes the type-safe system architecture for future simulations, 3D views, and demonstrator data of TUM Carbon Removal Initiative e.V. Physical CO₂ properties reflect standard reference constants; all sizing, energy, capacity, and funding/budget slots are deliberately marked as unconfirmed placeholders (TBD).',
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
          'Upcoming mass and energy balances across TC-100 through TC-400 including H₂O removal and refrigeration load.',
        dataContractNote: 'Connected to pathwayStages & designPlaceholders.',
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
    title: 'Process Pathway: Direct Air Capture → Dry Ice → Storage',
    subtitle:
      'Select any stage from TC-100 to TC-400 to inspect chemical species, reference temperature/pressure windows, and prepared extension hooks.',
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
