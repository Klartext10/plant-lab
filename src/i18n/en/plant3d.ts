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
    readyTitle: 'Interactive 3D Plant Active (Milestone 2)',
    readyBody:
      'All 6 container modules (U-100 to U-600), s-Bosch topology switch, camera presets, X-ray cutaway mode, and click inspection are active. Live particle flows arrive in Milestone 3.',
    fallbackTitle: 'WebGL rendering unavailable',
    fallbackBody:
      'No hardware or software WebGL context is available in this environment. Synchronized plant metrics and module controls remain operational.',
    disposalNote:
      'WebGL context, geometries, and animation loops are automatically disposed when switching tabs.',
  },
  summary: {
    title: 'Live Synchronized Plant State',
    reactorModeLabel: 'Reactor Topology',
    co2ThroughputLabel: 'CO₂ Throughput',
    carbonYieldLabel: 'Solid Carbon C(s)',
    h2oLoopLabel: 'Closed-Loop H₂O',
    containersLabel: 'Plant Footprint',
    nextMilestoneLabel: 'Next Milestone',
    nextMilestoneNote:
      'Milestone 3 adds live stream particle flows, coupled throughput and temperature sliders, and the thermodynamic regime HUD.',
  },
  controls: {
    reactorTopologyLabel: 'Reactor Topology',
    cameraPresetsLabel: 'Camera Presets',
    xrayLabel: 'X-Ray / Cutaway',
    xrayActiveLabel: 'X-Ray active',
    modulesBarLabel: 'Inspect 3D modules directly',
    orbitHint: 'Drag: Orbit · Scroll: Zoom · Right-drag: Pan · Click module: Details',
  },
  camera: {
    overview: 'Overview',
    reactor: 'Reactor Focus',
    electrolysis: 'Electrolysis & H₂O',
    carbon: 'Carbon Discharge',
  },
  inspector: {
    closeLabel: 'Close inspector',
    selectHint: 'Click any 3D module or unit button below to inspect operating data and constraints.',
    functionLabel: 'Process Function',
    operatingRangeLabel: 'Temperature & Pressure Envelope',
    reactionLabel: 'Key Reaction',
    catalystsLabel: 'Catalysts & Materials',
    engineeringNotesLabel: 'Engineering Notes',
    sBoschStagesLabel: 'Two-Stage s-Bosch Architecture',
    selectedBadge: 'Selected in 3D',
  },
};
