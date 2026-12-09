import type { Language, ThermoPointResult } from '../../domain/types';
import { formatEnthalpyKjMol, formatNumber, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

export type ReactionEquationMode = 'overall' | 'subreactions';

export interface ReactionEquationsPanelProps {
  mode: ReactionEquationMode;
  onModeChange: (mode: ReactionEquationMode) => void;
  point: ThermoPointResult;
  lang: Language;
  t: TranslationDictionary;
}

export function ReactionEquationsPanel({
  mode,
  onModeChange,
  point,
  lang,
  t,
}: ReactionEquationsPanelProps) {
  const thermoCopy = t.thermoMatrixBriefing.thermo;
  const eqCopy = thermoCopy.equations;
  const controlsCopy = thermoCopy.controls;

  const subReactionCards = [
    {
      key: 'rwgs' as const,
      rxnId: 'rwgs' as const,
      crossoverC: 823.5,
      copy: eqCopy.reactions.rwgs,
    },
    {
      key: 'coHyd' as const,
      rxnId: 'co_hyd' as const,
      crossoverC: 673.5,
      copy: eqCopy.reactions.coHyd,
    },
    {
      key: 'boudouard' as const,
      rxnId: 'boudouard' as const,
      crossoverC: 700.5,
      copy: eqCopy.reactions.boudouard,
    },
    {
      key: 'sabatier' as const,
      rxnId: 'sabatier' as const,
      crossoverC: 589.3,
      copy: eqCopy.reactions.sabatier,
    },
  ];

  return (
    <div className="panel">
      <div className="thermo-controls-row" style={{ marginBottom: '12px' }}>
        <h2 className="simulator-section-title" style={{ margin: 0 }}>
          {mode === 'overall' ? eqCopy.overallTitle : eqCopy.subReactionsTitle}
        </h2>

        <div className="segmented-group" role="group" aria-label={controlsCopy.modeLabel}>
          <button
            type="button"
            data-testid="thermo-mode-overall"
            className="segmented-btn"
            aria-pressed={mode === 'overall'}
            onClick={() => onModeChange('overall')}
          >
            {controlsCopy.modeOverall}
          </button>
          <button
            type="button"
            data-testid="thermo-mode-subreactions"
            className="segmented-btn"
            aria-pressed={mode === 'subreactions'}
            onClick={() => onModeChange('subreactions')}
          >
            {controlsCopy.modeSubreactions}
          </button>
        </div>
      </div>

      {mode === 'overall' ? (
        <>
          <div className="equations-grid">
            <article className="equation-card">
              <div className="equation-card__top">
                <h3 className="equation-card__title">
                  <ChemText text={eqCopy.overallGasLabel} />
                </h3>
                <span className="badge badge--syngas">
                  <ChemText text={`ΔH°₂₉₈ = ${formatEnthalpyKjMol(-90.1, lang, 1)}`} />
                </span>
              </div>
              <div className="equation-card__formula">
                <ChemText text={eqCopy.overallGasEq} />
              </div>
              <div className="equation-card__metrics">
                <span>
                  <ChemText
                    text={`ΔH°(${formatTemperatureC(point.tempC, lang, 0)}) = ${formatEnthalpyKjMol(point.reactions.bosch_overall.dH_kJmol, lang, 1)}`}
                  />
                </span>
                <span>
                  <ChemText
                    text={`ΔG° = ${formatEnthalpyKjMol(point.reactions.bosch_overall.dG_kJmol, lang, 1)}`}
                  />
                </span>
                <span>
                  log₁₀(Kp) = {formatNumber(point.reactions.bosch_overall.log10Kp, lang, 2)}
                </span>
              </div>
            </article>

            <article className="equation-card">
              <div className="equation-card__top">
                <h3 className="equation-card__title">
                  <ChemText text={eqCopy.overallLiquidLabel} />
                </h3>
                <span className="badge badge--hydrogen">
                  <ChemText text={`ΔH°₂₉₈ = ${formatEnthalpyKjMol(-178.2, lang, 1)}`} />
                </span>
              </div>
              <div className="equation-card__formula">
                <ChemText text={eqCopy.overallLiquidEq} />
              </div>
              <div className="equation-card__metrics">
                <span>
                  <ChemText
                    text={`ΔG°₂₉₈ = ${formatEnthalpyKjMol(point.reactions.bosch_liquid.dG_kJmol, lang, 1)}`}
                  />
                </span>
                <span>
                  log₁₀(Kp,298) = {formatNumber(point.reactions.bosch_liquid.log10Kp, lang, 2)}
                </span>
              </div>
            </article>
          </div>
          <p className="view-shell__meta" style={{ marginTop: '12px' }}>
            <ChemText text={eqCopy.overallNote} />
          </p>
        </>
      ) : (
        <>
          <div className="equations-grid">
            {subReactionCards.map((item) => {
              const live = point.reactions[item.rxnId];
              return (
                <article key={item.key} className="equation-card">
                  <div className="equation-card__top">
                    <h3 className="equation-card__title">
                      <ChemText text={item.copy.name} />
                    </h3>
                    <span className="badge">
                      <ChemText text={item.copy.tag} />
                    </span>
                  </div>
                  <div className="equation-card__formula">
                    <ChemText text={item.copy.equation} />
                  </div>
                  <div className="equation-card__metrics">
                    <span>
                      <ChemText text={item.copy.enthalpyLabel} />
                    </span>
                    <span>
                      <ChemText text={`ΔG°(T) = ${formatEnthalpyKjMol(live.dG_kJmol, lang, 1)}`} />
                    </span>
                    <span>
                      {thermoCopy.chart.crossoverLabel}: ~{formatTemperatureC(item.crossoverC, lang, 0)}
                    </span>
                  </div>
                  <p className="equation-card__note">
                    <ChemText text={item.copy.note} />
                  </p>
                </article>
              );
            })}
          </div>

          <div className="hess-callout">
            <strong>{eqCopy.hessCheckLabel}:</strong>{' '}
            <ChemText text={eqCopy.hessCheckNote} />
          </div>
        </>
      )}
    </div>
  );
}
