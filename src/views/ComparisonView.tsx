import { useState } from 'react';
import { COMPARISON_CRITERIA, COMPARISON_SCENARIOS } from '../domain/comparisonData';
import type { ComparisonCategoryId, ComparisonScenarioId } from '../domain/types';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { ComparisonMatrixTable } from '../components/comparison/ComparisonMatrixTable';
import '../components/comparison/comparison.css';

const FILTER_CATEGORIES: readonly ComparisonCategoryId[] = [
  'all',
  'permanence',
  'energy',
  'process',
  'economics',
];

export function ComparisonView() {
  const { lang, t } = useWorkbench();
  const compCopy = t.thermoMatrixBriefing.comparison;

  const [activeCategory, setActiveCategory] = useState<ComparisonCategoryId>('all');
  const [scenarioId, setScenarioId] = useState<ComparisonScenarioId>('balanced');

  const activeScenario =
    COMPARISON_SCENARIOS.find((s) => s.id === scenarioId) ?? COMPARISON_SCENARIOS[0];
  const scenarioCopy = compCopy.scenarios[activeScenario.id];

  const recommendedLabel =
    activeScenario.recommendedTech === 'bosch'
      ? compCopy.columns.bosch
      : activeScenario.recommendedTech === 'ccs'
        ? compCopy.columns.ccs
        : compCopy.columns.sabatier;

  return (
    <section className="comparison-view" aria-labelledby="heading-comparison">
      <div className="comparison-view__header">
        <div>
          <h1 id="heading-comparison" className="comparison-view__title">
            <ChemText text={compCopy.title} />
          </h1>
          <p className="comparison-view__subtitle">
            <ChemText text={compCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">Bosch · CCS · Sabatier</span>
      </div>

      <div className="panel comparison-toolbar">
        <div className="comparison-toolbar__row">
          <div className="comparison-filter-group" role="group" aria-label={compCopy.filters.categoryLabel}>
            <span className="thermo-control-label">{compCopy.filters.categoryLabel}:</span>
            {FILTER_CATEGORIES.map((categoryId) => (
              <button
                key={categoryId}
                type="button"
                data-testid={`matrix-filter-${categoryId}`}
                className="segmented-btn"
                aria-pressed={activeCategory === categoryId}
                onClick={() => setActiveCategory(categoryId)}
              >
                {compCopy.filters[categoryId]}
              </button>
            ))}
          </div>

          <div className="comparison-scenario-box">
            <label htmlFor="matrix-scenario-select" className="thermo-control-label">
              {compCopy.filters.scenarioLabel}:
            </label>
            <select
              id="matrix-scenario-select"
              data-testid="matrix-scenario-select"
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value as ComparisonScenarioId)}
            >
              {COMPARISON_SCENARIOS.map((scenario) => (
                <option key={scenario.id} value={scenario.id}>
                  {compCopy.scenarios[scenario.id].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="scenario-takeaway">
          <div className="scenario-takeaway__head">
            <span>{scenarioCopy.label}</span>
            <span className="badge badge--hydrogen">
              <ChemText text={recommendedLabel} />
            </span>
          </div>
          <p className="scenario-takeaway__body">
            <ChemText text={scenarioCopy.takeaway} />
          </p>
        </div>
      </div>

      <ComparisonMatrixTable
        criteria={COMPARISON_CRITERIA}
        activeScenario={activeScenario}
        activeCategory={activeCategory}
        lang={lang}
        t={t}
      />
    </section>
  );
}
