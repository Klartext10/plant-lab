import { AlertTriangle, CheckCircle2, Download, Printer } from 'lucide-react';
import { useLindePlant } from '../../context/LindePlantContext';
import { downloadLindeSimulatorCsv } from '../../domain/exportLindeDatasheet';
import {
  formatEnergyMwhYr,
  formatInteger,
  formatMassFlowKgH,
  formatMassKg,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatPowerMw,
  formatSpecificEnergyKwhKg,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { LINDE_BOILING_POINTS_C } from '../../utils/lindePhysics';
import { ChemText } from '../../components/common/ChemText';
import { CopyLinkButton } from '../../components/common/CopyLinkButton';
import { MetricCard } from '../../components/common/MetricCard';
import { LindeMassBalanceChart } from '../../components/linde/LindeMassBalanceChart';
import { LindeSimulatorControls } from '../../components/linde/LindeSimulatorControls';
import '../../components/simulator/simulator.css';

export function LindeSimulatorView() {
  const { lang, t } = useWorkbench();
  const { inputs, output, operatingScenario, getShareableUrl } = useLindePlant();

  const lindeCopy = t.linde;
  const simCopy = lindeCopy.simulator;
  const outCopy = simCopy.outputs;
  const expCopy = simCopy.export;
  const { perTonneAirKg, annual, thermodynamics, energy, sizing } = output;

  const handleExportCsv = () => {
    downloadLindeSimulatorCsv({
      inputs,
      output,
      operatingScenario,
      lang,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="simulator-view" aria-labelledby="heading-linde-simulator">
      <div className="simulator-view__header no-print">
        <div>
          <h1 id="heading-linde-simulator" className="simulator-view__title">
            <ChemText text={simCopy.title} />
          </h1>
          <p className="simulator-view__subtitle">
            <ChemText text={simCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{lindeCopy.common.referenceModelTag}</span>
      </div>

      <div
        className="simulator-export-bar no-print"
        data-testid="linde-export-bar"
        role="group"
        aria-label={expCopy.barAriaLabel}
      >
        <button
          type="button"
          className="btn btn--primary"
          data-testid="linde-export-csv"
          onClick={handleExportCsv}
        >
          <Download size={15} aria-hidden="true" />
          <span>{expCopy.csvLabel}</span>
        </button>

        <button
          type="button"
          className="btn"
          data-testid="linde-export-print"
          onClick={handlePrint}
        >
          <Printer size={15} aria-hidden="true" />
          <span>{expCopy.printLabel}</span>
        </button>

        <CopyLinkButton
          testId="linde-sim-copy-link"
          buildUrl={getShareableUrl}
          ariaLabel={lindeCopy.header.copyLinkAriaLabel}
        />
      </div>

      {/* Print / PDF Datasheet reusing global @media print layout */}
      <div className="print-only print-datasheet" data-testid="linde-print-datasheet">
        <div className="print-datasheet__header">
          <div>
            <h1 className="print-datasheet__title">
              <ChemText text={expCopy.datasheetTitle} />
            </h1>
            <p className="print-datasheet__subtitle">
              <ChemText text={expCopy.datasheetSubtitle} />
            </p>
          </div>
          <span className="reference-badge">{lindeCopy.common.referenceModelTag}</span>
        </div>

        <div className="print-datasheet__section">
          <h2 className="print-datasheet__heading">{expCopy.parametersTitle}</h2>
          <div className="print-datasheet__grid">
            <div>
              <strong>{simCopy.presetsTitle}:</strong>{' '}
              <ChemText text={simCopy.presets[inputs.presetId].name} />
            </div>
            <div>
              <strong>{simCopy.controls.modeLabel}:</strong>{' '}
              <ChemText text={lindeCopy.modes[inputs.mode]} />
            </div>
            <div>
              <strong>{simCopy.controls.annualAirLabel}:</strong>{' '}
              {formatMassTonnesYr(inputs.annualAirTonnes, lang, 0)} (
              {formatMassFlowKgH(annual.airFeedKgPerHr, lang, 0)})
            </div>
            <div>
              <strong>{simCopy.controls.highPressureLabel}:</strong>{' '}
              {formatInteger(inputs.highPressureBar, lang)} bar
            </div>
            <div>
              <strong>{simCopy.controls.precoolTempLabel}:</strong>{' '}
              {formatTemperatureC(inputs.precoolTempC, lang, 0)}
            </div>
            <div>
              <strong>{expCopy.scenarioLabel}:</strong>{' '}
              <ChemText text={lindeCopy.scenarios[operatingScenario].label} />
            </div>
            <div>
              <strong>{lindeCopy.thermo.readouts.liquidYieldLabel}:</strong>{' '}
              {formatPercent(thermodynamics.liquidYieldPct, lang, 2)} (
              {formatMassTonnesYr(annual.totalLiquidProductTonnesYr, lang, 1)})
            </div>
            <div>
              <strong>{outCopy.specificEnergyLabel}:</strong>{' '}
              {formatSpecificEnergyKwhKg(energy.specificEnergyKwhPerKgProduct, lang, 2)} (
              {formatEnergyMwhYr(energy.totalElecMwhYr, lang, 0)})
            </div>
          </div>
        </div>

        <div className="print-datasheet__section">
          <h2 className="print-datasheet__heading">{expCopy.equationsTitle}</h2>
          <ul className="print-datasheet__equations">
            <li>
              <ChemText
                text={`${formatMassKg(perTonneAirKg.n2Kg, lang, 1)} N₂ + ${formatMassKg(perTonneAirKg.o2Kg, lang, 1)} O₂ + ${formatMassKg(perTonneAirKg.arKg, lang, 1)} Ar = ${formatMassKg(perTonneAirKg.airInKg, lang, 1)}`}
              />
            </li>
            <li>
              <ChemText
                text={`Joule-Thomson (h = const.): μ_JT = ${formatNumber(thermodynamics.jtCoeffKPerBar, lang, 3)} K/bar · ΔT_JT = ${formatNumber(thermodynamics.jtDeltaTK, lang, 1)} K`}
              />
            </li>
            <li>
              <ChemText
                text={`N₂ (${formatTemperatureC(LINDE_BOILING_POINTS_C.n2, lang, 1)}) · Ar (${formatTemperatureC(LINDE_BOILING_POINTS_C.ar, lang, 1)}) · O₂ (${formatTemperatureC(LINDE_BOILING_POINTS_C.o2, lang, 1)})`}
              />
            </li>
          </ul>
        </div>

        <div className="print-datasheet__section">
          <h2 className="print-datasheet__heading">{expCopy.assumptionsTitle}</h2>
          <p className="print-datasheet__notes">
            <ChemText text={expCopy.assumptionsBody} />
          </p>
        </div>
      </div>

      <p className="view-shell__meta no-print">
        <ChemText text={simCopy.referenceNotice} />
      </p>

      {operatingScenario !== 'optimal' && (
        <div
          className="alert-banner no-print"
          role="alert"
          data-testid="linde-sim-fault-banner"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>
                <ChemText text={lindeCopy.scenarios[operatingScenario].warningTitle} />
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                <ChemText text={lindeCopy.scenarios[operatingScenario].warningBody} />
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="simulator-layout">
        <LindeSimulatorControls />

        <div className="simulator-results">
          {/* Exact Mass Balance */}
          <div className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">{outCopy.massBalanceTitle}</h2>
              <span className="badge badge--hydrogen">{outCopy.massConservationPass}</span>
            </div>

            <div className="mass-conservation-bar" data-testid="linde-mass-conservation">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                <CheckCircle2 size={15} aria-hidden="true" />
                {outCopy.massConservationLabel}
              </span>
              <span className="mono tabular-nums" style={{ fontWeight: 700 }}>
                Δ = {formatNumber(annual.massConservationDeltaTonnes, lang, 2)} t/a
              </span>
            </div>

            <div style={{ overflowX: 'auto', marginTop: '12px' }}>
              <table className="stoich-table">
                <thead>
                  <tr>
                    <th>{outCopy.perTonneTitle}</th>
                    <th style={{ textAlign: 'right' }}>{formatMassKg(1000, lang, 0)} Luft</th>
                    <th style={{ textAlign: 'right' }}>{outCopy.annualTitle}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <ChemText text={outCopy.n2Label} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneAirKg.n2Kg, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.n2FeedTonnesYr, lang, 1)}</td>
                  </tr>
                  <tr>
                    <td>
                      <ChemText text={outCopy.o2Label} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneAirKg.o2Kg, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.o2FeedTonnesYr, lang, 1)}</td>
                  </tr>
                  <tr>
                    <td>
                      <ChemText text={outCopy.arLabel} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneAirKg.arKg, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.arFeedTonnesYr, lang, 1)}</td>
                  </tr>
                  <tr>
                    <td>
                      <strong>
                        <ChemText text={outCopy.airInLabel} />
                      </strong>
                    </td>
                    <td data-numeric="true">
                      <strong>{formatMassKg(perTonneAirKg.airInKg, lang, 1)}</strong>
                    </td>
                    <td data-numeric="true">
                      <strong>{formatMassTonnesYr(annual.airFeedTonnesYr, lang, 1)}</strong>
                    </td>
                  </tr>
                  {inputs.mode === 'double-linde' ? (
                    <>
                      <tr>
                        <td>
                          <ChemText text={outCopy.loxOutLabel} />
                        </td>
                        <td data-numeric="true">—</td>
                        <td data-numeric="true">{formatMassTonnesYr(annual.loxTonnesYr, lang, 1)}</td>
                      </tr>
                      <tr>
                        <td>
                          <ChemText text={outCopy.linOutLabel} />
                        </td>
                        <td data-numeric="true">—</td>
                        <td data-numeric="true">{formatMassTonnesYr(annual.linTonnesYr, lang, 1)}</td>
                      </tr>
                      <tr>
                        <td>
                          <ChemText text={outCopy.arOutLabel} />
                        </td>
                        <td data-numeric="true">—</td>
                        <td data-numeric="true">{formatMassTonnesYr(annual.arTonnesYr, lang, 1)}</td>
                      </tr>
                    </>
                  ) : (
                    <tr>
                      <td>
                        <ChemText text={outCopy.liquidAirLabel} />
                      </td>
                      <td data-numeric="true">—</td>
                      <td data-numeric="true">
                        {formatMassTonnesYr(annual.liquidAirTonnesYr, lang, 1)}
                      </td>
                    </tr>
                  )}
                  <tr>
                    <td>
                      <ChemText text={outCopy.returnGasLabel} />
                    </td>
                    <td data-numeric="true">—</td>
                    <td data-numeric="true">
                      {formatMassTonnesYr(annual.returnGasTonnesYr, lang, 1)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="sim-metrics-grid" style={{ marginTop: '12px' }}>
              <MetricCard
                compact
                label={lindeCopy.thermo.readouts.liquidYieldLabel}
                value={formatPercent(thermodynamics.liquidYieldPct, lang, 1)}
                subtext={formatMassTonnesYr(annual.totalLiquidProductTonnesYr, lang, 1)}
              />
              <MetricCard
                compact
                label={lindeCopy.thermo.readouts.jtDeltaTLabel}
                value={`${formatNumber(thermodynamics.jtDeltaTK, lang, 1)} K`}
                subtext={`μ_JT = ${formatNumber(thermodynamics.jtCoeffKPerBar, lang, 2)} K/bar`}
              />
            </div>
          </div>

          <LindeMassBalanceChart mode={inputs.mode} output={output} lang={lang} t={t} />

          {/* Energy & Reference Plant Modules */}
          <div className="sim-two-col">
            <div className="panel">
              <div className="simulator-section-head">
                <h2 className="simulator-section-title">{outCopy.energyTitle}</h2>
                <span className="badge">
                  {formatSpecificEnergyKwhKg(energy.specificEnergyKwhPerKgProduct, lang, 2)}
                </span>
              </div>
              <div className="sim-metrics-grid">
                <MetricCard
                  compact
                  label={outCopy.avgPowerLabel}
                  value={formatPowerMw(energy.avgElecPowerMw, lang, 2)}
                  subtext={formatEnergyMwhYr(energy.totalElecMwhYr, lang, 0)}
                />
                <MetricCard
                  compact
                  label={outCopy.compressorPowerLabel}
                  value={formatEnergyMwhYr(energy.compressorElecMwhYr, lang, 0)}
                  subtext={`${formatInteger(inputs.highPressureBar, lang)} bar`}
                />
                <MetricCard
                  compact
                  label={outCopy.precoolPowerLabel}
                  value={formatEnergyMwhYr(energy.precoolerElecMwhYr, lang, 0)}
                  subtext={formatTemperatureC(inputs.precoolTempC, lang, 0)}
                />
                <MetricCard
                  compact
                  label={outCopy.bopPowerLabel}
                  value={formatEnergyMwhYr(energy.bopElecMwhYr, lang, 0)}
                />
              </div>
            </div>

            <div className="panel">
              <div className="simulator-section-head">
                <h2 className="simulator-section-title">{outCopy.sizingTitle}</h2>
                <span className="reference-badge">{lindeCopy.common.referenceModelTag}</span>
              </div>

              <div
                className="metric-card"
                data-tone="neutral"
                style={{ marginBottom: '12px' }}
              >
                <span className="metric-card__label">{outCopy.totalModulesLabel}</span>
                <div
                  className="metric-card__value mono tabular-nums"
                  data-testid="linde-sim-modules"
                >
                  {formatInteger(sizing.totalPlantModules, lang)} {outCopy.moduleUnit}
                </div>
                <span className="metric-card__subtext">
                  {outCopy.footprintLabel}: {formatInteger(sizing.estimatedFootprintM2, lang)} m²
                </span>
              </div>

              <div className="container-breakdown">
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.compressorTrainsLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.compressorTrains, lang)}
                  </span>
                </div>
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.molsiebSkidsLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.molsiebSkids, lang)}
                  </span>
                </div>
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.coldboxModulesLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.coldboxModules, lang)}
                  </span>
                </div>
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.cryoTanksLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.cryoTankCount, lang)}
                  </span>
                </div>
              </div>

              <p className="control-group__help" style={{ marginTop: '10px' }}>
                <ChemText text={outCopy.sizingDisclaimer} />
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
