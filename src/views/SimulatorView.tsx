import { AlertTriangle, CheckCircle2, Download, Printer } from 'lucide-react';
import { downloadSimulatorCsv } from '../domain/exportDatasheet';
import {
  formatCurrencyEurPerMwh,
  formatCurrencyEurPerTC,
  formatCurrencyEurPerTCo2,
  formatEnergyMwhYr,
  formatEnthalpyKjMol,
  formatGridIntensity,
  formatInteger,
  formatMassKg,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatPowerMw,
  formatSpecificEnergyKwhKg,
  formatSpecificEnergyMwhT,
  formatTemperatureC,
  formatVolumeM3Yr,
} from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { CopyLinkButton } from '../components/common/CopyLinkButton';
import { MetricCard } from '../components/common/MetricCard';
import { EconomicsCorridorPanel } from '../components/simulator/EconomicsCorridorPanel';
import { MassBalanceChart } from '../components/simulator/MassBalanceChart';
import { SimulatorControls } from '../components/simulator/SimulatorControls';
import '../components/simulator/simulator.css';

export function SimulatorView() {
  const { lang, t } = useWorkbench();
  const { inputs, output, reactorTempC, operatingScenario } = useSimulation();
  const simCopy = t.plantSimulator.simulator;
  const outCopy = simCopy.outputs;
  const expCopy = simCopy.export;

  const { perTonneCo2Kg, annual, energy, sizing, emissions } = output;

  const handleExportCsv = () => {
    downloadSimulatorCsv({
      inputs,
      output,
      reactorTempC,
      operatingScenario,
      lang,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const reactorModeLabel =
    inputs.reactorMode === 's-bosch' ? t.shell.common.sBoschTwoStage : t.shell.common.singleStage;
  const captureTechLabel =
    inputs.captureTech === 'amine'
      ? simCopy.controls.captureAmineLabel
      : simCopy.controls.capturePsaLabel;

  return (
    <section className="simulator-view" aria-labelledby="heading-simulator">
      <div className="simulator-view__header no-print">
        <div>
          <h1 id="heading-simulator" className="simulator-view__title">
            <ChemText text={simCopy.title} />
          </h1>
          <p className="simulator-view__subtitle">
            <ChemText text={simCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{t.shell.common.referenceModelTag}</span>
      </div>

      <div
        className="simulator-export-bar no-print"
        data-testid="sim-export-bar"
        role="group"
        aria-label={expCopy.barAriaLabel}
      >
        <button
          type="button"
          className="btn btn--primary"
          data-testid="sim-export-csv"
          onClick={handleExportCsv}
        >
          <Download size={15} aria-hidden="true" />
          <span>{expCopy.csvLabel}</span>
        </button>

        <button
          type="button"
          className="btn"
          data-testid="sim-export-print"
          onClick={handlePrint}
        >
          <Printer size={15} aria-hidden="true" />
          <span>{expCopy.printLabel}</span>
        </button>

        <CopyLinkButton testId="sim-copy-link" />
      </div>

      <div className="print-only print-datasheet" data-testid="sim-print-datasheet">
        <div className="print-datasheet__header">
          <div>
            <h1 className="print-datasheet__title">
              <ChemText text={expCopy.datasheetTitle} />
            </h1>
            <p className="print-datasheet__subtitle">
              <ChemText text={expCopy.datasheetSubtitle} />
            </p>
          </div>
          <span className="reference-badge">{t.shell.common.referenceModelTag}</span>
        </div>

        <div className="print-datasheet__section">
          <h2 className="print-datasheet__heading">{expCopy.parametersTitle}</h2>
          <div className="print-datasheet__grid">
            <div>
              <strong>{simCopy.presetsTitle}:</strong>{' '}
              <ChemText text={simCopy.presets[inputs.presetId].name} />
            </div>
            <div>
              <strong>{simCopy.controls.reactorModeLabel}:</strong>{' '}
              <ChemText text={reactorModeLabel} />
            </div>
            <div>
              <strong>{expCopy.reactorTempLabel}:</strong>{' '}
              {formatTemperatureC(reactorTempC, lang, 0)}
            </div>
            <div>
              <strong>{expCopy.scenarioLabel}:</strong>{' '}
              <ChemText text={expCopy.scenarioNames[operatingScenario]} />
            </div>
            <div>
              <strong>
                <ChemText text={simCopy.controls.annualCo2Label} />:
              </strong>{' '}
              {formatMassTonnesYr(inputs.annualCo2Tonnes, lang, 0)}
            </div>
            <div>
              <strong>
                <ChemText text={simCopy.controls.electrolyzerLabel} />:
              </strong>{' '}
              <ChemText
                text={`${formatSpecificEnergyKwhKg(inputs.electrolyzerKwhPerKgH2, lang, 1)} H₂`}
              />
            </div>
            <div>
              <strong>
                <ChemText text={simCopy.controls.captureTechLabel} />:
              </strong>{' '}
              <ChemText text={captureTechLabel} />
            </div>
            <div>
              <strong>{simCopy.controls.wasteHeatLabel}:</strong>{' '}
              {formatPercent(inputs.wasteHeatCoveragePct, lang, 0)}
            </div>
            <div>
              <strong>
                <ChemText text={simCopy.controls.waterRecoveryLabel} />:
              </strong>{' '}
              {formatPercent(inputs.waterRecoveryPct, lang, 0)}
            </div>
            <div>
              <strong>
                <ChemText text={simCopy.controls.gridMixLabel} />:
              </strong>{' '}
              <ChemText text={simCopy.gridPresets[inputs.gridPresetId].name} /> (
              <ChemText text={formatGridIntensity(inputs.gridIntensityGCo2PerKwh, lang, 1)} />)
            </div>
            <div>
              <strong>{simCopy.controls.elecPriceLabel}:</strong>{' '}
              {formatCurrencyEurPerMwh(inputs.electricityPriceEurPerMwh, lang, 0)}
            </div>
            <div>
              <strong>{outCopy.etsPriceLabel}:</strong>{' '}
              <ChemText text={formatCurrencyEurPerTCo2(inputs.etsPriceEurPerTCo2, lang, 0)} />
            </div>
            <div>
              <strong>{outCopy.carbonTierLabel}:</strong>{' '}
              <ChemText text={simCopy.carbonTiers[inputs.carbonProductTier].name} /> (
              {formatCurrencyEurPerTC(inputs.carbonPriceEurPerTC, lang, 0)})
            </div>
          </div>
        </div>

        <div className="print-datasheet__section">
          <h2 className="print-datasheet__heading">{expCopy.equationsTitle}</h2>
          <ul className="print-datasheet__equations">
            <li>
              <ChemText
                text={`CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O(g) · ΔH°₂₉₈ = ${formatEnthalpyKjMol(-90.1, lang, 1)}`}
              />
            </li>
            <li>
              <ChemText
                text={`CO₂ + 2 H₂ ⇌ C(s) + 2 H₂O(l) · ΔH°₂₉₈ = ${formatEnthalpyKjMol(-178.1, lang, 1)}`}
              />
            </li>
            <li>
              <ChemText
                text={`${formatMassKg(perTonneCo2Kg.co2In, lang, 1)} CO₂ + ${formatMassKg(perTonneCo2Kg.h2In, lang, 1)} H₂ → ${formatMassKg(perTonneCo2Kg.cOut, lang, 1)} C(s) + ${formatMassKg(perTonneCo2Kg.h2oOut, lang, 1)} H₂O`}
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

      {emissions.isNetCo2Negative && (
        <div
          className="alert-banner"
          role="alert"
          data-testid="net-co2-warning"
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <div>
              <strong>
                <ChemText text={outCopy.netNegativeAlertTitle} />
              </strong>
              <p style={{ margin: '4px 0 0', fontSize: '13px' }}>
                <ChemText text={outCopy.netNegativeAlertBody} />
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="simulator-layout">
        <SimulatorControls />

        <div className="simulator-results">
          {/* Stoichiometric Mass Balance */}
          <div className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">{outCopy.massBalanceTitle}</h2>
              <span className="badge badge--hydrogen">{outCopy.massConservationPass}</span>
            </div>

            <div className="mass-conservation-bar" data-testid="sim-mass-conservation">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                <CheckCircle2 size={15} aria-hidden="true" />
                {outCopy.massConservationLabel}
              </span>
              <span className="mono tabular-nums" style={{ fontWeight: 700 }}>
                Δ = {formatNumber(annual.massConservationDeltaTonnes, lang, 2)} t/a (
                {formatNumber(0, lang, 1)})
              </span>
            </div>

            <div style={{ overflowX: 'auto', marginTop: '12px' }}>
              <table className="stoich-table">
                <thead>
                  <tr>
                    <th>{outCopy.perTonneTitle}</th>
                    <th style={{ textAlign: 'right' }}>{formatMassKg(1000, lang, 0)} CO₂</th>
                    <th style={{ textAlign: 'right' }}>{outCopy.annualTitle}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <ChemText text={`${outCopy.inputLabel}: ${outCopy.co2InLabel}`} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneCo2Kg.co2In, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.co2InputTonnes, lang, 1)}</td>
                  </tr>
                  <tr>
                    <td>
                      <ChemText text={`${outCopy.inputLabel}: ${outCopy.h2InLabel}`} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneCo2Kg.h2In, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.h2InputTonnes, lang, 1)}</td>
                  </tr>
                  <tr>
                    <td>
                      <ChemText text={`${outCopy.outputLabel}: ${outCopy.carbonOutLabel}`} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneCo2Kg.cOut, lang, 1)}</td>
                    <td data-numeric="true">
                      {formatMassTonnesYr(annual.carbonOutputTonnes, lang, 1)}
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <ChemText text={`${outCopy.outputLabel}: ${outCopy.h2oLoopLabel}`} />
                    </td>
                    <td data-numeric="true">{formatMassKg(perTonneCo2Kg.h2oOut, lang, 1)}</td>
                    <td data-numeric="true">{formatMassTonnesYr(annual.h2oLoopTonnes, lang, 1)}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="sim-metrics-grid" style={{ marginTop: '12px' }}>
              <MetricCard
                compact
                label={outCopy.carbonBulkVolLabel}
                value={formatVolumeM3Yr(annual.carbonBulkVolumeM3Yr, lang, 0)}
                subtext={`${formatInteger(inputs.bulkDensityKgM3, lang)} kg/m³`}
              />
              <MetricCard
                compact
                label={outCopy.carbonTrueVolLabel}
                value={formatVolumeM3Yr(annual.carbonTrueVolumeM3Yr, lang, 0)}
                subtext={`${outCopy.makeupWaterLabel}: ${formatVolumeM3Yr(annual.makeupWaterM3Yr, lang, 0)}`}
              />
            </div>
          </div>

          <MassBalanceChart output={output} lang={lang} t={t} />

          {/* Energy & Modular 40-ft Container Sizing */}
          <div className="sim-two-col">
            <div className="panel">
              <div className="simulator-section-head">
                <h2 className="simulator-section-title">{outCopy.energyTitle}</h2>
                <span className="badge">
                  <ChemText text={formatSpecificEnergyMwhT(energy.specificElecMwhPerTCo2, lang, 2)} />
                </span>
              </div>
              <div className="sim-metrics-grid">
                <MetricCard
                  compact
                  label={outCopy.electrolyzerPowerLabel}
                  value={formatPowerMw(energy.electrolyzerMw, lang, 2)}
                  subtext={formatEnergyMwhYr(energy.electrolyzerMwhYr, lang, 0)}
                />
                <MetricCard
                  compact
                  label={outCopy.totalElecLabel}
                  value={formatEnergyMwhYr(energy.totalElecMwhYr, lang, 0)}
                  subtext={`${outCopy.captureElecLabel}: ${formatEnergyMwhYr(energy.captureElecMwhYr, lang, 0)}`}
                />
                <MetricCard
                  compact
                  label={outCopy.captureHeatLabel}
                  value={formatEnergyMwhYr(energy.captureNetHeatMwhThYr, lang, 0)}
                  unit="th"
                />
                <MetricCard
                  compact
                  label={outCopy.boschBopLabel}
                  value={formatEnergyMwhYr(energy.boschBopMwhYr, lang, 0)}
                />
              </div>
            </div>

            <div className="panel">
              <div className="simulator-section-head">
                <h2 className="simulator-section-title">{outCopy.sizingTitle}</h2>
                <span className="reference-badge">{t.shell.common.referenceModelTag}</span>
              </div>

              <div
                className="metric-card"
                data-tone="neutral"
                style={{ marginBottom: '12px' }}
              >
                <span className="metric-card__label">{outCopy.totalContainersLabel}</span>
                <div
                  className="metric-card__value mono tabular-nums"
                  data-testid="sim-containers"
                >
                  {formatInteger(sizing.totalContainers40Ft, lang)} × 40-ft {outCopy.containerUnit}
                </div>
                <span className="metric-card__subtext">
                  {outCopy.footprintLabel}: {formatInteger(sizing.footprintM2, lang)} m²
                </span>
              </div>

              <div className="container-breakdown">
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.electrolyzerContainersLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.electrolyzerContainers, lang)}
                  </span>
                </div>
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.captureContainersLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.capturePretreatContainers, lang)}
                  </span>
                </div>
                <div className="container-subbox">
                  <span className="container-subbox__label">{outCopy.reactorContainersLabel}</span>
                  <span className="container-subbox__val">
                    {formatInteger(sizing.reactorCarbonContainers, lang)}
                  </span>
                </div>
              </div>

              <p className="control-group__help" style={{ marginTop: '10px' }}>
                <ChemText text={outCopy.sizingDisclaimer} />
              </p>
            </div>
          </div>

          {/* Net-CO₂ & Grid Mix Balance */}
          <div className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">
                <ChemText text={outCopy.emissionsTitle} />
              </h2>
              <span
                className={`badge ${
                  emissions.isNetCo2Negative
                    ? 'badge--danger'
                    : emissions.netAbatementPct < 20
                      ? 'badge--thermal'
                      : 'badge--hydrogen'
                }`}
              >
                {emissions.isNetCo2Negative
                  ? outCopy.netNegativeAlertTitle
                  : emissions.netAbatementPct < 20
                    ? outCopy.nearBreakevenStatus
                    : outCopy.netPositiveStatus}
              </span>
            </div>

            <div className="sim-metrics-grid">
              <MetricCard
                compact
                label={outCopy.netAbatedLabel}
                value={formatMassTonnesYr(emissions.netCo2AbatedTonnesYr, lang, 0)}
                tone={emissions.isNetCo2Negative ? 'danger' : 'positive'}
                subtext={`${outCopy.netAbatementPctLabel}: ${formatPercent(emissions.netAbatementPct, lang, 1, true)}`}
              />
              <MetricCard
                compact
                label={outCopy.breakevenLabel}
                value={formatGridIntensity(emissions.breakevenGridIntensityGPerKwh, lang, 1)}
                subtext={`${outCopy.elecEmissionsLabel}: ${formatMassTonnesYr(emissions.elecEmissionsTonnesYr, lang, 0)} · ${outCopy.thermalEmissionsLabel}: ${formatMassTonnesYr(emissions.thermalEmissionsTonnesYr, lang, 0)}`}
              />
            </div>
          </div>

          <EconomicsCorridorPanel />
        </div>
      </div>
    </section>
  );
}
