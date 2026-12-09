import {
  formatInteger,
  formatMassKg,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatSpecificEnergyMwhT,
} from '../../i18n/formatters';
import { useSimulation } from '../../state/SimulationContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { MetricCard, type MetricTone } from '../common/MetricCard';

export function LiveKpiHeader() {
  const { lang, t } = useWorkbench();
  const { inputs, output } = useSimulation();

  let netTone: MetricTone = 'positive';
  let netStatusText = t.shell.kpi.statusNetSink;
  if (output.emissions.isNetCo2Negative) {
    netTone = 'danger';
    netStatusText = t.shell.kpi.statusNetNegative;
  } else if (output.emissions.netAbatementPct < 20) {
    netTone = 'warning';
    netStatusText = t.shell.kpi.statusNearBreakeven;
  }

  return (
    <section
      className="kpi-header"
      aria-label={t.shell.kpi.regionLabel}
      data-testid="kpi-header"
    >
      <div className="kpi-header__grid">
        <MetricCard
          compact
          testId="kpi-co2"
          label={t.shell.kpi.co2Label}
          value={formatInteger(output.annual.co2InputTonnes, lang)}
          unit="t/a"
          subtext={`${t.shell.kpi.perTonnePrefix} ${formatMassKg(output.perTonneCo2Kg.co2In, lang, 0)}`}
        />
        <MetricCard
          compact
          testId="kpi-h2"
          label={t.shell.kpi.h2Label}
          value={formatNumber(output.annual.h2InputTonnes, lang, 1)}
          unit="t/a"
          subtext={`${formatMassKg(output.perTonneCo2Kg.h2In, lang, 1)} / t CO₂`}
        />
        <MetricCard
          compact
          testId="kpi-carbon"
          label={t.shell.kpi.carbonLabel}
          value={formatNumber(output.annual.carbonOutputTonnes, lang, 1)}
          unit="t/a"
          subtext={`${formatMassKg(output.perTonneCo2Kg.cOut, lang, 1)} / t CO₂`}
        />
        <MetricCard
          compact
          testId="kpi-h2o"
          label={t.shell.kpi.h2oLabel}
          value={formatNumber(output.annual.h2oLoopTonnes, lang, 1)}
          unit="t/a"
          subtext={`${formatPercent(inputs.waterRecoveryPct, lang, 0)} ${t.shell.kpi.recoveredSuffix}`}
        />
        <MetricCard
          compact
          testId="kpi-power"
          label={t.shell.kpi.powerLabel}
          value={formatInteger(output.energy.totalElecMwhYr, lang)}
          unit="MWh/a"
          subtext={formatSpecificEnergyMwhT(output.energy.specificElecMwhPerTCo2, lang, 2)}
        />
        <MetricCard
          compact
          testId="kpi-net-status"
          label={t.shell.kpi.netStatusLabel}
          value={formatPercent(output.emissions.netAbatementPct, lang, 1, true)}
          badge={netStatusText}
          tone={netTone}
          subtext={formatMassTonnesYr(output.emissions.netCo2AbatedTonnesYr, lang, 0)}
        />
      </div>
    </section>
  );
}
