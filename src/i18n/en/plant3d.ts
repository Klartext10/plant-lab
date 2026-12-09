import type { Plant3DTranslations } from '../types';

export const plant3dEn: Plant3DTranslations = {
  title: '3D Plant Visualization & Real-Time Simulation',
  subtitle:
    'Modular on-plant CO₂ capture and Bosch conversion system (U-100 to U-600) converting CO₂ and H₂ into C(s) and H₂O in spatial container layout.',
  badge: 'Technical Reference Model · Lazy 3D',
  loading: {
    title: 'Loading 3D Plant View…',
    description:
      'Initializing isolated 3D chunk and WebGL scene for the modular on-plant Bosch system.',
  },
  error: {
    title: 'Unable to load 3D view',
    body: 'An error occurred while initializing the 3D plant view or WebGL context. All other workbench modules remain fully operational.',
    retryLabel: 'Reload 3D view',
  },
  stage: {
    canvasAriaLabel: 'Interactive 3D scene of the modular on-plant Bosch system',
    webglReadyBadge: 'WebGL context active',
    readyTitle: 'Real-Time 3D Plant Simulation Active',
    readyBody:
      'All 6 container modules (U-100 to U-600), visible 3D valves (V-201 to V-601), animated gas/liquid/solid flows, and live coupling to stoichiometry and thermodynamics are active.',
    fallbackTitle: 'WebGL rendering unavailable',
    fallbackBody:
      'No hardware or software WebGL context is available in this environment. Synchronized plant metrics, valve statuses, and module controls remain fully operational.',
    disposalNote:
      'WebGL context, instanced geometries, and animation loops are automatically disposed when switching tabs.',
  },
  summary: {
    title: 'Live Synchronized Plant State',
    reactorModeLabel: 'Reactor Topology',
    co2ThroughputLabel: 'CO₂ Throughput',
    carbonYieldLabel: 'Solid Carbon C(s)',
    h2oLoopLabel: 'Closed-Loop H₂O',
    containersLabel: 'Plant Footprint',
    nextMilestoneLabel: 'Simulation Model (Single Source of Truth)',
    nextMilestoneNote:
      'All mass, water, power, and temperature readouts come straight from the domain engines (1,000 kg CO₂ + 91.6 kg H₂ → 272.9 kg C(s) + 818.7 kg H₂O) with zero divergence from Simulator and Thermodynamics.',
  },
  controls: {
    reactorTopologyLabel: 'Reactor Topology',
    cameraPresetsLabel: 'Camera Presets',
    xrayLabel: 'X-Ray / Cutaway',
    xrayActiveLabel: 'X-Ray active',
    thermographyLabel: 'Thermography',
    thermographyActiveLabel: 'Thermography active',
    tourStartLabel: 'Start Process Tour',
    tourRunningLabel: 'Process Tour active',
    modulesBarLabel: 'Inspect 3D modules directly',
    orbitHint:
      'Drag: Orbit · Scroll: Zoom · Right-drag: Pan · Arrow keys: Fly (Shift: Fast, E/Q: Elevation) · Click module or valve: Details',
    fullscreenEnterLabel: 'Fullscreen',
    fullscreenExitLabel: 'Exit fullscreen (Esc)',
    fullscreenControlsTitle: 'Controls',
    fullscreenControlsCloseLabel: 'Hide controls',
    fullscreenControlsOpenLabel: 'Controls',
    qualityLabel: 'Quality',
    qualityHigh: 'High',
    qualityEco: 'Eco',
  },
  camera: {
    overview: 'Overview',
    reactor: 'Reactor Focus',
    electrolysis: 'Electrolysis & H₂O',
    carbon: 'Carbon Discharge',
  },
  inspector: {
    closeLabel: 'Close inspector',
    selectHint: 'Click any 3D module or valve to inspect live operating data and constraints.',
    functionLabel: 'Process Function',
    operatingRangeLabel: 'Temperature & Pressure Envelope',
    reactionLabel: 'Key Reaction',
    catalystsLabel: 'Catalysts & Materials',
    engineeringNotesLabel: 'Engineering Notes',
    sBoschStagesLabel: 'Two-Stage s-Bosch Architecture',
    selectedBadge: 'Selected in 3D',
  },
  simulation: {
    controlsAriaLabel: 'Real-time 3D simulation controls',
    co2Label: 'CO₂ Throughput',
    tempLabel: 'Reactor Temperature',
    playLabel: 'Start flow',
    pauseLabel: 'Pause flow',
    layersLabel: 'Stream Layers',
    jump400: '400 °C',
    jump580: '580 °C',
    jump760: '760 °C',
    streamShortLabels: {
      co2_pure: 'CO₂ Feed',
      green_h2: 'Green H₂',
      syngas: 'Syngas',
      h2o_recycle: 'H₂O Return',
      solid_carbon: 'C(s) Discharge',
      flue_gas: 'Flue Gas',
      waste_heat: 'Waste Heat',
    },
  },
  scenarios: {
    sectionLabel: 'Operating State & Faults',
    items: {
      optimal: {
        label: 'Optimal',
        meta: '580 °C · s-Bosch',
        hudWarning: 'Optimal Bosch window: main valves open, steady C(s) discharge.',
      },
      'cold-sabatier': {
        label: 'Cold Drift',
        meta: '400 °C · Sabatier',
        hudWarning:
          'Sabatier warning (< 500 °C): CH₄ side-reaction favored, C(s) discharge (V-601) throttled.',
      },
      'hot-rwgs': {
        label: 'High Temp',
        meta: '800 °C · RWGS',
        hudWarning:
          'RWGS dominance (> 700 °C): endothermic CO formation prevails, reduced C(s) yield.',
      },
      'emergency-shutdown': {
        label: 'Emergency Stop',
        meta: 'Valves Closed',
        hudWarning:
          'EMERGENCY SHUTDOWN: All 6 main & feed valves closed, media flows halted.',
      },
    },
    shutdownBadge: 'EMERGENCY SHUTDOWN',
    shutdownMiniLabel: 'SHUTDOWN',
    resetToOptimalLabel: 'Reset to Optimal',
  },
  tour: {
    ariaLabel: 'Guided 3D Process Tour',
    stepPrefix: 'Station',
    prevLabel: 'Back',
    nextLabel: 'Next',
    autoPlayOnLabel: 'Auto-Play on',
    autoPlayOffLabel: 'Auto-Play',
    exitLabel: 'Exit Tour',
    manualPausedHint: 'Manual camera active — Auto-Play paused',
    stations: {
      'flue-gas-treatment': {
        title: 'Flue Gas Pretreatment & Desulfurization',
        facts: [
          'Removes particulates and catalyst poisons (SO₂, H₂S < 1 ppm) upstream of CO₂ capture.',
          'Alkali scrubbing and ZnO/carbon guard beds protect downstream catalyst lifetimes.',
          'DeOxo polishing strips trace O₂ to prevent oxidative catalyst degradation.',
        ],
      },
      'co2-capture': {
        title: 'Point-Source CO₂ Capture',
        facts: [
          'Concentrates industrial flue gas into dry, high-purity CO₂ (> 99 vol%).',
          'Reuses low-grade process heat from condensation and reactor stages for amine stripping.',
          'Meters purified feed continuously via V-201 into the Bosch reactor loop.',
        ],
      },
      'electrolyzer-water-loop': {
        title: 'PEM Electrolyzer & Closed H₂O Loop',
        facts: [
          'Splits recovered DI water into green H₂ (91.6 kg per t CO₂) and O₂ co-product.',
          'Closed condensate return cuts fresh makeup water demand by up to 95%.',
          'Control valve V-301 doses H₂ strictly along process stoichiometry.',
        ],
      },
      'bosch-reactor': {
        title: 'Bosch Reactor System (Single-Stage / s-Bosch)',
        facts: [
          'Optimal 500–700 °C operating window converts CO₂ + 2 H₂ into solid C(s) and 2 H₂O.',
          'In s-Bosch mode, interstage H₂O knockout (U-400K) between RWGS and CFR boosts yield.',
          'Below 500 °C risks Sabatier CH₄ drift; above 700 °C endothermic RWGS dominates.',
        ],
      },
      'heat-exchanger-condenser': {
        title: 'Heat Exchanger & Condenser',
        facts: [
          'Cools hot outlet syngas and condenses 818.7 kg H₂O per t CO₂ for internal recovery.',
          'Transfers recovered sensible and latent heat back to CO₂ desorption.',
          'Returns polished liquid water via V-501 to the electrolyzer feed tank.',
        ],
      },
      'carbon-discharge': {
        title: 'Carbon Discharge & Handling',
        facts: [
          'Discharges 272.9 kg solid C(s) per 1,000 kg CO₂ under N₂ inerting via lockhopper V-601.',
          'Magnetic separation strips Fe fines; usable in concrete/asphalt or purified further.',
          'Provides permanent atmospheric storage without CO₂ pipelines or gas leakage risk.',
        ],
      },
    },
  },
  thermography: {
    legendTitle: 'Thermography Scale (°C)',
    coldLabel: '30 °C (Cold)',
    midLabel: '450 °C',
    hotLabel: '850 °C (Hot)',
    reactorReadoutLabel: 'Reactor',
  },
  hud: {
    panelTitle: 'Status & Valves',
    dragHandleLabel: 'Drag status panel',
    minimizeLabel: 'Minimize status panel',
    expandLabel: 'Expand status panel',
    closeLabel: 'Close status panel',
    reopenLabel: 'Status & Valves',
    regimeLabel: 'Reactor Regime',
    valvesLabel: 'Valves & Fittings',
    openShort: 'Open',
    throttledShort: 'Throttled',
    closedShort: 'Closed',
    co2Label: 'CO₂ Input',
    h2Label: 'Green H₂',
    carbonLabel: 'C(s) Output',
    h2oLabel: 'H₂O Return',
    powerLabel: 'Power Demand',
  },
  valves: {
    sectionTitle: 'Associated Valves & Fittings',
    selectedBadge: 'Valve Selected in 3D',
    statusLabel: 'Valve State',
    actuatorLabel: 'Actuator / Design',
    streamLabel: 'Connected Stream',
    flowRateLabel: 'Live Flow Rate',
    openModuleLabel: 'Open linked plant module',
    states: {
      open: 'Open',
      throttled: 'Throttled',
      closed: 'Closed',
    },
    actuators: {
      control: 'Pneumatic / electric control valve',
      handwheel: 'Industrial handwheel isolation valve',
      lockhopper: 'N₂-purged dual lockhopper gate valve',
    },
    items: {
      'v-201-co2': {
        name: 'CO₂ Feed Control Valve',
        role: 'Meters purified CO₂ (>99 vol%) from the capture tower into the Bosch reactor inlet.',
      },
      'v-301-h2': {
        name: 'H₂ Stoichiometry Control Valve',
        role: 'Doses green PEM hydrogen at the exact stoichiometric ratio (91.6 kg H₂ per t CO₂).',
      },
      'v-401-sbosch': {
        name: 's-Bosch Interstage Valve',
        role: 'Opens the dehumidified CO/H₂ path from H₂O knockout (U-400K) to stage-2 CFR (U-400B); closed in single-stage mode.',
      },
      'v-402-recycle': {
        name: 'Syngas Recycle Valve',
        role: 'Modulates recycle gas returning from recuperation to reactor (~10:1 single-stage vs. throttled ~2.5:1 in s-Bosch).',
      },
      'v-501-h2o': {
        name: 'H₂O Condensate Return Valve',
        role: 'Maintains the closed-loop condensate return from the condenser back to PEM water polishing.',
      },
      'v-601-carbon': {
        name: 'C(s) Lockhopper Discharge Valve',
        role: 'Cycles N₂-blanketed solid carbon discharge between the reactor sump and the silo screw conveyor based on active reaction window.',
      },
    },
  },
};
