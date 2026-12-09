export type PlantId = 'bosch' | 'linde';

export type PlantStatus = 'active' | 'planned';

export interface PlantPortalEntry {
  id: PlantId;
  code: string;
  status: PlantStatus;
  routePath: string;
  externalUrl?: string;
  accentToken: 'primary' | 'syngas' | 'h2o';
  formulaUnicode: string;
  tempPressureHint: string;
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
