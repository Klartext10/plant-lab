import { useLindePlant } from '../../context/LindePlantContext';
import {
  formatInteger,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatSpecificEnergyKwhKg,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';

export function Linde3DView() {
  const { lang, setActiveTab, t } = useWorkbench();
  const { inputs, output } = useLindePlant();
  const placeholder = t.linde.plant3dPlaceholder;

  return (
    <section className="view-shell" data-testid="linde3d-placeholder" aria-labelledby="heading-linde3d">
      <div className="view-shell__header">
        <div>
          <h1 id="heading-linde3d" className="view-shell__title">
            <ChemText text={placeholder.title} />
          </h1>
          <p className="view-shell__intro">
            <ChemText text={placeholder.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{placeholder.badge}</span>
      </div>

      <div className="view-shell__card">
        <h2 className="simulator-section-title">{placeholder.telemetryTitle}</h2>
        <div className="view-shell__metrics">
          <MetricCard
            compact
            label={t.linde.kpi.airFeedLabel}
            value={formatMassTonnesYr(output.annual.airFeedTonnesYr, lang, 0)}
            subtext={t.linde.modes[inputs.mode]}
          />
          <MetricCard
            compact
            label={t.linde.kpi.pressureJtLabel}
            value={`${formatInteger(inputs.highPressureBar, lang)} bar`}
            subtext={`ΔT_JT ${formatNumber(output.thermodynamics.jtDeltaTK, lang, 1)} K · ${formatTemperatureC(inputs.precoolTempC, lang, 0)}`}
          />
          <MetricCard
            compact
            label={t.linde.kpi.liquidYieldLabel}
            value={formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}
            subtext={formatMassTonnesYr(output.annual.totalLiquidProductTonnesYr, lang, 0)}
          />
          <MetricCard
            compact
            label={t.linde.simulator.outputs.specificEnergyLabel}
            value={formatSpecificEnergyKwhKg(output.energy.specificEnergyKwhPerKgProduct, lang, 2)}
            subtext={`${formatInteger(output.sizing.totalPlantModules, lang)} ${t.linde.simulator.outputs.moduleUnit}`}
          />
        </div>
        <p className="view-shell__meta">
          <ChemText text={placeholder.phase1Note} />
        </p>
      </div>

      <div className="view-shell__card">
        <h2 className="simulator-section-title">{placeholder.upcomingTitle}</h2>
        <ul className="reference-limits-list" style={{ margin: 0, paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {placeholder.upcomingItems.map((item, idx) => (
            <li key={idx}>
              <ChemText text={item} />
            </li>
          ))}
        </ul>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setActiveTab('plant-explorer')}
          >
            {placeholder.goToPidLabel}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => setActiveTab('simulator')}
          >
            {placeholder.goToSimLabel}
          </button>
        </div>
      </div>
    </section>
  );
}

export default Linde3DView;
