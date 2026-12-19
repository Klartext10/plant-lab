import type { TumCarbonTranslations } from '../tumCarbonTypes';

export const tumCarbonDe: TumCarbonTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · TUM Carbon (Technisches Fundament & Simulator)',
    description:
      'Typsicheres technisches Fundament, P&ID-Fließbild, Prozess-/Bilanz-Simulator und CO₂-Phasendiagramm für Direct Air Capture (DAC) → Trockeneis CO₂(s) → Speicherung.',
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
      'Erweiterbares Grundgerüst mit P&ID-Fließbild, Massen-/Energiebilanz-Simulator und CO₂-Phasenmodell. Alle Auslegungs- und Referenzwerte dienen als transparente Rechenplatzhalter ohne unbestätigte Team- oder Förderdaten.',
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
      'Interaktiver P&ID-Explorer',
      'DAC- & Kälte-Simulator',
      'CO₂-Phasen-Thermodynamik',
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
        label: 'P&ID & Prozesspfad',
        shortLabel: 'P&ID-Pfad',
        description: 'Interaktives Fließbild TC-100 bis TC-400 & Live-Ströme',
      },
      simulator: {
        label: 'Prozess- & Bilanz-Simulator',
        shortLabel: 'Simulator',
        description: 'DAC-Luftstrom, H₂O-Abscheidung, Kälte-COP & Netto-CO₂',
      },
      thermodynamics: {
        label: 'CO₂-Phasen & Thermodynamik',
        shortLabel: 'Thermo',
        description: 'p-T-Phasendiagramm, Sublimation -78,5 °C & Ausbeutekurve',
      },
      subteams: {
        label: 'Subteam-Arbeitsbereiche',
        shortLabel: 'Subteams',
        description: 'Zuständigkeiten, Daten-Slots & künftige Module',
      },
    },
    summaryTitle: 'Fundament & Live-Referenz',
    schemaLabel: 'Modell-Schema',
    stagesCountLabel: 'Prozessstufen',
    subteamsCountLabel: 'Subteam-Slots',
    targetHorizonLabel: 'Langfrist-Zielbild',
    liveRateLabel: 'Referenz-Speicherung',
    phaseRegimeLabel: 'Phasenregime',
    placeholderBadge: 'Nur Referenz-Platzhalter · keine bestätigten Messzahlen',
  },
  kpi: {
    regionLabel: 'Live-Referenzkennzahlen TUM Carbon',
    captureRateLabel: 'DAC CO₂-Abscheidung',
    dryIceYieldLabel: 'Trockeneis CO₂(s)',
    cryoPointLabel: 'Kryo-Arbeitspunkt',
    energyLabel: 'Referenz-Strombedarf',
    netBalanceLabel: 'Netto-CO₂-Entzug',
    statusNetSink: 'Netto-Senke',
    statusWarning: 'Warnung: Kein Netto-Entzug',
    referenceTag: 'Referenzsimulation',
    noDepositionShort: 'Keine CO₂(s)-Abscheidung',
    storedSuffix: 'gespeichert',
  },
  pid: {
    flowPlayLabel: 'Strömung starten',
    flowPauseLabel: 'Strömung pausieren',
    flowRunningState: 'Strömung aktiv',
    flowPausedState: 'Strömung pausiert',
    streamsFilterLabel: 'Stoffstrom-Filter',
    allStreamsLabel: 'Alle Ströme',
    svgAriaLabel: 'Interaktives P&ID-Fließbild für den TUM-Carbon-Prozesspfad TC-100 bis TC-400',
    exhaustLabel: 'Abluft (CO₂-abgereichert)',
    condensateLabel: 'H₂O-Kondensat',
    recycleLabel: 'CO₂(g)-Rückführung',
    sinkLabel: 'Dauerhafte Senke',
    liveFlowHeading: 'Live-Massenströme dieser Stufe (Referenzsimulation)',
    streams: {
      ambient_air: {
        label: 'Umgebungsluft-Eintritt',
        shortLabel: 'Umgebungsluft',
        species: 'CO₂, N₂, O₂, H₂O',
      },
      depleted_air: {
        label: 'CO₂-abgereicherte Abluft',
        shortLabel: 'Abluft',
        species: 'N₂, O₂, CO₂, H₂O',
      },
      co2_wet: {
        label: 'Feuchtes CO₂-Desorbat',
        shortLabel: 'CO₂ + H₂O',
        species: 'CO₂, H₂O',
      },
      h2o_condensate: {
        label: 'Abgetrenntes H₂O-Kondensat',
        shortLabel: 'H₂O-Kondensat',
        species: 'H₂O(l)',
      },
      co2_dry: {
        label: 'Getrocknetes CO₂(g)',
        shortLabel: 'CO₂(g) trocken',
        species: 'CO₂(g)',
      },
      co2_dry_ice: {
        label: 'Abgeschiedenes Trockeneis CO₂(s)',
        shortLabel: 'Trockeneis CO₂(s)',
        species: 'CO₂(s)',
      },
      co2_recycle: {
        label: 'Unkondensierter CO₂(g)-Rücklauf',
        shortLabel: 'CO₂-Rücklauf',
        species: 'CO₂(g)',
      },
      co2_stored: {
        label: 'Dauerhaft gespeichertes CO₂(s)',
        shortLabel: 'CO₂ gespeichert',
        species: 'CO₂(s)',
      },
    },
  },
  disclaimer: {
    badge: 'Technisches Referenzmodell · Platzhalter',
    title: 'Transparenz-Hinweis: Struktur-Fundament ohne unbestätigte Vereins- oder Messdaten',
    body: 'Dieses Modul bildet die typsichere Systemarchitektur, Massen-/Energiebilanzen und CO₂-Phasenphysik für künftige Simulationen, 3D-Ansichten und Demonstrator-Daten der TUM Carbon Removal Initiative e.V. Physikalische Stoffwerte von CO₂ stammen aus Standard-Stoffdaten; alle Auslegungs-, Energie-, Kapazitäts- und Förder-/Budgetwerte sind bewusst als unbestätigte Referenz-Platzhalter markiert.',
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
          'Massen- und Energiebilanzen entlang TC-100 bis TC-400 inklusive H₂O-Abtrennung und Kältebedarf.',
        dataContractNote: 'Aktiv im Tab Simulator · gekoppelt mit Live-KPIs.',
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
    title: 'P&ID-Explorer & Prozesspfad: DAC → Trockeneis → Speicherung',
    subtitle:
      'Klicke auf eine Stufe im P&ID-Fließbild (TC-100 bis TC-400) oder filtere einzelne Stoffströme, um Live-Referenzströme und thermodynamische Randbedingungen zu prüfen.',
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
  simulator: {
    title: 'TUM Carbon · Prozess- & Bilanz-Simulator (Referenzmodell)',
    subtitle:
      'Parametrische Stoff- und Energiebilanz für Direct Air Capture, H₂O-Abtrennung, kryogene CO₂(s)-Ausfrierung und Netto-CO₂-Entzug bei gegebenem Strommix.',
    referenceBanner:
      'Hypothetische Referenzsimulation · keine bestätigten Demonstrator-Messdaten oder Vereinszusagen',
    presetsTitle: 'Referenz-Szenarien (Platzhalter)',
    presets: {
      'demonstrator-ref': {
        name: 'Demonstrator-Referenz (1 kg/h)',
        shortName: 'Demonstrator 1 kg/h',
        hint: '1,0 kg CO₂/h · -95 °C / 1,2 bar · 4.000 h/a',
      },
      'lab-cryo-bench': {
        name: 'Labor-Kryo-Prüfstand (0,25 kg/h)',
        shortName: 'Labor-Prüfstand',
        hint: '0,25 kg CO₂/h · -105 °C / 1,5 bar · 1.500 h/a',
      },
      'modular-pilot-ref': {
        name: 'Modulare Pilot-Skala (25 kg/h)',
        shortName: 'Pilot-Skala 25 kg/h',
        hint: '25,0 kg CO₂/h · -98 °C / 2,0 bar · 8.000 h/a',
      },
      custom: {
        name: 'Benutzerdefinierte Parameter',
        shortName: 'Benutzerdefiniert',
        hint: 'Manuell angepasste Referenzparameter',
      },
    },
    controls: {
      captureRateLabel: 'Ziel-CO₂-Abscheiderate (DAC)',
      captureRateHelp: 'Stündliche CO₂-Abscheidung vor H₂O-Trocknung und Kryo-Verlusten.',
      ambientCo2Label: 'Umgebungsluft CO₂-Konzentration',
      ambientCo2Help: 'Referenzluft ~420 ppm; steuert das benötigte Luft-zu-CO₂-Massenverhältnis.',
      ambientTempLabel: 'Umgebungstemperatur',
      ambientTempHelp: 'Beeinflusst Luftdichte, Sättigungsfeuchte (H₂O) und Kälte-Temperaturhub.',
      relativeHumidityLabel: 'Relative Luftfeuchte',
      relativeHumidityHelp: 'Bestimmt eingetragene H₂O-Fracht und Kondensations-/Entfeuchtungslast.',
      dacEffLabel: 'DAC-Erfassungsgrad (Einzelpass)',
      dacEffHelp: 'Anteil des aus der angesaugten Luft gebundenen CO₂.',
      desorptionTempLabel: 'Desorptionstemperatur (TC-200)',
      desorptionTempHelp: 'Referenztemperatur für Sorbent-Regeneration und CO₂-Freisetzung.',
      desorptionHeatLabel: 'Spez. Regenerationswärme (TC-200)',
      desorptionHeatHelp: 'Thermischer Energiebedarf pro Tonne desorbiertem CO₂.',
      cryoTempLabel: 'Kryo-Abscheidetemperatur (TC-300)',
      cryoTempHelp: 'Muss für direkte Desublimation zu CO₂(s) unterhalb der Sublimationsgrenze liegen.',
      cryoPressureLabel: 'Kryo-Betriebsdruck (TC-300)',
      cryoPressureHelp: 'Erhöht gegenüber 1 bar das nutzbare Druckverhältnis zur Desublimation.',
      handlingLossLabel: 'Handhabungs-/Sublimationsverlust (TC-400)',
      handlingLossHelp: 'Referenzverlust zwischen Trockeneis-Austrag und Speicherübergabe.',
      operatingHoursLabel: 'Referenz-Betriebsstunden pro Jahr',
      operatingHoursHelp: 'Skaliert stündliche Flüsse auf Jahres-CO₂-Entzug und Jahresenergiebedarf.',
      gridMixLabel: 'Strommix-Szenario',
      gridIntensityLabel: 'Netz-Emissionsfaktor',
      gridIntensityHelp: 'Bestimmt indirekte Emissionen aus Gebläse-, Kryo- und Wärmepumpenstrom.',
      resetLabel: 'Referenzwerte zurücksetzen',
    },
    gridPresets: {
      'wind-solar': {
        name: 'Wind & Solar (Direktbezug)',
        hint: '24 g CO₂e/kWh',
      },
      'eu-mix': {
        name: 'EU-Strommix (Referenz)',
        hint: '230 g CO₂e/kWh',
      },
      'de-grid': {
        name: 'Deutsches Stromnetz (Referenz)',
        hint: '380 g CO₂e/kWh',
      },
      'coal-heavy': {
        name: 'Fossil-intensives Netz (Stresstest)',
        hint: '750 g CO₂e/kWh',
      },
      custom: {
        name: 'Benutzerdefinierter Netzmix',
        hint: 'Frei gewählter Faktor',
      },
    },
    outputs: {
      massBalanceTitle: 'Stündliche Massenbilanz (TC-100 bis TC-400)',
      massConservationLabel: 'Massenerhaltung |Input - Output|',
      massConservationPass: 'Bilanz geschlossen',
      inputLabel: 'Eintritt gesamt (Luft + H₂O)',
      outputLabel: 'Austritt gesamt (Abluft + Kondensat + CO₂)',
      dryAirLabel: 'Trockenluft-Massenstrom',
      airVolumeFlowLabel: 'Luft-Volumenstrom (Ansaugung)',
      airCo2MassRatioLabel: 'Massenverhältnis Luft / CO₂',
      h2oCondensateLabel: 'H₂O-Kondensat (TC-200)',
      co2CapturedLabel: 'CO₂ desorbiert (TC-200 → TC-300)',
      dryIceLabel: 'Trockeneis CO₂(s) erzeugt (TC-300)',
      recycleSlipLabel: 'CO₂(g)-Restgas / Rücklauf',
      handlingLossLabel: 'Sublimationsverlust (TC-400)',
      storedCo2Label: 'Netto gespeichert CO₂(s)',
      chartTitle: 'Stoffstrom-Kaskade & Feuchtefracht',
      chartStreamsTitle: 'CO₂-Pfad je Stufe (kg/h)',
      chartMoistureTitle: 'CO₂ vs. H₂O-Kondensat (kg/h)',
      energyTitle: 'Energiebedarf & Kryo-Kälteleistung (Referenzmodell)',
      blowerElecLabel: 'DAC-Gebläseleistung (elektrisch)',
      cryoCoolingDutyLabel: 'Kryo-Kälteleistung (CO₂-Abkühlung + ΔH°)',
      cryoElecLabel: 'Kältemaschine elektrisch',
      cryoCopLabel: 'Effektiver Kryo-COP (Carnot-skaliert)',
      bopElecLabel: 'Nebenaggregate & Vakuum (BOP)',
      totalElecLabel: 'Gesamte elektrische Leistung',
      desorptionHeatLabel: 'Thermische Desorptionsleistung',
      specificElecLabel: 'Spez. Strombedarf je t CO₂ gespeichert',
      specificHeatLabel: 'Spez. Wärmebedarf je t CO₂ gespeichert',
      netRemovalTitle: 'Jahresbilanz & Netto-CO₂-Entzug (Systemgrenze)',
      annualStoredLabel: 'Jährlich gespeichertes CO₂(s)',
      elecEmissionsLabel: 'Indirekte Strom-Emissionen',
      thermalEmissionsLabel: 'Indirekte Wärme-Emissionen (Referenz-WP)',
      netRemovedLabel: 'Netto-CO₂-Entzug pro Jahr',
      netEfficiencyLabel: 'Netto-Senkeneffizienz',
      netWarningTitle: 'Warnung: Kein Netto-CO₂-Entzug bei aktuellem Betriebspunkt',
      netWarningBody:
        'Die indirekten Emissionen aus Strom- und Wärmebedarf übersteigen oder erreichen die gespeicherte CO₂-Menge, oder es wird kein festes CO₂(s) abgeschieden.',
      noDepositionWarningTitle: 'Hinweis: Keine Trockeneis-Abscheidung im aktuellen Phasenregime',
      noDepositionWarningBody:
        'Bei der gewählten Kryo-Temperatur und diesem Druck bildet sich kein festes CO₂(s). Senke die Temperatur unterhalb der Sublimationslinie (z. B. ≤ -85 °C bei 1 bar).',
      scaleContextTitle: 'Einordnung Richtung langfristiges Zielbild 250 ppm CO₂',
      scaleContextSubtitle:
        'Größenordnungs-Vergleich ohne Anspruch auf eine bestimmte Vereins- oder Anlagenzusage.',
      drawdownDeltaLabel: 'Differenz Umgebungsluft zu 250 ppm CO₂',
      globalDrawdownLabel: 'Globale CO₂-Entzugsgrößenordnung (~7,81 Gt CO₂/ppm)',
      annualShareLabel: 'Anteil dieses Referenz-Setups pro Jahr',
      scaleContextDisclaimer:
        'Demonstrator- und Einzelmodule dienen dem technischen Nachweis und der Prozessvalidierung; globale ppm-Effekte erfordern industrielle Multi-Anlagen-Skalierung.',
    },
  },
  thermo: {
    title: 'CO₂-Phasenverhalten & Kryo-Thermodynamik',
    subtitle:
      'Interaktives CO₂-Druck-Temperatur-Phasendiagramm (Sublimation -78,5 °C bei 1,01 bar, Tripelpunkt -56,6 °C / 5,18 bar, kritischer Punkt 31,0 °C / 73,8 bar) sowie Desublimations-Ausbeute.',
    plotModeLabel: 'Diagramm-Modus',
    plotPhaseLabel: 'p-T-Phasendiagramm',
    plotYieldLabel: 'Trockeneis-Ausbeute (T)',
    quickJumpsLabel: 'Typische Arbeitspunkte',
    tempControlLabel: 'Kryo-Temperatur (TC-300)',
    pressureControlLabel: 'Kryo-Druck (TC-300)',
    regimeLabel: 'Aktives Phasenregime',
    regimes: {
      'solid-desublimation': {
        label: 'Feststoff-Desublimation (CO₂(s))',
        explanation:
          'Unterhalb des Tripelpunkts und oberhalb der Sublimationsdruckkurve geht CO₂(g) direkt in festes Trockeneis CO₂(s) über (ΔH° = 25,2 kJ/mol).',
      },
      'liquid-phase': {
        label: 'Flüssigphase (CO₂(l) · kein Trockeneis)',
        explanation:
          'Oberhalb von 5,18 bar und zwischen -56,6 °C und 31,0 °C verflüssigt CO₂ statt direkt auszufrieren; Trockeneis entsteht erst nach Drosselung unter den Tripelpunkt.',
      },
      'gas-no-deposition': {
        label: 'Gasphase (CO₂(g) · keine Abscheidung)',
        explanation:
          'Der Betriebspunkt liegt unterhalb der Sublimations- oder Dampfdruckkurve: CO₂ bleibt gasförmig, die Trockeneis-Ausbeute beträgt 0 %.',
      },
      supercritical: {
        label: 'Überkritisches Fluid (CO₂(sc))',
        explanation:
          'Oberhalb von 31,0 °C und 73,8 bar liegt überkritisches CO₂(sc) vor — relevant für geologische Injektion, nicht für direkte Trockeneis-Abscheidung.',
      },
    },
    readouts: {
      sublimationTempLabel: 'Sublimationstemperatur bei Betriebsdruck',
      sublimationPressureLabel: 'Sublimationsdruck bei Betriebstemp.',
      subcoolingMarginLabel: 'Unterkühlung ΔT unter Sublimation',
      theoreticalYieldLabel: 'Theor. Gleichgewichts-Ausbeute',
      practicalYieldLabel: 'Modell-Ausbeute CO₂(s)',
      cryoCopLabel: 'Carnot-skalierter Kryo-COP',
      latentHeatLabel: 'Sublimationsenthalpie ΔH°',
    },
    chart: {
      ariaLabel: 'Interaktives CO₂-Phasen- und Ausbeutediagramm',
      phaseTitle: 'CO₂-Phasendiagramm (log p über T) mit Arbeitspunkt',
      phaseSubtitle: 'Clausius-Clapeyron-Referenzkurven verankert an Sublimations-, Tripel- und kritischem Punkt',
      yieldTitle: 'Desublimations-Ausbeute CO₂(g) → CO₂(s) über der Temperatur',
      yieldSubtitle: 'Berechnet am eingestellten Kryo-Betriebsdruck unterhalb des Tripelpunkts (-56,6 °C)',
      axisTempLabel: 'Temperatur (°C)',
      axisPressureLabel: 'Druck (bar, log)',
      axisYieldLabel: 'Trockeneis-Ausbeute (%)',
      regionSolid: 'CO₂(s) Fest',
      regionLiquid: 'CO₂(l) Flüssig',
      regionGas: 'CO₂(g) Gas',
      regionSupercritical: 'CO₂(sc)',
      markerSublimation: '1 atm (-78,5 °C)',
      markerTriple: 'Tripelpunkt (-56,6 °C / 5,18 bar)',
      markerCritical: 'Krit. Punkt (31,0 °C / 73,8 bar)',
      markerOperating: 'Arbeitspunkt',
      legendEquilibrium: 'Gleichgewichtsgrenze (1 - p_sub / p)',
      legendPractical: 'Referenzmodell (95 % Ansatzfaktor)',
    },
    equationsTitle: 'Wesentliche Phasen- & Stoffübergänge',
    equations: [
      {
        title: 'Direkte Desublimation zu Trockeneis',
        formula: 'CO₂(g) ⇌ CO₂(s)',
        deltaH: 'ΔH° = -25,2 kJ/mol (-571 kJ/kg)',
        note: 'Exotherme Ausfrierung bei 1 bar ab -78,5 °C; Kälteaggregat muss die latente Wärme bei tiefer Temperatur abführen.',
      },
      {
        title: 'Tripelpunkt- & Verflüssigungs-Grenze',
        formula: 'CO₂(s) ⇌ CO₂(l) ⇌ CO₂(g)',
        deltaH: 'T_tr = -56,6 °C · p_tr = 5,18 bar',
        note: 'Erst oberhalb von 5,18 bar existiert stabiles CO₂(l); Entspannung aus flüssigem CO₂ erzeugt Trockeneisschnee + Flashgas.',
      },
      {
        title: 'Feuchteabtrennung vor dem Kälteteil',
        formula: 'H₂O(g) → H₂O(l) / H₂O(s)',
        deltaH: 'ΔH°_kond ≈ -44,0 kJ/mol H₂O',
        note: 'Ohne Vortrocknung in TC-200 friert Luftfeuchte (H₂O) bereits ab 0 °C aus und blockiert Kryo-Wärmetauscher.',
      },
    ],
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
  hub: {
    title: 'Wähle dein TUM-Carbon-Team',
    subtitle:
      'Direkt nach der Abteilungsauswahl öffnet sich eine maßgeschneiderte Arbeitsansicht mit genau den Werkzeugen, Kennzahlen, P&ID-Ausschnitten und Aufgabenfeldern deines Teams.',
    eyebrow: 'TUM Carbon Removal Initiative e.V. · Department Hub',
    backToPortalLabel: 'Zurück zu Plant Lab',
    switchTeamLabel: 'Abteilung wechseln',
    allTeamsLabel: 'Alle Abteilungen',
    teamsNavHeading: 'Teams (tumcarbon.com)',
    sharedToolsHeading: 'Übergreifende Module',
    sourceNoteBadge: 'Transparenz · Website-Quellenstatus',
    sourceNoteTitle: 'Echte Abteilungen von tumcarbon.com — ehrlicher Quellenstatus',
    sourceNoteBody:
      'Die 6 Abteilungsnamen und Mitgliederzahlen stammen direkt von tumcarbon.com/team, Rollenfilter und Ausschreibungen von tumcarbon.com/join-the-team sowie /jobs/*. Die Unterseite /technology war beim Abruf nicht direkt erreichbar; Aufgaben jenseits öffentlicher Stellenbeschreibungen sind transparent als aus der Website abgeleitete Platzhalter markiert.',
    categoryLeadership: 'Leitung & Operations',
    categoryEngineering: 'Technik & Entwicklung',
    membersUnit: 'Mitglieder (tumcarbon.com/team)',
    rolesLabel: 'Veröffentlichte Rollen',
    noRolesListed: 'Keine offene Rolle gelistet',
    stagesLabel: 'Prozessstufen',
    modulesLabel: 'Enthaltene Werkzeuge',
    enterCta: 'Team-Arbeitsbereich öffnen',
    sourceStatusLabels: {
      'website-verified': 'Rollen & Aufgaben belegt',
      'website-derived-placeholder': 'Aufgaben aus Website abgeleitet',
    },
    moduleLabels: {
      executiveKpis: 'Executive-KPIs',
      cdrFraming: 'CDR vs. Reduktion',
      scaleHorizons: 'Skalierungshorizonte',
      summaryExport: 'Briefing-Export',
      technologyPillars: '3 Technologie-Säulen',
      sponsorFactsheet: 'Sponsoren-Fact-Sheet',
      recruitingOverview: 'Recruiting & Onboarding',
      sorbentControls: 'Sorptions-Parameter',
      moistureDiagnostics: 'H₂O-Co-Adsorption',
      pidExplorer: 'P&ID-Ausschnitt',
      interfaceEnvelope: 'Schnittstellen-Eckdaten',
      processSimulator: 'Bilanz-Simulator',
      phaseDiagram: 'CO₂-Phasendiagramm',
      dryIceBalance: 'Trockeneis-Bilanz',
      repositoryChecklist: 'Langzeitspeicher-Check',
      sensorMatrix: 'Messpunkt- & I/O-Matrix',
      controlInterlocks: 'Regelkreise & Interlocks',
      electricalBudget: 'Leistungsbudget (kW)',
    },
    sharedStripTitle: 'Übergreifende Plant-Lab-Werkzeuge',
    sharedStripIntro:
      'Alle Team-Seiten teilen dieselbe Referenzsimulation. Für die Vollansicht einzelner Werkzeuge kannst du jederzeit direkt wechseln:',
  },
  departments: {
    copySummaryLabel: 'Zusammenfassung kopieren',
    copiedLabel: 'Kopiert',
    copyFailedLabel: 'Kopieren nicht möglich',
    placeholderTag: 'Abgeleiteter Platzhalter',
    verifiedTag: 'Auf tumcarbon.com belegt',
    sourceLabel: 'Quellenstatus',
    openFullToolLabel: 'Vollansicht öffnen',
    teams: {
      'management-board': {
        subtitle: 'Strategische Führung, Vision 250 ppm CO₂ & Vereinssteuerung',
        summary:
          'Steuert die Ausrichtung der TUM Carbon Removal Initiative e.V. auf das langfristige Zielbild von 250 ppm CO₂, die Demonstrator-Anlage an der TUM und verantwortungsvolle CDR-Kommunikation.',
        sourceNote:
          'Abteilungsname und 3 Mitglieder stammen von tumcarbon.com/team; strategischer Kontext von tumcarbon.com/about. Detailaufgaben mangels separater Vorstandsbeschreibung als abgeleiteter Platzhalter gekennzeichnet.',
        tasks: [
          'Gesamtsteuerung der Pilot-/Demonstrator-Roadmap an der TUM',
          'Einordnung von Carbon Dioxide Removal (CDR) als Ergänzung zu Emissionsreduktion',
          'Wissensaufbau, verantwortungsvolle Technologie-Anwendung und Vereinsziele',
        ],
        moduleBadges: ['Executive-KPIs', 'CDR vs. Reduktion', 'Skalierung', 'Export'],
      },
      'operations-team': {
        subtitle: 'Fundraising, Organisation, Partner & Teamaufbau',
        summary:
          'Unterstützt Betrieb, Mittelbeschaffung (u. a. Fundraising Officer), Unterstützer-Kommunikation und studentisches Recruiting in München.',
        sourceNote:
          'Abteilungsname und 2 Mitglieder stammen von tumcarbon.com/team; Filter „Operations Team“ von /join-the-team sowie öffentliche Ausschreibung Fundraising Officer. Finanz- und Partnerzahlen bleiben TBD.',
        tasks: [
          'Fundraising, Sponsoren-Kommunikation und Projektfinanzierung (Beträge: TBD)',
          'Organisation regelmäßiger Meetings und langfristiger Teilprojekte',
          'Onboarding neuer TUM-Studierender (≥ 8 h/Woche vor Ort in München)',
        ],
        moduleBadges: ['3 Säulen', 'Sponsoren-Sheet', 'Recruiting', 'Export'],
      },
      'sorbent-development': {
        subtitle: 'Sorptionsmaterialien, Luftkontakt & Regenerationsverhalten',
        summary:
          'Fokus auf das direkte Abscheiden von CO₂ aus der Umgebungsluft (TC-100 Air Contactor) sowie die thermische Freisetzung und H₂O-Wechselwirkung in der Regeneration (TC-200).',
        sourceNote:
          'Abteilungsname und 7 Mitglieder stammen von tumcarbon.com/team; Rollen „Sorbent Engineer“ und „Sorbent Developer“ von /join-the-team. Spezifische Materialrezepturen sind nicht öffentlich und werden als Platzhalter geführt.',
        tasks: [
          'Auswahl und Charakterisierung geeigneter CO₂-Sorptionsmaterialien (TBD)',
          'Bewertung von Luftfeuchte, H₂O-Co-Adsorption und Abscheidegrad im TC-100',
          'Abstimmung der Desorptionstemperatur und thermischen Energie (kWh_th/kg CO₂) für TC-200',
        ],
        moduleBadges: ['Sorptions-Regler', 'H₂O-Diagnose', 'P&ID TC-100/200'],
      },
      'process-team': {
        subtitle: 'Prozessauslegung, Simulation, CAD, CFD & Anlagenaufbau',
        summary:
          'Entwickelt, simuliert und baut die Kernprozesse hinter der DAC-Anlage — von CAD-Komponenten und CFD-Simulationen (Ansys) bis zu Prozessoptimierung und physischen Tests.',
        sourceNote:
          'Direkt belegt durch tumcarbon.com/team (9 Mitglieder), /join-the-team (5 offene Rollen) und /jobs/cad.',
        tasks: [
          'CAD-Konstruktion und Modellierung von Komponenten für den Prozessaufbau',
          'CFD-Simulationen (Ansys) und Prozessoptimierung für Effizienz & Sicherheit',
          'Aufbau, Inbetriebnahme und Test physischer Pilot-Setups (TC-100 bis TC-400)',
        ],
        moduleBadges: ['P&ID-Explorer', 'Schnittstellen', 'Bilanz-Simulator'],
      },
      'storage-team': {
        subtitle: 'CO₂-Verflüssigung, Trockeneis-Erzeugung & Langzeitspeicherung',
        summary:
          'Verantwortet die Aufbereitung, kryogene Abscheidung als Trockeneis CO₂(s) (TC-300) und das modulare, rückverfolgbare Langzeitspeicherkonzept (TC-400).',
        sourceNote:
          'Abteilungsname und 6 Mitglieder stammen von tumcarbon.com/team; Rolle „CO₂ Liquification Engineer“ von /join-the-team sowie öffentliche Ausschreibungen Food Technician / Meteorologist. Detailparameter bleiben Platzhalter.',
        tasks: [
          'Thermodynamische Auslegung von Verflüssigung und Desublimation unter -78,5 °C / 1 bar',
          'Minimierung von Sublimationsverlusten und Analyse der CO₂-Phasenübergänge',
          'Modulares, rückbaubares Trockeneis-Speicher- und Rückverfolgbarkeitskonzept',
        ],
        moduleBadges: ['CO₂-Phasendiagramm', 'Trockeneis-Bilanz', 'Speicher-Check'],
      },
      'electronics-team': {
        subtitle: 'Sensorik, Schaltungsentwicklung & verteiltes Regelsystem',
        summary:
          'Entwickelt Messprinzipien, Leiterplatten (SMD / CNC-Platinenfräse), elektrische Infrastruktur und das verteilte Regelungssystem (Control Theory) für die Anlage.',
        sourceNote:
          'Direkt belegt durch tumcarbon.com/team (5 Mitglieder), /join-the-team, /jobs/sensor-developer-student und /jobs/control-theory-student.',
        tasks: [
          'Entwicklung von Sensorik und Schaltungen (SMD, CNC-Leiterplattenfertigung)',
          'Aufbau eines verteilten Regelungssystems (Regelungstechnik / Control Theory)',
          'Überwachung von Messpunkten, elektrischen Lasten und Betriebsgrenzen',
        ],
        moduleBadges: ['P&ID-Explorer', 'Messpunkt-Matrix', 'Regelkreise', 'Leistung'],
      },
    },
    managementBoard: {
      kpisHeading: 'Referenz-Kennzahlen für Vorstand & Projektsteuerung',
      annualRemovalLabel: 'Referenz-Jahresabscheidung',
      netRemovalEfficiencyLabel: 'Netto-CDR-Effizienz',
      climateTargetLabel: 'Vision-Zielbild (About)',
      cdrFramingTitle: 'Einordnung: CDR vs. Emissionsreduktion',
      cdrFramingBody:
        'Laut tumcarbon.com/about dient Carbon Dioxide Removal ausschließlich dazu, nicht vermeidbare Restemissionen auszugleichen — es ersetzt niemals die Dekarbonisierung der Energieversorgung oder Ressourceneffizienz.',
      cdrPoints: [
        'Erstes Prinzip: Emissionen vermeiden und Energieversorgung dekarbonisieren.',
        'Zweites Prinzip: Nicht vermeidbare Restemissionen durch messbares CDR ausgleichen.',
        'Langfristiges Zielbild laut Website: Rückführung Richtung 250 ppm CO₂ in der Atmosphäre.',
      ],
      horizonsTitle: 'Skalierungshorizonte & offene Vereinsdaten',
      exportTitle: 'Executive Summary (Referenz-Briefing)',
      exportIntro:
        'Kompakter Textblock für Meetings, Fördergespräche oder Status-Updates — inkl. explizitem Hinweis auf den Referenzstatus.',
      exportHeadingLine: 'TUM Carbon · Management Briefing (Referenzmodell — nicht als Messwert bestätigt)',
    },
    operationsTeam: {
      pillarsTitle: '3 Technologie-Säulen (tumcarbon.com)',
      pillars: [
        {
          title: 'Skalierbarkeit',
          body: 'Modularer Aufbau von Labor-/Demonstrator-Stufe bis zur industriellen Übertragung mit steigender Effizienz bei größerer Skala.',
        },
        {
          title: 'Rückverfolgbarkeit',
          body: 'Jede abgeschiedene Tonne CO₂ soll präzise gemessen, dokumentiert und zertifiziert werden — transparent für Bilanzen und Aufsicht.',
        },
        {
          title: 'Flexibilität',
          body: 'Trockeneis CO₂(s) ist transportierbar und lagerfähig; Speichereinheiten werden modular, rückbaubar und ressourcenschonend gedacht.',
        },
      ],
      sponsorTitle: 'Sponsoren- & Partner-Fact-Sheet (Live-Referenz)',
      sponsorIntro:
        'Wähle ein Referenzszenario, um Größenordnungen für Gespräche anschaulich zu machen. Alle technischen Werte sind Rechenplatzhalter.',
      presetSwitchLabel: 'Referenzszenario',
      fundingSlotsTitle: 'Offene Förder- & Projektkennzahlen (TBD)',
      recruitingTitle: 'Recruiting & Onboarding (tumcarbon.com/join-the-team)',
      recruitingFacts: [
        'Standort: Vor Ort in München (TUM-Umfeld), fließendes Englisch empfohlen.',
        'Mindestaufwand laut Website: mindestens 8 Stunden pro Woche für kontinuierliche Mitarbeit.',
        'Bachelor- und Masterarbeiten sind auf Anfrage mit eigenen Themenvorschlägen möglich.',
      ],
      exportHeadingLine: 'TUM Carbon · Operations & Sponsoring Fact Sheet (Referenzmodell — Finanzdaten TBD)',
    },
    sorbentDevelopment: {
      controlsTitle: 'Sorptions- & Regenerationsparameter (Live)',
      controlsIntro:
        'Stelle Umgebungsluft und Desorption direkt ein. Änderungen wirken sofort auf das gesamte P&ID, den Bilanz-Simulator und die KPI-Leiste.',
      diagnosticsTitle: 'H₂O-Co-Adsorption & Regenerationsdiagnose',
      moistureContentLabel: 'Luftfeuchtegehalt (H₂O)',
      airToCo2Label: 'Luft-zu-CO₂-Massenverhältnis',
      condensateLoadLabel: 'H₂O-Kondensat (TC-200)',
      desorptionHeatLabel: 'Regenerationswärme (TC-200)',
      pidFocusTitle: 'P&ID-Ausschnitt: Air Contactor (TC-100) & Regeneration (TC-200)',
      pidFocusIntro:
        'Klicke auf TC-100 oder TC-200, um die zugehörigen Stoffströme und Auslegungsfenster zu inspizieren.',
      openSimulatorLabel: 'Vollständigen Bilanz-Simulator öffnen',
    },
    processTeam: {
      pidTitle: 'Interaktives P&ID-Fließbild (TC-100 bis TC-400)',
      pidIntro:
        'Vollständiger Prozesspfad für Prozessoptimierung, CAD-/CFD-Schnittstellenabstimmung und Testaufbau.',
      envelopeTitle: 'Subsystem-Schnittstellen & Auslegungseckdaten',
      envelopeIntro:
        'Überblick über Temperatur-, Druck- und Massenstromfenster je Prozessstufe als Ausgangsbasis für CAD-Baugruppen und Ansys-CFD-Randbedingungen.',
      colTag: 'Tag',
      colStage: 'Stufe',
      colTemp: 'T-Fenster (°C)',
      colPressure: 'p-Fenster (bar)',
      colFlow: 'Live-Massenstrom',
      colHook: 'CAD / CFD-Slot',
      cadHookNote: 'Geometrie & Δp-Kennlinie TBD',
      simulatorTitle: 'Prozess- & Bilanz-Simulator (eingebettet)',
    },
    storageTeam: {
      balanceTitle: 'Trockeneis-Ausbeute & Speicherbilanz (TC-300 / TC-400)',
      storedRateLabel: 'Gespeichertes CO₂(s)',
      slipRateLabel: 'CO₂-Rückführ-Slip',
      handlingLossLabel: 'Sublimationsverlust Handling',
      cryoPowerLabel: 'Kryo-Strombedarf',
      checklistTitle: 'Anforderungen Langzeitspeicher & Rückverfolgbarkeit',
      checklistItems: [
        'Betriebspunkt unterhalb der Sublimationslinie (-78,5 °C bei 1 bar) bzw. kontrolliert unterhalb des Tripelpunkts (5,18 bar).',
        'Modulare, rückbaubare und ressourcenschonende Speichereinheiten gemäß tumcarbon.com.',
        'Präzise Bilanzierung und Zertifizierung jeder eingelagerten Tonne CO₂ (Traceability).',
        'Offene Messwerte (TBD): Isolations-Wärmeeintrag, reale Sublimationsrate, Zielhorizont ≥ 100 Jahre.',
      ],
      thermoTitle: 'CO₂-Phasendiagramm & Desublimation (eingebettet)',
    },
    electronicsTeam: {
      pidTitle: 'P&ID-Messstellenübersicht (TC-100 bis TC-400)',
      pidIntro:
        'Wähle eine Prozessstufe im Fließbild, um relevante Sensorik- und Regelkreissignale hervorzuheben.',
      sensorTableTitle: 'Messpunkt- & I/O-Matrix (Referenzmodell)',
      sensorTableIntro:
        'Vorschlag für verteilte Messstellen passend zu den Aufgaben aus /jobs/sensor-developer-student und /jobs/control-theory-student. Live-Werte stammen aus der aktuellen Referenzsimulation.',
      colTag: 'Messstelle',
      colStage: 'Stufe',
      colSignal: 'Messgröße',
      colLiveValue: 'Live-Referenz',
      colPrinciple: 'Typisches Messprinzip',
      colRole: 'Regel-/Sicherheitsrolle',
      interlocksTitle: 'Verteilte Regelkreise & Sicherheits-Interlocks',
      interlockOk: 'Im Referenzfenster',
      interlockWarn: 'Grenzwert prüfen',
      interlockFanLabel: 'Luftstrom-Regelung (TC-100 Gebläse)',
      interlockRegenLabel: 'Temperatur-Regelkreis Desorption (TC-200)',
      interlockCryoLabel: 'Phasensicherheits-Check (CO₂(s) vs. Gas/Flüssig)',
      interlockGridLabel: 'Netto-CO₂-Freigabe (Strommix-Intensität)',
      electricalTitle: 'Elektrisches Leistungsbudget (Referenz)',
      blowerLabel: 'Gebläse / Luftkontakt',
      cryoLabel: 'Kryo-Kühlung / Verflüssigung',
      bopLabel: 'Steuerung & Hilfsverbraucher (BoP)',
      totalElecLabel: 'Gesamtleistung elektrisch',
      sensors: [
        {
          tag: 'AI-101',
          stage: 'TC-100',
          signal: 'CO₂-Konzentration Zuluft',
          principle: 'NDIR-CO₂-Sensor (Referenz)',
          role: 'Feedforward-Eingang Luftstrom & Bilanz',
        },
        {
          tag: 'TI/MI-102',
          stage: 'TC-100',
          signal: 'Lufttemperatur & rel. Feuchte',
          principle: 'Kapazitiver RH/T-Sensor',
          role: 'Taupunkt- & H₂O-Co-Adsorptions-Tracking',
        },
        {
          tag: 'FI-103',
          stage: 'TC-100',
          signal: 'Luftvolumenstrom',
          principle: 'Differenzdruck / Anemometer',
          role: 'PID-Drehzahlregelung Gebläse',
        },
        {
          tag: 'TI-201',
          stage: 'TC-200',
          signal: 'Regenerationstemperatur',
          principle: 'PT100 / Thermoelement',
          role: 'Temperatur-Regelkreis & Überhitzschutz',
        },
        {
          tag: 'FI-202',
          stage: 'TC-200',
          signal: 'H₂O-Kondensatstrom',
          principle: 'Durchfluss / Wägezelle',
          role: 'Trocknungsüberwachung vor TC-300',
        },
        {
          tag: 'TI-301',
          stage: 'TC-300',
          signal: 'Kryo-Temperatur',
          principle: 'Tieftemperatur-PT100 / Typ K',
          role: 'Sublimations-Überwachung (-78,5 °C)',
        },
        {
          tag: 'PI-302',
          stage: 'TC-300',
          signal: 'Abscheidedruck',
          principle: 'Absolutdruck-Transmitter',
          role: 'Schutz vor Tripelpunkt-Übertritt (5,18 bar)',
        },
        {
          tag: 'WI-401',
          stage: 'TC-400',
          signal: 'Einlagerungsmasse CO₂(s)',
          principle: 'Wägezelle / Chargen-Logger',
          role: 'Traceability-Nachweis & Verlust-Alarm',
        },
      ],
    },
  },
};
