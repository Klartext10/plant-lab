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
    readyTitle: 'Echtzeit-3D-Anlagensimulation aktiv',
    readyBody:
      'Alle 6 Container-Module (U-100 bis U-600), sichtbare 3D-Ventile (V-201 bis V-601), animierte Gas-, Flüssigkeits- und Feststoffströme sowie die Kopplung an Stöchiometrie und Thermodynamik sind aktiv.',
    fallbackTitle: 'WebGL-Darstellung nicht verfügbar',
    fallbackBody:
      'In dieser Umgebung ist kein Hardware- oder Software-WebGL-Kontext verfügbar. Die synchronisierten Anlagenkennzahlen, Ventilstati und Modul-Bedienelemente bleiben vollständig aktiv.',
    disposalNote:
      'Beim Tab-Wechsel werden WebGL-Kontext, Instanced-Geometrien und Animations-Loops automatisch bereinigt.',
  },
  summary: {
    title: 'Live synchronisierter Anlagenzustand',
    reactorModeLabel: 'Reaktor-Topologie',
    co2ThroughputLabel: 'CO₂-Durchsatz',
    carbonYieldLabel: 'Fester Kohlenstoff C(s)',
    h2oLoopLabel: 'H₂O-Rücklauf',
    containersLabel: 'Anlagengröße',
    nextMilestoneLabel: 'Simulationsmodell (Single Source of Truth)',
    nextMilestoneNote:
      'Alle Massen-, Wasser-, Strom- und Temperaturwerte stammen direkt aus den Berechnungsmodellen (1.000 kg CO₂ + 91,6 kg H₂ → 272,9 kg C(s) + 818,7 kg H₂O) ohne Abweichung zu Simulator und Thermodynamik.',
  },
  controls: {
    reactorTopologyLabel: 'Reaktor-Topologie',
    cameraPresetsLabel: 'Kamera-Presets',
    xrayLabel: 'X-Ray / Schnittansicht',
    xrayActiveLabel: 'X-Ray aktiv',
    thermographyLabel: 'Thermografie',
    thermographyActiveLabel: 'Thermografie aktiv',
    tourStartLabel: 'Prozesstour starten',
    tourRunningLabel: 'Prozesstour aktiv',
    modulesBarLabel: '3D-Module direkt inspizieren',
    orbitHint:
      'Ziehen: Drehen · Scrollen: Zoom · Rechtsklick: Schwenken · Pfeiltasten: Fliegen (Shift: Schnell, E/Q: Höhe) · Klick auf Modul oder Ventil: Details',
    fullscreenEnterLabel: 'Vollbild',
    fullscreenExitLabel: 'Vollbild beenden (Esc)',
    fullscreenControlsTitle: 'Steuerung',
    fullscreenControlsCloseLabel: 'Steuerung ausblenden',
    fullscreenControlsOpenLabel: 'Steuerung',
    qualityLabel: 'Qualität',
    qualityHigh: 'Hoch',
    qualityEco: 'Sparsam',
  },
  camera: {
    overview: 'Gesamtansicht',
    reactor: 'Reaktor-Fokus',
    electrolysis: 'Elektrolyse & H₂O',
    carbon: 'Kohlenstoff-Austrag',
  },
  inspector: {
    closeLabel: 'Inspektor schließen',
    selectHint: 'Klicke auf ein Modul oder Ventil im 3D-Modell für technische Prozessdaten.',
    functionLabel: 'Verfahrenstechnische Funktion',
    operatingRangeLabel: 'Temperatur- & Druckfenster',
    reactionLabel: 'Ablaufende Reaktion',
    catalystsLabel: 'Katalysatoren & Werkstoffe',
    engineeringNotesLabel: 'Engineering-Hinweise',
    sBoschStagesLabel: 'Zweistufiges s-Bosch-Konzept',
    selectedBadge: 'Aktiv im 3D-Fokus',
  },
  simulation: {
    controlsAriaLabel: 'Echtzeit-3D-Simulationssteuerung',
    co2Label: 'CO₂-Durchsatz',
    tempLabel: 'Reaktortemperatur',
    playLabel: 'Strömung starten',
    pauseLabel: 'Strömung pausieren',
    layersLabel: 'Stoffstrom-Layer',
    jump400: '400 °C',
    jump580: '580 °C',
    jump760: '760 °C',
    streamShortLabels: {
      co2_pure: 'CO₂-Zufuhr',
      green_h2: 'Grüner H₂',
      syngas: 'Synthesegas',
      h2o_recycle: 'H₂O-Rücklauf',
      solid_carbon: 'C(s)-Austrag',
      flue_gas: 'Abgas',
      waste_heat: 'Abwärme',
    },
  },
  scenarios: {
    sectionLabel: 'Betriebszustand & Störfälle',
    items: {
      optimal: {
        label: 'Optimalbetrieb',
        meta: '580 °C · s-Bosch',
        hudWarning: 'Optimales Bosch-Fenster: Hauptventile offen, kontinuierlicher C(s)-Austrag.',
      },
      'cold-sabatier': {
        label: 'Kaltbetrieb',
        meta: '400 °C · Sabatier',
        hudWarning:
          'Sabatier-Warnung (< 500 °C): CH₄-Nebenreaktion begünstigt, C(s)-Austrag (V-601) gedrosselt.',
      },
      'hot-rwgs': {
        label: 'Hochtemperatur',
        meta: '800 °C · RWGS',
        hudWarning:
          'RWGS-Dominanz (> 700 °C): Endotherme CO-Bildung überwiegt, reduzierte C(s)-Ausbeute.',
      },
      'emergency-shutdown': {
        label: 'Not-Aus',
        meta: 'Ventile Zu',
        hudWarning:
          'NOT-AUS AKTIV: Alle 6 Haupt- & Zufuhrventile geschlossen, Stoffströme gestoppt.',
      },
    },
    shutdownBadge: 'NOT-AUS · Abschaltung',
    shutdownMiniLabel: 'NOT-AUS',
    resetToOptimalLabel: 'Zurück auf Optimalbetrieb',
  },
  tour: {
    ariaLabel: 'Geführte 3D-Prozesstour',
    stepPrefix: 'Station',
    prevLabel: 'Zurück',
    nextLabel: 'Weiter',
    autoPlayOnLabel: 'Auto-Play aktiv',
    autoPlayOffLabel: 'Auto-Play',
    exitLabel: 'Tour beenden',
    manualPausedHint: 'Manuelle Steuerung aktiv — Auto-Play pausiert',
    stations: {
      'flue-gas-treatment': {
        title: 'Rauchgas-Vorbehandlung & Entschwefelung',
        facts: [
          'Entfernt Staub sowie Katalysatorgifte (SO₂, H₂S < 1 ppm) vor der CO₂-Abscheidung.',
          'Alkali-Wäsche und ZnO-/Aktivkohle-Schutzbett sichern die Langzeitstabilität der Reaktorstufen.',
          'DeOxo-Polishing reduziert Restsauerstoff (O₂) zum Schutz des Fe-/Ni-Katalysators.',
        ],
      },
      'co2-capture': {
        title: 'Point-Source CO₂-Capture',
        facts: [
          'Konzentriert Punktquellen-Abgas auf trockenes, hochreines CO₂ (> 99 Vol.-%) auf.',
          'Nutzt Prozessabwärme aus der Reaktor-/Kondensationsstufe für die Amin-Desorption.',
          'Dosiert über V-201 kontinuierlich in die nachfolgende Bosch-Synthesestufe.',
        ],
      },
      'electrolyzer-water-loop': {
        title: 'PEM-Elektrolyseur & geschlossener H₂O-Kreislauf',
        facts: [
          'Spaltet rückgeführtes, vollentsalztes Reaktionswasser zu grünem H₂ (91,6 kg je t CO₂) und O₂.',
          'Geschlossener Rücklauf reduziert den Frischwasser-Makeup-Bedarf um bis zu 95 %.',
          'Regelventil V-301 passt den H₂-Strom exakt an die Stöchiometrie der Anlage an.',
        ],
      },
      'bosch-reactor': {
        title: 'Bosch-Reaktorsystem (1-stufig / s-Bosch)',
        facts: [
          'Optimales Betriebsfenster 500–700 °C: setzt CO₂ + 2 H₂ zu festem C(s) und 2 H₂O um.',
          'Im s-Bosch-Betrieb entfeuchtet U-400K zwischen RWGS-Stufe und CFR-Stufe zur Umsatzsteigerung.',
          'Unter 500 °C droht Sabatier-Abdrift (CH₄), über 700 °C dominiert endothermes RWGS.',
        ],
      },
      'heat-exchanger-condenser': {
        title: 'Wärmetauscher & Kondensator',
        facts: [
          'Kühlt heißes Synthese- und Produktgas ab und kondensiert Reaktionswasser (818,7 kg H₂O/t CO₂).',
          'Speist rückgewonnene Prozesswärme in die CO₂-Desorption zurück (Abwärme-Integration).',
          'Führt das Kondensat über V-501 in den Elektrolyseur-Kreislauf zurück.',
        ],
      },
      'carbon-discharge': {
        title: 'Kohlenstoff-Austrag & Verwertung/Lagerung',
        facts: [
          'Schleust 272,9 kg festen Kohlenstoff C(s) je 1.000 kg CO₂ N₂-inertisiert über V-601 aus.',
          'Magnetabscheidung trennt Fe-Katalysatorabrieb ab; Rohprodukt für Beton/Asphalt oder Nachreinigung.',
          'Dauerhafte, drucklose Feststoffbindung ohne Pipeline-Infrastruktur oder Gasleckage.',
        ],
      },
    },
  },
  thermography: {
    legendTitle: 'Thermografie-Skala (°C)',
    coldLabel: '30 °C (Kalt)',
    midLabel: '450 °C',
    hotLabel: '850 °C (Heiß)',
    reactorReadoutLabel: 'Reaktor',
  },
  hud: {
    panelTitle: 'Status & Ventile',
    dragHandleLabel: 'Statusfenster verschieben',
    minimizeLabel: 'Statusfenster verkleinern',
    expandLabel: 'Statusfenster vergrößern',
    closeLabel: 'Statusfenster schließen',
    reopenLabel: 'Status & Ventile',
    regimeLabel: 'Reaktor-Regime',
    valvesLabel: 'Ventile & Armaturen',
    openShort: 'Offen',
    throttledShort: 'Gedrosselt',
    closedShort: 'Zu',
    co2Label: 'CO₂-Einsatz',
    h2Label: 'Grüner H₂',
    carbonLabel: 'C(s)-Ausbeute',
    h2oLabel: 'H₂O-Rücklauf',
    powerLabel: 'Strombedarf',
  },
  valves: {
    sectionTitle: 'Zugeordnete Ventile & Armaturen',
    selectedBadge: 'Armatur im 3D-Fokus',
    statusLabel: 'Ventilstatus',
    actuatorLabel: 'Antrieb / Bauart',
    streamLabel: 'Zugeordneter Stoffstrom',
    flowRateLabel: 'Aktueller Durchfluss',
    openModuleLabel: 'Zum zugehörigen Anlagenmodul',
    states: {
      open: 'Offen',
      throttled: 'Gedrosselt',
      closed: 'Geschlossen',
    },
    actuators: {
      control: 'Pneumatisch / elektr. Regelventil',
      handwheel: 'Industrielles Handrad-Absperrventil',
      lockhopper: 'N₂-gespülte Doppel-Schleusenarmatur',
    },
    items: {
      'v-201-co2': {
        name: 'CO₂-Mengenregelventil',
        role: 'Dosiert gereinigtes CO₂ (>99 Vol.-%) aus der Abscheidekolonne in den Bosch-Reaktoreintritt.',
      },
      'v-301-h2': {
        name: 'H₂-Stöchiometrieregelventil',
        role: 'Regelt grünen PEM-Wasserstoff exakt auf das stöchiometrische Verhältnis (91,6 kg H₂ pro t CO₂).',
      },
      'v-401-sbosch': {
        name: 's-Bosch-Zwischenstufenventil',
        role: 'Gibt den entfeuchteten CO/H₂-Pfad zwischen H₂O-Knockout (U-400K) und Stufe-2-CFR (U-400B) frei; im 1-stufigen Betrieb geschlossen.',
      },
      'v-402-recycle': {
        name: 'Synthesegas-Kreislaufarmatur',
        role: 'Regelt den Kreisgasstrom vom Rekuperator zurück in den Reaktor (~10:1 einstufig vs. gedrosselt ~2,5:1 bei s-Bosch).',
      },
      'v-501-h2o': {
        name: 'H₂O-Kondensat-Rücklaufventil',
        role: 'Sichert den geschlossenen Rücklauf des kondensierten Prozesswassers vom Kondensator in die PEM-Vollentsalzung.',
      },
      'v-601-carbon': {
        name: 'C(s)-Austrags-Schleusenarmatur',
        role: 'Taktet den festen Kohlenstoffaustrag (N₂-inertisiert) zwischen Reaktorsumpf und Silo-Schnecke abhängig vom Reaktionsfenster.',
      },
    },
  },
};
