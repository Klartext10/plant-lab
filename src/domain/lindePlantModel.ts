import type {
  LindeOperatingScenarioId,
  LindeProcessMode,
  LindeSimulationOutput,
  LindeSimulatorInputs,
} from '../utils/lindePhysics';

export type LindeModuleId =
  | 'air-intake'
  | 'compressor'
  | 'molsieb'
  | 'heat-exchanger'
  | 'jt-valve'
  | 'rectification-tanks';

export type LindeStreamId =
  | 'ambient_air'
  | 'compressed_air'
  | 'purified_air'
  | 'cold_hp_air'
  | 'cold_return_gas'
  | 'lox_liquid'
  | 'lin_liquid';

export interface LindeModuleSpec {
  id: LindeModuleId;
  tag: string;
  tempRange: string;
  pressureRange: string;
  isColdboxInternal: boolean;
  connectedStreams: LindeStreamId[];
  operatingNoteDe: string;
  operatingNoteEn: string;
  materialsDe: string;
  materialsEn: string;
}

export interface LindeStreamFlowSpec {
  id: LindeStreamId;
  fromUnit: string;
  toUnit: string;
  visibleInModes: LindeProcessMode[];
  massFlowKgPerHr: number;
  annualTonnesPerYr: number;
  tempHint: string;
  pressureHint: string;
  compositionNoteDe: string;
  compositionNoteEn: string;
}

export interface LindeTopologySnapshot {
  mode: LindeProcessMode;
  operatingScenario: LindeOperatingScenarioId;
  modules: LindeModuleSpec[];
  streams: LindeStreamFlowSpec[];
}

export function buildLindeTopology(
  inputs: LindeSimulatorInputs,
  output: LindeSimulationOutput,
  operatingScenario: LindeOperatingScenarioId,
): LindeTopologySnapshot {
  const { mode, highPressureBar, precoolTempC } = inputs;
  const { annual, thermodynamics } = output;

  const flowMultiplier =
    operatingScenario === 'blowdown' ? 0 : operatingScenario === 'molsieb-icing' ? 0.35 : 1;

  const totalAirKgHr = annual.airFeedKgPerHr * flowMultiplier;
  const liquidKgHr = (annual.totalLiquidProductTonnesYr * 1000 * flowMultiplier) / 8000;
  const returnGasKgHr = (annual.returnGasTonnesYr * 1000 * flowMultiplier) / 8000;
  const loxKgHr =
    mode === 'double-linde' ? (annual.loxTonnesYr * 1000 * flowMultiplier) / 8000 : liquidKgHr;
  const linKgHr =
    mode === 'double-linde' ? (annual.linTonnesYr * 1000 * flowMultiplier) / 8000 : 0;

  const compTempC = Math.round(95 + (highPressureBar - 50) * 0.125); // ~114..120 °C at 200..250 bar
  const pStr = `${Math.round(highPressureBar)} bar`;
  const precoolStr = `${Math.round(precoolTempC)} °C`;
  const postThrottleStr = `${thermodynamics.postThrottleTempC.toFixed(1)} °C`;

  const modules: LindeModuleSpec[] = [
    {
      id: 'air-intake',
      tag: 'L-100',
      tempRange: '15–25 °C',
      pressureRange: '1,0 bar',
      isColdboxInternal: false,
      connectedStreams: ['ambient_air'],
      operatingNoteDe:
        'Mehrstufige Taschen- und HEPA-Ansaugfilter entfernen Feinstaub (> 0,3 µm), Aerosole und Rußpartikel vor dem Verdichtereintritt.',
      operatingNoteEn:
        'Multi-stage pocket and HEPA intake filters remove particulates (> 0.3 µm), aerosols, and soot ahead of compressor suction.',
      materialsDe: 'Verzinktes Filtergehäuse · Glasfaser-HEPA-Patronen (F9/E11)',
      materialsEn: 'Galvanized filter housing · Glass-fiber HEPA cartridges (F9/E11)',
    },
    {
      id: 'compressor',
      tag: 'L-200',
      tempRange: `35 bis +${compTempC} °C`,
      pressureRange: `1 → ${pStr}`,
      isColdboxInternal: false,
      connectedStreams: ['ambient_air', 'compressed_air'],
      operatingNoteDe:
        mode === 'double-linde'
          ? `Mehrstufiger Turboverdichter mit Zwischenkühlung und ${Math.round(thermodynamics.mediumPressureBar)} bar Mitteldruck-Stufe reduziert isotherme Antriebsleistung.`
          : `Mehrstufiger Hochdruckverdichter verdichtet gefilterte Luft auf ${pStr} mit Zwischenkühlern zur Abfuhr der Kompressionswärme.`,
      operatingNoteEn:
        mode === 'double-linde'
          ? `Multi-stage turbocompressor with intercooling and ${Math.round(thermodynamics.mediumPressureBar)} bar medium-pressure stage reduces shaft power.`
          : `Multi-stage high-pressure compressor raises filtered air to ${pStr} with intercoolers rejecting compression heat.`,
      materialsDe: 'Chrom-Nickel-Laufräder · Rohrbündel-Zwischenkühler (Kühlwasser)',
      materialsEn: 'CrNi impellers · Shell-and-tube intercoolers (cooling water)',
    },
    {
      id: 'molsieb',
      tag: 'L-300',
      tempRange: `15 → ${precoolStr}`,
      pressureRange: pStr,
      isColdboxInternal: false,
      connectedStreams: ['compressed_air', 'purified_air'],
      operatingNoteDe:
        operatingScenario === 'molsieb-icing'
          ? 'WARNUNG: Adsorber-Durchbruch! Rest-H₂O und CO₂ dringen in die Coldbox ein und vereisen den Gegenstrom-Wärmetauscher.'
          : `Zwillings-Zeolith-Adsorber (13X/Al₂O₃) trocknen auf Taupunkt < -75 °C und entfernen CO₂ (< 1 ppm) vor der Vorkühlung auf ${precoolStr}.`,
      operatingNoteEn:
        operatingScenario === 'molsieb-icing'
          ? 'WARNING: Adsorber breakthrough! Residual H₂O and CO₂ enter the coldbox and ice up the counterflow heat exchanger.'
          : `Twin zeolite adsorbers (13X/Al₂O₃) dry air to dew point < -75 °C and strip CO₂ (< 1 ppm) prior to precooling to ${precoolStr}.`,
      materialsDe: 'Zeolith-13X-Schüttung · Aktiviertes Al₂O₃ · NH₃/CO₂-Vorkühler',
      materialsEn: 'Zeolite 13X beds · Activated Al₂O₃ · NH₃/CO₂ precooler',
    },
    {
      id: 'heat-exchanger',
      tag: 'L-400',
      tempRange: `${precoolStr} → -172 °C`,
      pressureRange: `${pStr} / 1,2 bar`,
      isColdboxInternal: true,
      connectedStreams: ['purified_air', 'cold_hp_air', 'cold_return_gas'],
      operatingNoteDe:
        'Gelöteter Aluminium-Plattenwärmetauscher (PFHE) in der Perlit-isolierten Coldbox kühlt das Hochdruckgas im Gegenstrom mit kaltem Rückgas bis nahe den Sättigungsbereich.',
      operatingNoteEn:
        'Brazed aluminum plate-fin heat exchanger (PFHE) inside the perlite-insulated coldbox cools HP air against returning cold gas near saturation.',
      materialsDe: 'Gelötetes Aluminium EN AW-3003 (PFHE) · Perlit-Schüttisolierung',
      materialsEn: 'Brazed aluminum EN AW-3003 (PFHE) · Perlite insulation',
    },
    {
      id: 'jt-valve',
      tag: 'L-500',
      tempRange: `-172 → ${postThrottleStr}`,
      pressureRange: `${pStr} → 1,2 bar`,
      isColdboxInternal: true,
      connectedStreams: ['cold_hp_air', 'cold_return_gas'],
      operatingNoteDe: `Isenthalpe Drosselung (h = const., μ_JT = ${thermodynamics.jtCoeffKPerBar.toFixed(2)} K/bar, ΔT = ${thermodynamics.jtDeltaTK.toFixed(1)} K) erzeugt ${thermodynamics.liquidYieldPct.toFixed(1)} % Flüssiganteil pro Durchgang.`,
      operatingNoteEn: `Isenthalpic throttling (h = const., μ_JT = ${thermodynamics.jtCoeffKPerBar.toFixed(2)} K/bar, ΔT = ${thermodynamics.jtDeltaTK.toFixed(1)} K) yields ${thermodynamics.liquidYieldPct.toFixed(1)}% liquid per pass.`,
      materialsDe: 'Kryo-Nadelventil (Edelstahl 1.4301) · Vakuum-verlängerte Spindel',
      materialsEn: 'Cryogenic needle valve (SS 304) · Extended stem bonnet',
    },
    {
      id: 'rectification-tanks',
      tag: 'L-600',
      tempRange: '-196 bis -183 °C',
      pressureRange: '1,2–5,5 bar',
      isColdboxInternal: true,
      connectedStreams:
        mode === 'double-linde'
          ? ['cold_return_gas', 'lox_liquid', 'lin_liquid']
          : ['cold_return_gas', 'lox_liquid'],
      operatingNoteDe:
        mode === 'double-linde'
          ? 'Linde-Doppelsäule (Drucksäule ~5,5 bar + Niederdrucksäule ~1,2 bar mit Hauptkondensator) trennt N₂ (-195,8 °C), Ar (-185,8 °C) und O₂ (-183,0 °C) in vakuumisolierte Kryotanks.'
          : 'Phasenabscheider sammelt Flüssigluft (-194,3 °C) im Kryotank; unkondensierter Dampf strömt als kaltes Rückgas zum Gegenstrom-WT zurück.',
      operatingNoteEn:
        mode === 'double-linde'
          ? 'Linde double column (HP ~5.5 bar + LP ~1.2 bar coupled via main condenser) separates N₂ (-195.8 °C), Ar (-185.8 °C), and O₂ (-183.0 °C) into vacuum-insulated tanks.'
          : 'Phase separator collects liquid air (-194.3 °C) in a vacuum tank; uncondensed vapor returns to counterflow exchanger.',
      materialsDe: 'Siebboden-/Packungskolonne (Al/Cu) · Doppelwand-Vakuumtanks (Perlit)',
      materialsEn: 'Sieve-tray/packed column (Al/Cu) · Double-wall vacuum cryo tanks',
    },
  ];

  const streams: LindeStreamFlowSpec[] = [
    {
      id: 'ambient_air',
      fromUnit: 'L-100',
      toUnit: 'L-200',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: totalAirKgHr,
      annualTonnesPerYr: annual.airFeedTonnesYr * flowMultiplier,
      tempHint: '20 °C',
      pressureHint: '1,0 bar',
      compositionNoteDe: '78,1 Vol.-% N₂ · 20,9 Vol.-% O₂ · 0,93 Vol.-% Ar (gefiltert)',
      compositionNoteEn: '78.1 vol% N₂ · 20.9 vol% O₂ · 0.93 vol% Ar (filtered)',
    },
    {
      id: 'compressed_air',
      fromUnit: 'L-200',
      toUnit: 'L-300',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: totalAirKgHr,
      annualTonnesPerYr: annual.airFeedTonnesYr * flowMultiplier,
      tempHint: `+${compTempC} → 35 °C`,
      pressureHint: pStr,
      compositionNoteDe: 'Mehrstufig verdichtete Prozessluft vor H₂O-/CO₂-Adsorption',
      compositionNoteEn: 'Multi-stage compressed process air prior to H₂O/CO₂ adsorption',
    },
    {
      id: 'purified_air',
      fromUnit: 'L-300',
      toUnit: 'L-400',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: totalAirKgHr,
      annualTonnesPerYr: annual.airFeedTonnesYr * flowMultiplier,
      tempHint: precoolStr,
      pressureHint: pStr,
      compositionNoteDe: 'Trockene, CO₂-freie Druckluft (755,6 kg N₂ + 231,6 kg O₂ + 12,8 kg Ar pro t)',
      compositionNoteEn: 'Dry, CO₂-free air (755.6 kg N₂ + 231.6 kg O₂ + 12.8 kg Ar per t)',
    },
    {
      id: 'cold_hp_air',
      fromUnit: 'L-400',
      toUnit: 'L-500',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: totalAirKgHr,
      annualTonnesPerYr: annual.airFeedTonnesYr * flowMultiplier,
      tempHint: '-172 °C',
      pressureHint: pStr,
      compositionNoteDe: 'Tiefgekühltes Hochdruckfluid vor Joule-Thomson-Entspannung',
      compositionNoteEn: 'Subcooled high-pressure fluid entering Joule-Thomson valve',
    },
    {
      id: 'cold_return_gas',
      fromUnit: 'L-600',
      toUnit: 'L-400',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: returnGasKgHr,
      annualTonnesPerYr: annual.returnGasTonnesYr * flowMultiplier,
      tempHint: '-190 → +15 °C',
      pressureHint:
        mode === 'double-linde' ? `${Math.round(thermodynamics.mediumPressureBar)} / 1,2 bar` : '1,2 bar',
      compositionNoteDe:
        mode === 'double-linde'
          ? 'Kaltes Rück- & Restgas zur Wärmerückgewinnung + Mitteldruck-Rückführung'
          : 'Kaltes unkondensiertes Restgas kühlt Hochdruckstrom im Gegenstrom vor',
      compositionNoteEn:
        mode === 'double-linde'
          ? 'Cold return/tail gas for heat recovery + medium-pressure recycle'
          : 'Cold uncondensed vapor precooling incoming HP air in counterflow',
    },
    {
      id: 'lox_liquid',
      fromUnit: 'L-600',
      toUnit: 'LOX-TANK',
      visibleInModes: ['simple-linde', 'double-linde'],
      massFlowKgPerHr: loxKgHr,
      annualTonnesPerYr:
        (mode === 'double-linde' ? annual.loxTonnesYr : annual.liquidAirTonnesYr) *
        flowMultiplier,
      tempHint: mode === 'double-linde' ? '-183,0 °C' : '-194,3 °C',
      pressureHint: '1,3 bar',
      compositionNoteDe:
        mode === 'double-linde'
          ? 'Flüssigsauerstoff LOX (O₂) + Rohargon-Seitenfraktion (Ar: -185,8 °C)'
          : 'Flüssigluft-Produktgemisch (N₂/O₂/Ar) im Kryo-Speichertank',
      compositionNoteEn:
        mode === 'double-linde'
          ? 'Liquid oxygen LOX (O₂) + crude argon side draw (Ar: -185.8 °C)'
          : 'Liquid air product mixture (N₂/O₂/Ar) in cryogenic tank',
    },
    {
      id: 'lin_liquid',
      fromUnit: 'L-600',
      toUnit: 'LIN-TANK',
      visibleInModes: ['double-linde'],
      massFlowKgPerHr: linKgHr,
      annualTonnesPerYr: annual.linTonnesYr * flowMultiplier,
      tempHint: '-195,8 °C',
      pressureHint: '1,2 bar',
      compositionNoteDe: 'Flüssigstickstoff LIN (N₂) vom Kopf der Niederdrucksäule',
      compositionNoteEn: 'Liquid nitrogen LIN (N₂) from low-pressure column top',
    },
  ];

  return {
    mode,
    operatingScenario,
    modules,
    streams,
  };
}
