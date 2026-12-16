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
};
