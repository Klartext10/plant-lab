import type {
  LindeComparisonCategoryId,
  LindeComparisonCriterion,
  LindeComparisonScenario,
  LindeComparisonTechCell,
} from '../../domain/lindeComparisonData';
import type { Language } from '../../domain/types';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export interface LindeComparisonMatrixTableProps {
  criteria: readonly LindeComparisonCriterion[];
  activeScenario: LindeComparisonScenario;
  activeCategory: LindeComparisonCategoryId;
  lang: Language;
  t: TranslationDictionary;
}

function TechCell({
  techLabel,
  cell,
  lang,
}: {
  techLabel: string;
  cell: LindeComparisonTechCell;
  lang: Language;
}) {
  const headline = lang === 'de' ? cell.headlineDe : cell.headlineEn;
  const detail = lang === 'de' ? cell.detailDe : cell.detailEn;
  return (
    <td>
      <span className="matrix-tech-label-mobile">
        <ChemText text={techLabel} />
      </span>
      <div className="matrix-cell__headline">
        <span className={`rating-dot rating-dot--${cell.rating}`} aria-hidden="true" />
        <span>
          <ChemText text={headline} />
        </span>
      </div>
      <p className="matrix-cell__detail">
        <ChemText text={detail} />
      </p>
    </td>
  );
}

export function LindeComparisonMatrixTable({
  criteria,
  activeScenario,
  activeCategory,
  lang,
  t,
}: LindeComparisonMatrixTableProps) {
  const compCopy = t.linde.comparison;
  const cols = compCopy.columns;

  const filtered =
    activeCategory === 'all'
      ? criteria
      : criteria.filter((item) => item.category === activeCategory);

  return (
    <div className="panel comparison-matrix-wrap" data-testid="linde-comparison-matrix">
      <table className="comparison-table">
        <thead>
          <tr>
            <th scope="col">{cols.criterion}</th>
            <th scope="col">
              <ChemText text={cols.simpleLinde} />
            </th>
            <th scope="col">
              <ChemText text={cols.doubleLinde} />
            </th>
            <th scope="col">
              <ChemText text={cols.claude} />
            </th>
            <th scope="col">
              <ChemText text={cols.psaMembrane} />
            </th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((item) => {
            const rowCopy = compCopy.rows[item.id];
            const isHighlighted = item.highlightedInScenarios.includes(activeScenario.id);

            return (
              <tr
                key={item.id}
                className={isHighlighted ? 'comparison-row--highlighted' : undefined}
              >
                <td className="matrix-criterion-cell">
                  <span className="matrix-criterion__title">
                    <ChemText text={rowCopy.criterion} />
                  </span>
                  <span className="matrix-criterion__note">
                    <ChemText text={rowCopy.detailNote} />
                  </span>
                </td>
                <TechCell techLabel={cols.simpleLinde} cell={item.simpleLinde} lang={lang} />
                <TechCell techLabel={cols.doubleLinde} cell={item.doubleLinde} lang={lang} />
                <TechCell techLabel={cols.claude} cell={item.claude} lang={lang} />
                <TechCell techLabel={cols.psaMembrane} cell={item.psaMembrane} lang={lang} />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
