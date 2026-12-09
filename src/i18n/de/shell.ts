import type { ShellTranslations } from '../types';

export const shellDe: ShellTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · Bosch-Reaktion (CARBOLITH)',
    description:
      'Interaktive Engineering-Workbench für eine modulare On-Plant-CO₂-Abscheidungs- und Bosch-Konversionsanlage zu festem Kohlenstoff.',
  },
  brand: {
    name: 'CARBOLITH',
    subtitle: 'Modulare On-Plant-Bosch-CO₂-Konversion',
    referenceBadge: 'Technisches Referenzkonzept',
  },
  header: {
    languageGroupLabel: 'Sprache wählen',
    langDeLabel: 'Deutsch',
    langEnLabel: 'Englisch',
    themeToLightLabel: 'Zum hellen CleanTech-Modus wechseln',
    themeToDarkLabel: 'Zum dunklen Engineering-Modus wechseln',
    themeDarkShort: 'Dark',
    themeLightShort: 'Light',
    reactorModePrefix: 'Reaktor',
    reactorSingleShort: '1-stufig',
    reactorSBoschShort: 's-Bosch (2-stufig)',
    copyLinkLabel: 'Link kopieren',
    linkCopiedLabel: 'Kopiert',
    copyLinkAriaLabel: 'Aktuelle Bosch-Konfiguration als Link kopieren',
  },
  nav: {
    ariaLabel: 'Engineering-Workbench Navigation',
    backToPortal: 'Plant Lab',
    backToPortalAria: 'Zurück zur Plant Lab Anlagen-Übersicht',
    tabs: {
      'plant-explorer': {
        label: 'Anlagen-Explorer (P&ID)',
        shortLabel: 'P&ID-Anlage',
        description: 'Interaktives Fließbild, 6 Module & s-Bosch-Topologie',
      },
      'plant-3d': {
        label: '3D-Simulation',
        shortLabel: '3D-Anlage',
        description: '3D-Containeranlage, X-Ray & Echtzeit-Strömung',
      },
      simulator: {
        label: 'On-Plant-Simulator',
        shortLabel: 'Simulator',
        description: 'Stöchiometrie, Container-Auslegung, OPEX & Netto-CO₂',
      },
      thermodynamics: {
        label: 'Thermodynamik',
        shortLabel: 'Thermo',
        description: 'ΔH°(T), ΔG°(T), Gleichgewichte 350–850 °C & Kinetik',
      },
      comparison: {
        label: 'Technologie-Vergleich',
        shortLabel: 'Vergleich',
        description: 'On-Plant-Bosch vs. klassisches CCS vs. Sabatier',
      },
      briefing: {
        label: 'Konzept-Briefing',
        shortLabel: 'Briefing',
        description: 'Zielgruppen-Briefing & Engineering-Ehrlichkeit',
      },
    },
    summaryTitle: 'Aktive Referenzkonfiguration',
    massBalanceBadge: 'Massenerhaltung: Input = Output',
  },
  portal: {
    htmlTitle: 'Plant Lab',
    brandName: 'Plant Lab',
    brandSubtitle: 'Interaktive Verfahrensanlagen & DeepTech-Engineering',
    badge: 'Anlagen-Hub · Referenzplattform',
    heroTitle: 'Modulare Verfahrensanlagen im interaktiven Engineering-Labor',
    heroSubtitle:
      'Wähle eine verfahrenstechnische Prozessanlage aus, um P&ID-Fließbilder, exakte Stoff- und Energiebilanzen, Thermodynamik sowie gekoppelte 3D-Echtzeitsimulationen zu erkunden.',
    sectionHeading: 'Verfügbare & geplante Anlagen',
    statusActive: 'Aktiv',
    statusPlanned: 'In Planung',
    comingSoonNote: 'Modul wird als nächste Verfahrensanlage ergänzt',
    openExternalLabel: 'Externe Anlage öffnen',
    statsLabelActive: 'Aktive Anlagen',
    statsLabelPlanned: 'In Vorbereitung',
    footerNote:
      'Alle Prozessmodelle basieren auf transparenten Stöchiometrie- und Thermodynamik-Referenzwerten ohne erfundene Kundendaten.',
    specs: {
      tempLabel: 'Temperaturbereich',
      pressureLabel: 'Druckniveau',
      productsLabel: 'Hauptprodukte',
      energyLabel: 'Energieintensität',
    },
  },
  kpi: {
    regionLabel: 'Live-Anlagenkennzahlen',
    co2Label: 'CO₂-Abscheidung',
    h2Label: 'Grüner H₂-Bedarf',
    carbonLabel: 'Fester Kohlenstoff C(s)',
    h2oLabel: 'H₂O-Rücklauf',
    powerLabel: 'Strombedarf',
    netStatusLabel: 'Netto-CO₂-Bilanz',
    perTonnePrefix: 'Basis:',
    recoveredSuffix: 'rückgeführt',
    statusNetSink: 'Netto-Senke',
    statusNearBreakeven: 'Grenznah',
    statusNetNegative: 'Warnung: Netto-Emittent',
    goToSimulatorLabel: 'Im Simulator anpassen',
  },
  common: {
    skipToContent: 'Direkt zum Arbeitsbereich springen',
    referenceModelTag: 'Technisches Referenzmodell',
    reactorModeLabel: 'Reaktorkonzept',
    singleStage: 'Einstufiger Bosch-Reaktor',
    sBoschTwoStage: 'Zweistufiger s-Bosch (RWGS + CFR)',
    massInEqualsOut: 'Input = Output (Δm = 0)',
    containersUnit: '40-ft-Container',
    opexPerTonneLabel: 'Brutto-OPEX',
  },
  placeholders: {
    badge: 'Workbench-Grundgerüst · Live-Zustand aktiv',
    activePresetLabel: 'Aktives Standort-Preset',
    liveSummaryHeading: 'Live synchronisierte Bilanzwerte',
    views: {
      'plant-explorer': {
        heading: 'Anlagen-Explorer (P&ID-Leitstand)',
        intro:
          'Interaktives Fließbild der modularen On-Plant-CO₂-Abscheidungs- und Bosch-Konversionsanlage (U-100 bis U-600) mit Live-Skalierung aus dem Simulator.',
        milestoneNote:
          'Arbeitsfläche bereit — das vollständige animierte 2D-Isometrie-/P&ID-SVG mit Modul-Inspektor folgt im Anlagen-Modul.',
      },
      'plant-3d': {
        heading: '3D-Anlagenvisualisierung & Echtzeit-Simulation',
        intro:
          'Räumliche 3D-Darstellung der modularen On-Plant-CO₂-Abscheidungs- und Bosch-Konversionsanlage (U-100 bis U-600) mit gekoppelter Stoffstrom-Simulation.',
        milestoneNote:
          'Lazy-Route und WebGL-Lebenszyklus aktiv — 3D-Module, Kamera-Presets, X-Ray und Live-Strömung folgen schrittweise.',
      },
      simulator: {
        heading: 'On-Plant-Bilanz- & Dimensionsrechner',
        intro:
          'Live-Berechnung von Stöchiometrie, Elektrolyse-Strombedarf, modularer 40-ft-Container-Auslegung, Netto-CO₂-Bilanz und Betriebskostenkorridor.',
        milestoneNote:
          'Arbeitsfläche bereit — interaktive Regler, Branchen-Presets und Wirtschaftlichkeitskorridor folgen im Simulator-Modul.',
      },
      thermodynamics: {
        heading: 'Thermodynamik- & Reaktions-Explorer',
        intro:
          'Reaktionsenthalpien, freie Gibbs-Energien ΔG°(T), Gleichgewichtsverschiebung (Sabatier vs. Bosch vs. RWGS) sowie Kinetik und Coking-Risiko zwischen 350 °C und 850 °C.',
        milestoneNote:
          'Arbeitsfläche bereit — interaktives ΔG°(T)- und Gleichgewichtsdiagramm folgt im Thermodynamik-Modul.',
      },
      comparison: {
        heading: 'Technologie-Vergleichsmatrix',
        intro:
          'Systematischer Engineering-Vergleich zwischen On-Plant-Bosch-Konversion, klassischem Pipeline-CCS und Sabatier-Methanisierung (CO₂ → CH₄).',
        milestoneNote:
          'Arbeitsfläche bereit — filterbare Vergleichsmatrix und Entscheidungs-Szenarien folgen im Vergleichs-Modul.',
      },
      briefing: {
        heading: 'Konzept-Briefing & Engineering-Realität',
        intro:
          'Transparente Einordnung für Werkleiter, Verfahrensingenieure und Investoren inklusive Katalysator-Coking, Strombedarf, Abgasreinheit und Verwertungsgrenzen.',
        milestoneNote:
          'Arbeitsfläche bereit — Zielgruppen-Briefing und ehrliche Prozessgrenzen folgen im Briefing-Modul.',
      },
    },
  },
};
