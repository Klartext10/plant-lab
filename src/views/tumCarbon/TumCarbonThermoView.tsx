import { useState } from 'react';
import { useTumCarbon } from '../../context/TumCarbonContext';
import { TUM_CARBON_CO2_CONSTANTS } from '../../domain/tumCarbonPhysics';
import {
  formatNumber,
  formatPercent,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import {
  TumCarbonPhaseSvg,
  type TumCarbonThermoPlotMode,
} from '../../components/tumCarbon/TumCarbonPhaseSvg';
import '../../components/thermo/thermo.css';

interface QuickJumpPoint {
  id: string;
  tempC: number;
  pressureBar: number;
}

const THERMO_QUICK_JUMPS: readonly QuickJumpPoint[] = [
  { id: 'deep-cryo', tempC: -110, pressureBar: 1.5 },
  { id: 'demo-ref', tempC: -95, pressureBar: 1.2 },
  { id: 'sublimation-1atm', tempC: -78.5, pressureBar: 1.01 },
  { id: 'triple-point', tempC: -56.6, pressureBar: 5.18 },
  { id: 'liquid-pressurized', tempC: -20, pressureBar: 25.0 },
];

export function TumCarbonThermoView() {
  const { inputs, output, updateInput } = useTumCarbon();
  const { lang, t } = useWorkbench();
  const [plotMode, setPlotMode] = useState<TumCarbonThermoPlotMode>('phase-diagram');

  const thermoCopy = t.tumCarbon.thermo;
  const { cryo } = output;
  const activeRegime = thermoCopy.regimes[cryo.phaseRegime];

  return (
    <section
      className="thermo-view"
      data-testid="tum-carbon-thermo"
      aria-labelledby="heading-tc-thermo"
    >
      <div className="thermo-view__header">
        <div>
          <h1 id="heading-tc-thermo" className="thermo-view__title">
            <ChemText text={thermoCopy.title} />
          </h1>
          <p className="thermo-view__subtitle">
            <ChemText text={thermoCopy.subtitle} />
          </p>
        </div>
      </div>

      <article className="panel thermo-controls-bar">
        <div className="thermo-controls-row">
          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{thermoCopy.plotModeLabel}</span>
            <div className="segmented-group">
              <button
                type="button"
                className="segmented-btn"
                data-testid="tc-thermo-plot-phase"
                aria-pressed={plotMode === 'phase-diagram'}
                onClick={() => setPlotMode('phase-diagram')}
              >
                <ChemText text={thermoCopy.plotPhaseLabel} />
              </button>
              <button
                type="button"
                className="segmented-btn"
                data-testid="tc-thermo-plot-yield"
                aria-pressed={plotMode === 'desublimation-yield'}
                onClick={() => setPlotMode('desublimation-yield')}
              >
                <ChemText text={thermoCopy.plotYieldLabel} />
              </button>
            </div>
          </div>

          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{thermoCopy.quickJumpsLabel}</span>
            <div className="segmented-group">
              {THERMO_QUICK_JUMPS.map((jump) => {
                const isSelected =
                  Math.abs(inputs.cryoTempC - jump.tempC) < 0.05 &&
                  Math.abs(inputs.cryoPressureBar - jump.pressureBar) < 0.05;
                return (
                  <button
                    key={jump.id}
                    type="button"
                    className="segmented-btn"
                    data-testid={`tc-thermo-jump-${jump.id}`}
                    aria-pressed={isSelected}
                    onClick={() =>
                      updateInput({
                        cryoTempC: jump.tempC,
                        cryoPressureBar: jump.pressureBar,
                      })
                    }
                  >
                    <span className="mono tabular-nums">
                      {formatTemperatureC(jump.tempC, lang, Number.isInteger(jump.tempC) ? 0 : 1)} /{' '}
                      {formatNumber(jump.pressureBar, lang, Number.isInteger(jump.pressureBar) ? 0 : 2)} bar
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="thermo-temp-block">
          <div className="tc-grid-2">
            <div>
              <div className="thermo-temp-head">
                <label className="thermo-control-label" htmlFor="tc-thermo-input-temp">
                  <ChemText text={thermoCopy.tempControlLabel} />
                </label>
                <span className="thermo-temp-value">
                  {formatTemperatureC(inputs.cryoTempC, lang, 1)}
                </span>
              </div>
              <input
                id="tc-thermo-input-temp"
                data-testid="tc-thermo-input-temp"
                type="range"
                min={-120}
                max={40}
                step={0.5}
                value={inputs.cryoTempC}
                onChange={(e) => updateInput({ cryoTempC: Number(e.target.value) })}
              />
            </div>

            <div>
              <div className="thermo-temp-head">
                <label className="thermo-control-label" htmlFor="tc-thermo-input-pressure">
                  <ChemText text={thermoCopy.pressureControlLabel} />
                </label>
                <span className="thermo-temp-value">
                  {formatNumber(inputs.cryoPressureBar, lang, 2)} bar
                </span>
              </div>
              <input
                id="tc-thermo-input-pressure"
                data-testid="tc-thermo-input-pressure"
                type="range"
                min={0.5}
                max={80}
                step={0.01}
                value={inputs.cryoPressureBar}
                onChange={(e) => updateInput({ cryoPressureBar: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="thermo-regime-strip">
            <span>{thermoCopy.regimeLabel}:</span>
            <span
              className={`badge ${cryo.phaseRegime === 'solid-desublimation' ? 'badge--syngas' : 'badge--thermal'}`}
              data-testid="tc-thermo-regime-badge"
            >
              <ChemText text={activeRegime.label} />
            </span>
            <span>
              <ChemText text={activeRegime.explanation} />
            </span>
          </div>
        </div>
      </article>

      <div className="tc-grid-3">
        <MetricCard
          compact
          label={thermoCopy.readouts.sublimationTempLabel}
          value={formatTemperatureC(cryo.sublimationTempAtPressureC, lang, 1)}
        />
        <MetricCard
          compact
          label={thermoCopy.readouts.sublimationPressureLabel}
          value={formatNumber(cryo.equilibriumSublimationPressureBar, lang, 3)}
          unit="bar"
        />
        <MetricCard
          compact
          label={thermoCopy.readouts.subcoolingMarginLabel}
          value={formatNumber(cryo.subcoolingMarginK, lang, 1)}
          unit="K"
          tone={cryo.subcoolingMarginK > 0 ? 'positive' : 'warning'}
        />
        <MetricCard
          compact
          label={thermoCopy.readouts.theoreticalYieldLabel}
          value={formatPercent(cryo.theoreticalYieldPct, lang, 1)}
        />
        <MetricCard
          compact
          label={thermoCopy.readouts.practicalYieldLabel}
          value={formatPercent(cryo.dryIceYieldPct, lang, 1)}
          tone={cryo.dryIceYieldPct > 0 ? 'positive' : 'warning'}
        />
        <MetricCard
          compact
          label={thermoCopy.readouts.latentHeatLabel}
          value={formatNumber(TUM_CARBON_CO2_CONSTANTS.sublimationEnthalpyKjPerMol, lang, 1)}
          unit="kJ/mol"
          subtext={`${thermoCopy.readouts.cryoCopLabel}: ${formatNumber(cryo.cryoCop, lang, 2)}`}
        />
      </div>

      <article className="panel">
        <TumCarbonPhaseSvg
          plotMode={plotMode}
          cryoTempC={inputs.cryoTempC}
          cryoPressureBar={inputs.cryoPressureBar}
          dryIceYieldPct={cryo.dryIceYieldPct}
          lang={lang}
          t={t}
        />
      </article>

      <section className="tc-section" aria-labelledby="tc-equations-heading">
        <h2 id="tc-equations-heading" className="tc-section__heading">
          <ChemText text={thermoCopy.equationsTitle} />
        </h2>
        <div className="tc-grid-3">
          {thermoCopy.equations.map((eq) => (
            <article key={eq.title} className="panel">
              <h3 className="tc-slot-card__title">
                <ChemText text={eq.title} />
              </h3>
              <div
                className="mono"
                style={{
                  marginTop: '8px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: 'var(--accent-primary)',
                }}
              >
                <ChemText text={eq.formula} />
              </div>
              <div
                className="mono"
                style={{
                  marginTop: '4px',
                  fontSize: '12px',
                  color: 'var(--accent-syngas)',
                }}
              >
                <ChemText text={eq.deltaH} />
              </div>
              <p className="tc-slot-card__hint" style={{ marginTop: '8px' }}>
                <ChemText text={eq.note} />
              </p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
