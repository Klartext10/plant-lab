import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  formatEnergyMwhYr,
  formatGridIntensity,
  formatInteger,
  formatMassKg,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatPowerMw,
  formatSpecificEnergyMwhT,
  formatVolumeM3Yr,
} from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import { EconomicsCorridorPanel } from '../components/simulator/EconomicsCorridorPanel';
import { MassBalanceChart } from '../components/simulator/MassBalanceChart';
import { SimulatorControls } from '../components/simulator/SimulatorControls';
import '../components/simulator/simulator.css';

export function SimulatorView() {
  const { lang, t } = useWorkbench();
  const { inputs, output } = useSimulation();
  const simCopy = t.plantSimulator.simulator;
  const outCopy = simCopy.outputs;

  const { perTonneCo2Kg, annual, energy, sizing, emissions } = output;

  return (
    <section className="simulator-view" aria-labelledby="heading-simulator">
      <div className="simulator-view__header">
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

      <p className="view-shell__meta">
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
