import type { CriterionRating } from './types';

export type LindeComparisonCategoryId = 'all' | 'purity' | 'energy' | 'operation' | 'scale';

export type LindeComparisonScenarioId =
  | 'balanced'
  | 'liquid-cryo'
  | 'large-asu'
  | 'onsite-gas';

export type LindeComparisonTechId =
  | 'simpleLinde'
  | 'doubleLinde'
  | 'claude'
  | 'psaMembrane';

export type LindeComparisonCriterionId =
  | 'purity'
  | 'energy'
  | 'liquidCapability'
  | 'complexity'
  | 'scale'
  | 'pressureCycle'
  | 'startupFlex';

export interface LindeComparisonTechCell {
  headlineDe: string;
  headlineEn: string;
  detailDe: string;
  detailEn: string;
  rating: CriterionRating;
}

export interface LindeComparisonCriterion {
  id: LindeComparisonCriterionId;
  category: Exclude<LindeComparisonCategoryId, 'all'>;
  simpleLinde: LindeComparisonTechCell;
  doubleLinde: LindeComparisonTechCell;
  claude: LindeComparisonTechCell;
  psaMembrane: LindeComparisonTechCell;
  highlightedInScenarios: LindeComparisonScenarioId[];
}

export interface LindeComparisonScenario {
  id: LindeComparisonScenarioId;
  recommendedTech: LindeComparisonTechId;
}

export const LINDE_COMPARISON_SCENARIOS: readonly LindeComparisonScenario[] = [
  { id: 'balanced', recommendedTech: 'doubleLinde' },
  { id: 'liquid-cryo', recommendedTech: 'claude' },
  { id: 'large-asu', recommendedTech: 'doubleLinde' },
  { id: 'onsite-gas', recommendedTech: 'psaMembrane' },
];

export const LINDE_COMPARISON_CRITERIA: readonly LindeComparisonCriterion[] = [
  {
    id: 'purity',
    category: 'purity',
    highlightedInScenarios: ['balanced', 'large-asu'],
    simpleLinde: {
      headlineDe: 'Flüssigluft-Gemisch (keine Trennung)',
      headlineEn: 'Liquid air mixture (unseparated)',
      detailDe:
        'Erzeugt lediglich ein N₂/O₂/Ar-Flüssiggemisch ohne Rektifikationssäule; für reines O₂ oder N₂ nicht geeignet.',
      detailEn:
        'Produces an unseparated N₂/O₂/Ar liquid mixture without a rectification column; unsuitable for pure O₂ or N₂.',
      rating: 'constraint',
    },
    doubleLinde: {
      headlineDe: '99,5–99,9999 % O₂ / N₂ + Ar',
      headlineEn: '99.5–99.9999% O₂ / N₂ + Ar',
      detailDe:
        'Doppelsäule trennt N₂ (-195,8 °C), Ar (-185,8 °C) und O₂ (-183,0 °C) bis in Halbleiter-Reinstqualität (< 1 ppm).',
      detailEn:
        'Double column separates N₂ (-195.8 °C), Ar (-185.8 °C), and O₂ (-183.0 °C) up to semiconductor UHP grade (< 1 ppm).',
      rating: 'advantage',
    },
    claude: {
      headlineDe: '99,5–99,999 % (mit Doppelsäule)',
      headlineEn: '99.5–99.999% (with double column)',
      detailDe:
        'Identische Rektifikationsreinheit wie Doppel-Linde bei Kopplung an eine Luftzerlegungskolonne.',
      detailEn:
        'Identical rectification purity to Double Linde when coupled with an air separation column.',
      rating: 'advantage',
    },
    psaMembrane: {
      headlineDe: '90–95 % O₂ · 95–99,9 % N₂ (Gas)',
      headlineEn: '90–95% O₂ · 95–99.9% N₂ (gas)',
      detailDe:
        'PSA erreicht max. ~95 % O₂ wegen Ar-Durchbruch; Membranen liegen typisch bei 95–99,5 % N₂-Reinheit.',
      detailEn:
        'PSA is capped around ~95% O₂ due to argon co-adsorption; membranes typically reach 95–99.5% N₂.',
      rating: 'neutral',
    },
  },
  {
    id: 'energy',
    category: 'energy',
    highlightedInScenarios: ['balanced', 'liquid-cryo', 'large-asu'],
    simpleLinde: {
      headlineDe: '~1,25–1,40 kWh/kg Flüssigluft',
      headlineEn: '~1.25–1.40 kWh/kg liquid air',
      detailDe:
        'Hohe Exergieverluste an der isenthalpen JT-Drossel (keine Arbeitsrückgewinnung) bei 200 bar Verdichtung.',
      detailEn:
        'High exergy loss across the isenthalpic JT valve (no shaft work recovery) at 200 bar compression.',
      rating: 'constraint',
    },
    doubleLinde: {
      headlineDe: '~0,55–0,70 kWh/kg Kryoprodukt',
      headlineEn: '~0.55–0.70 kWh/kg cryo product',
      detailDe:
        'Mitteldruck-Rückführung (~45 bar) und Vorkühlung (-30 °C) halbieren die Verdichterarbeit gegenüber Einfach-Linde.',
      detailEn:
        'Medium-pressure recycle (~45 bar) and -30 °C precooling cut compressor work roughly in half vs. Simple Linde.',
      rating: 'neutral',
    },
    claude: {
      headlineDe: '~0,40–0,55 kWh/kg Kryoprodukt',
      headlineEn: '~0.40–0.55 kWh/kg cryo product',
      detailDe:
        'Expansionsturbine entzieht dem Teilstrom mechanische Arbeit (nahezu isentrop) und senkt Druck- und Strombedarf deutlich.',
      detailEn:
        'Expansion turbine extracts mechanical shaft work (near-isentropic), markedly cutting pressure and electricity demand.',
      rating: 'advantage',
    },
    psaMembrane: {
      headlineDe: '~0,25–0,45 kWh/Nm³ Gas',
      headlineEn: '~0.25–0.45 kWh/Nm³ gas',
      detailDe:
        'Sehr sparsam für Umgebungstemperatur-Gas bei 5–10 bar, aber ohne Kälte- und Verflüssigungsleistung.',
      detailEn:
        'Very efficient for ambient gas at 5–10 bar, but provides zero refrigeration or liquefaction.',
      rating: 'advantage',
    },
  },
  {
    id: 'liquidCapability',
    category: 'purity',
    highlightedInScenarios: ['liquid-cryo', 'onsite-gas'],
    simpleLinde: {
      headlineDe: 'Flüssigluft (~7–9 % / Durchgang)',
      headlineEn: 'Liquid air (~7–9% / pass)',
      detailDe:
        'Erzeugt direkt Flüssigluft im Abscheider; einfacher Speicher ohne Produkttrennung.',
      detailEn:
        'Directly yields liquid air in the separator; simple storage without product separation.',
      rating: 'neutral',
    },
    doubleLinde: {
      headlineDe: 'LOX, LIN & Flüssigargon (LAr)',
      headlineEn: 'LOX, LIN & liquid argon (LAr)',
      detailDe:
        'Liefert sowohl gasförmige als auch flüssige Produkte zur Tankpufferung und Lkw-/Tankwagen-Logistik.',
      detailEn:
        'Produces both gaseous and cryogenic liquid products for buffer storage and tanker distribution.',
      rating: 'advantage',
    },
    claude: {
      headlineDe: 'Maximaler Flüssiganteil (> 20 %)',
      headlineEn: 'Maximum liquid yield (> 20%)',
      detailDe:
        'Standardverfahren in Großverflüssigern für hohen LOX/LIN-Flüssiganteil dank Turbinen-Kälteleistung.',
      detailEn:
        'Industry standard in large liquefiers for high LOX/LIN liquid fractions via turbine refrigeration.',
      rating: 'advantage',
    },
    psaMembrane: {
      headlineDe: 'Keine Verflüssigung (nur Gas)',
      headlineEn: 'No liquefaction (gas only)',
      detailDe:
        'Erzeugt ausschließlich druckbehaftete Gase bei Umgebungstemperatur; keine kryogene Speicherdichte.',
      detailEn:
        'Generates only ambient-temperature compressed gas; zero cryogenic storage density.',
      rating: 'constraint',
    },
  },
  {
    id: 'complexity',
    category: 'operation',
    highlightedInScenarios: ['liquid-cryo', 'onsite-gas'],
    simpleLinde: {
      headlineDe: 'Niedrig-Mittel (keine Kryo-Turbine)',
      headlineEn: 'Low-medium (no cryo turbine)',
      detailDe:
        'Nur Verdichter, Molsieb, Gegenstrom-WT und statisches Drosselventil — keine schnelllaufende Kalt-Turbine.',
      detailEn:
        'Only compressor, molecular sieve, counterflow HX, and static JT valve — no high-speed cryogenic expander.',
      rating: 'advantage',
    },
    doubleLinde: {
      headlineDe: 'Hoch (Coldbox + Doppelsäule)',
      headlineEn: 'High (coldbox + double column)',
      detailDe:
        'Strenge H₂O-/CO₂-Vorreinigung (< 1 ppm) und vakuum-/perlitisolierte Coldbox gegen Vereisung erforderlich.',
      detailEn:
        'Strict H₂O/CO₂ prepurification (< 1 ppm) and perlite-insulated coldbox required to prevent freezing.',
      rating: 'neutral',
    },
    claude: {
      headlineDe: 'Sehr hoch (Kryo-Expander + Coldbox)',
      headlineEn: 'Very high (cryo expander + coldbox)',
      detailDe:
        'Magnetgelagerte oder ölfreie Kryoturbine nahe Taulinie stellt hohe Anforderungen an Regelung & Wartung.',
      detailEn:
        'Magnetic-bearing or oil-free cryo expander near dew line demands tighter control and maintenance.',
      rating: 'constraint',
    },
    psaMembrane: {
      headlineDe: 'Gering (Skid-Module bei 20 °C)',
      headlineEn: 'Low (skid modules at 20 °C)',
      detailDe:
        'Kompakte Container-Skids ohne Coldbox; einfacher Wechsel von Zeolith- oder Polymermembran-Modulen.',
      detailEn:
        'Compact containerized skids without coldbox; straightforward zeolite or polymer cartridge maintenance.',
      rating: 'advantage',
    },
  },
  {
    id: 'scale',
    category: 'scale',
    highlightedInScenarios: ['large-asu', 'onsite-gas'],
    simpleLinde: {
      headlineDe: 'Labor & Kleinanlagen (< 10 t/d)',
      headlineEn: 'Lab & small scale (< 10 t/d)',
      detailDe:
        'Historischer Ausgangspunkt der Kryotechnik; heute nur noch für kompakte Sonderverflüssiger eingesetzt.',
      detailEn:
        'Historical foundation of cryogenics; today limited to compact specialty liquefiers.',
      rating: 'constraint',
    },
    doubleLinde: {
      headlineDe: 'Mittel bis Groß (20–3.000+ t/d)',
      headlineEn: 'Medium to large (20–3,000+ t/d)',
      detailDe:
        'Weltstandard für Stahlwerke (Oxy-Fuel/BOF), Raffinerien, Ammoniak-/Methanol-Synthese und Industriegas-Hubs.',
      detailEn:
        'Global workhorse for steelmills (oxy-fuel/BOF), refineries, ammonia/methanol plants, and merchant gas hubs.',
      rating: 'advantage',
    },
    claude: {
      headlineDe: 'Großverflüssiger (50–2.000+ t/d)',
      headlineEn: 'Large liquefiers (50–2,000+ t/d)',
      detailDe:
        'Wirtschaftlich überlegen, sobald große Anteile der Produkte flüssig (LOX/LIN) abgefüllt werden sollen.',
      detailEn:
        'Economically superior whenever a major share of output must be liquefied into LOX/LIN.',
      rating: 'advantage',
    },
    psaMembrane: {
      headlineDe: 'Dezentral / KMU (0,5–80 t/d)',
      headlineEn: 'Decentralized / SME (0.5–80 t/d)',
      detailDe:
        'Ideal für Kliniken, Lebensmittelverpackung, Laserschneiden und Labor-Inertisierung direkt vor Ort.',
      detailEn:
        'Ideal for hospitals, food packaging, laser cutting, and on-site lab inerting.',
      rating: 'advantage',
    },
  },
  {
    id: 'pressureCycle',
    category: 'energy',
    highlightedInScenarios: ['balanced', 'liquid-cryo'],
    simpleLinde: {
      headlineDe: '200 bar → 1 bar (nur JT-Drossel)',
      headlineEn: '200 bar → 1 bar (JT valve only)',
      detailDe:
        'Die gesamte Kälteleistung entstammt dem realgas-bedingten Joule-Thomson-Effekt unterhalb T_inv (~330 °C).',
      detailEn:
        'All refrigeration relies solely on the real-gas Joule-Thomson effect below T_inv (~330 °C).',
      rating: 'constraint',
    },
    doubleLinde: {
      headlineDe: '200 / 45 / 5,5 / 1,2 bar gestuft',
      headlineEn: '200 / 45 / 5.5 / 1.2 bar staged',
      detailDe:
        'Zweistufige Expansion plus thermisch gekoppelte Doppelsäule verbessern Kälteausnutzung erheblich.',
      detailEn:
        'Two-stage pressure cascade plus thermally linked double column greatly improves cold utilization.',
      rating: 'neutral',
    },
    claude: {
      headlineDe: '30–60 bar + Turbinen-Bypass',
      headlineEn: '30–60 bar + turbine bypass',
      detailDe:
        'Bis zu 70–80 % des Stroms expandieren arbeitsleistend in der Turbine statt bei 200 bar über die Drossel.',
      detailEn:
        'Up to 70–80% of flow expands with shaft-work extraction in the turbine instead of 200 bar throttling.',
      rating: 'advantage',
    },
    psaMembrane: {
      headlineDe: '5–10 bar isotherm (keine Kälte)',
      headlineEn: '5–10 bar isothermal (no cryo)',
      detailDe:
        'Trennung durch selektive Adsorption (Zeolith/CMS) oder Permeation ohne Phasenwechsel.',
      detailEn:
        'Separation via selective adsorption (zeolite/CMS) or permeation without phase change.',
      rating: 'neutral',
    },
  },
  {
    id: 'startupFlex',
    category: 'operation',
    highlightedInScenarios: ['onsite-gas', 'large-asu'],
    simpleLinde: {
      headlineDe: 'Mittel (mehrere Stunden Abkühlung)',
      headlineEn: 'Medium (several hours cooldown)',
      detailDe:
        'Kleinere thermische Masse als eine Doppelsäule; dennoch trockenes Spülen vor Kaltstart nötig.',
      detailEn:
        'Smaller thermal mass than a double column, yet still requires dry purge before cold startup.',
      rating: 'neutral',
    },
    doubleLinde: {
      headlineDe: 'Lang (24–72 h Kaltfahrzeit)',
      headlineEn: 'Long (24–72 h cooldown)',
      detailDe:
        'Hohe thermische Masse der Coldbox begünstigt Dauerbetrieb (8.000+ h/a); Flüssig-Backup puffert Lastspitzen.',
      detailEn:
        'Large coldbox thermal mass favors continuous baseload (8,000+ h/yr); liquid tank buffers peak demand.',
      rating: 'constraint',
    },
    claude: {
      headlineDe: 'Lang (18–48 h Kaltfahrzeit)',
      headlineEn: 'Long (18–48 h cooldown)',
      detailDe:
        'Schnelleres Herunterkühlen als reines Linde dank Turbinenkälte, dennoch für Dauerbetrieb ausgelegt.',
      detailEn:
        'Faster cooldown than pure Linde thanks to turbine refrigeration, yet still built for continuous operation.',
      rating: 'neutral',
    },
    psaMembrane: {
      headlineDe: 'Minuten (Start/Stopp auf Knopfdruck)',
      headlineEn: 'Minutes (push-button start/stop)',
      detailDe:
        'Erreicht Zielreinheit innerhalb von 5–20 Minuten; perfekt für intermittierende PV-/Wind-Kopplung.',
      detailEn:
        'Reaches target purity within 5–20 minutes; ideal for intermittent solar/wind operation.',
      rating: 'advantage',
    },
  },
];
