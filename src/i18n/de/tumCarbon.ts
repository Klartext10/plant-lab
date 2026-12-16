import type { TumCarbonTranslations } from '../tumCarbonTypes';

export const tumCarbonDe: TumCarbonTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · TUM Carbon (Technisches Fundament)',
    description:
      'Typsicheres technisches Fundament und Referenzmodell für den Pfad Direct Air Capture (DAC) → Trockeneis / Abscheidung → langfristige Speicherung der TUM Carbon Removal Initiative e.V.',
  },
  brand: {
    name: 'TUM CARBON',
    subtitle: 'DAC → Trockeneis-Abscheidung → Langfristige Speicherung',
    referenceBadge: 'Fundament · Platzhalter-Referenzmodell',
  },
  portalCard: {
    sectionHeading: 'Hochschulinitiative & Technisches Fundament',
    code: 'PL-03 · TUM-CARBON',
    statusBadge: 'Fundament · Referenzmodell',
    title: 'TUM Carbon Removal Initiative e.V.',
    subtitle: 'Direct Air Capture (DAC) → Trockeneis (CO₂(s)) → Speicherung',
    formulaUnicode: 'Luft (CO₂, N₂, O₂, H₂O) → CO₂(g) → CO₂(s) [-78,5 °C] → Senke',
    envelopeHint: 'Demonstrator-Perspektive · Klimazielbild 250 ppm CO₂ · ohne H₂-Bedarf',
    description:
      'Erweiterbares Grundgerüst für die Prozesskette der TUM Carbon Removal Initiative e.V. Alle Auslegungs-, Energie- und Kapazitätsfelder sind streng als Platzhalter markiert, bis bestätigte Subteam- und Demonstrator-Daten vorliegen.',
    ctaLabel: 'TUM-Carbon-Fundament öffnen',
    specs: {
      pathwayLabel: 'Prozesspfad',
      pathwayValue: 'DAC → CO₂(s) → Speicherung',
      sublimationLabel: 'Sublimation (1 bar)',
      sublimationValue: '-78,5 °C (ΔH° = 25,2 kJ/mol)',
      targetLabel: 'Langfristiges Zielbild',
      targetValue: '250 ppm CO₂ (Atmosphäre)',
      statusLabel: 'Datenstatus',
      statusValue: 'Technisches Referenzmodell / TBD',
    },
    tags: [
      '4-stufiger Prozesspfad',
      '4 Subteam-Bereiche',
      'Demonstrator-Platzhalter',
      'Zielbild 250 ppm CO₂',
    ],
  },
  nav: {
    ariaLabel: 'TUM-Carbon Fundament-Navigation',
    tabs: {
      overview: {
        label: 'Übersicht & Auslegungsslot',
        shortLabel: 'Übersicht',
        description: 'Zielbild 250 ppm CO₂, Stoffkonstanten & Platzhalter-Gerüst',
      },
      pathway: {
        label: 'Prozesspfad (DAC → CO₂(s))',
        shortLabel: 'Prozesspfad',
        description: '4 Stufen von Luftansaugung bis Speicherung',
      },
      subteams: {
        label: 'Subteam-Arbeitsbereiche',
        shortLabel: 'Subteams',
        description: 'Zuständigkeiten, Daten-Slots & künftige Module',
      },
    },
    summaryTitle: 'Fundament-Status',
    schemaLabel: 'Modell-Schema',
    stagesCountLabel: 'Prozessstufen',
    subteamsCountLabel: 'Subteam-Slots',
    targetHorizonLabel: 'Langfrist-Zielbild',
    placeholderBadge: 'Nur Referenz-Platzhalter · keine bestätigten Messzahlen',
  },
  disclaimer: {
    badge: 'Technisches Referenzmodell · Platzhalter',
    title: 'Transparenz-Hinweis: Struktur-Fundament ohne unbestätigte Vereins- oder Messdaten',
    body: 'Dieses Modul bildet die typsichere Systemarchitektur für künftige Simulationen, 3D-Ansichten und Demonstrator-Daten der TUM Carbon Removal Initiative e.V. Physikalische Stoffwerte von CO₂ stammen aus Standard-Stoffdaten; alle Auslegungs-, Energie-, Kapazitäts- und Förder-/Budgetwerte sind bewusst als unbestätigte Platzhalter (TBD) markiert.',
  },
  provenanceLabels: {
    'physical-constant': 'Physikalische Stoffkonstante',
    'reference-placeholder': 'Technisches Referenzmodell / Platzhalter',
    'vision-target': 'Langfristiges Klimazielbild',
  },
  overview: {
    title: 'TUM Carbon · Technisches Fundament & Zielarchitektur',
    subtitle:
      'Saubere Trennung zwischen gesicherten physikalischen CO₂-Stoffdaten, dem langfristigen Klimazielbild von 250 ppm CO₂ und noch nicht freigegebenen Demonstrator-Auslegungswerten.',
    visionHeading: 'Technischer Pfad & Einordnung in Plant Lab',
    visionBody:
      'Im Unterschied zur H₂-basierten Bosch-Konversion oder der Luftzerlegung untersucht der TUM-Carbon-Pfad die physikalische CO₂-Abscheidung aus Umgebungsluft (DAC mit N₂, O₂, H₂O und CO₂), die kryogene Ausfrierung als Trockeneis CO₂(s) sowie nachgelagerte dauerhafte Speicheroptionen. Dieses Fundament definiert Schnittstellen, Einheiten und Subteam-Ankerpunkte für die nächsten Ausbauschritte.',
    constantsHeading: 'Physikalische CO₂-Basiswerte & Klimaziel-Anker',
    placeholdersHeading: 'Platzhalter-Slots für Demonstrator-Auslegung (unbestätigt)',
    tbdLabel: 'TBD (Platzhalter)',
    unconfirmedTag: 'Noch nicht durch Subteam bestätigt',
    horizonsHeading: 'Skalen-Horizonte: Vom Demonstrator zum Zielbild 250 ppm CO₂',
    horizons: {
      demonstrator: {
        title: '1 · Demonstrator-Anlage',
        badge: 'Platzhalter-Slot · Demonstrator',
        summary:
          'Funktionsfähiger Labor- und Demonstrator-Aufbau für Luftansaugung, CO₂-Anreicherung und definierte Trockeneis-Abscheidung.',
        scopeNote:
          'Konkrete Massenströme, Energiebedarfe und Baugrößen bleiben offen, bis CAD- und Prozessdaten eingepflegt sind.',
      },
      'pilot-module': {
        title: '2 · Modulare Pilot-Skalierung',
        badge: 'Platzhalter-Slot · Pilotierung',
        summary:
          'Übertragbarkeit der verfahrenstechnischen Module auf reproduzierbare Bilanzgrenzen und gekoppelte Wärme-/Kälteintegration.',
        scopeNote:
          'Abhängig von validierten Demonstrator-Messreihen sowie der Kopplung an Speicher- und Bilanzmodelle.',
      },
      'target-horizon-250ppm': {
        title: '3 · Langfristiges Zielbild 250 ppm CO₂',
        badge: 'Klimazielbild · Perspektive',
        summary:
          'Einordnung negativer Emissionen in Richtung vorindustrieller CO₂-Konzentrationen von 250 ppm CO₂ als übergeordnete Leitplanke.',
        scopeNote:
          'Keine Anlagenkennwert-Zusicherung, sondern normativer Referenzhorizont für Bilanz- und Skalierungsstudien.',
      },
    },
    futureModulesHeading: 'Vorbereitete Ausbau-Anker in Plant Lab',
    futureModulesIntro:
      'Jeder Anker zeigt, welche künftigen Engineering-Ansichten direkt an dieses Domänenmodell andocken, ohne bestehende Bosch- oder Linde-Module zu verändern.',
    futureModuleStatusLabel: 'Geplanter Ausbau-Hook',
    futureModules: {
      'process-simulator': {
        title: 'Bilanz- & Prozesssimulator',
        description:
          'Künftige Massen- und Energiebilanzen entlang TC-100 bis TC-400 inklusive H₂O-Abtrennung und Kältebedarf.',
        dataContractNote: 'Verknüpft mit pathwayStages & designPlaceholders.',
      },
      'scene-3d-demonstrator': {
        title: '3D-Demonstrator-Ansicht',
        description:
          'Interaktive 3D-Baugruppen-Visualisierung für DAC-Einheit, Kältepfad und Trockeneis-Sammelmodul.',
        dataContractNote: 'Verknüpft mit Subteam ST-02 (Mechanik / CAD) & TC-100/TC-300.',
      },
      'subteam-scenarios': {
        title: 'Subteam-Szenarien & Bilanzvergleiche',
        description:
          'Vergleich verschiedener Speicherpfade, Standort-Randbedingungen und Skalierungspfade bis zum Zielbild 250 ppm CO₂.',
        dataContractNote: 'Verknüpft mit Subteam ST-03 & ST-04.',
      },
      'demonstrator-telemetry': {
        title: 'Demonstrator-Daten & Messreihen',
        description:
          'Strukturierter Import-Slot für verifizierte Temperatur-, Druck- und Massenflussdaten aus realen Testläufen.',
        dataContractNote: 'Aktivierung erst bei confirmedByTeam = true.',
      },
    },
    constantCards: {
      sublimation: {
        label: 'CO₂-Sublimation (1 bar)',
        subtext: 'Phasenübergang CO₂(g) ⇌ CO₂(s) bei Normaldruck',
      },
      enthalpy: {
        label: 'Sublimationsenthalpie ΔH°',
        subtext: 'Physikalische Standard-Enthalpie (kJ/mol) für CO₂(s) → CO₂(g)',
      },
      triplePoint: {
        label: 'CO₂-Tripelpunkt',
        subtext: 'Untergrenze für flüssiges CO₂ gegenüber direkter Desublimation',
      },
      visionTarget: {
        label: 'Langfrist-Zielbild Atmosphäre',
        subtext: 'Vergleichswert gegenüber aktueller Referenzluft (~420 ppm CO₂)',
      },
    },
    designSlots: {
      'demonstrator-capture-rate': {
        label: 'Demonstrator-Abscheiderate',
        placeholderHint: 'Platzhalter für geplante CO₂-Massenstrom-Auslegung (noch unbestätigt).',
      },
      'electrical-power-demand': {
        label: 'Elektrische Anschlussleistung',
        placeholderHint: 'Platzhalter für Verdichter-, Gebläse- und Kälteaggregate (noch unbestätigt).',
      },
      'thermal-regeneration-demand': {
        label: 'Thermischer Regenerationsbedarf',
        placeholderHint: 'Platzhalter für Desorptions- oder Sorptionswärme bei TC-200 (noch unbestätigt).',
      },
      'dry-ice-conversion-yield': {
        label: 'Trockeneis-Ausbeutegrad',
        placeholderHint: 'Platzhalter für Verhältnis CO₂(s)-Ertrag zu Eintrittsgas bei TC-300 (noch unbestätigt).',
      },
      'storage-verification-horizon': {
        label: 'Speicher-Nachweishorizont',
        placeholderHint: 'Platzhalter für Permanenz- und Bilanzierungszeitraum bei TC-400 (noch unbestätigt).',
      },
      'project-funding-budget': {
        label: 'Förder- & Budgetrahmen',
        placeholderHint: 'Platzhalter ohne erfundene Vereins-, Sponsoren- oder Förderzahlen.',
      },
    },
  },
  pathway: {
    title: 'Prozesspfad: Direct Air Capture → Trockeneis → Speicherung',
    subtitle:
      'Wähle eine Prozessstufe von TC-100 bis TC-400 aus, um Stoffspezies, Referenz-Temperatur-/Druckfenster und geplante Erweiterungs-Hooks zu prüfen.',
    chainAriaLabel: 'TUM Carbon Prozessstufen',
    inspectorTitle: 'Stufen-Inspektor',
    tagLabel: 'Anlagen-Tag',
    roleLabel: 'Prozessfunktion',
    speciesInLabel: 'Eintritts-Spezies',
    speciesOutLabel: 'Austritts-Spezies',
    tempWindowLabel: 'Temperaturfenster (Referenz)',
    pressureWindowLabel: 'Druckfenster (Referenz)',
    thermoNoteLabel: 'Thermodynamischer Kontext',
    placeholderNoteLabel: 'Hinweis zum Referenzmodell',
    subteamsLabel: 'Zuständige Subteam-Slots',
    futureHooksLabel: 'Vorbereitete Modul-Hooks',
    tbdWindowLabel: 'TBD · abhängig vom gewählten Speicherpfad',
    stages: {
      'dac-intake': {
        name: 'Umgebungsluft-Ansaugung & DAC-Kontakt',
        shortName: 'DAC-Kontakt',
        role: 'Ansaugung von Umgebungsluft (N₂, O₂, H₂O, CO₂) über Sorbent- oder Kontaktorstufe.',
        thermoNote:
          'Sehr geringe CO₂-Eingangskonzentration (~420 ppm) erfordert hohe Luftvolumenströme bei niedrigem Druckverlust; Kälte- und Feuchtemanagement für H₂O ist kritisch.',
        placeholderNote:
          'Temperatur- (-10 bis 40 °C) und Druckfenster (0,95–1,05 bar) dienen als allgemeiner Umgebungs-Platzhalter.',
      },
      'co2-separation': {
        name: 'CO₂-Abtrennung & Gasaufbereitung',
        shortName: 'CO₂-Abtrennung',
        role: 'Desorption bzw. Aufkonzentrierung des abgeschiedenen CO₂ sowie Abtrennung von Restfeuchte (H₂O).',
        thermoNote:
          'Trocknung vor dem Kälteschritt verhindert Eisblockaden; Desorptions-ΔH° und thermische Integration bestimmen maßgeblich den Gesamtenergiebedarf.',
        placeholderNote:
          'Das angegebene Fenster (60–120 °C / 0,1–1,5 bar) ist ein unverbindlicher Referenz-Platzhalter bis zur Festlegung der Sorbent-Technologie.',
      },
      'dry-ice-capture': {
        name: 'Kryogene Trockeneis-Abscheidung (CO₂(s))',
        shortName: 'Trockeneis CO₂(s)',
        role: 'Übergang von gasförmigem CO₂ zu festem Trockeneis CO₂(s) durch Kältebereitstellung bzw. Entspannung.',
        thermoNote:
          'Bei 1 bar sublimiert/desublimiert CO₂ direkt bei -78,5 °C (ΔH° = 25,2 kJ/mol); flüssige Phasen treten erst oberhalb des Tripelpunkts (5,18 bar, -56,6 °C) auf.',
        placeholderNote:
          'Die dargestellten Betriebsbereiche (-110 bis -78,5 °C / 1–6 bar) sind Referenzgrenzen und noch keine validierten Demonstrator-Messwerte.',
      },
      'permanent-storage': {
        name: 'Handhabung & Langfristige CO₂-Speicherung',
        shortName: 'Langzeitspeicherung',
        role: 'Übergabe, Transport-Schnittstelle und dauerhafte Einbindung des abgeschiedenen Kohlenstoffs als Netto-Senke.',
        thermoNote:
          'Die Bilanzbewertung erfordert eine geschlossene Systemgrenze vom Strommix bis zur Dauerhaftigkeit der gewählten Speicherform.',
        placeholderNote:
          'Speichermedium, Logistik und Verifikationsdauer sind bewusst als TBD-Platzhalter ohne unbestätigte Projektzusagen belassen.',
      },
    },
  },
  subteams: {
    title: 'Subteam-Arbeitsbereiche & Schnittstellen',
    subtitle:
      'Strukturierte Platzhalter für die fachliche Zuordnung im TUM Carbon Removal Initiative e.V. — vorbereitet für spätere Szenarien, CAD-Modelle und Messdaten.',
    filterAllLabel: 'Alle Bereiche',
    statusBadge: 'Fundament-Platzhalter',
    focusLabel: 'Fachlicher Schwerpunkt',
    stagesLabel: 'Zugeordnete Prozessstufen',
    placeholdersHeading: 'Vorbereitete Arbeits- & Daten-Slots',
    integrationSlotLabel: 'Geplante Plant-Lab-Anbindung',
    areas: {
      'process-thermo': {
        name: 'Prozess & Thermodynamik',
        shortName: 'Prozess & Thermo',
        focus:
          'Sorption/Desorption, H₂O-Trocknung, kryogene CO₂(s)-Phasenübergänge sowie Kopplung von ΔH° und Energiebilanzen.',
        integrationSlot: 'Prozess-Simulator & Thermodynamik-Kurven (TC-100 bis TC-300)',
        placeholderItems: [
          'Stoff- und Energiebilanzmodell für DAC-Desorption und Kälteerzeugung (TBD)',
          'Einfluss von Luftfeuchte (H₂O) auf Vereisungs- und Energieverluste (TBD)',
          'Parameter-Schnittstelle für bestätigte Labor- und Sorptionskennwerte',
        ],
      },
      'mechanics-cad-demonstrator': {
        name: 'Mechanik / CAD / Demonstrator',
        shortName: 'Mechanik & CAD',
        focus:
          'Physische Konstruktion des Demonstrators, Wärmetauscher-Geometrie, Kälteisolierung und Trockeneis-Austrag.',
        integrationSlot: '3D-Demonstrator-Szene & Sensor-Positionierung (TC-100 bis TC-300)',
        placeholderItems: [
          'Baugruppen-Hierarchie für künftige 3D-/glTF-Demonstratormodelle (TBD)',
          'Bauraum-, Massen- und Material-Platzhalter ohne erfundene CAD-Abmessungen',
          'Ankerpunkte für Temperatur-, Druck- und Durchfluss-Messstellen',
        ],
      },
      'balance-storage': {
        name: 'Bilanz & Speicherung',
        shortName: 'Bilanz & Speicher',
        focus:
          'Systemgrenzen, Netto-CO₂-Entzug (LCA/Bilanz), Speicherpfade für CO₂(s) und Skalierung Richtung 250 ppm CO₂.',
        integrationSlot: 'Netto-Senken-Rechner & Szenarien-Matrix (TC-400 & Systemebene)',
        placeholderItems: [
          'Systemgrenzen-Slot für Strommix, graue Energie und Netto-Abscheidung (TBD)',
          'Vergleichsrahmen für geologische, mineralische und Produkt-Speicherpfade',
          'Skalierungs-Brücke vom Einzel-Demonstrator zum globalen 250 ppm CO₂-Zielbild',
        ],
      },
      'outreach-sponsors': {
        name: 'Outreach / Sponsoren',
        shortName: 'Outreach & Sponsoren',
        focus:
          'Verständliche Darstellung des Projektpfads für Partner, Förderer, Studierende und fachfremde Zielgruppen.',
        integrationSlot: 'Briefing-Modus & transparente Meilenstein-Kommunikation',
        placeholderItems: [
          'Freigabe-Slot für verifizierte Partner-, Förder- und Vereinsmeilensteine (TBD)',
          'Zielgruppengerechte Erklärung von DAC → CO₂(s) → Speicherung ohne Hype',
          'Strikte Trennung zwischen bestätigten Fakten und technischen Modellannahmen',
        ],
      },
    },
  },
};
