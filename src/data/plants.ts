export type PlantId = 'bosch' | 'linde';

export type PlantStatus = 'active' | 'planned';

export interface PlantSpecSummary {
  tempRangeDe: string;
  tempRangeEn: string;
  pressureLevelDe: string;
  pressureLevelEn: string;
  mainProductsDe: string;
  mainProductsEn: string;
  energyIntensityDe: string;
  energyIntensityEn: string;
}

export interface PlantPortalEntry {
  id: PlantId;
  code: string;
  status: PlantStatus;
  routePath: string;
  externalUrl?: string;
  accentToken: 'primary' | 'syngas' | 'h2o';
  formulaUnicode: string;
  tempPressureHint: string;
  specs: PlantSpecSummary;
  nameDe: string;
  nameEn: string;
  subtitleDe: string;
  subtitleEn: string;
  descriptionDe: string;
  descriptionEn: string;
  highlightsDe: readonly string[];
  highlightsEn: readonly string[];
  ctaLabelDe: string;
  ctaLabelEn: string;
}

export const PLANTS: readonly PlantPortalEntry[] = [
  {
    id: 'bosch',
    code: 'PL-01 · CARBOLITH',
    status: 'active',
    routePath: '/bosch',
    accentToken: 'primary',
    formulaUnicode: 'CO₂(g) + 2 H₂(g) ⇌ C(s) + 2 H₂O(g)',
    tempPressureHint: '500–700 °C · 1–5 bar · 6 Module',
    specs: {
      tempRangeDe: '500–700 °C',
      tempRangeEn: '500–700 °C',
      pressureLevelDe: '1–5 bar',
      pressureLevelEn: '1–5 bar',
      mainProductsDe: 'C(s) + H₂O-Rücklauf',
      mainProductsEn: 'C(s) + H₂O recycle',
      energyIntensityDe: '~4,6–5,0 MWh/t CO₂',
      energyIntensityEn: '~4.6–5.0 MWh/t CO₂',
    },
    nameDe: 'Bosch-Reaktion',
    nameEn: 'Bosch Reaction',
    subtitleDe: 'On-Plant CO₂-Abscheidung & Kohlenstoff-Konversion',
    subtitleEn: 'On-Plant CO₂ Capture & Carbon Conversion',
    descriptionDe:
      'Modulare Punktquellen-Abscheidung (U-100 bis U-600) mit PEM-Elektrolyse, geschlossenem H₂O-Rücklauf, einstufiger/s-Bosch-Reaktorführung und fester C(s)-Bindung.',
    descriptionEn:
      'Modular point-source capture (U-100 to U-600) with PEM electrolysis, closed H₂O recycle, single-stage/s-Bosch switching, and permanent C(s) sequestration.',
    highlightsDe: [
      'P&ID-Explorer',
      'On-Plant-Simulator',
      'Thermodynamik',
      '3D-Anlage & Ventile',
    ],
    highlightsEn: [
      'P&ID Explorer',
      'On-Plant Simulator',
      'Thermodynamics',
      '3D Plant & Valves',
    ],
    ctaLabelDe: 'Bosch-Anlage öffnen',
    ctaLabelEn: 'Open Bosch Plant',
  },
  {
    id: 'linde',
    code: 'PL-02 · CRYO-LINDE',
    status: 'planned',
    routePath: '/linde',
    accentToken: 'h2o',
    formulaUnicode: 'Luft (N₂, O₂, Ar) → N₂(l) + O₂(l)',
    tempPressureHint: '-196 bis -183 °C · Kryo-Destillation',
    specs: {
      tempRangeDe: '-196 bis -183 °C',
      tempRangeEn: '-196 to -183 °C',
      pressureLevelDe: '5–200 bar (Verdichtung)',
      pressureLevelEn: '5–200 bar (compression)',
      mainProductsDe: 'N₂(l), O₂(l), Ar',
      mainProductsEn: 'N₂(l), O₂(l), Ar',
      energyIntensityDe: '~0,4–0,8 kWh/kg O₂(l)',
      energyIntensityEn: '~0.4–0.8 kWh/kg O₂(l)',
    },
    nameDe: 'Linde-Verfahren',
    nameEn: 'Linde Process',
    subtitleDe: 'Tieftemperatur-Luftzerlegung & Gasverflüssigung',
    subtitleEn: 'Cryogenic Air Separation & Gas Liquefaction',
    descriptionDe:
      'Thermodynamischer Kälteprozess auf Basis des Joule-Thomson-Effekts mit mehrstufiger Verdichtung, Gegenstrom-Wärmetauscher und Rektifikationskolonne.',
    descriptionEn:
      'Cryogenic refrigeration cycle using the Joule-Thomson throttling effect, multi-stage compression, counterflow heat exchangers, and rectification column.',
    highlightsDe: [
      'Joule-Thomson-Effekt',
      'Gegenstrom-Wärmetauscher',
      'Hochdruck-Verdichtung',
      'Kryo-Rektifikation',
    ],
    highlightsEn: [
      'Joule-Thomson Effect',
      'Counterflow Exchanger',
      'Multi-Stage Compression',
      'Cryogenic Rectification',
    ],
    ctaLabelDe: 'In Planung / Demnächst',
    ctaLabelEn: 'Planned / Coming Soon',
  },
];
