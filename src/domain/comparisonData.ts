import type { ComparisonCriterion, ComparisonScenario } from './types';

export const COMPARISON_CRITERIA: readonly ComparisonCriterion[] = [
  {
    id: 'storage-permanence',
    category: 'permanence',
    titleDe: 'CO₂-Speicherpermanenz & Leckagerisiko',
    titleEn: 'CO₂ Storage Permanence & Leakage Risk',
    highlightedInScenarios: ['permanent-sink', 'balanced'],
    bosch: {
      headlineDe: '>1.000 Jahre (fester Kohlenstoff C(s))',
      headlineEn: '>1,000 years (solid carbon C(s))',
      detailDe:
        'Chemisch inerter Feststoff; keine Gasdruck-Kavernen, kein geologisches Leckagerisiko, extrem geringes Speichervolumen.',
      detailEn:
        'Chemically inert solid; zero pressurized gas reservoirs, zero geological leakage risk, ultra-compact storage volume.',
      rating: 'advantage',
    },
    ccs: {
      headlineDe: '>1.000 Jahre (geologische Formation)',
      headlineEn: '>1,000 years (geological storage)',
      detailDe:
        'Dauerhaft in tiefen salinen Aquiferen oder erschöpften Gasfeldern mit langfristigem Monitoring (MMV).',
      detailEn:
        'Permanent in deep saline aquifers or depleted reservoirs requiring long-term measurement, monitoring, and verification (MMV).',
      rating: 'advantage',
    },
    sabatier: {
      headlineDe: '< 1 Jahr (zyklische Re-Emission bei Verbrennung)',
      headlineEn: '< 1 year (re-emitted upon combustion)',
      detailDe:
        'Synthetisches CH₄ substituiert fossiles Erdgas, setzt das CO₂ bei thermischer Nutzung jedoch wieder in die Atmosphäre frei.',
      detailEn:
        'Synthetic CH₄ displaces fossil gas, but releases CO₂ back to the atmosphere upon combustion.',
      rating: 'constraint',
    },
  },
  {
    id: 'pipeline-dependency',
    category: 'permanence',
    titleDe: 'Transport- & Pipeline-Abhängigkeit',
    titleEn: 'Transport & Pipeline Dependency',
    highlightedInScenarios: ['no-pipeline', 'balanced'],
    bosch: {
      headlineDe: 'Keine CO₂-Pipeline erforderlich',
      headlineEn: 'Zero CO₂ pipeline required',
      detailDe:
        'Direkte On-Plant-Konversion am Emissionsstandort; fester Kohlenstoff ist per Big-Bag, Silo oder Bahn/LKW transportierbar.',
      detailEn:
        'Direct on-plant conversion at the point source; solid carbon ships via standard bulk silos, rail, or trucks.',
      rating: 'advantage',
    },
    ccs: {
      headlineDe: 'Abhängig von 110-bar-CO₂-Pipeline / Hub',
      headlineEn: 'Requires 110-bar CO₂ pipeline / storage hub',
      detailDe:
        'Binnenland-Werke ohne Anschluss an CO₂-Trunklines oder Schiffsterminals sind wirtschaftlich und genehmigungsseitig blockiert.',
      detailEn:
        'Inland industrial plants without CO₂ trunkline or terminal access face prohibitive transport and permitting hurdles.',
      rating: 'constraint',
    },
    sabatier: {
      headlineDe: 'Bestehendes Erdgasnetz / Speicher nutzbar',
      headlineEn: 'Uses existing natural gas grid / storage',
      detailDe:
        'Einspeisung in vorhandene Gasnetze möglich, erfordert jedoch Netzverträglichkeit und ggf. Gasdruckregelung.',
      detailEn:
        'Compatible with existing gas distribution grids, though subject to local injection capacity and gas quality specs.',
      rating: 'neutral',
    },
  },
  {
    id: 'h2-electricity-demand',
    category: 'energy',
    titleDe: 'H₂- & elektrischer Energiebedarf',
    titleEn: 'H₂ & Electrical Energy Demand',
    highlightedInScenarios: ['surplus-power', 'balanced'],
    bosch: {
      headlineDe: '91,6 kg H₂/t CO₂ · ~5,2–5,4 MWh/t CO₂',
      headlineEn: '91.6 kg H₂/t CO₂ · ~5.2–5.4 MWh/t CO₂',
      detailDe:
        'Halbierter H₂-Bedarf gegenüber Sabatier, aber hoher Strombedarf (~4,6–5,0 MWh für H₂); Netto-Senke nur bei < ~185 g CO₂e/kWh.',
      detailEn:
        'Half the H₂ demand of Sabatier, yet electricity-intensive (~4.6–5.0 MWh for H₂); net-negative only below ~185 g CO₂e/kWh.',
      rating: 'constraint',
    },
    ccs: {
      headlineDe: '0 kg H₂/t CO₂ · ~0,25–0,45 MWh_el/t CO₂',
      headlineEn: '0 kg H₂/t CO₂ · ~0.25–0.45 MWh_el/t CO₂',
      detailDe:
        'Mit Abstand geringster Strombedarf für Kompression & Pumpen (zuzüglich Dampfbedarf für Amin-Regeneration).',
      detailEn:
        'Lowest electrical demand for compression and auxiliaries (plus thermal reboiler steam for amine capture).',
      rating: 'advantage',
    },
    sabatier: {
      headlineDe: '183,2 kg H₂/t CO₂ · ~9,6–10,5 MWh/t CO₂',
      headlineEn: '183.2 kg H₂/t CO₂ · ~9.6–10.5 MWh/t CO₂',
      detailDe:
        'Doppelter Wasserstoffbedarf (4 mol H₂ pro mol CO₂); sehr hohe Elektrolyseur-Kapazität nötig.',
      detailEn:
        'Doubled hydrogen stoichiometry (4 mol H₂ per mol CO₂); requires roughly 2× electrolyzer capacity.',
      rating: 'constraint',
    },
  },
  {
    id: 'water-balance',
    category: 'energy',
    titleDe: 'Standort-Wasserbilanz',
    titleEn: 'On-Site Water Balance',
    highlightedInScenarios: ['surplus-power', 'no-pipeline'],
    bosch: {
      headlineDe: 'Geschlossener Kreislauf (~95 % H₂O-Rücklauf)',
      headlineEn: 'Closed loop (~95% H₂O recovery)',
      detailDe:
        'Reaktionswasser (818,7 kg H₂O/t CO₂) wird kondensiert, poliert und speist direkt die Elektrolyse — ideal für trockene Standorte.',
      detailEn:
        'Reaction steam (818.7 kg H₂O/t CO₂) condenses, polishes, and feeds the electrolyzer — minimal net freshwater draw.',
      rating: 'advantage',
    },
    ccs: {
      headlineDe: 'Netto-Kühlwasserverlust (~0,8–1,5 m³/t CO₂)',
      headlineEn: 'Net cooling-water loss (~0.8–1.5 m³/t CO₂)',
      detailDe:
        'Verdunstungskühlung für Amin-Wäscher, Rauchgaskühlung und CO₂-Kompression verursacht dauerhaften Frischwasserverbrauch.',
      detailEn:
        'Evaporative cooling for amine scrubbers, flue gas quenching, and multistage compression consumes freshwater.',
      rating: 'constraint',
    },
    sabatier: {
      headlineDe: '50 % H₂O-Rückgewinnung (Netto-Verbraucher)',
      headlineEn: '50% H₂O return (net water consumer)',
      detailDe:
        'Pro 1 mol CH₄ werden 4 mol H₂ aus Elektrolyse benötigt, aber nur 2 mol H₂O zurückgewonnen — 50 % Frischwasser-Makeup.',
      detailEn:
        'Requires 4 mol H₂ from electrolysis while recovering only 2 mol H₂O, leaving a 50% freshwater makeup requirement.',
      rating: 'neutral',
    },
  },
  {
    id: 'catalyst-process-challenges',
    category: 'process',
    titleDe: 'Katalysator- & Reaktorherausforderungen',
    titleEn: 'Catalyst & Reactor Challenges',
    highlightedInScenarios: ['balanced', 'permanent-sink'],
    bosch: {
      headlineDe: 'Coking / Fe₃C-Metal-Dusting & S < 1 ppmv',
      headlineEn: 'Coking / Fe₃C metal dusting & S < 1 ppmv',
      detailDe:
        'Kohlenstoff kapselt Katalysatoren ein; erfordert Wirbelschicht, Wechselkartuschen, s-Bosch und hochlegierte Werkstoffe (Alloy 800H).',
      detailEn:
        'Deposited carbon encapsulates catalysts; requires fluidized bed, replaceable cartridges, s-Bosch, and Alloy 800H internals.',
      rating: 'constraint',
    },
    ccs: {
      headlineDe: 'Lösungsmittel-Degradation & Korrosion',
      headlineEn: 'Solvent degradation & corrosion',
      detailDe:
        'Thermische/oxidative Amin-Alterung, Aerosolemissionen und Säuregas-Entschwefelung vor der Wäsche sind industriell beherrscht.',
      detailEn:
        'Thermal/oxidative amine degradation and mist control require polishing, though industrially mature.',
      rating: 'neutral',
    },
    sabatier: {
      headlineDe: 'Exotherme Hotspots & S < 0,1 ppmv',
      headlineEn: 'Exothermic hotspots & S < 0.1 ppmv',
      detailDe:
        'Starke Wärmefreisetzung (-165,0 kJ/mol) erfordert gekühlte Reaktoren gegen Ni-Sinterung und strikte Entschwefelung.',
      detailEn:
        'Strong exotherm (-165.0 kJ/mol) needs multi-tubular/cooled reactors to prevent Ni sintering and strict desulfurization.',
      rating: 'neutral',
    },
  },
  {
    id: 'thermal-integration',
    category: 'process',
    titleDe: 'Thermische On-Plant-Integration',
    titleEn: 'Thermal On-Plant Integration',
    highlightedInScenarios: ['no-pipeline', 'balanced'],
    bosch: {
      headlineDe: '-90,1 / -178,2 kJ/mol speist Capture-WT',
      headlineEn: '-90.1 / -178.2 kJ/mol feeds capture HX',
      detailDe:
        'Abwärme aus Reaktor (550 °C) & Kondensation deckt ~35–100 % des Wärmebedarfs der vorgelagerten CO₂-Desorption.',
      detailEn:
        'Reactor off-heat (550 °C) and steam condensation cover ~35–100% of upstream CO₂ capture reboiler duty.',
      rating: 'advantage',
    },
    ccs: {
      headlineDe: 'Reiner Wärmesenken-Prozess (~3,5 GJ_th/t)',
      headlineEn: 'Pure thermal sink (~3.5 GJ_th/t CO₂)',
      detailDe:
        'Keine exotherme Konversion; benötigte Niederdruck-Dampfwärme muss aus Werkabwärme oder Zusatzkessel stammen.',
      detailEn:
        'No exothermic synthesis heat; amine regeneration relies entirely on plant waste heat or auxiliary steam boilers.',
      rating: 'constraint',
    },
    sabatier: {
      headlineDe: '-165,0 kJ/mol Hochtemperatur-Dampfexport',
      headlineEn: '-165.0 kJ/mol high-grade steam export',
      detailDe:
        'Stark exotherme Methanisierung liefert nutzbaren Prozessdampf (>250 °C) für Desorption oder Fernwärme.',
      detailEn:
        'Strongly exothermic methanation generates >250 °C steam for upstream capture or district/process heating.',
      rating: 'advantage',
    },
  },
  {
    id: 'product-valorization',
    category: 'economics',
    titleDe: 'Produkt-Wertschöpfung & Erlöspotenzial',
    titleEn: 'Product Valorization & Revenue Potential',
    highlightedInScenarios: ['surplus-power', 'permanent-sink'],
    bosch: {
      headlineDe: '272,9 kg C(s)/t (50–3.800 €/t C je Reinheit)',
      headlineEn: '272.9 kg C(s)/t (€50–3,800/t C by grade)',
      detailDe:
        'Beton-/Asphalt-Zuschlag (50–150 €/t) direkt möglich; Carbon Black (~1.100 €/t) oder Batteriegraphit (~3.800 €/t) nur mit Nachreinigung.',
      detailEn:
        'Concrete/asphalt filler (€50–150/t) directly viable; carbon black (~€1,100/t) or battery graphite (~€3,800/t) need purification.',
      rating: 'advantage',
    },
    ccs: {
      headlineDe: 'Reine Kostenstelle (ca. 60–130 €/t CO₂)',
      headlineEn: 'Pure cost center (~€60–130/t CO₂)',
      detailDe:
        'Kein verkaufsfähiges Produkt; Refinanzierung erfolgt ausschließlich über vermiedene CO₂-Zertifikate (EU-ETS).',
      detailEn:
        'Zero salable physical output; economics depend strictly on avoided CO₂ compliance costs (EU-ETS).',
      rating: 'constraint',
    },
    sabatier: {
      headlineDe: '364,5 kg CH₄/t CO₂ (E-Methan-Erlös)',
      headlineEn: '364.5 kg CH₄/t CO₂ (e-methane revenue)',
      detailDe:
        'Verkaufbares synthetisches Erdgas (E-Fuel), jedoch stark preissensitiv gegenüber günstigem fossilen Gas und hohem H₂-Bedarf.',
      detailEn:
        'Salable synthetic natural gas / e-fuel, yet vulnerable to low fossil gas prices and high H₂ production cost.',
      rating: 'neutral',
    },
  },
  {
    id: 'trl-modularity',
    category: 'economics',
    titleDe: 'Technologiereife (TRL) & Modularität',
    titleEn: 'Technology Readiness (TRL) & Modularity',
    highlightedInScenarios: ['balanced', 'no-pipeline'],
    bosch: {
      headlineDe: 'TRL 4–6 · Hochmodular (40-ft-Container)',
      headlineEn: 'TRL 4–6 · Highly modular (40-ft containers)',
      detailDe:
        'Bewährt aus NASA-Lebenserhaltungssystemen (s-Bosch); industrielle Skalierung auf 1.500–25.000 t/a derzeit im Pilot-/Demonstrationsstadium.',
      detailEn:
        'Proven in NASA life-support heritage (s-Bosch); industrial scale-up to 1,500–25,000 t/yr currently in pilot/demo phase.',
      rating: 'neutral',
    },
    ccs: {
      headlineDe: 'TRL 8–9 · Großskalig, lange Genehmigung',
      headlineEn: 'TRL 8–9 · Commercial, long permitting',
      detailDe:
        'Kommerziell verfügbare Abscheidung und Speicherung, aber mehrjährige Infrastruktur- und Speicherzulassungen nötig.',
      detailEn:
        'Commercially proven capture and storage, offset by multi-year pipeline and geological permitting timelines.',
      rating: 'advantage',
    },
    sabatier: {
      headlineDe: 'TRL 7–8 · Kommerzielle MW-Pilotanlagen',
      headlineEn: 'TRL 7–8 · Commercial MW-scale pilots',
      detailDe:
        'Biologische und katalytische Power-to-Gas-Anlagen im ein- bis zweistelligen MW-Bereich bereits im Feld erprobt.',
      detailEn:
        'Catalytic and biological power-to-gas units proven at single- to multi-MW commercial demonstration scale.',
      rating: 'advantage',
    },
  },
];

export const COMPARISON_SCENARIOS: readonly ComparisonScenario[] = [
  {
    id: 'balanced',
    labelDe: 'Ausgewogene Gesamtbewertung',
    labelEn: 'Balanced Engineering Overview',
    takeawayDe:
      'Bosch schließt die Lücke zwischen dauerhafter Kohlenstoffsenke und netzunabhängigem On-Plant-Betrieb, erfordert aber günstigen Grünstrom (< ~185 g CO₂e/kWh) und Beherrschung des Coking.',
    takeawayEn:
      'Bosch bridges permanent carbon sequestration and pipeline-free on-plant operation, provided low-carbon power (< ~185 g CO₂e/kWh) and catalyst coking control are available.',
    recommendedTech: 'bosch',
  },
  {
    id: 'no-pipeline',
    labelDe: 'Binnenland-Werk ohne CO₂-Pipeline',
    labelEn: 'Inland Plant Without CO₂ Pipeline',
    takeawayDe:
      'Ohne Pipeline- oder Schiffs-Hub entfällt klassisches CCS; modulare Bosch-Container fixieren CO₂ direkt vor Ort zu transportfähigem Feststoff bei geschlossener Wasserbilanz.',
    takeawayEn:
      'Without pipeline or port access, classical CCS is blocked; modular Bosch containers fix CO₂ on-site into solid carbon with a closed water loop.',
    recommendedTech: 'bosch',
  },
  {
    id: 'surplus-power',
    labelDe: 'Hoher Überschuss-Grünstrom (PPA)',
    labelEn: 'Abundant Surplus Renewable Power (PPA)',
    takeawayDe:
      'Bei niedrigem Strompreis und < 50 g CO₂e/kWh halbiert Bosch den H₂-Bedarf gegenüber Sabatier und liefert verwertbaren festen Kohlenstoff statt einer temporären CH₄-Senke.',
    takeawayEn:
      'With low-cost power < 50 g CO₂e/kWh, Bosch cuts H₂ demand in half vs. Sabatier and yields salable solid carbon rather than re-emittable CH₄.',
    recommendedTech: 'bosch',
  },
  {
    id: 'permanent-sink',
    labelDe: 'Maximale Dauerhaftigkeit (Net-Zero-Senke)',
    labelEn: 'Maximum Permanence (Net-Zero Sink)',
    takeawayDe:
      'Nur fester Kohlenstoff (Bosch) und geologische Speicherung (CCS) sichern >1.000 Jahre Permanenz — mit Vorteil für CCS bei vorhandenem Pipeline-Netz und für Bosch bei dezentralen Werken.',
    takeawayEn:
      'Only solid carbon (Bosch) and geological storage (CCS) deliver >1,000-yr permanence — favoring CCS near trunklines and Bosch at decentralized plants.',
    recommendedTech: 'ccs',
  },
];
