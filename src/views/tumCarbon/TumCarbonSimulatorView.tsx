import { AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';
import { useTumCarbon } from '../../context/TumCarbonContext';
import {
  TUM_CARBON_GRID_PRESETS,
  TUM_CARBON_PRESETS,
} from '../../domain/tumCarbonPhysics';
import {
  formatGridIntensity,
  formatInteger,
  formatMassFlowKgH,
  formatNumber,
  formatPercent,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import { TumCarbonMassBalanceChart } from '../../components/tumCarbon/TumCarbonMassBalanceChart';
import '../../components/simulator/simulator.css';

export function TumCarbonSimulatorView() {
  const { inputs, output, applyPreset, applyGridPreset, updateInput, resetToDefault } =
    useTumCarbon();
  const { lang, t } = useWorkbench();

  const simCopy = t.tumCarbon.simulator;
  const ctrl = simCopy.controls;
  const outCopy = simCopy.outputs;
  const { massBalance, cryo, energy, annual, emissions, scaleContext } = output;

  return (
    <section
      className="simulator-view"
      data-testid="tum-carbon-simulator"
      aria-labelledby="heading-tc-simulator"
    >
      <div className="simulator-view__header">
        <div>
          <h1 id="heading-tc-simulator" className="simulator-view__title">
            <ChemText text={simCopy.title} />
          </h1>
          <p className="simulator-view__subtitle">
            <ChemText text={simCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{simCopy.referenceBanner}</span>
      </div>

      <div className="simulator-layout">
        {/* Left column: Presets & Parametric Controls */}
        <div className="simulator-controls">
          <article className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">
                <ChemText text={simCopy.presetsTitle} />
              </h2>
              <button
                type="button"
                className="btn"
                data-testid="tc-sim-reset"
                onClick={resetToDefault}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>{ctrl.resetLabel}</span>
              </button>
            </div>

            <div className="simulator-presets-grid">
              {TUM_CARBON_PRESETS.map((preset) => {
                const presetCopy = simCopy.presets[preset.id];
                const isSelected = inputs.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className="preset-card"
                    data-testid={`tc-preset-${preset.id}`}
                    aria-pressed={isSelected}
                    onClick={() => applyPreset(preset.id)}
                  >
                    <span className="preset-card__name">
                      <ChemText text={presetCopy.name} />
                    </span>
                    <span className="preset-card__meta">
                      <ChemText text={presetCopy.hint} />
                    </span>
                  </button>
                );
              })}
            </div>
          </article>

          <article className="panel">
            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-capture-rate">
                  <ChemText text={ctrl.captureRateLabel} />
                </label>
                <span className="control-group__value">
                  {formatMassFlowKgH(inputs.targetCo2CaptureKgPerHr, lang, 2)}
                </span>
              </div>
              <input
                id="tc-input-capture-rate"
                data-testid="tc-input-capture-rate"
                type="range"
                min={0.1}
                max={250}
                step={0.05}
                value={inputs.targetCo2CaptureKgPerHr}
                onChange={(e) =>
                  updateInput({ targetCo2CaptureKgPerHr: Number(e.target.value) })
                }
              />
              <p className="control-group__help">
                <ChemText text={ctrl.captureRateHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-ambient-temp">
                  <ChemText text={ctrl.ambientTempLabel} />
                </label>
                <span className="control-group__value">
                  {formatTemperatureC(inputs.ambientTempC, lang, 0)}
                </span>
              </div>
              <input
                id="tc-input-ambient-temp"
                data-testid="tc-input-ambient-temp"
                type="range"
                min={-10}
                max={40}
                step={1}
                value={inputs.ambientTempC}
                onChange={(e) => updateInput({ ambientTempC: Number(e.target.value) })}
              />
              <p className="control-group__help">
                <ChemText text={ctrl.ambientTempHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-rh">
                  <ChemText text={ctrl.relativeHumidityLabel} />
                </label>
                <span className="control-group__value">
                  {formatPercent(inputs.relativeHumidityPct, lang, 0)}
                </span>
              </div>
              <input
                id="tc-input-rh"
                data-testid="tc-input-rh"
                type="range"
                min={10}
                max={95}
                step={1}
                value={inputs.relativeHumidityPct}
                onChange={(e) => updateInput({ relativeHumidityPct: Number(e.target.value) })}
              />
              <p className="control-group__help">
                <ChemText text={ctrl.relativeHumidityHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-dac-eff">
                  <ChemText text={ctrl.dacEffLabel} />
                </label>
                <span className="control-group__value">
                  {formatPercent(inputs.dacCaptureEfficiencyPct, lang, 0)}
                </span>
              </div>
              <input
                id="tc-input-dac-eff"
                data-testid="tc-input-dac-eff"
                type="range"
                min={40}
                max={85}
                step={1}
                value={inputs.dacCaptureEfficiencyPct}
                onChange={(e) =>
                  updateInput({ dacCaptureEfficiencyPct: Number(e.target.value) })
                }
              />
              <p className="control-group__help">
                <ChemText text={ctrl.dacEffHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-cryo-temp">
                  <ChemText text={ctrl.cryoTempLabel} />
                </label>
                <span className="control-group__value">
                  {formatTemperatureC(inputs.cryoTempC, lang, 1)}
                </span>
              </div>
              <input
                id="tc-input-cryo-temp"
                data-testid="tc-input-cryo-temp"
                type="range"
                min={-120}
                max={40}
                step={0.5}
                value={inputs.cryoTempC}
                onChange={(e) => updateInput({ cryoTempC: Number(e.target.value) })}
              />
              <p className="control-group__help">
                <ChemText text={ctrl.cryoTempHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-cryo-pressure">
                  <ChemText text={ctrl.cryoPressureLabel} />
                </label>
                <span className="control-group__value">
                  {formatNumber(inputs.cryoPressureBar, lang, 2)} bar
                </span>
              </div>
              <input
                id="tc-input-cryo-pressure"
                data-testid="tc-input-cryo-pressure"
                type="range"
                min={0.5}
                max={80}
                step={0.01}
                value={inputs.cryoPressureBar}
                onChange={(e) => updateInput({ cryoPressureBar: Number(e.target.value) })}
              />
              <p className="control-group__help">
                <ChemText text={ctrl.cryoPressureHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-handling-loss">
                  <ChemText text={ctrl.handlingLossLabel} />
                </label>
                <span className="control-group__value">
                  {formatPercent(inputs.handlingSublimationLossPct, lang, 1)}
                </span>
              </div>
              <input
                id="tc-input-handling-loss"
                data-testid="tc-input-handling-loss"
                type="range"
                min={0}
                max={15}
                step={0.5}
                value={inputs.handlingSublimationLossPct}
                onChange={(e) =>
                  updateInput({ handlingSublimationLossPct: Number(e.target.value) })
                }
              />
              <p className="control-group__help">
                <ChemText text={ctrl.handlingLossHelp} />
              </p>
            </div>

            <div className="control-group">
              <div className="control-group__head">
                <span className="control-group__label">{ctrl.gridMixLabel}</span>
              </div>
              <div className="segmented-group" style={{ marginBottom: '8px' }}>
                {TUM_CARBON_GRID_PRESETS.map((grid) => (
                  <button
                    key={grid.id}
                    type="button"
                    className="segmented-btn"
                    data-testid={`tc-grid-preset-${grid.id}`}
                    aria-pressed={inputs.gridPresetId === grid.id}
                    onClick={() => applyGridPreset(grid.id)}
                  >
                    {simCopy.gridPresets[grid.id].name}
                  </button>
                ))}
              </div>
              <div className="control-group__head">
                <label className="control-group__label" htmlFor="tc-input-grid-intensity">
                  <ChemText text={ctrl.gridIntensityLabel} />
                </label>
                <span className="control-group__value">
                  {formatGridIntensity(inputs.gridIntensityGCo2PerKwh, lang)}
                </span>
              </div>
              <input
                id="tc-input-grid-intensity"
                data-testid="tc-input-grid-intensity"
                type="range"
                min={0}
                max={850}
                step={1}
                value={inputs.gridIntensityGCo2PerKwh}
                onChange={(e) =>
                  updateInput({ gridIntensityGCo2PerKwh: Number(e.target.value) })
                }
              />
              <p className="control-group__help">
                <ChemText text={ctrl.gridIntensityHelp} />
              </p>
            </div>
          </article>
        </div>

        {/* Right column: Live Balances, Energy & Warnings */}
        <div className="simulator-results">
          {cryo.dryIceYieldPct <= 0 && (
            <div
              className="alert-banner"
              data-testid="tc-no-deposition-warning"
              role="alert"
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  <ChemText text={outCopy.noDepositionWarningTitle} />
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <ChemText text={outCopy.noDepositionWarningBody} />
              </p>
            </div>
          )}

          {emissions.isNetCo2Negative && (
            <div className="alert-banner" data-testid="tc-net-co2-warning" role="alert">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  <ChemText text={outCopy.netWarningTitle} />
                </span>
              </div>
              <p style={{ margin: '6px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <ChemText text={outCopy.netWarningBody} />
              </p>
            </div>
          )}

          <article className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">
                <ChemText text={outCopy.massBalanceTitle} />
              </h2>
              <span
                className="badge badge--hydrogen"
                data-testid="tc-mass-conservation"
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>
                  {outCopy.massConservationLabel}:{' '}
                  {formatNumber(massBalance.massConservationDeltaKgPerHr, lang, 2)} kg/h (
                  {outCopy.massConservationPass})
                </span>
              </span>
            </div>

            <div className="tc-grid-3">
              <MetricCard
                compact
                label={outCopy.inputLabel}
                value={formatNumber(massBalance.totalMassInKgPerHr, lang, 1)}
                unit="kg/h"
                subtext={`${outCopy.dryAirLabel}: ${formatMassFlowKgH(massBalance.dryAirKgPerHr, lang, 1)}`}
              />
              <MetricCard
                compact
                label={outCopy.outputLabel}
                value={formatNumber(massBalance.totalMassOutKgPerHr, lang, 1)}
                unit="kg/h"
                subtext={`${outCopy.airVolumeFlowLabel}: ${formatInteger(massBalance.airVolumetricFlowM3PerHr, lang)} m³/h`}
              />
              <MetricCard
                compact
                label={outCopy.airCo2MassRatioLabel}
                value={`${formatInteger(massBalance.airToCo2MassRatio, lang)}:1`}
                subtext={`${formatInteger(inputs.ambientCo2Ppm, lang)} ppm CO₂`}
              />
              <MetricCard
                compact
                label={outCopy.h2oCondensateLabel}
                value={formatNumber(massBalance.h2oCondensateKgPerHr, lang, 2)}
                unit="kg/h"
                subtext={`${formatPercent(inputs.relativeHumidityPct, lang, 0)} RH`}
              />
              <MetricCard
                compact
                label={outCopy.dryIceLabel}
                value={formatNumber(massBalance.dryIceKgPerHr, lang, 2)}
                unit="kg/h"
                tone={cryo.dryIceYieldPct > 0 ? 'positive' : 'warning'}
                subtext={formatPercent(cryo.dryIceYieldPct, lang, 1)}
              />
              <MetricCard
                compact
                label={outCopy.storedCo2Label}
                value={formatNumber(massBalance.storedCo2KgPerHr, lang, 2)}
                unit="kg/h"
                tone={massBalance.storedCo2KgPerHr > 0 ? 'positive' : 'warning'}
                subtext={`${outCopy.handlingLossLabel}: ${formatMassFlowKgH(massBalance.handlingLossKgPerHr, lang, 2)}`}
              />
            </div>
          </article>

          <TumCarbonMassBalanceChart output={output} lang={lang} t={t} />

          <article className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">
                <ChemText text={outCopy.energyTitle} />
              </h2>
            </div>

            <div className="tc-grid-3">
              <MetricCard
                compact
                label={outCopy.totalElecLabel}
                value={formatNumber(energy.totalElecKw, lang, 2)}
                unit="kW"
                subtext={`${formatNumber(energy.annualElecMwhYr, lang, 2)} MWh/a`}
              />
              <MetricCard
                compact
                label={outCopy.blowerElecLabel}
                value={formatNumber(energy.blowerElecKw, lang, 2)}
                unit="kW"
              />
              <MetricCard
                compact
                label={outCopy.cryoElecLabel}
                value={formatNumber(energy.cryoElecKw, lang, 2)}
                unit="kW"
                subtext={`${outCopy.cryoCopLabel}: ${formatNumber(cryo.cryoCop, lang, 2)}`}
              />
              <MetricCard
                compact
                label={outCopy.desorptionHeatLabel}
                value={formatNumber(energy.desorptionThermalKw, lang, 2)}
                unit="kW_th"
                subtext={`${formatNumber(energy.annualThermalMwhYr, lang, 2)} MWh/a`}
              />
              <MetricCard
                compact
                label={outCopy.specificElecLabel}
                value={
                  energy.specificElecMwhPerTCo2Stored !== null
                    ? formatNumber(energy.specificElecMwhPerTCo2Stored, lang, 2)
                    : '—'
                }
                unit="MWh/t CO₂"
              />
              <MetricCard
                compact
                label={outCopy.specificHeatLabel}
                value={
                  energy.specificThermalMwhPerTCo2Stored !== null
                    ? formatNumber(energy.specificThermalMwhPerTCo2Stored, lang, 2)
                    : '—'
                }
                unit="MWh/t CO₂"
              />
            </div>
          </article>

          <article className="panel">
            <div className="simulator-section-head">
              <h2 className="simulator-section-title">
                <ChemText text={outCopy.netRemovalTitle} />
              </h2>
            </div>

            <div className="tc-grid-4">
              <MetricCard
                compact
                label={outCopy.annualStoredLabel}
                value={formatNumber(annual.storedCo2TonnesYr, lang, 2)}
                unit="t/a"
              />
              <MetricCard
                compact
                label={outCopy.elecEmissionsLabel}
                value={formatNumber(emissions.elecEmissionsTonnesYr, lang, 2)}
                unit="t CO₂e/a"
              />
              <MetricCard
                compact
                label={outCopy.thermalEmissionsLabel}
                value={formatNumber(emissions.thermalEmissionsTonnesYr, lang, 2)}
                unit="t CO₂e/a"
              />
              <MetricCard
                compact
                label={outCopy.netRemovedLabel}
                value={formatNumber(emissions.netCo2RemovedTonnesYr, lang, 2)}
                unit="t CO₂/a"
                tone={emissions.isNetCo2Negative ? 'danger' : 'positive'}
                subtext={`${outCopy.netEfficiencyLabel}: ${formatPercent(emissions.netRemovalEfficiencyPct, lang, 1)}`}
              />
            </div>
          </article>

          <article className="panel panel--inset">
            <h2 className="tc-section__heading">
              <ChemText text={outCopy.scaleContextTitle} />
            </h2>
            <p className="tc-section__intro" style={{ marginTop: '4px' }}>
              <ChemText text={outCopy.scaleContextSubtitle} />
            </p>
            <div className="tc-grid-3" style={{ marginTop: '12px' }}>
              <MetricCard
                compact
                label={outCopy.drawdownDeltaLabel}
                value={formatInteger(scaleContext.currentDeltaPpm, lang)}
                unit="ppm CO₂"
              />
              <MetricCard
                compact
                label={outCopy.globalDrawdownLabel}
                value={formatNumber(scaleContext.illustrativeGlobalDrawdownGtCo2, lang, 0)}
                unit="Gt CO₂"
              />
              <MetricCard
                compact
                label={outCopy.annualShareLabel}
                value={scaleContext.demonstratorAnnualShareFraction.toExponential(2)}
                subtext={outCopy.scaleContextDisclaimer}
              />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
