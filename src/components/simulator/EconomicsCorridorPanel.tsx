import { CARBON_PRODUCT_TIERS } from '../../domain/simulatorEngine';
import type { CarbonProductTierId } from '../../domain/types';
import {
  formatCurrencyEurPerTC,
  formatCurrencyEurPerTCo2,
  formatInteger,
} from '../../i18n/formatters';
import { useSimulation } from '../../state/SimulationContext';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../common/ChemText';
import { MetricCard } from '../common/MetricCard';

const CARBON_TIERS_ORDER: readonly CarbonProductTierId[] = [
  'storage',
  'concrete-asphalt',
  'carbon-black',
  'battery-graphite',
];

export function EconomicsCorridorPanel() {
  const { lang, t } = useWorkbench();
  const { inputs, output, updateInput } = useSimulation();
  const simCopy = t.plantSimulator.simulator;
  const outCopy = simCopy.outputs;
  const { economics, emissions } = output;

  const activeTierMeta = CARBON_PRODUCT_TIERS[inputs.carbonProductTier];
  const activeTierCopy = simCopy.carbonTiers[inputs.carbonProductTier];

  return (
    <div className="panel">
      <div className="simulator-section-head">
        <h2 className="simulator-section-title">{outCopy.economicsTitle}</h2>
        <div
          className="metric-card__value mono tabular-nums"
          data-testid="sim-opex-per-t"
          style={{ color: 'var(--accent-primary)' }}
        >
          <ChemText text={formatCurrencyEurPerTCo2(economics.totalOpexEurPerTCo2, lang, 0)} />
        </div>
      </div>

      <div className="sim-metrics-grid">
        <MetricCard
          compact
          label={outCopy.elecCostLabel}
          value={formatInteger(economics.elecCostEurYr, lang)}
          unit="€/a"
          subtext={outCopy.totalOpexPerTLabel}
        />
        <MetricCard
          compact
          label={outCopy.heatCostLabel}
          value={formatInteger(economics.heatCostEurYr, lang)}
          unit="€/a"
          subtext={formatCurrencyEurPerTCo2(
            economics.heatCostEurYr / output.annual.co2InputTonnes,
            lang,
            1,
          )}
        />
        <MetricCard
          compact
          label={outCopy.consumablesCostLabel}
          value={formatInteger(economics.consumablesCostEurYr, lang)}
          unit="€/a"
        />
        <MetricCard
          compact
          label={outCopy.totalOpexAnnualLabel}
          value={formatInteger(economics.totalOpexEurYr, lang)}
          unit="€/a"
          subtext={formatCurrencyEurPerTCo2(economics.totalOpexEurPerTCo2, lang, 1)}
        />
      </div>

      <div style={{ marginTop: '14px' }}>
        <button
          type="button"
          className="btn"
          data-testid="toggle-reference-corridor"
          aria-pressed={inputs.showReferenceCorridor}
          onClick={() => updateInput({ showReferenceCorridor: !inputs.showReferenceCorridor })}
        >
          <ChemText text={outCopy.corridorToggleLabel} />
        </button>
      </div>

      {inputs.showReferenceCorridor && (
        <div className="corridor-panel" data-testid="sim-corridor-panel">
          <p className="control-group__help">
            <ChemText text={outCopy.corridorDisclaimer} />
          </p>

          <div className="control-group" style={{ borderTop: 0, paddingTop: 0 }}>
            <div className="control-group__head">
              <label htmlFor="sim-ets-price" className="control-group__label">
                <ChemText text={outCopy.etsPriceLabel} />
              </label>
              <span className="control-group__value">
                <ChemText text={formatCurrencyEurPerTCo2(inputs.etsPriceEurPerTCo2, lang, 0)} />
              </span>
            </div>
            <input
              id="sim-ets-price"
              type="range"
              min={40}
              max={150}
              step={2}
              value={inputs.etsPriceEurPerTCo2}
              onChange={(e) => updateInput({ etsPriceEurPerTCo2: Number(e.target.value) })}
            />
          </div>

          <div className="control-group">
            <span className="control-group__label">{outCopy.carbonTierLabel}</span>
            <div className="carbon-tiers-grid">
              {CARBON_TIERS_ORDER.map((tierId) => {
                const tierCopy = simCopy.carbonTiers[tierId];
                return (
                  <button
                    key={tierId}
                    type="button"
                    className="carbon-tier-btn"
                    aria-pressed={inputs.carbonProductTier === tierId}
                    onClick={() => updateInput({ carbonProductTier: tierId })}
                  >
                    <span className="carbon-tier-btn__name">{tierCopy.name}</span>
                    <span className="carbon-tier-btn__price">{tierCopy.priceRangeHint}</span>
                    <span className="carbon-tier-btn__caveat">
                      <ChemText text={tierCopy.qualityCaveat} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {activeTierMeta.maxPriceEurPerTC > activeTierMeta.minPriceEurPerTC && (
            <div className="control-group">
              <div className="control-group__head">
                <label htmlFor="sim-carbon-price" className="control-group__label">
                  <ChemText text={outCopy.carbonPriceLabel} />
                </label>
                <span className="control-group__value">
                  {formatCurrencyEurPerTC(inputs.carbonPriceEurPerTC, lang, 0)}
                </span>
              </div>
              <input
                id="sim-carbon-price"
                type="range"
                min={activeTierMeta.minPriceEurPerTC}
                max={activeTierMeta.maxPriceEurPerTC}
                step={25}
                value={inputs.carbonPriceEurPerTC}
                onChange={(e) => updateInput({ carbonPriceEurPerTC: Number(e.target.value) })}
              />
              <p className="control-group__help">
                <ChemText text={activeTierCopy.qualityCaveat} />
              </p>
            </div>
          )}

          <div className="sim-metrics-grid">
            <MetricCard
              compact
              label={outCopy.etsCreditLabel}
              value={formatCurrencyEurPerTCo2(economics.etsAvoidanceEurPerTCo2, lang, 1)}
              tone={emissions.isNetCo2Negative ? 'danger' : 'positive'}
              subtext={
                emissions.isNetCo2Negative
                  ? outCopy.netNegativeAlertTitle
                  : outCopy.netPositiveStatus
              }
            />
            <MetricCard
              compact
              label={outCopy.carbonRevenueLabel}
              value={formatCurrencyEurPerTCo2(economics.carbonRevenueEurPerTCo2, lang, 1)}
              subtext={activeTierCopy.name}
            />
            <MetricCard
              compact
              label={outCopy.netAfterCorridorLabel}
              value={formatCurrencyEurPerTCo2(economics.netCostAfterCorridorEurPerTCo2, lang, 0)}
              tone={economics.netCostAfterCorridorEurPerTCo2 <= 0 ? 'positive' : 'neutral'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
