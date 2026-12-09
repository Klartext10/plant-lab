import { useMemo, useState } from 'react';
import { evaluateEquilibrium, evaluateThermoPoint } from '../domain/thermodynamicsEngine';
import type { ThermoEquilibriumMode, ThermoPressureBar } from '../domain/types';
import {
  formatEnthalpyKjMol,
  formatNumber,
  formatPercent,
  formatTemperatureC,
} from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import {
  ReactionEquationsPanel,
  type ReactionEquationMode,
} from '../components/thermo/ReactionEquationsPanel';
import {
  ThermoEquilibriumSvg,
  type ThermoPlotMode,
} from '../components/thermo/ThermoEquilibriumSvg';
import '../components/thermo/thermo.css';

const CATALYST_KEYS = ['fe', 'ni', 'co', 'ru'] as const;

export function ThermodynamicsView() {
  const { lang, t } = useWorkbench();
  const { reactorTempC: tempC, setReactorTempC: setTempC } = useSimulation();
  const thermoCopy = t.thermoMatrixBriefing.thermo;
  const ctrlCopy = thermoCopy.controls;
  const readoutsCopy = thermoCopy.readouts;

  const [equationMode, setEquationMode] = useState<ReactionEquationMode>('overall');
  const [plotMode, setPlotMode] = useState<ThermoPlotMode>('fate');
  const [pressureBar, setPressureBar] = useState<ThermoPressureBar>(1);
  const [eqMode, setEqMode] = useState<ThermoEquilibriumMode>('full-cho');

  const point = useMemo(
    () => evaluateThermoPoint(tempC, pressureBar),
    [tempC, pressureBar],
  );
  const eqPoint = useMemo(
    () => evaluateEquilibrium(tempC, pressureBar, eqMode),
    [tempC, pressureBar, eqMode],
  );

  const regimeMeta = thermoCopy.regimes[point.regime];
  const regimeTone =
    point.regime === 'bosch-window'
      ? 'badge--hydrogen'
      : point.regime === 'sabatier-kinetic-limit'
        ? 'badge--thermal'
        : 'badge--syngas';

  return (
    <section className="thermo-view" aria-labelledby="heading-thermodynamics">
      <div className="thermo-view__header">
        <div>
          <h1 id="heading-thermodynamics" className="thermo-view__title">
            <ChemText text={thermoCopy.title} />
          </h1>
          <p className="thermo-view__subtitle">
            <ChemText text={thermoCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">NIST Shomate · JANAF C(gr)</span>
      </div>

      {/* Equations Panel (Overall <-> Sub-Reactions) */}
      <ReactionEquationsPanel
        mode={equationMode}
        onModeChange={setEquationMode}
        point={point}
        lang={lang}
        t={t}
      />

      {/* Interactive Temperature Slider, Regimes & Chart Controls */}
      <div className="panel thermo-controls-bar">
        <div className="thermo-controls-row">
          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{ctrlCopy.plotModeLabel}:</span>
            <div className="segmented-group" role="group" aria-label={ctrlCopy.plotModeLabel}>
              <button
                type="button"
                data-testid="thermo-plot-fate"
                className="segmented-btn"
                aria-pressed={plotMode === 'fate'}
                onClick={() => setPlotMode('fate')}
              >
                <ChemText text={ctrlCopy.plotFate} />
              </button>
              <button
                type="button"
                data-testid="thermo-plot-gibbs"
                className="segmented-btn"
                aria-pressed={plotMode === 'gibbs'}
                onClick={() => setPlotMode('gibbs')}
              >
                <ChemText text={ctrlCopy.plotGibbs} />
              </button>
            </div>
          </div>

          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{ctrlCopy.pressureLabel}:</span>
            <div className="segmented-group" role="group" aria-label={ctrlCopy.pressureLabel}>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={pressureBar === 1}
                onClick={() => setPressureBar(1)}
              >
                {ctrlCopy.pressure1Bar}
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={pressureBar === 5}
                onClick={() => setPressureBar(5)}
              >
                {ctrlCopy.pressure5Bar}
              </button>
            </div>
          </div>

          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{ctrlCopy.equilibriumModeLabel}:</span>
            <div className="segmented-group" role="group" aria-label={ctrlCopy.equilibriumModeLabel}>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={eqMode === 'full-cho'}
                onClick={() => setEqMode('full-cho')}
              >
                <ChemText text={ctrlCopy.eqFullCho} />
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={eqMode === 'bosch-selective'}
                onClick={() => setEqMode('bosch-selective')}
              >
                <ChemText text={ctrlCopy.eqBoschSelective} />
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={eqMode === 's-bosch'}
                onClick={() => setEqMode('s-bosch')}
              >
                <ChemText text={ctrlCopy.eqSBosch} />
              </button>
            </div>
          </div>
        </div>

        <div className="thermo-temp-block">
          <div className="thermo-temp-head">
            <label htmlFor="thermo-temp-slider" className="control-group__label">
              {ctrlCopy.tempLabel} (350–850 °C)
            </label>
            <span className="thermo-temp-value tabular-nums">
              {formatTemperatureC(tempC, lang, 0)}
            </span>
          </div>

          <input
            id="thermo-temp-slider"
            data-testid="input-thermo-temp"
            type="range"
            min={350}
            max={850}
            step={5}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
          />

          <div className="thermo-controls-row">
            <div className="segmented-group">
              <button
                type="button"
                data-testid="thermo-jump-400"
                className="btn"
                aria-pressed={tempC === 400}
                onClick={() => setTempC(400)}
              >
                {ctrlCopy.jump400Label}
              </button>
              <button
                type="button"
                data-testid="thermo-jump-580"
                className="btn"
                aria-pressed={tempC === 580}
                onClick={() => setTempC(580)}
              >
                {ctrlCopy.jump580Label}
              </button>
              <button
                type="button"
                data-testid="thermo-jump-760"
                className="btn"
                aria-pressed={tempC === 760}
                onClick={() => setTempC(760)}
              >
                {ctrlCopy.jump760Label}
              </button>
            </div>

            <div className="thermo-regime-strip">
              <span
                className={`badge ${regimeTone}`}
                data-testid="thermo-regime-badge"
              >
                <ChemText text={regimeMeta.badge} />
              </span>
            </div>
          </div>

          <p className="view-shell__meta">
            <ChemText text={regimeMeta.summary} />
          </p>
        </div>
      </div>

      {/* Live Thermodynamic Readouts */}
      <div className="thermo-readouts-grid">
        <MetricCard
          compact
          label={readoutsCopy.dGLabel}
          value={formatEnthalpyKjMol(point.reactions.bosch_overall.dG_kJmol, lang, 1)}
          tone={point.reactions.bosch_overall.isSpontaneous ? 'positive' : 'warning'}
        />
        <MetricCard
          compact
          label={readoutsCopy.dHLabel}
          value={formatEnthalpyKjMol(point.reactions.bosch_overall.dH_kJmol, lang, 1)}
        />
        <MetricCard
          compact
          label={readoutsCopy.logKpLabel}
          value={formatNumber(point.reactions.bosch_overall.log10Kp, lang, 2)}
        />
        <MetricCard
          compact
          label={readoutsCopy.cYieldLabel}
          value={formatPercent(eqPoint.cYieldPct, lang, 1)}
          tone={eqPoint.cYieldPct > 40 ? 'positive' : 'neutral'}
        />
        <MetricCard
          compact
          label={readoutsCopy.ch4Label}
          value={formatPercent(eqPoint.ch4Pct, lang, 1)}
          tone={eqPoint.ch4Pct > 30 ? 'warning' : 'neutral'}
        />
        <MetricCard
          compact
          label={readoutsCopy.coLabel}
          value={formatPercent(eqPoint.coPct, lang, 1)}
        />
        <MetricCard
          compact
          label={readoutsCopy.kineticsLabel}
          value={formatPercent(point.kineticsIndexPct, lang, 0)}
        />
        <MetricCard
          compact
          label={readoutsCopy.cokingLabel}
          value={formatPercent(point.cokingRiskPct, lang, 0)}
          tone={point.cokingRiskPct > 55 ? 'warning' : 'neutral'}
        />
      </div>

      {/* Interactive SVG Chart */}
      <div className="panel" style={{ padding: '12px' }}>
        <ThermoEquilibriumSvg
          tempC={tempC}
          pressureBar={pressureBar}
          eqMode={eqMode}
          plotMode={plotMode}
          lang={lang}
          t={t}
        />
      </div>

      {/* Catalysts & s-Bosch Process Integration */}
      <div className="panel">
        <h2 className="simulator-section-title" style={{ marginBottom: '12px' }}>
          <ChemText text={thermoCopy.catalysts.title} />
        </h2>

        <div className="catalysts-grid">
          {CATALYST_KEYS.map((key) => {
            const cat = thermoCopy.catalysts.items[key];
            return (
              <article key={key} className="catalyst-card">
                <div className="catalyst-card__head">
                  <span className="catalyst-card__symbol">{cat.symbol}</span>
                  <span className="catalyst-card__name">
                    <ChemText text={cat.name} />
                  </span>
                </div>
                <p className="catalyst-card__role">
                  <ChemText text={cat.role} />
                </p>
                <p className="catalyst-card__limit">
                  <ChemText text={cat.limitation} />
                </p>
              </article>
            );
          })}
        </div>

        <div className="sbosch-advantage-box">
          <h3 className="sbosch-advantage-box__title">
            <ChemText text={thermoCopy.catalysts.sBoschAdvantageTitle} />
          </h3>
          <p className="sbosch-advantage-box__body">
            <ChemText text={thermoCopy.catalysts.sBoschAdvantageBody} />
          </p>
        </div>
      </div>
    </section>
  );
}
