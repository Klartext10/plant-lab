import type {
  ComparisonCategoryId,
  ComparisonCriterion,
  ComparisonScenario,
  ComparisonTechCell,
  Language,
} from '../../domain/types';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export interface ComparisonMatrixTableProps {
  criteria: readonly ComparisonCriterion[];
  activeScenario: ComparisonScenario;
  activeCategory: ComparisonCategoryId;
  lang: Language;
  t: TranslationDictionary;
}

function TechCell({
  techLabel,
  cell,
  lang,
  rowText,
}: {
  techLabel: string;
  cell: ComparisonTechCell;
  lang: Language;
  rowText: string;
}) {
  const detail = lang === 'de' ? cell.detailDe : cell.detailEn;
  return (
    <td>
      <span className="matrix-tech-label-mobile">
        <ChemText text={techLabel} />
      </span>
      <div className="matrix-cell__headline">
        <span className={`rating-dot rating-dot--${cell.rating}`} aria-hidden="true" />
        <span>
          <ChemText text={rowText} />
        </span>
      </div>
      <p className="matrix-cell__detail">
        <ChemText text={detail} />
      </p>
    </td>
  );
}

export function ComparisonMatrixTable({
  criteria,
  activeScenario,
  activeCategory,
  lang,
  t,
}: ComparisonMatrixTableProps) {
  const compCopy = t.thermoMatrixBriefing.comparison;
  const cols = compCopy.columns;

  const filtered =
    activeCategory === 'all'
      ? criteria
      : criteria.filter((item) => item.category === activeCategory);

  return (
    <div className="panel comparison-matrix-wrap" data-testid="comparison-matrix">
      <table className="comparison-table">
        <thead>
          <tr>
            <th scope="col">{cols.criterion}</th>
            <th scope="col">
              <ChemText text={cols.bosch} />
            </th>
            <th scope="col">
              <ChemText text={cols.ccs} />
            </th>
            <th scope="col">
              <ChemText text={cols.sabatier} />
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

                <TechCell
                  techLabel={cols.bosch}
                  cell={item.bosch}
                  lang={lang}
                  rowText={rowCopy.bosch}
                />
                <TechCell
                  techLabel={cols.ccs}
                  cell={item.ccs}
                  lang={lang}
                  rowText={rowCopy.ccs}
                />
                <TechCell
                  techLabel={cols.sabatier}
                  cell={item.sabatier}
                  lang={lang}
                  rowText={rowCopy.sabatier}
                />
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
