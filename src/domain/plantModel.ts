import { OPERATING_HOURS_PER_YEAR } from './chemistryConstants';
import { INDUSTRY_PRESETS } from './simulatorEngine';
import type {
  PlantModuleSpec,
  PlantTopologySnapshot,
  SimulationOutput,
  SimulatorInputs,
  StreamFlowSpec,
} from './types';

export const PLANT_MODULES: readonly PlantModuleSpec[] = [
  {
    id: 'flue-gas-treatment',
    tag: 'U-100',
    nameDe: 'Rauchgas-Vorbehandlung & Entschwefelung',
    nameEn: 'Flue Gas Pretreatment & Desulfurization',
    tempRange: '40–180 °C',
    pressureRange: '1,0–1,5 bar',
    reactionUnicode: null,
    functionDe:
      'Entstaubung über Schlauch-/Keramikfilter, alkalische Entschwefelung (SO₂ < 10 ppmv), ZnO-/Aktivkohle-Schutzbett (S < 0,1–1 ppmv) sowie katalytische DeOxo-O₂-Entfernung vor der CO₂-Abscheidung.',
    functionEn:
      'Baghouse/ceramic particulate filtration, caustic FGD (SO₂ < 10 ppmv), ZnO/activated-carbon polishing guard (S < 0.1–1 ppmv), and catalytic DeOxo O₂ scavenging ahead of CO₂ capture.',
    catalystsMaterialsDe:
      'Keramikfilter, NaOH-Wäscher (316L), ZnO- & imprägniertes Aktivkohle-Adsorbens, Pd/Al₂O₃-DeOxo-Stufe.',
    catalystsMaterialsEn:
      'Ceramic filter elements, NaOH scrubber (316L), ZnO & impregnated activated carbon guard beds, Pd/Al₂O₃ DeOxo catalyst.',
    engineeringNotesDe:
      'Schwefelverbindungen (H₂S, SO₂) vergiften Fe/Ni/Ru-Katalysatoren irreversibel; O₂ bildet im Reaktor explosive Gemische und oxidiert abgeschiedenen Kohlenstoff.',
    engineeringNotesEn:
      'Sulfur species (H₂S, SO₂) irreversibly poison Fe/Ni/Ru catalysts; O₂ creates explosion hazards and re-oxidizes deposited carbon.',
    connectedStreams: ['flue_gas'],
  },
  {
    id: 'co2-capture',
    tag: 'U-200',
    nameDe: 'Point-Source CO₂-Capture',
    nameEn: 'Point-Source CO₂ Capture',
    tempRange: 'Abs 35–50 °C; Des 110–130 °C',
    pressureRange: '1,5–2,5 bar',
    reactionUnicode: 'CO₂(g) + 2 RNH₂(aq) ⇌ RNHCOO⁻ + RNH₃⁺',
    functionDe:
      'Aufkonzentration des gereinigten Industrieabgases auf >99 Vol.-% CO₂-Reinheit mittels Aminwäsche (MEA/CESAR1) oder druckwechselnder Membran-/PSA-Trennung.',
    functionEn:
      'Concentrates cleaned flue gas to >99 vol% CO₂ purity via aqueous amine scrubbing (MEA/CESAR1) or PSA/membrane separation.',
    catalystsMaterialsDe:
      '30 wt% MEA / CESAR1-Lösungsmittel in Edelstahl 316L (Aminwäsche) bzw. Hohlfaser-Polymermembranen & Zeolith-13X-Adsorber (PSA).',
    catalystsMaterialsEn:
      '30 wt% MEA / CESAR1 solvent in 316L stainless steel (amine) or hollow-fiber polymeric membranes & zeolite 13X beds (PSA).',
    engineeringNotesDe:
      'Die Desorption benötigt ~3,5 GJ_th/t CO₂ (110–130 °C), die anteilig über die exotherme Abwärme des Bosch-Reaktors gedeckt werden.',
    engineeringNotesEn:
      'Amine desorption requires ~3.5 GJ_th/t CO₂ (110–130 °C), partially offset by exothermic heat exported from the Bosch loop.',
    connectedStreams: ['flue_gas', 'co2_pure', 'waste_heat'],
  },
  {
    id: 'electrolyzer-water-loop',
    tag: 'U-300',
    nameDe: 'PEM-Elektrolyseur & H₂O-Kreislauf',
    nameEn: 'PEM Electrolyzer & Closed H₂O Loop',
    tempRange: '60–80 °C',
    pressureRange: '15–30 bar',
    reactionUnicode: '2 H₂O(l) → 2 H₂(g) + O₂(g)',
    functionDe:
      'Erzeugung von grünem H₂ bei 50–55 kWh/kg H₂ sowie Vollentsalzung (Polishing < 1 µS/cm) und Rückführung des im Bosch-Kondensator gewonnenen Reaktionswassers (~95 % Kreislaufschließung).',
    functionEn:
      'Generates green H₂ at 50–55 kWh/kg H₂ and polishes condensed Bosch process water (< 1 µS/cm) for ~95% closed-loop electrolyzer feed.',
    catalystsMaterialsDe:
      'PEM-Membran-Elektroden-Einheit (IrO₂-Anode, Pt/C-Kathode), Titan-Bipolarplatten, Mischbett-Ionentauscher & Aktivkohle-Polisher.',
    catalystsMaterialsEn:
      'PEM MEA (IrO₂ anode, Pt/C cathode), titanium bipolar plates, mixed-bed ion-exchange & activated-carbon polishing.',
    engineeringNotesDe:
      'Stellt mit ~4,6–5,0 MWh/t CO₂ den dominierenden Stromverbraucher; ökologisch sinnvoll nur bei niedrigem Netz-Emissionsfaktor (< ~185 g CO₂e/kWh).',
    engineeringNotesEn:
      'Dominates plant electricity demand (~4.6–5.0 MWh/t CO₂); yields net CO₂ reduction only below the ~185 g CO₂e/kWh grid break-even.',
    connectedStreams: ['green_h2', 'h2o_recycle'],
  },
  {
    id: 'bosch-reactor',
    tag: 'U-400',
    nameDe: 'Bosch-Reaktorsystem',
    nameEn: 'Bosch Reactor System',
    tempRange: '1-stufig: 500–700 °C; s-Bosch: 800 °C → 35 °C → 550 °C',
    pressureRange: '1–5 bar',
    reactionUnicode: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)   (ΔH°₂₉₈ = -90,1 kJ/mol)',
    functionDe:
      'Thermokatalytische Reduktion von CO₂ mit H₂ zu festem Kohlenstoff C(s) und Wasserdampf; umschaltbar zwischen klassischem einstufigem Kreislaufreaktor und zweistufigem s-Bosch-Konzept.',
    functionEn:
      'Thermocatalytic reduction of CO₂ with H₂ to solid carbon C(s) and steam; switchable between single-stage recycle and two-stage s-Bosch.',
    catalystsMaterialsDe:
      'Fe-, Co-, Ni- oder Ru-Katalysatoren auf austauschbaren Kartuschen oder im Wirbelschichtbett; Hochtemperatur-Reaktorwerkstoffe Inconel 600/625 & Alloy 800H (Metal-Dusting-Schutz).',
    catalystsMaterialsEn:
      'Fe, Co, Ni, or Ru catalysts on replaceable cartridges or fluidized bed; Inconel 600/625 & Alloy 800H internals against metal dusting.',
    engineeringNotesDe:
      'Abgeschiedener Kohlenstoff deaktiviert Festbetten durch Einkapselung (Coking); s-Bosch senkt den Kreislauffaktor von ~10:1 auf ~2,5:1 und verhindert Wasserdampf-Rückhemmung.',
    engineeringNotesEn:
      'Deposited carbon encapsulates fixed catalysts (coking); s-Bosch drops recycle ratio from ~10:1 to ~2.5:1 and removes interstage H₂O inhibition.',
    connectedStreams: [
      'co2_pure',
      'green_h2',
      'syngas',
      'h2o_recycle',
      'solid_carbon',
      'waste_heat',
    ],
    sboschStages: [
      {
        tag: 'U-400A',
        nameDe: 'Stufe 1: RWGS-Reaktor',
        nameEn: 'Stage 1: RWGS Reactor',
        tempRange: '780–850 °C',
        pressureRange: '1–5 bar',
        noteDe: 'Endotherme Konversion von CO₂ + H₂ zu CO + H₂O ohne Kohlenstoffabscheidung oberhalb der Boudouard-Grenze.',
        noteEn: 'Endothermic conversion of CO₂ + H₂ to CO + H₂O above the Boudouard carbon-deposition boundary.',
      },
      {
        tag: 'U-400K',
        nameDe: 'Zwischenkühlung & H₂O-Knockout',
        nameEn: 'Interstage Condenser & H₂O Knockout',
        tempRange: '25–40 °C',
        pressureRange: '1–5 bar',
        noteDe: 'Auskondensation von H₂O zur Gleichgewichtsverschiebung vor Stufe 2 (Reduktion der Rückreaktion).',
        noteEn: 'Condenses H₂O from stage-1 syngas to shift thermodynamic driving force in stage 2.',
      },
      {
        tag: 'U-400B',
        nameDe: 'Stufe 2: Kohlenstoff-Reaktor (CFR)',
        nameEn: 'Stage 2: Carbon Formation Reactor (CFR)',
        tempRange: '520–580 °C',
        pressureRange: '1–5 bar',
        noteDe: 'Exotherme CO-Hydrierung & Boudouard-Abscheidung an austauschbaren Fe-Kartuschen / Wirbelschicht.',
        noteEn: 'Exothermic CO hydrogenation & Boudouard carbon growth on replaceable Fe cartridges / fluidized bed.',
      },
    ],
  },
  {
    id: 'heat-exchanger-condenser',
    tag: 'U-500',
    nameDe: 'Wärmetauscher & Kondensator',
    nameEn: 'Heat Exchanger & Condenser',
    tempRange: 'WT 180–650 °C; Kondensator 25–40 °C',
    pressureRange: '1–5 bar',
    reactionUnicode: 'H₂O(g) → H₂O(l)   (ΔH°ᵥₐₚ = -44,0 kJ/mol)',
    functionDe:
      'Rekuperative Gas-Gas-Vorwärmung des Reaktorfeeds, Dampfkondensation zur H₂O-Abtrennung sowie Auskopplung von Abwärme (>150 °C und Kondensationswärme) für die CO₂-Desorption.',
    functionEn:
      'Recuperative gas-gas feed preheating, steam condensation for water separation, and thermal export (>150 °C + condensation) to CO₂ capture.',
    catalystsMaterialsDe:
      'Hochtemperatur-Platten-/Rohrbündel-Rekuperatoren (Alloy 800 / 316L), Kondensatabscheider, gasdichtes Kreisgasgebläse.',
    catalystsMaterialsEn:
      'High-temperature recuperators (Alloy 800 / 316L), knockout separator drum, hermetically sealed recycle blower.',
    engineeringNotesDe:
      'Effektive Wärmerückgewinnung deckt ~35–100 % des Amin-Wärmebedarfs und reduziert den Kondensationsverlust im geschlossenen Wasserkreislauf.',
    engineeringNotesEn:
      'Recuperation supplies ~35–100% of amine reboiler duty and minimizes evaporative losses in the closed water loop.',
    connectedStreams: ['syngas', 'h2o_recycle', 'waste_heat'],
  },
  {
    id: 'carbon-discharge',
    tag: 'U-600',
    nameDe: 'Kohlenstoff-Austrag & Verwertung',
    nameEn: 'Carbon Discharge & Handling',
    tempRange: '< 50 °C (N₂-inertisiert)',
    pressureRange: '1,0–1,2 bar',
    reactionUnicode: 'C(s, Pulver/Filament) → C(s, Pellet / Silo)',
    functionDe:
      'Heißgas-Kerzenfiltration, N₂-inertisierter Kühlschnecken- und Schleusenaustrag (Lockhopper), Magnetabscheidung von Eisenkatalysator-Abrieb sowie Kompaktierung/Silolagerung.',
    functionEn:
      'Hot ceramic candle filtration, N₂-blanketed cooled screw & lockhopper discharge, magnetic Fe attrition separation, and pelletizing/silo storage.',
    catalystsMaterialsDe:
      'SiC-Kerzenfilter, N₂-Schleusensystem, Neodym-Trommelmagnetabscheider, Brikettier-/Pelletierpresse.',
    catalystsMaterialsEn:
      'SiC candle filters, N₂-purged lockhoppers, neodymium drum magnetic separator, briquetting/pelletizing press.',
    engineeringNotesDe:
      'Roh-Kohlenstoff enthält 1–5 wt% Fe-Abrieb; hochwertige Carbon-Black- oder Graphit-Erlöse setzen explizit eine nachgeschaltete Reinigung voraus.',
    engineeringNotesEn:
      'As-produced carbon contains 1–5 wt% Fe catalyst fines; high-value carbon-black or battery-graphite sales require dedicated post-purification.',
    connectedStreams: ['solid_carbon'],
  },
];

export function buildPlantTopology(
  inputs: SimulatorInputs,
  output: SimulationOutput,
): PlantTopologySnapshot {
  const co2VolFrac =
    inputs.presetId === 'custom'
      ? 0.18
      : INDUSTRY_PRESETS[inputs.presetId].flueGasCo2VolPct / 100;
  const captureEff = inputs.captureTech === 'amine' ? 0.9 : 0.85;

  const toKgPerHr = (annualTonnes: number): number =>
    (annualTonnes * 1000) / OPERATING_HOURS_PER_YEAR;

  const flueGasAnnualTonnes =
    output.annual.co2InputTonnes * ((1 / (co2VolFrac * captureEff)) * (29.5 / 44.009));
  const co2AnnualTonnes = output.annual.co2InputTonnes;
  const h2AnnualTonnes = output.annual.h2InputTonnes;
  const syngasAnnualTonnes =
    (co2AnnualTonnes + h2AnnualTonnes) * (inputs.reactorMode === 's-bosch' ? 2.5 : 8.5);
  const h2oAnnualTonnes =
    output.annual.h2oLoopTonnes * (Math.min(100, Math.max(0, inputs.waterRecoveryPct)) / 100);
  const carbonAnnualTonnes = output.annual.carbonOutputTonnes;
  const wasteHeatMw = (co2AnnualTonnes * 0.85) / OPERATING_HOURS_PER_YEAR;

  const streams: StreamFlowSpec[] = [
    {
      id: 'flue_gas',
      labelDe: 'Industrieabgas (roh → entschwefelt)',
      labelEn: 'Industrial Flue Gas (Raw → Polished)',
      fromUnit: 'U-100',
      toUnit: 'U-200',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(flueGasAnnualTonnes),
      annualTonnesPerYr: flueGasAnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe: 'N₂, CO₂, H₂O-Dampf, entstaubt & S < 0,1–1 ppmv',
      compositionNoteEn: 'N₂, CO₂, moisture, dedusted & S < 0.1–1 ppmv',
    },
    {
      id: 'co2_pure',
      labelDe: 'Gereinigtes CO₂ (>99 Vol.-%)',
      labelEn: 'Purified CO₂ (>99 vol%)',
      fromUnit: 'U-200',
      toUnit: inputs.reactorMode === 's-bosch' ? 'U-400A' : 'U-400',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(co2AnnualTonnes),
      annualTonnesPerYr: co2AnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe: '>99 % CO₂, O₂-frei (< 10 ppmv)',
      compositionNoteEn: '>99% CO₂, O₂-free (< 10 ppmv)',
    },
    {
      id: 'green_h2',
      labelDe: 'Grüner H₂ (PEM-Elektrolyse)',
      labelEn: 'Green H₂ (PEM Electrolysis)',
      fromUnit: 'U-300',
      toUnit: inputs.reactorMode === 's-bosch' ? 'U-400A' : 'U-400',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(h2AnnualTonnes),
      annualTonnesPerYr: h2AnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe: '99,999 % H₂ (trocken), stöchiometrisch 91,6 kg / t CO₂',
      compositionNoteEn: '99.999% H₂ (dry), stoichiometric 91.6 kg / t CO₂',
    },
    {
      id: 'syngas',
      labelDe:
        inputs.reactorMode === 's-bosch'
          ? 'CO-reiches Synthesegas (Stufe 1 → Stufe 2)'
          : 'Kreislauf-Synthesegas (CO/H₂/CO₂-Loop)',
      labelEn:
        inputs.reactorMode === 's-bosch'
          ? 'CO-Rich Syngas (Stage 1 → Stage 2)'
          : 'Recycle Syngas (CO/H₂/CO₂ Loop)',
      fromUnit: inputs.reactorMode === 's-bosch' ? 'U-400A' : 'U-500',
      toUnit: inputs.reactorMode === 's-bosch' ? 'U-400B' : 'U-400',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(syngasAnnualTonnes),
      annualTonnesPerYr: syngasAnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe:
        inputs.reactorMode === 's-bosch'
          ? 'Entfeuchtetes CO/H₂/CO₂-Synthesegas (~2,5:1 Kreislauffaktor)'
          : 'Unkonvertiertes H₂/CO/CO₂-Kreisgas (~10:1 Umlaufverhältnis)',
      compositionNoteEn:
        inputs.reactorMode === 's-bosch'
          ? 'Dehumidified CO/H₂/CO₂ syngas (~2.5:1 recycle ratio)'
          : 'Unconverted H₂/CO/CO₂ recycle loop (~10:1 recycle ratio)',
    },
    {
      id: 'h2o_recycle',
      labelDe: 'Geschlossener H₂O-Rücklauf',
      labelEn: 'Closed-Loop H₂O Return',
      fromUnit: 'U-500',
      toUnit: 'U-300',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(h2oAnnualTonnes),
      annualTonnesPerYr: h2oAnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe: 'Kondensiertes Reaktionswasser → DI-Polishing → PEM',
      compositionNoteEn: 'Condensed reaction water → DI polishing → PEM',
    },
    {
      id: 'solid_carbon',
      labelDe: 'Fester Kohlenstoff C(s)',
      labelEn: 'Solid Carbon C(s)',
      fromUnit: inputs.reactorMode === 's-bosch' ? 'U-400B' : 'U-400',
      toUnit: 'U-600',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: toKgPerHr(carbonAnnualTonnes),
      annualTonnesPerYr: carbonAnnualTonnes,
      thermalPowerMw: null,
      unitLabel: 'kg/h',
      compositionNoteDe: '272,9 kg C(s) / t CO₂ (Pulver/Pellets, N₂-gekühlt)',
      compositionNoteEn: '272.9 kg C(s) / t CO₂ (powder/pellets, N₂-cooled)',
    },
    {
      id: 'waste_heat',
      labelDe: 'Reaktions- & Kondensationsabwärme',
      labelEn: 'Reaction & Condensation Heat Recovery',
      fromUnit: 'U-500',
      toUnit: 'U-200',
      visibleInModes: ['single-stage', 's-bosch'],
      massFlowKgPerHr: null,
      annualTonnesPerYr: null,
      thermalPowerMw: wasteHeatMw,
      unitLabel: 'MW_th',
      compositionNoteDe: '~0,85 MWh_th/t CO₂ nutzbar (davon ~0,45 MWh_th/t > 150 °C)',
      compositionNoteEn: '~0.85 MWh_th/t CO₂ recoverable (~0.45 MWh_th/t > 150 °C)',
    },
  ];

  return {
    reactorMode: inputs.reactorMode,
    modules: [...PLANT_MODULES],
    streams,
  };
}
