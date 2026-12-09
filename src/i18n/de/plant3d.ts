import type { Plant3DTranslations } from '../types';

export const plant3dDe: Plant3DTranslations = {
  title: '3D-Anlagenvisualisierung & Echtzeit-Simulation',
  subtitle:
    'Modulare On-Plant-CO₂-Abscheidungs- und Bosch-Konversionsanlage (U-100 bis U-600) zur Umwandlung von CO₂ und H₂ zu C(s) und H₂O als räumliche Container-Ansicht.',
  badge: 'Technisches Referenzmodell · Lazy 3D',
  loading: {
    title: '3D-Anlagenansicht wird geladen…',
    description:
      'Initialisiere isoliertes 3D-Chunk und WebGL-Szene für die modulare On-Plant-Bosch-Anlage.',
  },
  error: {
    title: '3D-Ansicht konnte nicht geladen werden',
    body: 'Beim Initialisieren der 3D-Anlagenansicht oder des WebGL-Kontexts ist ein Fehler aufgetreten. Die übrigen Workbench-Module bleiben vollständig nutzbar.',
    retryLabel: '3D-Ansicht erneut laden',
  },
  stage: {
    canvasAriaLabel: 'Interaktive 3D-Szene der modularen On-Plant-Bosch-Anlage',
    webglReadyBadge: 'WebGL-Kontext aktiv',
    readyTitle: 'Interaktive 3D-Anlage aktiv (Meilenstein 2)',
    readyBody:
      'Alle 6 Container-Module (U-100 bis U-600), s-Bosch-Umschaltung, Kamera-Presets, X-Ray-Schnittansicht und Klick-Inspektion sind aktiv. Die Live-Partikelströmung folgt in Meilenstein 3.',
    fallbackTitle: 'WebGL-Darstellung nicht verfügbar',
    fallbackBody:
      'In dieser Umgebung ist kein Hardware- oder Software-WebGL-Kontext verfügbar. Die synchronisierten Anlagenkennzahlen und Modul-Bedienelemente bleiben aktiv.',
    disposalNote:
      'Beim Tab-Wechsel werden WebGL-Kontext, Geometrien und Animations-Loops automatisch bereinigt.',
  },
  summary: {
    title: 'Live synchronisierter Anlagenzustand',
    reactorModeLabel: 'Reaktor-Topologie',
    co2ThroughputLabel: 'CO₂-Durchsatz',
    carbonYieldLabel: 'Fester Kohlenstoff C(s)',
    h2oLoopLabel: 'H₂O-Rücklauf',
    containersLabel: 'Anlagengröße',
    nextMilestoneLabel: 'Nächster Ausbauschritt',
    nextMilestoneNote:
      'Meilenstein 3 ergänzt animierte Stoffstrom-Partikel, gekoppelte Durchsatz- und Temperaturregler sowie das thermische Regime-HUD.',
  },
  controls: {
    reactorTopologyLabel: 'Reaktor-Topologie',
    cameraPresetsLabel: 'Kamera-Presets',
    xrayLabel: 'X-Ray / Schnittansicht',
    xrayActiveLabel: 'X-Ray aktiv',
    modulesBarLabel: '3D-Module direkt inspizieren',
    orbitHint: 'Ziehen: Drehen · Scrollen: Zoom · Rechtsklick: Schwenken · Klick auf Modul: Details',
  },
  camera: {
    overview: 'Gesamtansicht',
    reactor: 'Reaktor-Fokus',
    electrolysis: 'Elektrolyse & H₂O',
    carbon: 'Kohlenstoff-Austrag',
  },
  inspector: {
    closeLabel: 'Inspektor schließen',
    selectHint: 'Klicke auf ein Modul im 3D-Modell oder in der Modulleiste für technische Prozessdaten.',
    functionLabel: 'Verfahrenstechnische Funktion',
    operatingRangeLabel: 'Temperatur- & Druckfenster',
    reactionLabel: 'Ablaufende Reaktion',
    catalystsLabel: 'Katalysatoren & Werkstoffe',
    engineeringNotesLabel: 'Engineering-Hinweise',
    sBoschStagesLabel: 'Zweistufiges s-Bosch-Konzept',
    selectedBadge: 'Aktiv im 3D-Fokus',
  },
};
