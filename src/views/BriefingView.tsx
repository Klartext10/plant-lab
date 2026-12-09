import { useState, type KeyboardEvent } from 'react';
import type { CarbonProductTierId } from '../domain/types';
import {
  formatCurrencyEurPerTCo2,
  formatInteger,
  formatMassTonnesYr,
  formatSpecificEnergyMwhT,
} from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import './briefing.css';

type AudienceId = 'operators' | 'engineers' | 'investors';

const AUDIENCE_IDS: readonly AudienceId[] = ['operators', 'engineers', 'investors'];
const HONESTY_KEYS = ['coking', 'electricity', 'purity', 'carbonQuality'] as const;
const CARBON_TIERS: readonly CarbonProductTierId[] = [
  'storage',
  'concrete-asphalt',
  'carbon-black',
  'battery-graphite',
];

export function BriefingView() {
  const { lang, t } = useWorkbench();
  const { output } = useSimulation();
  const briefCopy = t.thermoMatrixBriefing.briefing;
  const carbonTierCopy = t.plantSimulator.simulator.carbonTiers;

  const [activeAudience, setActiveAudience] = useState<AudienceId>('operators');
  const activeCopy = briefCopy.audiences[activeAudience];

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = AUDIENCE_IDS[(idx + 1) % AUDIENCE_IDS.length];
      setActiveAudience(next);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      const prev = AUDIENCE_IDS[(idx - 1 + AUDIENCE_IDS.length) % AUDIENCE_IDS.length];
      setActiveAudience(prev);
    }
  };

  return (
    <section className="briefing-view" aria-labelledby="heading-briefing">
      <div className="briefing-view__header">
        <div>
          <h1 id="heading-briefing" className="briefing-view__title">
            <ChemText text={briefCopy.title} />
          </h1>
          <p className="briefing-view__subtitle">
            <ChemText text={briefCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{t.shell.common.referenceModelTag}</span>
      </div>

      {/* Reference Concept Transparency Disclaimer */}
      <div className="disclaimer-banner" data-testid="reference-disclaimer">
        <h2 className="disclaimer-banner__title">
          <ChemText text={briefCopy.disclaimerTitle} />
        </h2>
        <p className="disclaimer-banner__body">
          <ChemText text={briefCopy.disclaimerBody} />
        </p>
      </div>

      {/* 3 Audience Tabs */}
      <div className="panel">
        <div
          className="audience-tabs"
          role="tablist"
          aria-label={briefCopy.title}
        >
          {AUDIENCE_IDS.map((audienceId, idx) => (
            <button
              key={audienceId}
              id={`briefing-tab-${audienceId}`}
              type="button"
              role="tab"
              aria-selected={activeAudience === audienceId}
              aria-controls={`briefing-panel-${audienceId}`}
              data-testid={`briefing-tab-${audienceId}`}
              className="segmented-btn"
              onClick={() => setActiveAudience(audienceId)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              <ChemText text={briefCopy.audiences[audienceId].tabLabel} />
            </button>
          ))}
        </div>

        <div
          id={`briefing-panel-${activeAudience}`}
          role="tabpanel"
          aria-labelledby={`briefing-tab-${activeAudience}`}
          className="audience-panel"
        >
          <h2 className="audience-panel__headline">
            <ChemText text={activeCopy.headline} />
          </h2>
          <p className="audience-panel__summary">
            <ChemText text={activeCopy.summary} />
          </p>
          <ul className="audience-points">
            {activeCopy.points.map((point, idx) => (
              <li key={idx}>
                <ChemText text={point} />
              </li>
            ))}
          </ul>

          <div className="view-shell__metrics">
            <MetricCard
              compact
              label={t.shell.kpi.co2Label}
              value={formatMassTonnesYr(output.annual.co2InputTonnes, lang, 0)}
            />
            <MetricCard
              compact
              label={t.shell.kpi.carbonLabel}
              value={formatMassTonnesYr(output.annual.carbonOutputTonnes, lang, 0)}
            />
            <MetricCard
              compact
              label={t.shell.common.containersUnit}
              value={`${formatInteger(output.sizing.totalContainers40Ft, lang)} × 40 ft`}
              subtext={`${formatInteger(output.sizing.footprintM2, lang)} m²`}
            />
            <MetricCard
              compact
              label={t.shell.common.opexPerTonneLabel}
              value={formatCurrencyEurPerTCo2(output.economics.totalOpexEurPerTCo2, lang, 0)}
              subtext={formatSpecificEnergyMwhT(output.energy.specificElecMwhPerTCo2, lang, 2)}
            />
          </div>
        </div>
      </div>

      {/* Scientific Honesty Cards */}
      <div className="panel">
        <h2 className="briefing-section-title">
          <ChemText text={briefCopy.honestySectionTitle} />
        </h2>
        <div className="honesty-grid">
          {HONESTY_KEYS.map((key) => {
            const card = briefCopy.honestyCards[key];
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

      {/* Solid Carbon Valorization & Storage Pathways */}
      <div className="panel">
        <h2 className="briefing-section-title">
          {t.plantSimulator.simulator.outputs.carbonTierLabel}
        </h2>
        <div className="carbon-pathways-grid">
          {CARBON_TIERS.map((tierId) => {
            const tier = carbonTierCopy[tierId];
            return (
              <article key={tierId} className="carbon-pathway-card">
                <span className="carbon-pathway-card__name">{tier.name}</span>
                <span className="carbon-pathway-card__price">{tier.priceRangeHint}</span>
                <p className="carbon-pathway-card__desc">
                  <ChemText text={tier.qualityCaveat} />
                </p>
              </article>
            );
          })}
        </div>
      </div>

      {/* Transparent Reference Boundaries */}
      <div className="panel">
        <h2 className="briefing-section-title">
          <ChemText text={briefCopy.referenceModelTitle} />
        </h2>
        <ul className="reference-limits-list">
          {briefCopy.referenceModelPoints.map((pt, idx) => (
            <li key={idx}>
              <ChemText text={pt} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
