import { useState } from 'react';
import { useLindePlant } from '../../context/LindePlantContext';
import {
  formatInteger,
  formatNumber,
  formatPercent,
  formatSpecificEnergyKwhKg,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import {
  LINDE_PRECOOL_MAX,
  LINDE_PRECOOL_MIN,
  LINDE_PRESSURE_MAX,
  LINDE_PRESSURE_MIN,
} from '../../utils/lindePhysics';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import {
  LindeThermoSvg,
  type LindeThermoPlotMode,
} from '../../components/linde/LindeThermoSvg';
import '../../components/thermo/thermo.css';
import '../../views/briefing.css';

const HONESTY_KEYS = ['exergy', 'icing', 'claude', 'argon'] as const;

export function LindeThermodynamicsView() {
  const { lang, t } = useWorkbench();
  const { inputs, output, setHighPressureBar, setPrecoolTempC, setProcessMode } = useLindePlant();
  const [plotMode, setPlotMode] = useState<LindeThermoPlotMode>('yield-pressure');

  const thermoCopy = t.linde.thermo;
  const ctrlCopy = thermoCopy.controls;
  const readoutsCopy = thermoCopy.readouts;
  const eqCopy = thermoCopy.equations;
  const { thermodynamics, energy } = output;

  const regimeBadge = thermodynamics.isCoolingRegime
    ? inputs.precoolTempC <= -20
      ? readoutsCopy.regimeSubcooling
      : readoutsCopy.regimeCooling
    : readoutsCopy.regimeWarming;

  const regimeTone = thermodynamics.isCoolingRegime ? 'badge--hydrogen' : 'badge--thermal';

  return (
    <section className="thermo-view" aria-labelledby="heading-linde-thermo">
      <div className="thermo-view__header">
        <div>
          <h1 id="heading-linde-thermo" className="thermo-view__title">
            <ChemText text={thermoCopy.title} />
          </h1>
          <p className="thermo-view__subtitle">
            <ChemText text={thermoCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{thermoCopy.badge}</span>
      </div>

      {/* Thermodynamic Equations */}
      <div className="panel">
        <h2 className="simulator-section-title" style={{ marginBottom: '12px' }}>
          <ChemText text={eqCopy.title} />
        </h2>
        <div className="equations-grid">
          <article className="equation-card">
            <h3 className="equation-card__title">
              <ChemText text={eqCopy.jtTitle} />
            </h3>
            <div className="equation-card__formula">
              <ChemText text={eqCopy.jtFormula} />
            </div>
            <p className="equation-card__note">
              <ChemText text={eqCopy.jtNote} />
            </p>
          </article>
          <article className="equation-card">
            <h3 className="equation-card__title">
              <ChemText text={eqCopy.inversionTitle} />
            </h3>
            <div className="equation-card__formula">
              <ChemText text={eqCopy.inversionFormula} />
            </div>
            <p className="equation-card__note">
              <ChemText text={eqCopy.inversionNote} />
            </p>
          </article>
          <article className="equation-card">
            <h3 className="equation-card__title">
              <ChemText text={eqCopy.yieldTitle} />
            </h3>
            <div className="equation-card__formula">
              <ChemText text={eqCopy.yieldFormula} />
            </div>
            <p className="equation-card__note">
              <ChemText text={eqCopy.yieldNote} />
            </p>
          </article>
          <article className="equation-card">
            <h3 className="equation-card__title">
              <ChemText text={eqCopy.boilingTitle} />
            </h3>
            <div className="equation-card__formula">
              <ChemText text={eqCopy.boilingFormula} />
            </div>
            <p className="equation-card__note">
              <ChemText text={eqCopy.boilingNote} />
            </p>
          </article>
        </div>
      </div>

      {/* Controls */}
      <div className="panel thermo-controls-bar">
        <div className="thermo-controls-row">
          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{ctrlCopy.plotModeLabel}:</span>
            <div className="segmented-group" role="group" aria-label={ctrlCopy.plotModeLabel}>
              <button
                type="button"
                data-testid="linde-thermo-plot-yield"
                className="segmented-btn"
                aria-pressed={plotMode === 'yield-pressure'}
                onClick={() => setPlotMode('yield-pressure')}
              >
                <ChemText text={ctrlCopy.plotYieldPressure} />
              </button>
              <button
                type="button"
                data-testid="linde-thermo-plot-inversion"
                className="segmented-btn"
                aria-pressed={plotMode === 'inversion-curve'}
                onClick={() => setPlotMode('inversion-curve')}
              >
                <ChemText text={ctrlCopy.plotInversion} />
              </button>
              <button
                type="button"
                data-testid="linde-thermo-plot-boiling"
                className="segmented-btn"
                aria-pressed={plotMode === 'boiling-stages'}
                onClick={() => setPlotMode('boiling-stages')}
              >
                <ChemText text={ctrlCopy.plotBoiling} />
              </button>
            </div>
          </div>

          <div className="thermo-control-cluster">
            <span className="thermo-control-label">{ctrlCopy.modeLabel}:</span>
            <div className="segmented-group" role="group" aria-label={ctrlCopy.modeLabel}>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={inputs.mode === 'simple-linde'}
                onClick={() => setProcessMode('simple-linde')}
              >
                <ChemText text={t.linde.header.simpleShort} />
              </button>
              <button
                type="button"
                className="segmented-btn"
                aria-pressed={inputs.mode === 'double-linde'}
                onClick={() => setProcessMode('double-linde')}
              >
                <ChemText text={t.linde.header.doubleShort} />
              </button>
            </div>
          </div>
        </div>

        {/* High Pressure Slider */}
        <div className="thermo-temp-block">
          <div className="thermo-temp-head">
            <label htmlFor="linde-thermo-pressure" className="control-group__label">
              {ctrlCopy.pressureLabel}
            </label>
            <span className="thermo-temp-value tabular-nums">
              {formatInteger(inputs.highPressureBar, lang)} bar
            </span>
          </div>
          <input
            id="linde-thermo-pressure"
            data-testid="linde-thermo-input-pressure"
            type="range"
            min={LINDE_PRESSURE_MIN}
            max={LINDE_PRESSURE_MAX}
            step={5}
            value={inputs.highPressureBar}
            onChange={(e) => setHighPressureBar(Number(e.target.value))}
          />
          <div className="thermo-controls-row">
            <div className="segmented-group">
              <button
                type="button"
                className="btn"
                aria-pressed={inputs.highPressureBar === 60}
                onClick={() => setHighPressureBar(60)}
              >
                {ctrlCopy.jumpLowLabel}
              </button>
              <button
                type="button"
                className="btn"
                aria-pressed={inputs.highPressureBar === 150}
                onClick={() => setHighPressureBar(150)}
              >
                {ctrlCopy.jumpMidLabel}
              </button>
              <button
                type="button"
                className="btn"
                aria-pressed={inputs.highPressureBar === 200}
                onClick={() => setHighPressureBar(200)}
              >
                {ctrlCopy.jumpOptLabel}
              </button>
              <button
                type="button"
                className="btn"
                aria-pressed={inputs.highPressureBar === 250}
                onClick={() => setHighPressureBar(250)}
              >
                {ctrlCopy.jumpMaxLabel}
              </button>
            </div>

            <div className="thermo-regime-strip">
              <span className={`badge ${regimeTone}`} data-testid="linde-thermo-regime-badge">
                <ChemText text={regimeBadge} />
              </span>
            </div>
          </div>
        </div>

        {/* Precooling Slider */}
        <div className="thermo-temp-block">
          <div className="thermo-temp-head">
            <label htmlFor="linde-thermo-precool" className="control-group__label">
              {ctrlCopy.precoolLabel}
            </label>
            <span className="thermo-temp-value tabular-nums">
              {formatTemperatureC(inputs.precoolTempC, lang, 0)}
            </span>
          </div>
          <input
            id="linde-thermo-precool"
            data-testid="linde-thermo-input-precool"
            type="range"
            min={LINDE_PRECOOL_MIN}
            max={LINDE_PRECOOL_MAX}
            step={1}
            value={inputs.precoolTempC}
            onChange={(e) => setPrecoolTempC(Number(e.target.value))}
          />
          <div className="segmented-group">
            <button
              type="button"
              className="btn"
              aria-pressed={inputs.precoolTempC === -50}
              onClick={() => setPrecoolTempC(-50)}
            >
              {ctrlCopy.jumpPrecoolColdLabel}
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={inputs.precoolTempC === -30}
              onClick={() => setPrecoolTempC(-30)}
            >
              {ctrlCopy.jumpPrecoolOptLabel}
            </button>
            <button
              type="button"
              className="btn"
              aria-pressed={inputs.precoolTempC === 20}
              onClick={() => setPrecoolTempC(20)}
            >
              {ctrlCopy.jumpPrecoolWarmLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Live Readouts */}
      <div className="thermo-readouts-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        <MetricCard
          compact
          label={readoutsCopy.jtCoeffLabel}
          value={`${formatNumber(thermodynamics.jtCoeffKPerBar, lang, 3)} K/bar`}
          tone={thermodynamics.jtCoeffKPerBar > 0 ? 'positive' : 'warning'}
        />
        <MetricCard
          compact
          label={readoutsCopy.jtDeltaTLabel}
          value={`${formatNumber(thermodynamics.jtDeltaTK, lang, 1)} K`}
        />
        <MetricCard
          compact
          label={readoutsCopy.liquidYieldLabel}
          value={formatPercent(thermodynamics.liquidYieldPct, lang, 1)}
          tone={thermodynamics.liquidYieldPct >= 10 ? 'positive' : 'neutral'}
        />
        <MetricCard
          compact
          label={readoutsCopy.inversionPressureLabel}
          value={`${formatInteger(thermodynamics.inversionPressureBar, lang)} bar`}
        />
        <MetricCard
          compact
          label={readoutsCopy.specificEnergyLabel}
          value={formatSpecificEnergyKwhKg(energy.specificEnergyKwhPerKgProduct, lang, 2)}
        />
      </div>

      {/* Interactive Chart */}
      <div className="panel" style={{ padding: '12px' }}>
        <LindeThermoSvg
          plotMode={plotMode}
          highPressureBar={inputs.highPressureBar}
          precoolTempC={inputs.precoolTempC}
          mode={inputs.mode}
          liquidYieldPct={thermodynamics.liquidYieldPct}
          jtDeltaTK={thermodynamics.jtDeltaTK}
          lang={lang}
          t={t}
        />
      </div>

      {/* Scientific Honesty Cards */}
      <div className="panel">
        <h2 className="briefing-section-title">
          <ChemText text={thermoCopy.honesty.title} />
        </h2>
        <div className="honesty-grid">
          {HONESTY_KEYS.map((key) => {
            const card = thermoCopy.honesty.items[key];
            return (
              <article key={key} className="honesty-card">
                <div className="honesty-card__head">
                  <h3 className="honesty-card__title">
                    <ChemText text={card.title} />
                  </h3>
                  <span className="honesty-card__metric">
                    <ChemText text={card.metric} />
                  </span>
                </div>
                <p className="honesty-card__text">
                  <ChemText text={card.problem} />
                </p>
                <p className="honesty-card__mitigation">
                  <ChemText text={card.mitigation} />
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
