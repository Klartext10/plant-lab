import type { LindeTranslations } from '../lindeTypes';

export const lindeDe: LindeTranslations = {
  meta: {
    htmlTitle: 'Plant Lab · Linde-Verfahren (CRYO-LINDE)',
    description:
      'Interaktive Engineering-Workbench für kryogene Luftverflüssigung und Luftzerlegung nach dem Linde-Verfahren.',
  },
  brand: {
    name: 'CRYO-LINDE',
    subtitle: 'Kryogene Luftverflüssigung & Luftzerlegung',
    referenceBadge: 'Technisches Referenzmodell',
  },
  header: {
    modePrefix: 'Prozess',
    simpleShort: 'Einfach-Linde',
    doubleShort: 'Doppel-Linde',
    copyLinkAriaLabel: 'Aktuelle Linde-Konfiguration als Link kopieren',
  },
  nav: {
    ariaLabel: 'Linde-Workbench Navigation',
    tabs: {
      'plant-explorer': {
        label: 'Anlagen-Explorer (P&ID)',
        shortLabel: 'P&ID-Anlage',
        description: 'Interaktives Fließbild, 6 Module, Molsieb & Coldbox',
      },
      'plant-3d': {
        label: '3D-Simulation',
        shortLabel: '3D-Coldbox',
        description: '3D-Anlagenmodell, Coldbox X-Ray & Thermografie',
      },
      simulator: {
        label: 'On-Plant-Simulator',
        shortLabel: 'Simulator',
        description: 'Massenbilanz (N₂/O₂/Ar), Joule-Thomson & Energiebedarf',
      },
      thermodynamics: {
        label: 'JT-Thermodynamik',
        shortLabel: 'Thermodynamik',
        description: 'Joule-Thomson, Inversionskurve & Siedepunkte',
      },
      comparison: {
        label: 'Technologie-Vergleich',
        shortLabel: 'Vergleich',
        description: 'Einfach-Linde vs. Doppel-Linde vs. Claude vs. PSA',
      },
    },
    summaryTitle: 'Aktive Linde-Konfiguration',
    modulesUnitLabel: 'Anlagenmodule',
    specificEnergyLabel: 'Spez. Energie',
    massBalanceBadge: 'Massenerhaltung: Input = Output',
  },
  kpi: {
    regionLabel: 'Live-Linde-Kennzahlen',
    airFeedLabel: 'Luftdurchsatz',
    pressureJtLabel: 'Hochdruck & JT-ΔT',
    liquidYieldLabel: 'Flüssigausbeute',
    productsLabel: 'LOX / LIN Kryoprodukt',
    liquidAirSubLabel: 'Flüssigluft',
    powerLabel: 'Verdichter-Strom',
    statusLabel: 'Betriebszustand',
    precoolPrefix: 'Vorkühlung',
    perKgProductSuffix: '/ kg Produkt',
    statusOptimal: 'Optimalbetrieb',
    statusLowPressure: 'Niederdruck',
    statusIcing: 'Molsieb-Vereisung',
    statusBlowdown: 'Not-Aus / Blowdown',
  },
  common: {
    modeLabel: 'Prozessmodus',
    simpleLindeFull: 'Einfaches Linde-Verfahren (Flüssigluft)',
    doubleLindeFull: 'Doppel-Linde mit Vorkühlung & Rektifikation',
    referenceModelTag: 'Technisches Referenzmodell',
  },
  scenarios: {
    optimal: {
      label: 'Optimalbetrieb (Doppel-Linde)',
      shortLabel: 'Optimal (200 bar)',
      description: '200 bar, Vorkühlung -30 °C, aktive Rektifikation in LOX (O₂) und LIN (N₂).',
      warningTitle: 'Optimalbetrieb aktiv',
      warningBody: 'Doppelsäule trennt N₂ (-195,8 °C), Ar (-185,8 °C) und O₂ (-183,0 °C) im grünen Fenster.',
    },
    'low-pressure': {
      label: 'Niederdruck / Geringe Ausbeute',
      shortLabel: 'Niederdruck (60 bar)',
      description: 'Reduzierter Hochdruck (60 bar): schwacher Joule-Thomson-Effekt, stark sinkende Flüssigausbeute.',
      warningTitle: 'Warnung: Niederdruck-Betrieb (60 bar)',
      warningBody:
        'Durch den geringeren Druckabfall sinkt die isotherme Enthalpiedifferenz Δh_T stark — die Flüssigausbeute bricht ein und der spezifische Energiebedarf steigt.',
    },
    'molsieb-icing': {
      label: 'Molsieb-Durchbruch / Vereisung',
      shortLabel: 'Molsieb-Vereisung',
      description: 'H₂O-/CO₂-Durchbruch in die Coldbox: Eis-/Trockeneisbelag im Gegenstrom-WT, gedrosselter Durchfluss.',
      warningTitle: 'Störung: Molsieb-Durchbruch & Coldbox-Vereisung',
      warningBody:
        'Rest-H₂O (< 0 °C) und CO₂ (< -78,5 °C) frieren im Gegenstrom-Wärmetauscher (L-400) aus. Druckverlust steigt stark an, Durchsatz ist auf 35 % gedrosselt.',
    },
    blowdown: {
      label: 'Not-Aus / Druckentlastung (Blowdown)',
      shortLabel: 'Not-Aus / Blowdown',
      description: 'Verdichter aus, Hauptventile geschlossen, Abblasventil geöffnet — Strömung gestoppt.',
      warningTitle: 'NOT-AUS / BLOWDOWN AKTIV',
      warningBody:
        'Mehrstufenverdichter abgeschaltet, Hochdruckventile geschlossen und Sicherheits-Abblasventil zur Druckentlastung geöffnet. Stoffströme stehen still.',
    },
  },
  explorer: {
    title: 'Linde-Anlagen-Explorer (2D-P&ID)',
    subtitle:
      'Interaktives Verfahrensfließbild der 6 kryogenen Prozessmodule (L-100 bis L-600) vom Ansaugfilter bis zur Doppelsäule & Kryotank-Lagerung.',
    badge: '6 Module · Coldbox-Topologie',
    toolbar: {
      modeLabel: 'Prozessmodus',
      simpleLabel: 'Einfach-Linde',
      doubleLabel: 'Doppel-Linde',
      scenarioLabel: 'Betriebszustand',
      flowPlayLabel: 'Strömung starten',
      flowPauseLabel: 'Strömung pausieren',
      allStreamsLabel: 'Alle Ströme',
      streamsFilterLabel: 'Stoffstrom-Filter',
      faultResetLabel: 'Auf Optimalbetrieb zurücksetzen',
    },
    schematic: {
      ariaLabel: 'Interaktives P&ID-Fließbild des Linde-Verfahrens mit sechs Modulen',
      quickSelectTitle: 'Direktauswahl Module (L-100 bis L-600)',
      coldboxBadge: 'Isolierte Coldbox (Perlit)',
      coldboxZoneLabel: 'Kältebereich (-30 bis -196 °C)',
    },
    inspector: {
      title: 'Modul-Inspektor',
      operatingRangeLabel: 'Temperatur- & Druckfenster',
      functionLabel: 'Verfahrenstechnische Funktion',
      materialsLabel: 'Werkstoffe & Apparate',
      connectedStreamsLabel: 'Angeschlossene Stoffströme',
      coldboxInternalBadge: 'Coldbox-intern',
      ambientUnitBadge: 'Warm-End / Peripherie',
    },
    modules: {
      'air-intake': {
        name: 'Luftansaugung & Partikelfilter',
        shortName: 'Ansaugfilter',
        summary: 'Feinstaub-, Aerosol- und Partikelabscheidung am Rohlufteintritt.',
      },
      compressor: {
        name: 'Mehrstufiger Verdichter & Zwischenkühlung',
        shortName: 'Verdichter',
        summary: 'Mehrstufige Kompression (1 → 200 bar) mit Abfuhr der Verdichtungswärme.',
      },
      molsieb: {
        name: 'Molsieb-Reinigung & Vorkühlung',
        shortName: 'Molsieb & Kühler',
        summary: 'Vollständige Entfernung von H₂O & CO₂ gegen Vereisung plus Vorkühlung.',
      },
      'heat-exchanger': {
        name: 'Gegenstrom-Wärmetauscher (Coldbox)',
        shortName: 'Gegenstrom-WT',
        summary: 'Regenerative Vorkühlung des Hochdruckgases durch kaltes Rückgas.',
      },
      'jt-valve': {
        name: 'Joule-Thomson-Drosselventil & Abscheider',
        shortName: 'JT-Drosselventil',
        summary: 'Isenthalpe Entspannung (h = const.) auf ca. -194 °C mit Teilverflüssigung.',
      },
      'rectification-tanks': {
        name: 'Linde-Doppelsäule & Kryotanks',
        shortName: 'Doppelsäule & Tanks',
        summary: 'Rektifikation nach Siedepunkten (N₂, Ar, O₂) & vakuumisolierte Tanks.',
      },
    },
    streams: {
      ambient_air: { name: 'Gefilterte Umgebungsluft', shortLabel: 'Ansaugluft' },
      compressed_air: { name: 'Verdichtete Prozessluft', shortLabel: 'Druckluft' },
      purified_air: { name: 'Trockene, CO₂-freie HP-Luft', shortLabel: 'Reinluft (HP)' },
      cold_hp_air: { name: 'Tiefgekühltes HP-Gas vor Drossel', shortLabel: 'Kalt-HP vor JT' },
      cold_return_gas: { name: 'Kaltes Rückgas / Mitteldruck', shortLabel: 'Kalt-Rückgas' },
      lox_liquid: { name: 'Flüssigsauerstoff LOX (O₂) / Flüssigluft', shortLabel: 'LOX / Flüssigluft' },
      lin_liquid: { name: 'Flüssigstickstoff LIN (N₂)', shortLabel: 'LIN (N₂)' },
    },
  },
  simulator: {
    title: 'On-Plant Linde-Simulator & Auslegung',
    subtitle:
      'Live-Berechnung der exakten Luft-Massenbilanz (N₂, O₂, Ar), Joule-Thomson-Ausbeute, des elektrischen Verdichterbedarfs sowie der Coldbox-Referenzgröße.',
    referenceNotice:
      'Technisches Referenzmodell auf Basis realgas-korrigierter Joule-Thomson-Thermodynamik und strenger Massenerhaltung (8.000 Volllaststunden/Jahr).',
    presetsTitle: 'Industrie-Presets',
    presets: {
      'steel-oxyfuel': {
        name: 'Stahlwerk / Oxy-Fuel (LOX-Fokus)',
        shortName: 'Stahlwerk / Oxy-Fuel',
        scaleHint: '160.000 t Luft/a',
        purityNote: 'LOX ≥ 99,5 % O₂ + LIN',
        note: 'Großskalige Doppel-Linde-Luftzerlegung (200 bar, -30 °C) für Sauerstoff-Brenner (Oxy-Fuel) und Konverter.',
      },
      'hospital-o2': {
        name: 'Krankenhaus / Medizin-O₂',
        shortName: 'Krankenhaus / Medizin-O₂',
        scaleHint: '24.000 t Luft/a',
        purityNote: 'Medizin-LOX ≥ 99,5 % O₂',
        note: 'Kompakte kryogene Versorgungsanlage für flüssigen medizinischen Sauerstoff (LOX) mit Tankpuffer.',
      },
      'chemical-n2': {
        name: 'Chemie / Inertgas-N₂',
        shortName: 'Chemie / Inertgas-N₂',
        scaleHint: '100.000 t Luft/a',
        purityNote: 'LIN ≥ 99,99 % N₂',
        note: 'Kontinuierliche Stickstoff-Inertisierung und Flüssig-Backup für Chemie-Reaktoren und Tanklager.',
      },
      'semiconductor-n2': {
        name: 'Halbleiter / Reinst-N₂',
        shortName: 'Halbleiter / Reinst-N₂',
        scaleHint: '60.000 t Luft/a',
        purityNote: 'Reinst-LIN ≥ 99,9999 % N₂',
        note: 'Tiefgekühlte Ultrahochreinheit (< 1 ppm O₂/H₂O) für Wafer-Reinräume und Lithografie.',
      },
      custom: {
        name: 'Benutzerdefiniert (manuell)',
        shortName: 'Benutzerdefiniert',
        scaleHint: 'Individuelle Parameter',
        purityNote: 'Freie Auslegung',
        note: 'Manuell angepasster Luftdurchsatz, Hochdruck oder Vorkühltemperatur.',
      },
    },
    controls: {
      resetLabel: 'Zurücksetzen',
      modeLabel: 'Verfahrensmodus',
      annualAirLabel: 'Luftdurchsatz (trocken, gereinigt)',
      annualAirHelp: 'Skaliert Verdichter, Molsieb, Coldbox und Jahresproduktion bei 8.000 h/a.',
      highPressureLabel: 'Hochdruck nach Verdichter',
      highPressureHelp: 'Steuert JT-Abkühlung ΔT und isotherme Enthalpiedifferenz Δh_T (50–250 bar).',
      precoolTempLabel: 'Vorkühltemperatur vor Gegenstrom-WT',
      precoolTempHelp: 'Tiefere Vorkühlung (-50 bis +35 °C) steigert μ_JT und Flüssigausbeute deutlich.',
      scenariosLabel: 'Betriebs- & Störfall-Preset',
    },
    export: {
      barAriaLabel: 'Datenblatt-Export & Link-Sharing',
      csvLabel: 'CSV exportieren',
      printLabel: 'Drucken / PDF-Datenblatt',
      datasheetTitle: 'Plant Lab · CRYO-LINDE Auslegungsdatenblatt',
      datasheetSubtitle:
        'Kryogene Luftverflüssigung & Rektifikation (Technisches Referenzmodell · 8.000 h/a)',
      parametersTitle: 'Aktive Betriebsparameter',
      equationsTitle: 'Thermodynamische Basis & Massenbilanz',
      assumptionsTitle: 'Modellannahmen & Abgrenzung',
      assumptionsBody:
        'Trockene, CO₂-freie Luft (78,1 % N₂, 20,9 % O₂, 0,93 % Ar = 755,6 kg N₂ + 231,6 kg O₂ + 12,8 kg Ar je 1.000 kg). 8.000 Volllaststunden/Jahr. Modulzahlen sind technische Referenzschätzwerte ohne herstellerspezifische Detailkonstruktion.',
      scenarioLabel: 'Betriebszustand',
    },
    outputs: {
      massBalanceTitle: 'Exakte Luft- & Produkt-Massenbilanz',
      massConservationPass: 'Massenerhaltung erfüllt (Δm = 0)',
      massConservationLabel: 'Massenbilanz Input (Luft) vs. Output (Produkt + Rückgas)',
      perTonneTitle: 'Komponente / Strom',
      annualTitle: 'Jahresbilanz (8.000 h/a)',
      airInLabel: 'Eingangsluft (trocken, vorgereinigt)',
      n2Label: 'Stickstoff-Anteil (N₂ · 78,1 Vol.-%)',
      o2Label: 'Sauerstoff-Anteil (O₂ · 20,9 Vol.-%)',
      arLabel: 'Argon-Anteil (Ar · 0,93 Vol.-%)',
      liquidProductLabel: 'Gesamte Kryo-Flüssigproduktion',
      returnGasLabel: 'Kaltes Rückgas (zum Gegenstrom-WT)',
      liquidAirLabel: 'Flüssigluft-Produkt (Einfach-Linde)',
      loxOutLabel: 'Flüssigsauerstoff LOX (O₂ · -183,0 °C)',
      linOutLabel: 'Flüssigstickstoff LIN (N₂ · -195,8 °C)',
      arOutLabel: 'Argon-Fraktion (Ar · -185,8 °C)',
      energyTitle: 'Elektrischer Energiebedarf',
      compressorPowerLabel: 'Hauptverdichter',
      precoolPowerLabel: 'Vorkühl-Kältemaschine',
      bopPowerLabel: 'Molsieb & Nebenaggregate',
      totalElecLabel: 'Gesamt-Strombedarf',
      specificEnergyLabel: 'Spez. Energiebedarf',
      avgPowerLabel: 'Mittlere elektr. Leistung',
      sizingTitle: 'Geschätzte Anlagenmodule',
      totalModulesLabel: 'Gesamte Anlagenmodule',
      moduleUnit: 'Module',
      footprintLabel: 'Geschätzte Stellfläche',
      compressorTrainsLabel: 'Verdichter-Züge',
      molsiebSkidsLabel: 'Molsieb-Skids',
      coldboxModulesLabel: 'Coldbox-Module',
      cryoTanksLabel: 'Kryo-Tanks',
      sizingDisclaimer:
        'Hinweis (Technisches Referenzmodell): Modulanzahl und Stellfläche sind richtwertbasierte Engineering-Schätzungen und ersetzen keine Detail-Aufstellungsplanung.',
    },
    chart: {
      title: 'Stoffstrom- & Energieaufteilung',
      massInOutSubtitle: 'Massenstrom (Luft → Kryoprodukt + Rückgas)',
      energyBreakdownSubtitle: 'Stromaufteilung (MWh/a)',
      legendAirFeed: 'Luft-Feed',
      legendReturnGas: 'Rückgas',
      legendLox: 'LOX (O₂)',
      legendLin: 'LIN (N₂)',
      legendAr: 'Ar',
      legendLiquidAir: 'Flüssigluft',
      elecCompressor: 'Verdichter',
      elecPrecooler: 'Vorkühlung',
      elecBop: 'Molsieb / BoP',
    },
  },
  thermo: {
    title: 'Joule-Thomson-Thermodynamik & Rektifikation',
    subtitle:
      'Analyse der isenthalpen Entspannung (h = const.), der Inversionskurve von Luft, der Abhängigkeit der Flüssigausbeute von Hochdruck & Vorkühlung sowie der Siedepunkttrennung.',
    badge: 'Joule-Thomson · h = const.',
    equations: {
      title: 'Thermodynamische Grundgleichungen',
      jtTitle: 'Joule-Thomson-Effekt (isenthalp)',
      jtFormula: 'h = const. · μ_JT = (∂T / ∂p)_h > 0 unterhalb T_inv',
      jtNote:
        'Bei Normaldruck liegt die Inversionstemperatur von Luft bei ca. +330 °C (603 K). Bei 20 °C beträgt μ_JT ≈ 0,25 K/bar und steigt bei tieferen Vorkühltemperaturen stark an.',
      inversionTitle: 'Inversionskurve & Kühlbereich',
      inversionFormula: 'p < p_inv(T) ⇒ Abkühlung · p > p_inv(T) ⇒ Erwärmung',
      inversionNote:
        'Nur innerhalb der Inversionskurve überwiegen zwischenmolekulare Anziehungskräfte bei der Entspannung und erzeugen Abkühlung statt Erwärmung.',
      yieldTitle: '1. Hauptsatz der Coldbox (Ausbeute)',
      yieldFormula: 'y_L = (h(1 bar, T_vor) − h(p_HP, T_vor) − q_v) / (h_Rück − h_fl)',
      yieldNote:
        'Die Flüssigausbeute y_L hängt direkt von der Druckabhängigkeit der Enthalpie (isothermer Drosseleffekt Δh_T) und den Isolationsverlusten q_v ab.',
      boilingTitle: 'Rektifikation nach Siedepunkten (1 bar)',
      boilingFormula: 'N₂: -195,8 °C · Ar: -185,8 °C · O₂: -183,0 °C',
      boilingNote:
        'N₂ siedet 12,8 K tiefer als O₂ und steigt zum Kopf der Niederdrucksäule; Ar liegt nur 2,8 K über O₂ und erfordert eine eigene Argon-Seitenkolonne.',
    },
    controls: {
      plotModeLabel: 'Diagramm-Ansicht',
      plotYieldPressure: 'Ausbeute & ΔT vs. Druck',
      plotInversion: 'Inversionskurve (T–p)',
      plotBoiling: 'Siedepunkt-Trennstufen',
      pressureLabel: 'Hochdruck (50–250 bar)',
      precoolLabel: 'Vorkühltemperatur (-50 bis +35 °C)',
      modeLabel: 'Verfahrensmodus',
      jumpLowLabel: '60 bar (Niedrig)',
      jumpMidLabel: '150 bar',
      jumpOptLabel: '200 bar (Standard)',
      jumpMaxLabel: '250 bar (Max)',
      jumpPrecoolColdLabel: '-50 °C',
      jumpPrecoolOptLabel: '-30 °C (Standard)',
      jumpPrecoolWarmLabel: '+20 °C (Umgebung)',
    },
    readouts: {
      jtCoeffLabel: 'μ_JT (Hochdruck-Zustand)',
      jtDeltaTLabel: 'JT-Abkühlung ΔT',
      liquidYieldLabel: 'Flüssigausbeute y_L',
      inversionPressureLabel: 'Inversionsdruck p_inv(T)',
      specificEnergyLabel: 'Spez. Energiebedarf',
      regimeLabel: 'Thermisches Regime',
      regimeCooling: 'Kühlbereich (μ_JT > 0)',
      regimeWarming: 'Erwärmung (außerhalb Inversion)',
      regimeSubcooling: 'Tiefe Vorkühlung',
    },
    chart: {
      ariaLabel: 'Interaktives Thermodynamik-Diagramm des Linde-Verfahrens',
      xAxisPressure: 'Hochdruck p_HP [bar]',
      xAxisTemp: 'Temperatur T [°C]',
      yAxisYield: 'Flüssigausbeute y_L [%]',
      yAxisDeltaT: 'JT-Abkühlung ΔT [K]',
      yAxisInversionP: 'Druck p [bar]',
      boilingTitle: 'Siedepunkte der Luftkomponenten bei 1,013 bar (Trennstufen der Doppelsäule)',
      boilingSubtitle: 'Siedetemperatur [°C] · Massenanteil je 1.000 kg Luft',
      operatingPointLabel: 'Aktiver Betriebspunkt',
      coolingZoneLabel: 'Kühlbereich (μ_JT > 0)',
      warmingZoneLabel: 'Erwärmungsbereich (μ_JT < 0)',
      yieldCurveLabel: 'Flüssigausbeute y_L (%)',
      deltaTCurveLabel: 'JT-Temperaturabfall ΔT (K)',
      inversionCurveLabel: 'Inversionskurve von Luft (μ_JT = 0)',
    },
    honesty: {
      title: 'Wissenschaftliche Ehrlichkeit & Prozessgrenzen',
      items: {
        exergy: {
          title: 'Hohe Exergieverluste an der JT-Drossel',
          metric: 'Δs > 0 · keine Wellenarbeit',
          problem:
            'Die isenthalpe Drosselung (h = const.) ist thermodynamisch irreversibel und vernichtet mechanische Exergie ungenutzt.',
          mitigation:
            'Deshalb senken Doppel-Linde (Mitteldruck-Rückführung) oder das Claude-Verfahren (Expansionsturbine) den Strombedarf um bis zu 50–65 %.',
        },
        icing: {
          title: 'Vereisungsgefahr durch Rest-H₂O & CO₂',
          metric: 'H₂O < 0,1 ppm · CO₂ < 1 ppm',
          problem:
            'Wasserdampf friert ab 0 °C, CO₂ sublimiert bei -78,5 °C zu Trockeneis — beides blockiert die engen Kanäle des Plattenwärmetauschers.',
          mitigation:
            'Zwillings-Zeolith-Molsiebe (L-300) mit thermischer Regeneration sind zwingend vor dem Coldbox-Eintritt vorgeschaltet.',
        },
        claude: {
          title: 'Warum das Claude-Verfahren eine Turbine ergänzt',
          metric: '30–60 bar vs. 200 bar',
          problem:
            'Reines Linde benötigt ~200 bar Hochdruck, weil bei Raumtemperatur nur der kleine Realgas-Effekt genutzt wird.',
          mitigation:
            'Im Claude-Verfahren leistet ein Teilgasstrom Arbeit in einer Kryo-Expansionsturbine (Δh > 0), senkt den Druck auf ~40 bar und liefert Kälte für Großverflüssiger.',
        },
        argon: {
          title: 'Enge Siedepunktdifferenz zwischen Argon & O₂',
          metric: 'ΔT_Sdp (O₂ − Ar) = 2,8 K',
          problem:
            'Mit -185,8 °C (Ar) vs. -183,0 °C (O₂) liegen beide Siedepunkte so nah beieinander, dass eine einfache Kolonne nur ~95 % O₂ erreicht.',
          mitigation:
            'Erst eine hohe Trennstufenzahl mit Rohargon-Seitenkolonne liefert > 99,5 % LOX plus verwertbares Reinargon.',
        },
      },
    },
  },
  comparison: {
    title: 'Technologie-Vergleichsmatrix (Luftzerlegung)',
    subtitle:
      'Systematischer Engineering-Vergleich zwischen Einfachem Linde-Verfahren, Doppel-Linde (ASU), Claude-Verfahren mit Expansionsturbine und PSA/Membran-Anlagen.',
    badge: 'Linde · Doppel-Linde · Claude · PSA/Membran',
    filters: {
      categoryLabel: 'Kategorie',
      scenarioLabel: 'Einsatz-Szenario',
      all: 'Alle Kriterien',
      purity: 'Reinheit & Produkte',
      energy: 'Energie & Druck',
      operation: 'Betrieb & Komplexität',
      scale: 'Skala & Anwendung',
    },
    columns: {
      criterion: 'Bewertungskriterium',
      simpleLinde: 'Einfaches Linde',
      doubleLinde: 'Doppel-Linde (ASU)',
      claude: 'Claude (Turbine)',
      psaMembrane: 'PSA / Membran',
    },
    rows: {
      purity: {
        criterion: 'Produktreinheit',
        detailNote: 'Erreichbare Trennschärfe für O₂, N₂ und Ar',
      },
      energy: {
        criterion: 'Spezifischer Energiebedarf',
        detailNote: 'Strombedarf pro kg Kryoprodukt bzw. Nm³ Gas',
      },
      liquidCapability: {
        criterion: 'Flüssigprodukt-Fähigkeit',
        detailNote: 'Erzeugung speicherbarer kryogener Flüssigkeiten (LOX/LIN)',
      },
      complexity: {
        criterion: 'Komplexität & Wartung',
        detailNote: 'Apparateaufwand, Molsieb-Anforderungen & Rotationsmaschinen',
      },
      scale: {
        criterion: 'Typische Skala',
        detailNote: 'Wirtschaftlicher Leistungsbereich in der Industriepraxis',
      },
      pressureCycle: {
        criterion: 'Druckniveau & Kälteprinzip',
        detailNote: 'Verdichtungsdruck und Mechanismus der Kälteerzeugung',
      },
      startupFlex: {
        criterion: 'Anfahrzeit & Lastflexibilität',
        detailNote: 'Thermische Trägheit der Coldbox vs. modularer Taktbetrieb',
      },
    },
    scenarios: {
      balanced: {
        label: 'Ausgewogene Industrie-Luftzerlegung (O₂ + N₂)',
        takeaway:
          'Das Doppel-Linde-Verfahren (ASU) verbindet hohe Reinheit (> 99,5 % O₂ / > 99,99 % N₂) mit robuster Doppelsäulen-Rektifikation ohne empfindliche Hochgeschwindigkeits-Expander.',
      },
      'liquid-cryo': {
        label: 'Maximale Flüssigproduktion (LOX / LIN Tankwagen)',
        takeaway:
          'Für reine Großverflüssiger schlägt das Claude-Verfahren durch arbeitsleistende Turbinenexpansion die reine JT-Drosselung deutlich beim spezifischen Strombedarf.',
      },
      'large-asu': {
        label: 'Stahlwerk & Großchemie (Dauerlast 8.000 h/a)',
        takeaway:
          'Doppel-Linde / kryogene Doppelsäulen liefern bei Dauerbetrieb zuverlässig hochreinen Sauerstoff, Stickstoff und optional Argon im Multi-100-t/d-Maßstab.',
      },
      'onsite-gas': {
        label: 'Dezentrale On-Site-Gasversorgung (KMU / Klinik)',
        takeaway:
          'Wenn keine flüssige Speicherung und keine > 95 % O₂-Ultrareinheit nötig sind, bieten PSA/Membran-Skids die geringste Komplexität und Minuten-Anfahrzeit.',
      },
    },
  },
  plant3dPlaceholder: {
    badge: 'Phase 1 aktiv · 3D-Ausbau in Phase 2',
    title: '3D-Linde-Anlage & Coldbox (Vorschau Phase 2)',
    subtitle:
      'Die 2D-P&ID-, Simulator-, Thermodynamik- und Vergleichs-Module sind vollständig aktiv und synchronisiert. Der vollständige 3D-Zwilling auf der Shared-3D-Shell folgt in Phase 2.',
    phase1Note:
      'Alle Parameter aus Simulator und P&ID sind bereits über URL und LindePlantContext live mit dieser Ansicht gekoppelt.',
    telemetryTitle: 'Live synchronisierte Anlagendaten',
    upcomingTitle: 'Geplanter Funktionsumfang in Phase 2',
    upcomingItems: [
      '6 räumliche 3D-Module: Ansaugfilter, Mehrstufen-Verdichter, Zwillings-Molsieb, Coldbox mit X-Ray-Einblick auf Gegenstrom-WT & Doppelsäule, JT-Drosselventil & Kryotanks (LOX/LIN).',
      'Gekoppelte InstancedMesh-Stoffströme mit Temperatur-Farbverlauf (warm gelb/orange → kalt cyan → kryogen tiefblau/weiß).',
      'Vollbild-Game-Modus, schließbares Seitenpanel, verschiebbares/minimierbares Ventil-HUD & Pfeiltasten-Flugsteuerung über die Shared-3D-Shell.',
      'Thermografie-Modus (+120 °C Verdichter bis -196 °C Coldbox), geführte 6-Stationen-Prozesstour & 4 Betriebs-/Störfall-Presets.',
    ],
    goToPidLabel: 'Zum 2D-P&ID-Explorer',
    goToSimLabel: 'Zum On-Plant-Simulator',
  },
  plant3d: {
    title: '3D-Linde-Anlage & Coldbox (Echtzeit-Simulation)',
    subtitle:
      'Interaktives 3D-Anlagenmodell vom Ansaugfilter bis zu den Kryotanks mit X-Ray-Coldbox-Einblick, Thermografie (+120 °C bis -196 °C), 6-Stationen-Tour & Störfall-Presets.',
    badge: '6 Module · Coldbox X-Ray · JT-Strömung',
    controls: {
      modeLabel: 'Prozessmodus',
      xrayLabel: 'X-Ray-Modus',
      xrayActiveLabel: 'X-Ray aktiv',
      thermographyLabel: 'Thermografie',
      thermographyActiveLabel: 'Thermografie aktiv',
      qualityLabel: 'Grafikqualität',
      qualityHigh: 'Hoch',
      qualityEco: 'Sparsam',
      cameraPresetsLabel: 'Kamera-Ansichten',
      modulesBarLabel: 'Module direkt inspizieren (L-100 bis L-600)',
      orbitHint: 'Ziehen: Drehen · Scrollen: Zoom · Pfeiltasten: Fliegen (Shift = Schnell, Q/E = Höhe) · Klick: Inspektor',
      fullscreenEnterLabel: 'Vollbild',
      fullscreenExitLabel: 'Vollbild beenden (Esc)',
      fullscreenControlsTitle: 'Linde-Steuerung',
      fullscreenControlsCloseLabel: 'Steuerung ausblenden',
      fullscreenControlsOpenLabel: 'Steuerung',
      tourStartLabel: '6-Stationen-Prozesstour',
      tourRunningLabel: 'Prozesstour aktiv',
    },
    camera: {
      overview: 'Gesamtansicht',
      compressor: 'Verdichter & Molsieb',
      coldbox: 'Coldbox & JT-Drossel',
      cryotanks: 'Kryotanks (LOX/LIN)',
    },
    stage: {
      canvasAriaLabel: 'Interaktive 3D-Linde-Anlage mit sechs Modulen, Ventilen und kryogenen Stoffströmen',
      readyTitle: 'Interaktive 3D-Linde-Simulation aktiv',
      readyBody:
        'Steuere Hochdruck, Vorkühlung und Störfall-Presets oder klicke direkt auf Coldbox, Drosselventil und Kryotanks.',
      webglReadyBadge: 'WebGL-Renderer aktiv',
      fallbackTitle: '3D-WebGL-Vorschau im Headless-/Fallback-Modus',
      fallbackBody:
        'Alle Live-Telemetriedaten, Ventilzustände, Tour-Stationen und Störfall-Presets sind aktiv. Für die 3D-Darstellung wird WebGL benötigt.',
      disposalNote: 'Alle Three.js-Geometrien und InstancedMesh-Buffer werden beim Tab-Wechsel sauber freigegeben.',
    },
    simulation: {
      controlsAriaLabel: '3D-Linde-Simulationssteuerung',
      playLabel: 'Strömung starten',
      pauseLabel: 'Strömung pausieren',
      airLabel: 'Luftdurchsatz',
      pressureLabel: 'Hochdruck p_HP',
      precoolLabel: 'Vorkühltemperatur',
      layersLabel: 'Stoffstrom-Layer',
      streamShortLabels: {
        ambient_air: 'Ansaugluft',
        compressed_air: 'Druckluft (HP)',
        purified_air: 'Reinluft (trocken)',
        cold_hp_air: 'Kalt-HP vor JT',
        cold_return_gas: 'Kalt-Rückgas',
        lox_liquid: 'LOX (O₂) / Flüssigluft',
        lin_liquid: 'LIN (N₂)',
      },
    },
    scenarios: {
      sectionLabel: 'Betriebs- & Störfall-Presets',
      resetToOptimalLabel: 'Not-Aus zurücksetzen (Optimalbetrieb)',
      blowdownBadge: 'NOT-AUS / BLOWDOWN',
      blowdownMiniLabel: 'BLOWDOWN',
      items: {
        optimal: {
          label: 'Optimalbetrieb (Doppel-Linde)',
          meta: '200 bar · -30 °C · LOX/LIN',
          hudWarning: 'Alle Hauptventile offen — stabile Kryo-Rektifikation im grünen Fenster.',
        },
        'low-pressure': {
          label: 'Niederdruck / Geringe Ausbeute',
          meta: '60 bar · schwacher JT-Effekt',
          hudWarning:
            'Warnung (60 bar): Schwacher Joule-Thomson-Effekt senkt die Flüssigausbeute massiv und erhöht die spez. Verdichterarbeit.',
        },
        'molsieb-icing': {
          label: 'Molsieb-Durchbruch / Vereisung',
          meta: 'H₂O/CO₂-Eintrag · Coldbox blockiert',
          hudWarning:
            'Störung (Vereisung): Rest-H₂O & CO₂ blockieren Kanäle im Gegenstrom-WT — hoher Druckverlust, Fluss auf 35 % gedrosselt.',
        },
        blowdown: {
          label: 'Not-Aus / Druckentlastung',
          meta: 'Verdichter aus · Ventile Zu',
          hudWarning:
            'NOT-AUS: Verdichter abgeschaltet, 5 Hauptventile geschlossen (Rot), Abblasventil V-502 zur Druckentlastung geöffnet.',
        },
      },
    },
    tour: {
      ariaLabel: 'Geführte 6-Stationen-Linde-Prozesstour',
      stepPrefix: 'Station',
      prevLabel: 'Zurück',
      nextLabel: 'Weiter',
      autoPlayOnLabel: 'Auto-Play Ein',
      autoPlayOffLabel: 'Auto-Play Aus',
      exitLabel: 'Tour beenden',
      manualPausedHint: 'Auto-Play nach manueller Kamerabewegung pausiert.',
      stations: {
        'air-intake': {
          title: 'L-100 · Luftansaugung & HEPA-Partikelfilter',
          facts: [
            'Saugt trockene Basis-Luftzusammensetzung an: 78,1 Vol.-% N₂, 20,9 Vol.-% O₂, 0,93 Vol.-% Ar.',
            'Entfernt Staub, Ruß und Aerosole > 0,3 µm vor den Laufrädern des Mehrstufen-Verdichters.',
            'Massenbasis pro 1.000 kg trockener Luft: 755,6 kg N₂ + 231,6 kg O₂ + 12,8 kg Ar.',
          ],
        },
        compressor: {
          title: 'L-200 · Mehrstufiger Verdichter & Zwischenkühlung',
          facts: [
            'Verdichtet Umgebungsluft je nach Modus auf bis zu 200 bar (Standard) mit Zwischenkühlern.',
            'Kompressionswärme bis ca. +120 °C wird im Thermografie-Modus als heißeste Anlagensektion sichtbar.',
            'Im Doppel-Linde-Modus entlastet eine ~45 bar Mitteldruck-Stufe die gesamte Antriebsleistung.',
          ],
        },
        molsieb: {
          title: 'L-300 · Zwillings-Molsieb & Vorkühlung',
          facts: [
            'Zeolith-13X-Adsorber entfernen H₂O (< 0,1 ppm) und CO₂ (< 1 ppm) rückstandsfrei.',
            'Verhindert Eis- (< 0 °C) und Trockeneis-Blockaden (-78,5 °C) in der kalten Coldbox.',
            'Vorkühlung auf -30 °C erhöht μ_JT und steigert die Verflüssigungsausbeute pro Durchgang.',
          ],
        },
        'heat-exchanger': {
          title: 'L-400 · Isolierte Coldbox (Gegenstrom-WT & Doppelsäule)',
          facts: [
            'Perlit-isolierte Coldbox beherbergt Plattenwärmetauscher (PFHE) und Rektifikations-Doppelsäule.',
            'Kaltes Rückgas kühlt ankommendes Hochdruckgas im Gegenstrom bis nahe -172 °C vor.',
            'X-Ray-Modus öffnet die Außenhülle für den freien Blick auf Wärmetauscher und Trennböden.',
          ],
        },
        'jt-valve': {
          title: 'L-500 · Joule-Thomson-Drosselventil & Abscheider',
          facts: [
            'Isenthalpe Drosselung (h = const.) von 200 bar auf ~1,2 bar senkt die Temperatur auf ca. -194 °C.',
            'Unterhalb der Inversionskurve (T_inv ≈ +330 °C) sorgt μ_JT > 0 für reale Abkühlung.',
            'Der nachgeschaltete Abscheider trennt Flüssigphase und kaltes Rückgas.',
          ],
        },
        'rectification-tanks': {
          title: 'L-600 · Rektifikation & Vakuum-Kryotanks (LOX / LIN)',
          facts: [
            'Doppelsäule trennt nach Siedepunkten: N₂ (-195,8 °C), Ar (-185,8 °C) und O₂ (-183,0 °C).',
            'Doppelwand-Vakuumtanks lagern hochreinen Flüssigsauerstoff (LOX) und Flüssigstickstoff (LIN).',
            'Im Einfach-Linde-Modus wird ungetrennte Flüssigluft im Kryotank gepuffert.',
          ],
        },
      },
    },
    thermography: {
      legendTitle: 'Kryo-Thermografie-Skala',
      coldLabel: '-196 °C (LIN/LOX)',
      midLabel: '-30 °C (Vorkühlung)',
      hotLabel: '+120 °C (Verdichter)',
      compressorReadoutLabel: 'Verdichter',
      coldboxReadoutLabel: 'Coldbox / Kryo',
    },
    hud: {
      panelTitle: 'Linde-Status & Ventile',
      dragHandleLabel: 'HUD verschieben',
      minimizeLabel: 'HUD minimieren',
      expandLabel: 'HUD erweitern',
      closeLabel: 'HUD schließen',
      reopenLabel: 'Status & Ventile',
      valvesLabel: 'Ventile',
      openShort: 'Offen',
      throttledShort: 'Gedrosselt',
      closedShort: 'Zu',
      airLabel: 'Luftdurchsatz',
      jtLabel: 'Druck & JT-ΔT',
      yieldLabel: 'Flüssigausbeute',
      productsLabel: 'LOX / LIN Output',
      powerLabel: 'Strombedarf',
    },
    inspector: {
      selectedBadge: '3D-Inspektion',
      closeLabel: 'Inspektor schließen',
      operatingRangeLabel: 'Temperatur- & Druckfenster',
      functionLabel: 'Funktion in der 3D-Anlage',
      materialsLabel: 'Apparate & Werkstoffe',
      coldboxInsideNote: 'Coldbox-Kern (im X-Ray-Modus transparent)',
    },
    valves: {
      sectionTitle: 'Zugeordnete Prozessventile',
      statusLabel: 'Ventilzustand',
      actuatorLabel: 'Antrieb / Bauart',
      streamLabel: 'Zugehöriger Stoffstrom',
      flowRateLabel: 'Aktueller Durchfluss',
      states: {
        open: 'Offen',
        throttled: 'Gedrosselt',
        closed: 'Geschlossen',
      },
      actuators: {
        control: 'Pneumatisches Regelventil (Kryo-/HP-Antrieb)',
        handwheel: 'Manuelles Absperr-Handrad',
        lockhopper: 'Federbelastetes Sicherheits-Abblasventil (Blowdown)',
      },
      items: {
        'v-101-intake': {
          name: 'Rohluft-Ansaugklappe',
          role: 'Regelt Ansaugmassenstrom hinter Partikelfilter L-100; bei Blowdown vollständig geschlossen.',
        },
        'v-201-hp': {
          name: 'Hochdruck-Verdichterschieber',
          role: 'Sichert 50–250 bar Hochdruckstrecke nach L-200 gegen Rückströmung ab.',
        },
        'v-301-molsieb': {
          name: 'Molsieb-Umschaltarmatur',
          role: 'Leitet getrocknete, CO₂-freie Prozessluft in den Gegenstrom-WT; bei Vereisung gedrosselt.',
        },
        'v-501-jt': {
          name: 'Joule-Thomson-Drosselventil',
          role: 'Isenthalpes Kryo-Nadelventil (h = const.) für die Entspannung 200 → 1 bar.',
        },
        'v-502-blowdown': {
          name: 'Not-Aus-Abblasventil (Blowdown)',
          role: 'Im Regelbetrieb geschlossen; öffnet bei Not-Aus zur sicheren Hochdruck-Entlastung.',
        },
        'v-601-cryo': {
          name: 'Kryo-Tank-Abfüllventil (LOX/LIN)',
          role: 'Steuert die Entnahme verflüssigter Kryoprodukte in die vakuumisolierten Lagertanks.',
        },
      },
    },
    summary: {
      title: 'Live synchronisierte 3D-Linde-Kennzahlen',
      modeLabel: 'Prozessmodus',
      airThroughputLabel: 'Luftdurchsatz',
      liquidYieldLabel: 'Flüssigausbeute',
      cryoProductsLabel: 'LOX / LIN Produktion',
      modulesLabel: 'Geschätzte Anlagenmodule',
      footerLabel: 'Single Source of Truth',
      footerNote:
        'Alle 3D-Ströme, Ventilstellungen, Thermografie-Werte und Bilanzanzeigen stammen direkt aus lindePhysics.ts und LindePlantContext.',
    },
  },
  modes: {
    'simple-linde': 'Einfaches Linde-Verfahren',
    'double-linde': 'Doppel-Linde mit Rektifikation',
  },
};
