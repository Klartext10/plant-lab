import { useTumCarbon } from '../../context/TumCarbonContext';
import {
  formatGridIntensity,
  formatNumber,
  formatPercent,
  formatTemperatureC,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import { MetricCard } from '../common/MetricCard';

export function TumCarbonLiveKpiHeader() {
  const { inputs, output } = useTumCarbon();
  const { lang, t } = useWorkbench();

  const kpi = t.tumCarbon.kpi;
  const { massBalance, cryo, energy, annual, emissions } = output;
  const regimeCopy = t.tumCarbon.thermo.regimes[cryo.phaseRegime];

  return (
    <section
      className="kpi-header"
      data-testid="tum-carbon-kpi-header"
      aria-label={kpi.regionLabel}
    >
      <div className="kpi-header__grid tc-kpi-grid">
        <MetricCard
          testId="kpi-tc-capture"
          compact
          label={kpi.captureRateLabel}
          value={formatNumber(massBalance.co2CapturedKgPerHr, lang, 2)}
          unit="kg/h"
          badge={kpi.referenceTag}
          subtext={`${formatNumber(annual.capturedCo2TonnesYr, lang, 2)} t/a · ${formatNumber(inputs.dacCaptureEfficiencyPct, lang, 0)}% DAC`}
        />

        <MetricCard
          testId="kpi-tc-dry-ice"
          compact
          label={kpi.dryIceYieldLabel}
          value={formatNumber(massBalance.dryIceKgPerHr, lang, 2)}
          unit="kg/h"
          badge={
            cryo.dryIceYieldPct > 0
              ? formatPercent(cryo.dryIceYieldPct, lang, 1)
              : kpi.noDepositionShort
          }
          tone={cryo.dryIceYieldPct > 0 ? 'positive' : 'warning'}
          subtext={`${formatNumber(massBalance.storedCo2KgPerHr, lang, 2)} kg/h ${kpi.storedSuffix}`}
        />

        <MetricCard
          testId="kpi-tc-cryo"
          compact
          label={kpi.cryoPointLabel}
          value={formatTemperatureC(inputs.cryoTempC, lang, 1)}
          unit={`${formatNumber(inputs.cryoPressureBar, lang, 2)} bar`}
          tone={cryo.phaseRegime === 'solid-desublimation' ? 'neutral' : 'warning'}
          subtext={regimeCopy.label}
        />

        <MetricCard
          testId="kpi-tc-energy"
          compact
          label={kpi.energyLabel}
          value={formatNumber(energy.totalElecKw, lang, 2)}
          unit="kW"
          badge={`COP ${formatNumber(cryo.cryoCop, lang, 2)}`}
          subtext={`${formatNumber(energy.desorptionThermalKw, lang, 2)} kW_th`}
        />

        <MetricCard
          testId="kpi-tc-net"
          compact
          label={kpi.netBalanceLabel}
          value={formatNumber(emissions.netCo2RemovedTonnesYr, lang, 2)}
          unit="t/a"
          badge={emissions.isNetCo2Negative ? kpi.statusWarning : kpi.statusNetSink}
          tone={emissions.isNetCo2Negative ? 'danger' : 'positive'}
          subtext={`${formatPercent(emissions.netRemovalEfficiencyPct, lang, 1)} · ${formatGridIntensity(inputs.gridIntensityGCo2PerKwh, lang)}`}
        />
      </div>
    </section>
  );
}
