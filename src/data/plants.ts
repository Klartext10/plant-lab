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
    status: 'active',
    routePath: '/linde',
    accentToken: 'h2o',
    formulaUnicode: 'Luft (N₂, O₂, Ar) → LOX (O₂) + LIN (N₂) + Ar',
    tempPressureHint: '+120 bis -196 °C · 1–200 bar · 6 Module',
    specs: {
      tempRangeDe: '+120 °C bis -196 °C',
      tempRangeEn: '+120 °C to -196 °C',
      pressureLevelDe: '1 – 200 bar',
      pressureLevelEn: '1 – 200 bar',
      mainProductsDe: 'Flüssigluft, LOX (O₂), LIN (N₂), Ar',
      mainProductsEn: 'Liquid Air, LOX (O₂), LIN (N₂), Ar',
      energyIntensityDe: '~0,55 – 1,40 kWh/kg Produkt',
      energyIntensityEn: '~0.55 – 1.40 kWh/kg product',
    },
    nameDe: 'Linde-Verfahren',
    nameEn: 'Linde Process',
    subtitleDe: 'Tieftemperatur-Luftzerlegung & Gasverflüssigung',
    subtitleEn: 'Cryogenic Air Separation & Gas Liquefaction',
    descriptionDe:
      'Thermodynamischer Kälteprozess auf Basis des Joule-Thomson-Effekts mit mehrstufiger Verdichtung, Molsieb-Reinigung, Gegenstrom-Wärmetauscher und Rektifikation.',
    descriptionEn:
      'Cryogenic refrigeration cycle using the Joule-Thomson throttling effect, multi-stage compression, molecular sieve purification, counterflow heat exchangers, and rectification.',
    highlightsDe: [
      'P&ID-Explorer',
      'On-Plant-Simulator',
      'JT-Thermodynamik',
      '3D-Coldbox & Ventile',
    ],
    highlightsEn: [
      'P&ID Explorer',
      'On-Plant Simulator',
      'JT Thermodynamics',
      '3D Coldbox & Valves',
    ],
    ctaLabelDe: 'Linde-Anlage öffnen',
    ctaLabelEn: 'Open Linde Plant',
  },
];
