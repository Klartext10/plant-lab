import type { OperatingScenarioId } from './operatingScenarios';
import type { Language, SimulationOutput, SimulatorInputs } from './types';
import { de } from '../i18n/de';
import { en } from '../i18n/en';

export interface SimulatorCsvExportParams {
  inputs: SimulatorInputs;
  output: SimulationOutput;
  reactorTempC: number;
  operatingScenario: OperatingScenarioId;
  lang: Language;
  generatedAt?: string;
}

export function escapeCsvField(value: string, delimiter: ',' | ';'): string {
  const needsQuotes =
    value.includes(delimiter) ||
    value.includes('"') ||
    value.includes('\n') ||
    value.includes('\r');
  if (!needsQuotes) return value;
  return `"${value.replace(/"/g, '""')}"`;
}

function formatCsvNumber(value: number, lang: Language, decimals: number): string {
  if (!Number.isFinite(value)) return '';
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  const fixed = safeValue.toFixed(decimals);
  return lang === 'de' ? fixed.replace('.', ',') : fixed;
}

export function buildSimulatorCsvFilename(inputs: SimulatorInputs): string {
  const co2 = Math.round(inputs.annualCo2Tonnes);
  return `carbolith-bosch-datasheet-${inputs.presetId}-${co2}t.csv`;
}

export function buildSimulatorCsv({
  inputs,
  output,
  reactorTempC,
  operatingScenario,
  lang,
  generatedAt,
}: SimulatorCsvExportParams): string {
  const delimiter: ',' | ';' = lang === 'de' ? ';' : ',';
  const dict = lang === 'de' ? de : en;
  const simCopy = dict.plantSimulator.simulator;
  const outCopy = simCopy.outputs;
  const ctrlCopy = simCopy.controls;
  const expCopy = simCopy.export;

  const isDe = lang === 'de';
  const colHeaders = isDe
    ? ['Kategorie', 'Parameter', 'Wert', 'Einheit', 'Hinweis']
    : ['Category', 'Parameter', 'Value', 'Unit', 'Note'];

  const presetLabel = simCopy.presets[inputs.presetId].name;
  const gridLabel = simCopy.gridPresets[inputs.gridPresetId].name;
  const carbonTierLabel = simCopy.carbonTiers[inputs.carbonProductTier].name;
  const reactorModeLabel =
    inputs.reactorMode === 's-bosch'
      ? dict.shell.common.sBoschTwoStage
      : dict.shell.common.singleStage;
  const captureTechLabel =
    inputs.captureTech === 'amine' ? ctrlCopy.captureAmineLabel : ctrlCopy.capturePsaLabel;
  const scenarioLabel = expCopy.scenarioNames[operatingScenario];
  const timestamp = generatedAt ?? new Date().toISOString().slice(0, 19) + 'Z';

  const catMeta = isDe ? 'Konfiguration' : 'Configuration';
  const catInput = isDe ? 'Eingabeparameter' : 'Input Parameters';
  const catStoich = isDe ? 'Stöchiometrie (pro t CO₂)' : 'Stoichiometry (per t CO₂)';
  const catAnnual = isDe ? 'Jahresbilanz (8.000 h/a)' : 'Annual Mass Balance (8,000 h/yr)';
  const catEnergy = isDe ? 'Energiebedarf' : 'Energy Demand';
  const catSizing = isDe ? 'Container-Auslegung' : 'Modular 40-ft Sizing';
  const catEmissions = isDe ? 'Netto-CO₂-Bilanz' : 'Net CO₂ Balance';
  const catEcon = isDe ? 'Wirtschaftlichkeit (OPEX)' : 'Economics (OPEX)';
  const catRef = isDe ? 'Referenzmodell' : 'Reference Model';

  const rows: Array<[string, string, string, string, string]> = [
    colHeaders as [string, string, string, string, string],
    [
      catMeta,
      isDe ? 'Plattform / Verfahren' : 'Platform / Process',
      'Plant Lab · CARBOLITH Bosch',
      '-',
      `CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O`,
    ],
    [catMeta, isDe ? 'Export-Zeitstempel (UTC)' : 'Export Timestamp (UTC)', timestamp, 'ISO-8601', ''],
    [catMeta, simCopy.presetsTitle, presetLabel, '-', simCopy.presets[inputs.presetId].flueCo2Pct],
    [catMeta, ctrlCopy.reactorModeLabel, reactorModeLabel, '-', ''],
    [catMeta, expCopy.reactorTempLabel, formatCsvNumber(reactorTempC, lang, 0), '°C', ''],
    [catMeta, expCopy.scenarioLabel, scenarioLabel, '-', ''],

    [catInput, ctrlCopy.annualCo2Label, formatCsvNumber(inputs.annualCo2Tonnes, lang, 0), 't/a', ''],
    [
      catInput,
      ctrlCopy.electrolyzerLabel,
      formatCsvNumber(inputs.electrolyzerKwhPerKgH2, lang, 1),
      'kWh/kg H₂',
      '',
    ],
    [catInput, ctrlCopy.captureTechLabel, captureTechLabel, '-', ''],
    [catInput, ctrlCopy.wasteHeatLabel, formatCsvNumber(inputs.wasteHeatCoveragePct, lang, 0), '%', ''],
    [catInput, ctrlCopy.waterRecoveryLabel, formatCsvNumber(inputs.waterRecoveryPct, lang, 0), '%', ''],
    [catInput, ctrlCopy.bulkDensityLabel, formatCsvNumber(inputs.bulkDensityKgM3, lang, 0), 'kg/m³', ''],
    [
      catInput,
      ctrlCopy.elecPriceLabel,
      formatCsvNumber(inputs.electricityPriceEurPerMwh, lang, 0),
      '€/MWh',
      '',
    ],
    [catInput, ctrlCopy.gridMixLabel, gridLabel, '-', ''],
    [
      catInput,
      ctrlCopy.gridIntensityLabel,
      formatCsvNumber(inputs.gridIntensityGCo2PerKwh, lang, 1),
      'g CO₂e/kWh',
      '',
    ],
    [
      catInput,
      outCopy.etsPriceLabel,
      formatCsvNumber(inputs.etsPriceEurPerTCo2, lang, 0),
      '€/t CO₂',
      '',
    ],
    [
      catInput,
      outCopy.carbonTierLabel,
      carbonTierLabel,
      '-',
      simCopy.carbonTiers[inputs.carbonProductTier].qualityCaveat,
    ],
    [catInput, outCopy.carbonPriceLabel, formatCsvNumber(inputs.carbonPriceEurPerTC, lang, 0), '€/t C', ''],

    [catStoich, outCopy.co2InLabel, formatCsvNumber(output.perTonneCo2Kg.co2In, lang, 1), 'kg', ''],
    [catStoich, outCopy.h2InLabel, formatCsvNumber(output.perTonneCo2Kg.h2In, lang, 1), 'kg', ''],
    [catStoich, outCopy.carbonOutLabel, formatCsvNumber(output.perTonneCo2Kg.cOut, lang, 1), 'kg', ''],
    [catStoich, outCopy.h2oLoopLabel, formatCsvNumber(output.perTonneCo2Kg.h2oOut, lang, 1), 'kg', ''],

    [catAnnual, outCopy.co2InLabel, formatCsvNumber(output.annual.co2InputTonnes, lang, 1), 't/a', ''],
    [catAnnual, outCopy.h2InLabel, formatCsvNumber(output.annual.h2InputTonnes, lang, 1), 't/a', ''],
    [
      catAnnual,
      outCopy.carbonOutLabel,
      formatCsvNumber(output.annual.carbonOutputTonnes, lang, 1),
      't/a',
      '',
    ],
    [catAnnual, outCopy.h2oLoopLabel, formatCsvNumber(output.annual.h2oLoopTonnes, lang, 1), 't/a', ''],
    [
      catAnnual,
      outCopy.makeupWaterLabel,
      formatCsvNumber(output.annual.makeupWaterM3Yr, lang, 0),
      'm³/a',
      '',
    ],
    [
      catAnnual,
      outCopy.carbonBulkVolLabel,
      formatCsvNumber(output.annual.carbonBulkVolumeM3Yr, lang, 0),
      'm³/a',
      '',
    ],
    [
      catAnnual,
      outCopy.carbonTrueVolLabel,
      formatCsvNumber(output.annual.carbonTrueVolumeM3Yr, lang, 0),
      'm³/a',
      '',
    ],
    [
      catAnnual,
      outCopy.massConservationLabel,
      formatCsvNumber(output.annual.massConservationDeltaTonnes, lang, 6),
      't/a',
      outCopy.massConservationPass,
    ],

    [
      catEnergy,
      outCopy.electrolyzerPowerLabel,
      formatCsvNumber(output.energy.electrolyzerMw, lang, 2),
      'MW',
      '',
    ],
    [
      catEnergy,
      outCopy.electrolyzerEnergyLabel,
      formatCsvNumber(output.energy.electrolyzerMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.captureElecLabel,
      formatCsvNumber(output.energy.captureElecMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.captureHeatLabel,
      formatCsvNumber(output.energy.captureNetHeatMwhThYr, lang, 0),
      'MWh_th/a',
      '',
    ],
    [
      catEnergy,
      outCopy.boschBopLabel,
      formatCsvNumber(output.energy.boschBopMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.totalElecLabel,
      formatCsvNumber(output.energy.totalElecMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.specificElecLabel,
      formatCsvNumber(output.energy.specificElecMwhPerTCo2, lang, 2),
      'MWh/t CO₂',
      '',
    ],

    [
      catSizing,
      outCopy.electrolyzerContainersLabel,
      formatCsvNumber(output.sizing.electrolyzerContainers, lang, 0),
      outCopy.containerUnit,
      '',
    ],
    [
      catSizing,
      outCopy.captureContainersLabel,
      formatCsvNumber(output.sizing.capturePretreatContainers, lang, 0),
      outCopy.containerUnit,
      '',
    ],
    [
      catSizing,
      outCopy.reactorContainersLabel,
      formatCsvNumber(output.sizing.reactorCarbonContainers, lang, 0),
      outCopy.containerUnit,
      '',
    ],
    [
      catSizing,
      outCopy.totalContainersLabel,
      formatCsvNumber(output.sizing.totalContainers40Ft, lang, 0),
      `40-ft ${outCopy.containerUnit}`,
      '',
    ],
    [catSizing, outCopy.footprintLabel, formatCsvNumber(output.sizing.footprintM2, lang, 0), 'm²', ''],

    [
      catEmissions,
      outCopy.elecEmissionsLabel,
      formatCsvNumber(output.emissions.elecEmissionsTonnesYr, lang, 0),
      't CO₂e/a',
      '',
    ],
    [
      catEmissions,
      outCopy.thermalEmissionsLabel,
      formatCsvNumber(output.emissions.thermalEmissionsTonnesYr, lang, 0),
      't CO₂e/a',
      '',
    ],
    [
      catEmissions,
      outCopy.netAbatedLabel,
      formatCsvNumber(output.emissions.netCo2AbatedTonnesYr, lang, 0),
      't CO₂/a',
      '',
    ],
    [
      catEmissions,
      outCopy.netAbatementPctLabel,
      formatCsvNumber(output.emissions.netAbatementPct, lang, 1),
      '%',
      '',
    ],
    [
      catEmissions,
      outCopy.breakevenLabel,
      formatCsvNumber(output.emissions.breakevenGridIntensityGPerKwh, lang, 1),
      'g CO₂e/kWh',
      '',
    ],

    [catEcon, outCopy.elecCostLabel, formatCsvNumber(output.economics.elecCostEurYr, lang, 0), '€/a', ''],
    [catEcon, outCopy.heatCostLabel, formatCsvNumber(output.economics.heatCostEurYr, lang, 0), '€/a', ''],
    [
      catEcon,
      outCopy.consumablesCostLabel,
      formatCsvNumber(output.economics.consumablesCostEurYr, lang, 0),
      '€/a',
      '',
    ],
    [
      catEcon,
      outCopy.totalOpexAnnualLabel,
      formatCsvNumber(output.economics.totalOpexEurYr, lang, 0),
      '€/a',
      '',
    ],
    [
      catEcon,
      outCopy.totalOpexPerTLabel,
      formatCsvNumber(output.economics.totalOpexEurPerTCo2, lang, 0),
      '€/t CO₂',
      '',
    ],
    [
      catEcon,
      outCopy.etsCreditLabel,
      formatCsvNumber(output.economics.etsAvoidanceEurPerTCo2, lang, 0),
      '€/t CO₂',
      '',
    ],
    [
      catEcon,
      outCopy.carbonRevenueLabel,
      formatCsvNumber(output.economics.carbonRevenueEurPerTCo2, lang, 0),
      '€/t CO₂',
      '',
    ],
    [
      catEcon,
      outCopy.netAfterCorridorLabel,
      formatCsvNumber(output.economics.netCostAfterCorridorEurPerTCo2, lang, 0),
      '€/t CO₂',
      '',
    ],

    [catRef, expCopy.assumptionsTitle, expCopy.assumptionsBody, '-', dict.shell.common.referenceModelTag],
  ];

  const serialized = rows
    .map((row) => row.map((cell) => escapeCsvField(cell, delimiter)).join(delimiter))
    .join('\r\n');

  return `\uFEFF${serialized}\r\n`;
}

export function downloadSimulatorCsv(params: SimulatorCsvExportParams): {
  filename: string;
  csv: string;
} {
  const csv = buildSimulatorCsv(params);
  const filename = buildSimulatorCsvFilename(params.inputs);

  if (typeof document !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return { filename, csv };
}
