import { useState } from 'react';
import {
  LINDE_COMPARISON_CRITERIA,
  LINDE_COMPARISON_SCENARIOS,
  type LindeComparisonCategoryId,
  type LindeComparisonScenarioId,
} from '../../domain/lindeComparisonData';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { LindeComparisonMatrixTable } from '../../components/linde/LindeComparisonMatrixTable';
import '../../components/comparison/comparison.css';

const FILTER_CATEGORIES: readonly LindeComparisonCategoryId[] = [
  'all',
  'purity',
  'energy',
  'operation',
  'scale',
];

export function LindeComparisonView() {
  const { lang, t } = useWorkbench();
  const compCopy = t.linde.comparison;

  const [activeCategory, setActiveCategory] = useState<LindeComparisonCategoryId>('all');
  const [scenarioId, setScenarioId] = useState<LindeComparisonScenarioId>('balanced');

  const activeScenario =
    LINDE_COMPARISON_SCENARIOS.find((s) => s.id === scenarioId) ?? LINDE_COMPARISON_SCENARIOS[0];
  const scenarioCopy = compCopy.scenarios[activeScenario.id];
  const recommendedLabel = compCopy.columns[activeScenario.recommendedTech];

  return (
    <section className="comparison-view" aria-labelledby="heading-linde-comparison">
      <div className="comparison-view__header">
        <div>
          <h1 id="heading-linde-comparison" className="comparison-view__title">
            <ChemText text={compCopy.title} />
          </h1>
          <p className="comparison-view__subtitle">
            <ChemText text={compCopy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{compCopy.badge}</span>
      </div>

      <div className="panel comparison-toolbar">
        <div className="comparison-toolbar__row">
          <div
            className="comparison-filter-group"
            role="group"
            aria-label={compCopy.filters.categoryLabel}
          >
            <span className="thermo-control-label">{compCopy.filters.categoryLabel}:</span>
            {FILTER_CATEGORIES.map((categoryId) => (
              <button
                key={categoryId}
                type="button"
                data-testid={`linde-matrix-filter-${categoryId}`}
                className="segmented-btn"
                aria-pressed={activeCategory === categoryId}
                onClick={() => setActiveCategory(categoryId)}
              >
                <ChemText text={compCopy.filters[categoryId]} />
              </button>
            ))}
          </div>

          <div className="comparison-scenario-box">
            <label htmlFor="linde-matrix-scenario-select" className="thermo-control-label">
              {compCopy.filters.scenarioLabel}:
            </label>
            <select
              id="linde-matrix-scenario-select"
              data-testid="linde-matrix-scenario-select"
              value={scenarioId}
              onChange={(e) => setScenarioId(e.target.value as LindeComparisonScenarioId)}
            >
              {LINDE_COMPARISON_SCENARIOS.map((scenario) => (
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

      <LindeComparisonMatrixTable
        criteria={LINDE_COMPARISON_CRITERIA}
        activeScenario={activeScenario}
        activeCategory={activeCategory}
        lang={lang}
        t={t}
      />
    </section>
  );
}
