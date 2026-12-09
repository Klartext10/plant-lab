import type { ThermoMatrixBriefingTranslations } from '../types';

export const thermoMatrixBriefingDe: ThermoMatrixBriefingTranslations = {
  thermo: {
    title: 'Thermodynamik- & Reaktions-Explorer',
    subtitle:
      'Exakte NIST-Shomate- und JANAF-Graphit-Thermodynamik von 350 °C bis 850 °C: Reaktionsenthalpien, ΔG°(T)-Kreuzungspunkte, Gleichgewichtslage und Kinetik vs. Coking-Risiko.',
    controls: {
      modeLabel: 'Reaktionsansicht',
      modeOverall: 'Gesamtreaktion',
      modeSubreactions: 'Teilreaktionen',
      plotModeLabel: 'Diagramm-Modus',
      plotFate: 'Kohlenstoff-Gleichgewicht',
      plotGibbs: 'ΔG°(T) Kreuzungskurven',
      pressureLabel: 'Reaktordruck',
      pressure1Bar: '1 bar',
      pressure5Bar: '5 bar',
      equilibriumModeLabel: 'Gleichgewichtsmodell',
      eqBoschSelective: 'Bosch selektiv (ohne CH₄)',
      eqFullCho: 'Vollständiges C-H-O (inkl. CH₄)',
      eqSBosch: '2-stufig s-Bosch (RWGS 800 °C + CFR)',
      tempLabel: 'Reaktionstemperatur',
      jump400Label: '400 °C (Sabatier-Regime)',
      jump580Label: '580 °C (Bosch-Fenster)',
      jump760Label: '760 °C (RWGS-Regime)',
    },
    equations: {
      overallTitle: 'Bosch-Gesamtreaktion',
      overallGasLabel: 'Mit gasförmigem H₂O(g)',
      overallLiquidLabel: 'Mit kondensiertem H₂O(l)',
      overallGasEq: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
      overallLiquidEq: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(l)',
      overallNote:
        'Exotherm (ΔH°₂₉₈ = -90,1 kJ/mol bzw. -178,2 kJ/mol bei Wasserkondensation). Satz von Hess: ΔH°(RWGS) + ΔH°(CO-Hydrierung) = ΔH°(Bosch).',
      subReactionsTitle: 'Teilreaktionen & Konkurrenzpfade',
      hessCheckLabel: 'Hess-Konsistenzprüfung',
      hessCheckNote: 'RWGS (+41,2) + CO-Hydrierung (-131,3) = -90,1 kJ/mol (identisch zu 2 × RWGS + Boudouard).',
      reactions: {
        boschGas: {
          name: 'Bosch-Gesamtreaktion',
          equation: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -90,1 kJ/mol',
          tag: 'Gesamt',
          note: 'ΔG°(T) wird oberhalb ~631 °C (1 bar) positiv; benötigt Kinetik-Kompromiss im Fenster 500–700 °C.',
        },
        rwgs: {
          name: 'Reverse Water-Gas Shift (RWGS)',
          equation: 'CO₂(g) + H₂(g) ⇌ CO(g) + H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = +41,2 kJ/mol',
          tag: 'Endotherm · Stufe 1',
          note: 'Dominiert ab >700 °C (ΔG° = 0 bei ~823 °C); liefert CO ohne Verkokung für Stufe 2 des s-Bosch.',
        },
        coHyd: {
          name: 'CO-Hydrierung / CO-Reduktion',
          equation: 'CO(g) + H₂(g) ⇌ C(s) + H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -131,3 kJ/mol',
          tag: 'Exotherm · Stufe 2',
          note: 'Treibende Kohlenstoffbildungs-Reaktion im s-Bosch-CFR (~550 °C); Kreuzung bei ~674 °C.',
        },
        boudouard: {
          name: 'Boudouard-Gleichgewicht',
          equation: '2 CO(g) ⇌ C(s) + CO₂(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -172,5 kJ/mol',
          tag: 'Exotherm · C-Grenze',
          note: 'Thermodynamische Grenze der Kohlenstoff-Abscheidung (ΔG° = 0 bei ~701 °C, 1 bar).',
        },
        sabatier: {
          name: 'Sabatier-Nebenreaktion (Methanisierung)',
          equation: 'CO₂(g) + 4 H₂(g) ⇌ CH₄(g) + 2 H₂O(g)',
          enthalpyLabel: 'ΔH°₂₉₈ = -165,0 kJ/mol',
          tag: 'Konkurrenz < 550 °C',
          note: 'Im freien C-H-O-Gleichgewicht unter ~589 °C bevorzugt; wird durch Fe/Co-Katalysatoren und s-Bosch unterdrückt.',
        },
      },
    },
    chart: {
      fateTitle: 'Gleichgewichts-Kohlenstoffverteilung (350–850 °C)',
      gibbsTitle: 'Freie Standard-Reaktionsenthalpie ΔG°(T) (1 bar)',
      xAxisLabel: 'Temperatur (°C)',
      yAxisPctLabel: 'C-Anteil (%)',
      yAxisGibbsLabel: 'ΔG°(T) (kJ/mol)',
      kineticsStripTitle: 'Kinetik vs. Coking-Risiko (Fe/Co/Ni-Katalysator)',
      cSolidSeries: 'Fester Kohlenstoff C(s)',
      ch4Series: 'Methan CH₄ (Sabatier)',
      coSeries: 'Kohlenmonoxid CO (RWGS)',
      kineticsSeries: 'Reaktionskinetik',
      cokingRiskSeries: 'Coking-Risiko (Katalysator-Einkapselung)',
      zeroLineLabel: 'ΔG° = 0',
      optimalWindowLabel: 'Bosch-Fenster (500–700 °C)',
      sabatierZoneLabel: 'Sabatier / Kinetik-Limit',
      rwgsZoneLabel: 'RWGS / Vergasung',
      crossoverLabel: 'Kreuzungspunkt',
    },
    regimes: {
      'sabatier-kinetic-limit': {
        badge: 'Sabatier-Konkurrenz & Kinetik-Limit (< 490 °C)',
        summary:
          'Thermodynamisch sind hohe C(s)-Ausbeuten möglich, aber Fe/Co-Kinetik ist träge und die Sabatier-Methanisierung (CH₄) konkurriert stark.',
      },
      'bosch-window': {
        badge: 'Optimales Bosch-Betriebsfenster (500–700 °C)',
        summary:
          'Ausreichende Reaktionsgeschwindigkeit bei aktiver Kohlenstoff-Abscheidung; gleichzeitig steigt das Verkokungs-/Coking-Risiko auf dem Katalysator.',
      },
      'rwgs-gasification': {
        badge: 'RWGS-Dominanz / keine C(s)-Abscheidung (> 700 °C)',
        summary:
          'Oberhalb der Boudouard-Grenze dominiert die endotherme RWGS-Reaktion (CO-Bildung); ideal als verkockungsfreie Stufe 1 im s-Bosch-Konzept.',
      },
    },
    catalysts: {
      title: 'Katalysatorsysteme & Selektivitätssteuerung',
      sBoschAdvantageTitle: 'Warum zweistufiges s-Bosch? (NASA- & Industrie-Adaption)',
      sBoschAdvantageBody:
        'Durch Abtrennung der RWGS-Stufe (800 °C) und Zwischenkondensation von H₂O (35 °C) verschiebt sich das Gleichgewicht in Stufe 2 (550 °C) massiv zugunsten von C(s) bei deutlich geringerem Kreisgasstrom.',
      items: {
        fe: {
          symbol: 'Fe',
          name: 'Eisen (Fe / Fe₃C)',
          role: 'Industrieller Standard; begünstigt Boudouard & CO-Hydrierung gegenüber CH₄, kostengünstig als Wechselkartusche.',
          limitation: 'Neigt zu Fe₃C-Karbidbildung, Filament-Coking und Metal Dusting.',
        },
        ni: {
          symbol: 'Ni',
          name: 'Nickel (Ni)',
          role: 'Sehr hohe Aktivität für C-H- und C-O-Spaltung sowie RWGS bereits ab 450 °C.',
          limitation: 'Starke Selektivität zu unerwünschtem CH₄ unter 550 °C; extrem S-empfindlich.',
        },
        co: {
          symbol: 'Co',
          name: 'Kobalt (Co)',
          role: 'Hohe Aktivität in der CO-Hydrierung bei mittleren Temperaturen (500–600 °C).',
          limitation: 'Höhere Materialkosten; ähnlich empfindlich gegenüber H₂S und Coking.',
        },
        ru: {
          symbol: 'Ru',
          name: 'Ruthenium (Ru)',
          role: 'Hochaktiver Promotor (z. B. in NASA-s-Bosch-RWGS-Stufen) für schnelle Kinetik.',
          limitation: 'Edelmetallkosten begrenzen Einsatz auf katalytische Promotoren in Stufe 1.',
        },
      },
    },
    readouts: {
      tempLabel: 'Temperatur',
      dGLabel: 'ΔG°(T) Bosch',
      dHLabel: 'ΔH°(T) Bosch',
      logKpLabel: 'log₁₀(Kp)',
      cYieldLabel: 'C(s)-Ausbeute',
      ch4Label: 'CH₄-Anteil',
      coLabel: 'CO-Anteil',
      kineticsLabel: 'Kinetik-Index',
      cokingLabel: 'Coking-Risiko',
    },
  },
  comparison: {
    title: 'Interaktive Technologie-Vergleichsmatrix',
    subtitle:
      'Technisch-ökonomischer Vergleich: On-Plant Bosch-Konversion vs. klassisches CCS (Pipeline & geologische Speicherung) vs. Sabatier-Methanisierung (CO₂ → CH₄).',
    filters: {
      categoryLabel: 'Kriterium filtern',
      all: 'Alle Kriterien',
      permanence: 'Permanenz & Infrastruktur',
      energy: 'Energie & Wasser',
      process: 'Katalyse & Integration',
      economics: 'Wertschöpfung & TRL',
      scenarioLabel: 'Entscheidungs-Szenario',
    },
    scenarios: {
      balanced: {
        label: 'Ausgewogene Gesamtbewertung',
        takeaway:
          'Bosch verbindet dauerhafte CO₂-Bindung mit pipeline-unabhängigem On-Plant-Betrieb — vorausgesetzt Strom < ~185 g CO₂e/kWh und Coking-Management sind gelöst.',
      },
      'no-pipeline': {
        label: 'Werk ohne CO₂-Pipeline',
        takeaway:
          'Ohne Anbindung an eine CO₂-Pipeline scheidet klassisches CCS aus; Bosch fixiert CO₂ lokal zu lager- und transportfähigem Feststoff.',
      },
      'surplus-power': {
        label: 'Überschuss-Grünstrom (PPA)',
        takeaway:
          'Gegenüber Sabatier halbiert Bosch den H₂-Bedarf (91,6 vs. 183,2 kg/t CO₂) und vermeidet die spätere Re-Emission von CO₂.',
      },
      'permanent-sink': {
        label: 'Maximale Senken-Permanenz',
        takeaway:
          'Dauerhafte Feststoff-Deponierung (Bosch) und geologische Speicherung (CCS) sichern >1.000 Jahre Bindung; CH₄ bleibt ein kurzfristiger Kreislauf.',
      },
    },
    columns: {
      criterion: 'Bewertungskriterium',
      bosch: 'On-Plant Bosch (C(s))',
      ccs: 'Klassisches CCS (Pipeline)',
      sabatier: 'Sabatier (CO₂ → CH₄)',
      notesLabel: 'Engineering-Einordnung',
    },
    rows: {
      'storage-permanence': {
        category: 'permanence',
        criterion: 'Speicherpermanenz & Leckagerisiko',
        bosch: '>1.000 Jahre · fester Kohlenstoff C(s)',
        ccs: '>1.000 Jahre · geologisch (mit MMV)',
        sabatier: '< 1 Jahr · Re-Emission bei Verbrennung',
        detailNote: 'Fester Kohlenstoff benötigt weder Druckkavernen noch geologische Langzeitüberwachung.',
      },
      'pipeline-dependency': {
        category: 'permanence',
        criterion: 'Pipeline- & Transportabhängigkeit',
        bosch: 'Keine CO₂-Pipeline nötig (On-Plant)',
        ccs: 'Zwingend 110-bar-CO₂-Pipeline / Hub',
        sabatier: 'Vorhandenes Erdgasnetz nutzbar',
        detailNote: 'Entscheidend für Binnenland-Standorte (Zement, KMU, Biogas) ohne Pipeline-Anschluss.',
      },
      'h2-electricity-demand': {
        category: 'energy',
        criterion: 'H₂- & elektrischer Strombedarf',
        bosch: '91,6 kg H₂/t · ~5,2–5,4 MWh/t CO₂',
        ccs: '0 kg H₂/t · ~0,25–0,45 MWh/t CO₂',
        sabatier: '183,2 kg H₂/t · ~9,6–10,5 MWh/t CO₂',
        detailNote: 'Bosch-Wirtschaftlichkeit hängt stark an günstigem Grünstrom unter ~185 g CO₂e/kWh.',
      },
      'water-balance': {
        category: 'energy',
        criterion: 'Standort-Wasserbilanz',
        bosch: 'Geschlossener Kreislauf (~95 % H₂O zurück)',
        ccs: 'Netto-Kühlwasserverlust (~0,8–1,5 m³/t)',
        sabatier: '50 % H₂O-Rücklauf (Netto-Verbraucher)',
        detailNote: 'Bosch-Kondensation deckt fast den gesamten Speisewasserbedarf der PEM-Elektrolyse.',
      },
      'catalyst-process-challenges': {
        category: 'process',
        criterion: 'Katalysator- & Prozessherausforderungen',
        bosch: 'Coking / Fe₃C-Dusting · S < 1 ppmv',
        ccs: 'Amin-Degradation & Korrosion (TRL hoch)',
        sabatier: 'Exotherm-Hotspots · S < 0,1 ppmv',
        detailNote: 'Coking erfordert Wirbelschicht, Wechselkartuschen und s-Bosch-Prozessführung.',
      },
      'thermal-integration': {
        category: 'process',
        criterion: 'Thermische Standort-Integration',
        bosch: '-90,1 / -178,2 kJ/mol speist Capture-WT',
        ccs: 'Reiner Wärmebedarf (~3,5 GJ_th/t)',
        sabatier: '-165,0 kJ/mol Prozessdampf-Export',
        detailNote: 'Exotherme Abwärme reduziert den externen Dampfbedarf der CO₂-Wäsche erheblich.',
      },
      'product-valorization': {
        category: 'economics',
        criterion: 'Produktwert & Verwertung',
        bosch: '272,9 kg C(s)/t (50–3.800 €/t C)',
        ccs: 'Reine Kostenstelle (60–130 €/t CO₂)',
        sabatier: '364,5 kg CH₄/t (E-Gas-Erlös)',
        detailNote: 'Höherwertiger Kohlenstoff (Carbon Black / Graphit) erfordert explizite Fe-Nachreinigung.',
      },
      'trl-modularity': {
        category: 'economics',
        criterion: 'Technologiereife (TRL) & Modularität',
        bosch: 'TRL 4–6 · hochmodular (40-ft-Container)',
        ccs: 'TRL 8–9 · großskalig, lange Genehmigung',
        sabatier: 'TRL 7–8 · MW-Pilotanlagen etabliert',
        detailNote: 'NASA-s-Bosch-Erbe wird aktuell für industrielle Punktquellen hochskaliert.',
      },
    },
  },
  briefing: {
    title: 'Konzept-Briefing & Engineering-Ehrlichkeit',
    subtitle:
      'Zielgruppenspezifische Einordnung für Werkleiter, Verfahrensingenieure und Investoren — ohne Greenwashing und ohne erfundene Zertifikate.',
    disclaimerTitle: 'Offenlegung: Technisches Referenzkonzept (CARBOLITH)',
    disclaimerBody:
      'CARBOLITH ist ein neutrales technisches Referenzkonzept ohne Markenbezug zu Industriekonzernen. Es verwendet weder erfundene Kundenlogos noch fiktive Zertifikate; alle Auslegungs-, Container- und Kostenwerte dienen der transparenten Ingenieursanalyse.',
    audiences: {
      operators: {
        tabLabel: 'Werkleiter & Industrie',
        headline: 'On-Plant-Dekarbonisierung ohne CO₂-Pipeline',
        summary:
          'Für Zement-, Stahl-, Biogas- und KMU-Standorte verwandelt CARBOLITH Punktquellen-CO₂ direkt auf dem Werksgelände in kompakten, transportfähigen Feststoff.',
        points: [
          'Kein Warten auf nationale CO₂-Pipeline-Netze — Abscheidung und Konversion erfolgen modular am Abgaskamin.',
          'Geringer Frischwasserbedarf durch ~95 % Rückführung des im Bosch-Reaktor gebildeten Reaktionswassers.',
          'Platzbedarf planbar im 40-ft-ISO-Containerraster (~45 m² pro Einheit inkl. Servicekorridor).',
          'Wärmerückkopplung aus Reaktor & Kondensator senkt den Dampfbedarf einer vorgeschalteten Aminwäsche deutlich.',
        ],
      },
      engineers: {
        tabLabel: 'Verfahrens- & Chemieingenieure',
        headline: 'Thermodynamische Grenzen, Kinetik & s-Bosch-Lösung',
        summary:
          'Die Bosch-Reaktion erfordert einen präzisen Kompromiss zwischen Gleichgewicht (< ~631 °C bei 1 bar), Kinetik (> ~500 °C) und Katalysator-Coking.',
        points: [
          'Zweistufiges s-Bosch (RWGS bei 800 °C → H₂O-Knockout bei 35 °C → CFR bei 550 °C) reduziert das Kreisgasverhältnis von ~10:1 auf ~2,5:1.',
          'Katalysator-Einkapselung durch wachsenden Kohlenstoff wird über Wirbelschicht oder austauschbare Fe-Kartuschen adressiert.',
          'Abgas-Polishing bis < 0,1–1 ppmv Gesamtschwefel und < 10 ppmv O₂ schützt Fe/Ni/Ru-Kontakte vor irreversibler Vergiftung.',
          'Hochtemperaturzonen erfordern Metal-Dusting-beständige Legierungen (Inconel 600/625, Alloy 800H).',
        ],
      },
      investors: {
        tabLabel: 'Investoren & Wissenschaft',
        headline: 'Ehrliche Energiebilanz & realistische Wertschöpfung',
        summary:
          'Die Konversion zu festem Kohlenstoff ist kein Perpetuum mobile: Der Strombedarf für grünen H₂ entscheidet über Klimawirkung und Wirtschaftlichkeit.',
        points: [
          'Stöchiometrisch und elektrochemisch werden ~4,6–5,0 MWh Strom für Elektrolyse (plus Capture/BoP ~5,2–5,4 MWh/t CO₂) benötigt.',
          'Unterhalb von ~185 g CO₂e/kWh wird das System zur Netto-Senke; bei deutschem Durchschnittsnetzstrom (352 g) wäre es ein Netto-Emittent.',
          'Dauerhafte C(s)-Speicherung oder Beton-/Asphalt-Zuschlag (50–150 €/t C) ist direkt machbar.',
          'Batteriegraphit- oder Carbon-Black-Erlöse erfordern zwingend eine zusätzliche Säure-/Hochtemperatur-Nachreinigung des Fe-Abriebs.',
        ],
      },
    },
    honestySectionTitle: 'Wissenschaftliche Ehrlichkeit: Vier zentrale Engineering-Herausforderungen',
    honestyCards: {
      coking: {
        title: 'Katalysator-Deaktivierung (Coking)',
        metric: '1–5 wt% Fe-Abrieb im Roh-C(s)',
        problem:
          'Abgeschiedener Kohlenstoff wächst als Filamente oder Graphitschichten direkt auf dem aktiven Eisen-/Nickel-Katalysator und kapselt diesen ein.',
        mitigation:
          'Wirbelschicht-Reaktoren, wechselbare Fe-Kartuschen und zweistufige s-Bosch-Führung trennen Gasaktivierung und Feststoffabscheidung.',
      },
      electricity: {
        title: 'Hoher grüner Strombedarf',
        metric: '~5,2–5,4 MWh_el/t CO₂ · Break-Even ~185 g/kWh',
        problem:
          '91,6 kg H₂/t CO₂ erfordern bei 50–55 kWh/kg H₂ rund 4,6–5,0 MWh Elektrolyse-Strom; Netzstrom mit >185 g CO₂e/kWh kehrt die CO₂-Bilanz um.',
        mitigation:
          'Betrieb primär mit Wind-/PV-Überschussstrom (PPA < 50 €/MWh) oder direkter erneuerbarer Kopplung.',
      },
      purity: {
        title: 'Strikte Abgas- & Gasreinheit',
        metric: 'S < 0,1–1 ppmv · O₂ < 10 ppmv',
        problem:
          'Industrielle Rauchgase enthalten SO₂, H₂S, Staub und Rest-Sauerstoff, die Katalysatoren vergiften oder im Reaktor Sicherheitsrisiken auslösen.',
        mitigation:
          'Mehrstufige Vorbehandlung (U-100) mit Keramikfilter, Wäscher, ZnO-/Aktivkohle-Schutzbett und DeOxo-Stufe.',
      },
      carbonQuality: {
        title: 'Kohlenstoff-Reinheit & Vermarktung',
        metric: '50–150 €/t (roh) vs. >1.000 €/t (gereinigt)',
        problem:
          'Unbehandelter Bosch-Kohlenstoff ist ein Gemisch aus amorphem Kohlenstoff, Nanofilamenten und Katalysatorrückständen.',
        mitigation:
          'Konservative Kalkulation über Deponie/Baustoff-Zuschlag; hochpreisige Märkte (Carbon Black, Anodengraphit) separat mit Reinigung bilanzieren.',
      },
    },
    referenceModelTitle: 'Transparente Modellgrenzen des Referenzkonzepts',
    referenceModelPoints: [
      'Container-Auslegung basiert auf normierten 40-ft-ISO-Modulen (2,2 MW PEM/Unit, 45 m² Aufstellfläche inkl. Servicegang).',
      'Thermodynamische Kurven stammen direkt aus NIST-Shomate-Polynomen und JANAF-Graphitdaten ohne geschönte Fudge-Faktoren.',
      'Keine versteckten Förderannahmen: EU-ETS-Gutschriften greifen im Rechner ausschließlich bei positiver Netto-CO₂-Vermeidung.',
    ],
  },
};
