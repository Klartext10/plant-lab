import { useLindePlant } from '../../context/LindePlantContext';
import {
  formatEnergyMwhYr,
  formatInteger,
  formatMassFlowKgH,
  formatMassTonnesYr,
  formatNumber,
  formatPercent,
  formatSpecificEnergyKwhKg,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { MetricCard, type MetricTone } from '../common/MetricCard';

export function LindeLiveKpiHeader() {
  const { lang, t } = useWorkbench();
  const { inputs, output, operatingScenario } = useLindePlant();
  const kpiCopy = t.linde.kpi;

  let statusTone: MetricTone = 'positive';
  let statusText = kpiCopy.statusOptimal;
  if (operatingScenario === 'blowdown') {
    statusTone = 'danger';
    statusText = kpiCopy.statusBlowdown;
  } else if (operatingScenario === 'molsieb-icing') {
    statusTone = 'danger';
    statusText = kpiCopy.statusIcing;
  } else if (operatingScenario === 'low-pressure') {
    statusTone = 'warning';
    statusText = kpiCopy.statusLowPressure;
  }

  const productMainValue =
    inputs.mode === 'double-linde'
      ? `${formatInteger(output.annual.loxTonnesYr, lang)} / ${formatInteger(output.annual.linTonnesYr, lang)}`
      : formatInteger(output.annual.liquidAirTonnesYr, lang);

  const productSubtext =
    inputs.mode === 'double-linde'
      ? `Ar: ${formatMassTonnesYr(output.annual.arTonnesYr, lang, 0)}`
      : kpiCopy.liquidAirSubLabel;

  return (
    <section
      className="kpi-header"
      aria-label={kpiCopy.regionLabel}
      data-testid="linde-kpi-header"
    >
      <div className="kpi-header__grid">
        <MetricCard
          compact
          testId="linde-kpi-air"
          label={kpiCopy.airFeedLabel}
          value={formatInteger(output.annual.airFeedTonnesYr, lang)}
          unit="t/a"
          subtext={formatMassFlowKgH(output.annual.airFeedKgPerHr, lang, 0)}
        />
        <MetricCard
          compact
          testId="linde-kpi-pressure"
          label={kpiCopy.pressureJtLabel}
          value={`${formatInteger(inputs.highPressureBar, lang)} bar`}
          subtext={`JT ΔT = ${formatNumber(output.thermodynamics.jtDeltaTK, lang, 1)} K · ${kpiCopy.precoolPrefix} ${formatTemperatureC(inputs.precoolTempC, lang, 0)}`}
        />
        <MetricCard
          compact
          testId="linde-kpi-yield"
          label={kpiCopy.liquidYieldLabel}
          value={formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}
          tone={output.thermodynamics.liquidYieldPct < 5 ? 'warning' : 'neutral'}
          subtext={`${formatMassTonnesYr(output.annual.totalLiquidProductTonnesYr, lang, 0)} · μ_JT ${formatNumber(output.thermodynamics.jtCoeffKPerBar, lang, 2)} K/bar`}
        />
        <MetricCard
          compact
          testId="linde-kpi-products"
          label={kpiCopy.productsLabel}
          value={productMainValue}
          unit="t/a"
          subtext={productSubtext}
        />
        <MetricCard
          compact
          testId="linde-kpi-power"
          label={kpiCopy.powerLabel}
          value={formatInteger(output.energy.totalElecMwhYr, lang)}
          unit="MWh/a"
          subtext={`${formatSpecificEnergyKwhKg(output.energy.specificEnergyKwhPerKgProduct, lang, 2)} ${kpiCopy.perKgProductSuffix}`}
        />
        <MetricCard
          compact
          testId="linde-kpi-status"
          label={kpiCopy.statusLabel}
          value={formatTemperatureC(output.thermodynamics.postThrottleTempC, lang, 1)}
          badge={statusText}
          tone={statusTone}
          subtext={`${formatEnergyMwhYr(output.energy.compressorElecMwhYr, lang, 0)} Comp.`}
        />
      </div>
    </section>
  );
}
