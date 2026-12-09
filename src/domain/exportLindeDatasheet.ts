import { de } from '../i18n/de';
import { en } from '../i18n/en';
import type { Language } from './types';
import {
  LINDE_BOILING_POINTS_C,
  type LindeOperatingScenarioId,
  type LindeSimulationOutput,
  type LindeSimulatorInputs,
} from '../utils/lindePhysics';
import { escapeCsvField } from './exportDatasheet';

export const LINDE_CSV_FILENAME = 'plant-lab-linde-auslegung.csv';

export interface LindeCsvExportParams {
  inputs: LindeSimulatorInputs;
  output: LindeSimulationOutput;
  operatingScenario: LindeOperatingScenarioId;
  lang: Language;
  generatedAt?: string;
}

function formatCsvNumber(value: number, lang: Language, decimals: number): string {
  if (!Number.isFinite(value)) return '';
  const factor = 10 ** decimals;
  const rounded = Math.round(value * factor) / factor;
  const safeValue = Object.is(rounded, -0) ? 0 : rounded;
  const fixed = safeValue.toFixed(decimals);
  return lang === 'de' ? fixed.replace('.', ',') : fixed;
}

export function buildLindeSimulatorCsv({
  inputs,
  output,
  operatingScenario,
  lang,
  generatedAt,
}: LindeCsvExportParams): string {
  const delimiter: ',' | ';' = lang === 'de' ? ';' : ',';
  const dict = lang === 'de' ? de : en;
  const lindeCopy = dict.linde;
  const simCopy = lindeCopy.simulator;
  const outCopy = simCopy.outputs;
  const ctrlCopy = simCopy.controls;
  const expCopy = simCopy.export;

  const isDe = lang === 'de';
  const colHeaders = isDe
    ? ['Kategorie', 'Parameter', 'Wert', 'Einheit', 'Hinweis']
    : ['Category', 'Parameter', 'Value', 'Unit', 'Note'];

  const presetLabel = simCopy.presets[inputs.presetId].name;
  const modeLabel = lindeCopy.modes[inputs.mode];
  const scenarioLabel = lindeCopy.scenarios[operatingScenario].label;
  const timestamp = generatedAt ?? new Date().toISOString().slice(0, 19) + 'Z';

  const catMeta = isDe ? 'Konfiguration' : 'Configuration';
  const catInput = isDe ? 'Eingabeparameter' : 'Input Parameters';
  const catAirBase = isDe ? 'Luftzusammensetzung (je 1.000 kg)' : 'Air Composition (per 1,000 kg)';
  const catAnnual = isDe ? 'Jahresbilanz (8.000 h/a)' : 'Annual Balance (8,000 h/yr)';
  const catThermo = isDe ? 'Joule-Thomson-Thermodynamik' : 'Joule-Thomson Thermodynamics';
  const catEnergy = isDe ? 'Energiebedarf' : 'Energy Demand';
  const catSizing = isDe ? 'Referenz-Anlagenmodule' : 'Reference Plant Sizing';
  const catRef = isDe ? 'Referenzmodell' : 'Reference Model';

  const rows: Array<[string, string, string, string, string]> = [
    colHeaders as [string, string, string, string, string],
    [
      catMeta,
      isDe ? 'Plattform / Verfahren' : 'Platform / Process',
      'Plant Lab · CRYO-LINDE',
      '-',
      'Luft (N₂, O₂, Ar) → LOX (O₂) + LIN (N₂) + Ar',
    ],
    [catMeta, isDe ? 'Export-Zeitstempel (UTC)' : 'Export Timestamp (UTC)', timestamp, 'ISO-8601', ''],
    [catMeta, simCopy.presetsTitle, presetLabel, '-', simCopy.presets[inputs.presetId].purityNote],
    [catMeta, ctrlCopy.modeLabel, modeLabel, '-', ''],
    [catMeta, expCopy.scenarioLabel, scenarioLabel, '-', ''],

    [catInput, ctrlCopy.annualAirLabel, formatCsvNumber(inputs.annualAirTonnes, lang, 0), 't/a', ''],
    [
      catInput,
      isDe ? 'Stündlicher Luftmassenstrom' : 'Hourly Air Mass Flow',
      formatCsvNumber(output.annual.airFeedKgPerHr, lang, 1),
      'kg/h',
      '8.000 h/a',
    ],
    [
      catInput,
      ctrlCopy.highPressureLabel,
      formatCsvNumber(inputs.highPressureBar, lang, 0),
      'bar',
      '',
    ],
    [
      catInput,
      ctrlCopy.precoolTempLabel,
      formatCsvNumber(inputs.precoolTempC, lang, 0),
      '°C',
      '',
    ],

    [catAirBase, outCopy.airInLabel, formatCsvNumber(output.perTonneAirKg.airInKg, lang, 1), 'kg', ''],
    [
      catAirBase,
      outCopy.n2Label,
      formatCsvNumber(output.perTonneAirKg.n2Kg, lang, 1),
      'kg',
      `Sdp. ${formatCsvNumber(LINDE_BOILING_POINTS_C.n2, lang, 1)} °C`,
    ],
    [
      catAirBase,
      outCopy.o2Label,
      formatCsvNumber(output.perTonneAirKg.o2Kg, lang, 1),
      'kg',
      `Sdp. ${formatCsvNumber(LINDE_BOILING_POINTS_C.o2, lang, 1)} °C`,
    ],
    [
      catAirBase,
      outCopy.arLabel,
      formatCsvNumber(output.perTonneAirKg.arKg, lang, 1),
      'kg',
      `Sdp. ${formatCsvNumber(LINDE_BOILING_POINTS_C.ar, lang, 1)} °C`,
    ],

    [
      catThermo,
      lindeCopy.thermo.readouts.liquidYieldLabel,
      formatCsvNumber(output.thermodynamics.liquidYieldPct, lang, 2),
      '%',
      '',
    ],
    [
      catThermo,
      lindeCopy.thermo.readouts.jtCoeffLabel,
      formatCsvNumber(output.thermodynamics.jtCoeffKPerBar, lang, 3),
      'K/bar',
      'h = const.',
    ],
    [
      catThermo,
      lindeCopy.thermo.readouts.jtDeltaTLabel,
      formatCsvNumber(output.thermodynamics.jtDeltaTK, lang, 1),
      'K',
      '',
    ],
    [
      catThermo,
      lindeCopy.thermo.readouts.inversionPressureLabel,
      formatCsvNumber(output.thermodynamics.inversionPressureBar, lang, 1),
      'bar',
      'T_inv ≈ +330 °C (1 bar)',
    ],

    [
      catAnnual,
      outCopy.airInLabel,
      formatCsvNumber(output.annual.airFeedTonnesYr, lang, 1),
      't/a',
      '',
    ],
    [
      catAnnual,
      outCopy.liquidProductLabel,
      formatCsvNumber(output.annual.totalLiquidProductTonnesYr, lang, 1),
      't/a',
      '',
    ],
    [
      catAnnual,
      outCopy.returnGasLabel,
      formatCsvNumber(output.annual.returnGasTonnesYr, lang, 1),
      't/a',
      '',
    ],
    [
      catAnnual,
      outCopy.liquidAirLabel,
      formatCsvNumber(output.annual.liquidAirTonnesYr, lang, 1),
      't/a',
      '',
    ],
    [catAnnual, outCopy.loxOutLabel, formatCsvNumber(output.annual.loxTonnesYr, lang, 1), 't/a', ''],
    [catAnnual, outCopy.linOutLabel, formatCsvNumber(output.annual.linTonnesYr, lang, 1), 't/a', ''],
    [catAnnual, outCopy.arOutLabel, formatCsvNumber(output.annual.arTonnesYr, lang, 1), 't/a', ''],
    [
      catAnnual,
      outCopy.massConservationLabel,
      formatCsvNumber(output.annual.massConservationDeltaTonnes, lang, 6),
      't/a',
      outCopy.massConservationPass,
    ],

    [
      catEnergy,
      outCopy.compressorPowerLabel,
      formatCsvNumber(output.energy.compressorElecMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.precoolPowerLabel,
      formatCsvNumber(output.energy.precoolerElecMwhYr, lang, 0),
      'MWh/a',
      '',
    ],
    [
      catEnergy,
      outCopy.bopPowerLabel,
      formatCsvNumber(output.energy.bopElecMwhYr, lang, 0),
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
      outCopy.avgPowerLabel,
      formatCsvNumber(output.energy.avgElecPowerMw, lang, 2),
      'MW',
      '',
    ],
    [
      catEnergy,
      outCopy.specificEnergyLabel,
      formatCsvNumber(output.energy.specificEnergyKwhPerKgProduct, lang, 3),
      'kWh/kg',
      '',
    ],

    [
      catSizing,
      outCopy.compressorTrainsLabel,
      formatCsvNumber(output.sizing.compressorTrains, lang, 0),
      outCopy.moduleUnit,
      '',
    ],
    [
      catSizing,
      outCopy.molsiebSkidsLabel,
      formatCsvNumber(output.sizing.molsiebSkids, lang, 0),
      outCopy.moduleUnit,
      '',
    ],
    [
      catSizing,
      outCopy.coldboxModulesLabel,
      formatCsvNumber(output.sizing.coldboxModules, lang, 0),
      outCopy.moduleUnit,
      '',
    ],
    [
      catSizing,
      outCopy.cryoTanksLabel,
      formatCsvNumber(output.sizing.cryoTankCount, lang, 0),
      outCopy.moduleUnit,
      '',
    ],
    [
      catSizing,
      outCopy.totalModulesLabel,
      formatCsvNumber(output.sizing.totalPlantModules, lang, 0),
      outCopy.moduleUnit,
      '',
    ],
    [
      catSizing,
      outCopy.footprintLabel,
      formatCsvNumber(output.sizing.estimatedFootprintM2, lang, 0),
      'm²',
      '',
    ],

    [catRef, expCopy.assumptionsTitle, expCopy.assumptionsBody, '-', lindeCopy.common.referenceModelTag],
  ];

  const serialized = rows
    .map((row) => row.map((cell) => escapeCsvField(cell, delimiter)).join(delimiter))
    .join('\r\n');

  return `\uFEFF${serialized}\r\n`;
}

export function downloadLindeSimulatorCsv(params: LindeCsvExportParams): {
  filename: string;
  csv: string;
} {
  const csv = buildLindeSimulatorCsv(params);
  const filename = LINDE_CSV_FILENAME;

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
