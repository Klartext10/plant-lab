import { useState } from 'react';
import { AlertTriangle, ArrowRight, Pause, Play } from 'lucide-react';
import { useTumCarbon } from '../../context/TumCarbonContext';
import {
  TUM_CARBON_REFERENCE_MODEL,
  getStagesForSubteam,
  getTumCarbonStageById,
  type TumCarbonSubteamId,
} from '../../domain/tumCarbonModel';
import {
  formatEnthalpyKjMol,
  formatInteger,
  formatMassFlowKgH,
  formatNumber,
  formatTemperatureC,
} from '../../i18n/formatters';
import type { Language } from '../../domain/types';
import { useWorkbench } from '../../state/WorkbenchContext';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import {
  TUM_CARBON_STREAM_COLORS,
  TumCarbonPidSvg,
} from '../../components/tumCarbon/TumCarbonPidSvg';
import { TumCarbonSimulatorView } from './TumCarbonSimulatorView';
import { TumCarbonThermoView } from './TumCarbonThermoView';
import '../../components/plant/plant.css';
import '../../components/tumCarbon/tumCarbon.css';

function formatBound(value: number, lang: Language): string {
  return Number.isInteger(value) ? formatNumber(value, lang, 0) : formatNumber(value, lang, 1);
}

function formatTemperatureWindow(
  windowC: readonly [number, number] | null,
  lang: Language,
  tbdLabel: string,
): string {
  if (!windowC) return tbdLabel;
  const [minC, maxC] = windowC;
  const maxFormatted = Number.isInteger(maxC)
    ? formatTemperatureC(maxC, lang, 0)
    : formatTemperatureC(maxC, lang, 1);
  return `${formatBound(minC, lang)} … ${maxFormatted}`;
}

function formatPressureWindow(
  windowBar: readonly [number, number] | null,
  lang: Language,
  tbdLabel: string,
): string {
  if (!windowBar) return tbdLabel;
  const [minBar, maxBar] = windowBar;
  return `${formatBound(minBar, lang)} … ${formatBound(maxBar, lang)} bar`;
}

export function TumCarbonView() {
  const { activeTumCarbonTab, lang, t } = useWorkbench();
  const {
    output,
    selectedStageId,
    setSelectedStageId,
    highlightedStreamId,
    toggleStreamHighlight,
    isFlowRunning,
    setFlowRunning,
  } = useTumCarbon();
  const copy = t.tumCarbon;
  const model = TUM_CARBON_REFERENCE_MODEL;

  const [subteamFilter, setSubteamFilter] = useState<TumCarbonSubteamId | 'all'>('all');

  const selectedStage = getTumCarbonStageById(selectedStageId);
  const selectedStageCopy = copy.pathway.stages[selectedStage.id];
  const stageStreams = output.streams.filter(
    (s) => s.fromStage === selectedStage.id || s.toStage === selectedStage.id,
  );

  const visibleSubteams =
    subteamFilter === 'all'
      ? model.subteams
      : model.subteams.filter((area) => area.id === subteamFilter);

  return (
    <div className="view-shell">
      <aside className="tc-disclaimer" data-testid="tum-carbon-disclaimer" role="note">
        <div className="tc-disclaimer__head">
          <AlertTriangle size={16} aria-hidden="true" style={{ color: 'var(--accent-thermal)' }} />
          <span className="badge badge--thermal">{copy.disclaimer.badge}</span>
          <h2 className="tc-disclaimer__title">
            <ChemText text={copy.disclaimer.title} />
          </h2>
        </div>
        <p className="tc-disclaimer__body">
          <ChemText text={copy.disclaimer.body} />
        </p>
      </aside>

      {activeTumCarbonTab === 'overview' && (
        <section className="view-shell" data-testid="tum-carbon-overview">
          <header className="view-shell__header">
            <div>
              <h1 className="view-shell__title">
                <ChemText text={copy.overview.title} />
              </h1>
              <p className="view-shell__intro">
                <ChemText text={copy.overview.subtitle} />
              </p>
            </div>
            <span className="badge badge--syngas">{model.projectCode}</span>
          </header>

          <article className="panel">
            <h2 className="tc-section__heading">
              <ChemText text={copy.overview.visionHeading} />
            </h2>
            <p className="tc-section__intro" style={{ marginTop: '8px' }}>
              <ChemText text={copy.overview.visionBody} />
            </p>
          </article>

          <section className="tc-section" aria-labelledby="tc-constants-heading">
            <h2 id="tc-constants-heading" className="tc-section__heading">
              <ChemText text={copy.overview.constantsHeading} />
            </h2>
            <div className="tc-grid-4">
              <MetricCard
                label={copy.overview.constantCards.sublimation.label}
                value={formatTemperatureC(model.physicalConstants.co2SublimationTempCAt1Bar, lang, 1)}
                badge={copy.provenanceLabels['physical-constant']}
                subtext={copy.overview.constantCards.sublimation.subtext}
                tone="neutral"
                compact
              />
              <MetricCard
                label={copy.overview.constantCards.enthalpy.label}
                value={formatEnthalpyKjMol(model.physicalConstants.co2SublimationEnthalpyKjPerMol, lang, 1)}
                badge={copy.provenanceLabels['physical-constant']}
                subtext={copy.overview.constantCards.enthalpy.subtext}
                tone="neutral"
                compact
              />
              <MetricCard
                label={copy.overview.constantCards.triplePoint.label}
                value={`${formatTemperatureC(model.physicalConstants.co2TriplePointTempC, lang, 1)} · ${formatNumber(model.physicalConstants.co2TriplePointPressureBar, lang, 2)} bar`}
                badge={copy.provenanceLabels['physical-constant']}
                subtext={copy.overview.constantCards.triplePoint.subtext}
                tone="neutral"
                compact
              />
              <MetricCard
                label={copy.overview.constantCards.visionTarget.label}
                value={`${formatInteger(model.climateTargetCo2Ppm, lang)} ppm CO₂`}
                badge={copy.provenanceLabels['vision-target']}
                subtext={copy.overview.constantCards.visionTarget.subtext}
                tone="positive"
                compact
              />
            </div>
          </section>

          <section
            className="tc-section"
            aria-labelledby="tc-placeholders-heading"
            data-testid="tum-carbon-placeholders"
          >
            <h2 id="tc-placeholders-heading" className="tc-section__heading">
              <ChemText text={copy.overview.placeholdersHeading} />
            </h2>
            <div className="tc-grid-3">
              {model.designPlaceholders.map((slot) => {
                const slotCopy = copy.overview.designSlots[slot.id];
                const ownerCopy = copy.subteams.areas[slot.ownerSubteam];
                return (
                  <article key={slot.id} className="tc-slot-card tc-slot-card--placeholder">
                    <div className="tc-slot-card__top">
                      <h3 className="tc-slot-card__title">
                        <ChemText text={slotCopy.label} />
                      </h3>
                      <span className="badge badge--thermal">{copy.overview.unconfirmedTag}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <span className="tc-slot-card__value">{copy.overview.tbdLabel}</span>
                      <span className="tc-slot-card__unit">
                        <ChemText text={slot.unit} />
                      </span>
                    </div>
                    <p className="tc-slot-card__hint">
                      <ChemText text={slotCopy.placeholderHint} />
                    </p>
                    <div className="tc-slot-card__meta">
                      <span>{copy.provenanceLabels[slot.provenance]}</span>
                      <span>{ownerCopy.shortName}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="tc-section" aria-labelledby="tc-horizons-heading">
            <h2 id="tc-horizons-heading" className="tc-section__heading">
              <ChemText text={copy.overview.horizonsHeading} />
            </h2>
            <div className="tc-grid-3">
              {model.scaleHorizons.map((horizon) => {
                const horizonCopy = copy.overview.horizons[horizon.id];
                const isVision = horizon.provenance === 'vision-target';
                return (
                  <article
                    key={horizon.id}
                    className={`tc-slot-card ${isVision ? 'tc-slot-card--vision' : 'tc-slot-card--placeholder'}`}
                  >
                    <div className="tc-slot-card__top">
                      <h3 className="tc-slot-card__title">
                        <ChemText text={horizonCopy.title} />
                      </h3>
                      <span className={`badge ${isVision ? 'badge--syngas' : 'badge--thermal'}`}>
                        <ChemText text={horizonCopy.badge} />
                      </span>
                    </div>
                    {horizon.targetAtmosphereCo2Ppm !== undefined && (
                      <div className="tc-slot-card__value" style={{ color: 'var(--accent-syngas)' }}>
                        <ChemText
                          text={`${formatInteger(horizon.targetAtmosphereCo2Ppm, lang)} ppm CO₂`}
                        />
                      </div>
                    )}
                    <p className="tc-slot-card__hint">
                      <ChemText text={horizonCopy.summary} />
                    </p>
                    <p className="tc-slot-card__hint" style={{ color: 'var(--text-muted)' }}>
                      <ChemText text={horizonCopy.scopeNote} />
                    </p>
                    <div className="tc-slot-card__meta">
                      <span>{copy.provenanceLabels[horizon.provenance]}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="tc-section" aria-labelledby="tc-hooks-heading">
            <h2 id="tc-hooks-heading" className="tc-section__heading">
              <ChemText text={copy.overview.futureModulesHeading} />
            </h2>
            <p className="tc-section__intro">
              <ChemText text={copy.overview.futureModulesIntro} />
            </p>
            <div className="tc-grid-2">
              {model.futureModules.map((hook) => {
                const hookCopy = copy.overview.futureModules[hook.id];
                return (
                  <article key={hook.id} className="panel panel--inset">
                    <div className="tc-slot-card__top">
                      <h3 className="tc-slot-card__title">
                        <ChemText text={hookCopy.title} />
                      </h3>
                      <span className="badge">{copy.overview.futureModuleStatusLabel}</span>
                    </div>
                    <p className="tc-slot-card__hint" style={{ marginTop: '8px' }}>
                      <ChemText text={hookCopy.description} />
                    </p>
                    <div className="tc-slot-card__meta" style={{ marginTop: '10px' }}>
                      <span className="mono">
                        <ChemText text={hookCopy.dataContractNote} />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </section>
      )}

      {activeTumCarbonTab === 'pathway' && (
        <section className="view-shell" data-testid="tum-carbon-pathway">
          <header className="view-shell__header">
            <div>
              <h1 className="view-shell__title">
                <ChemText text={copy.pathway.title} />
              </h1>
              <p className="view-shell__intro">
                <ChemText text={copy.pathway.subtitle} />
              </p>
            </div>
          </header>

          <article className="panel plant-toolbar">
            <div className="plant-toolbar__top">
              <div className="plant-toolbar__group">
                <button
                  type="button"
                  className="btn"
                  data-testid="tum-carbon-flow-toggle"
                  aria-pressed={isFlowRunning}
                  onClick={() => setFlowRunning(!isFlowRunning)}
                >
                  {isFlowRunning ? (
                    <Pause size={15} aria-hidden="true" />
                  ) : (
                    <Play size={15} aria-hidden="true" />
                  )}
                  <span>
                    {isFlowRunning ? copy.pid.flowPauseLabel : copy.pid.flowPlayLabel}
                  </span>
                </button>
                <span className={`badge ${isFlowRunning ? 'badge--syngas' : ''}`}>
                  {isFlowRunning ? copy.pid.flowRunningState : copy.pid.flowPausedState}
                </span>
              </div>
              <span className="reference-badge">{copy.kpi.referenceTag}</span>
            </div>

            <div className="plant-streams-bar">
              <span className="plant-toolbar__label">{copy.pid.streamsFilterLabel}</span>
              <button
                type="button"
                className="stream-chip"
                data-testid="tum-carbon-stream-filter-all"
                aria-pressed={highlightedStreamId === null}
                onClick={() => toggleStreamHighlight(null)}
              >
                {copy.pid.allStreamsLabel}
              </button>
              {output.streams.map((stream) => (
                <button
                  key={stream.id}
                  type="button"
                  className="stream-chip"
                  data-testid={`tum-carbon-stream-filter-${stream.id}`}
                  aria-pressed={highlightedStreamId === stream.id}
                  onClick={() => toggleStreamHighlight(stream.id)}
                >
                  <span
                    className="stream-chip__swatch"
                    style={{ backgroundColor: TUM_CARBON_STREAM_COLORS[stream.id] }}
                  />
                  <ChemText text={copy.pid.streams[stream.id].shortLabel} />
                </button>
              ))}
            </div>
          </article>

          <article className="panel plant-diagram-card">
            <TumCarbonPidSvg
              streams={output.streams}
              selectedStageId={selectedStageId}
              onSelectStage={setSelectedStageId}
              highlightedStreamId={highlightedStreamId}
              onToggleStreamHighlight={toggleStreamHighlight}
              isFlowAnimated={isFlowRunning}
              dryIceYieldPct={output.cryo.dryIceYieldPct}
              lang={lang}
              t={t}
            />
          </article>

          <div
            className="tc-stage-strip"
            role="group"
            aria-label={copy.pathway.chainAriaLabel}
          >
            {model.pathwayStages.map((stage) => {
              const stageCopy = copy.pathway.stages[stage.id];
              const isSelected = stage.id === selectedStage.id;
              return (
                <button
                  key={stage.id}
                  type="button"
                  data-testid={`tum-carbon-stage-${stage.id}`}
                  aria-pressed={isSelected}
                  className="tc-stage-btn"
                  onClick={() => setSelectedStageId(stage.id)}
                >
                  <div className="tc-stage-btn__head">
                    <span className="tc-stage-btn__tag">{stage.tag}</span>
                    <span className="tc-stage-btn__order">
                      {stage.order}/{model.pathwayStages.length}
                    </span>
                  </div>
                  <span className="tc-stage-btn__title">
                    <ChemText text={stageCopy.shortName} />
                  </span>
                  <span className="tc-stage-btn__species">
                    <ChemText text={stage.inputSpecies.join(', ')} />{' '}
                    <ArrowRight size={11} aria-hidden="true" style={{ verticalAlign: 'middle' }} />{' '}
                    <ChemText text={stage.outputSpecies.join(', ')} />
                  </span>
                </button>
              );
            })}
          </div>

          <article
            className="tc-inspector"
            data-testid="tum-carbon-stage-inspector"
            aria-live="polite"
          >
            <div className="tc-inspector__head">
              <div>
                <span className="badge">{copy.pathway.inspectorTitle}</span>
                <h2 className="tc-inspector__title">
                  <span className="mono">{selectedStage.tag}</span> ·{' '}
                  <ChemText text={selectedStageCopy.name} />
                </h2>
              </div>
              <span className="badge badge--thermal">
                {copy.provenanceLabels[selectedStage.provenance]}
              </span>
            </div>

            <dl className="tc-kv-list">
              <div className="tc-kv-item">
                <dt>{copy.pathway.roleLabel}</dt>
                <dd>
                  <ChemText text={selectedStageCopy.role} />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.tagLabel}</dt>
                <dd className="mono">{selectedStage.tag}</dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.speciesInLabel}</dt>
                <dd className="mono">
                  <ChemText text={selectedStage.inputSpecies.join(' · ')} />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.speciesOutLabel}</dt>
                <dd className="mono">
                  <ChemText text={selectedStage.outputSpecies.join(' · ')} />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.tempWindowLabel}</dt>
                <dd className="mono tabular-nums">
                  <ChemText
                    text={formatTemperatureWindow(
                      selectedStage.temperatureWindowC,
                      lang,
                      copy.pathway.tbdWindowLabel,
                    )}
                  />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.pressureWindowLabel}</dt>
                <dd className="mono tabular-nums">
                  <ChemText
                    text={formatPressureWindow(
                      selectedStage.pressureWindowBar,
                      lang,
                      copy.pathway.tbdWindowLabel,
                    )}
                  />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.thermoNoteLabel}</dt>
                <dd>
                  <ChemText text={selectedStageCopy.thermoNote} />
                </dd>
              </div>
              <div className="tc-kv-item">
                <dt>{copy.pathway.placeholderNoteLabel}</dt>
                <dd>
                  <ChemText text={selectedStageCopy.placeholderNote} />
                </dd>
              </div>
            </dl>

            <div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                  marginBottom: '6px',
                }}
              >
                {copy.pid.liveFlowHeading}
              </div>
              <div className="tc-pill-list">
                {stageStreams.map((stream) => (
                  <span key={stream.id} className="badge">
                    <ChemText text={copy.pid.streams[stream.id].shortLabel} />:{' '}
                    <span className="mono tabular-nums">
                      {formatMassFlowKgH(
                        stream.massFlowKgPerHr,
                        lang,
                        stream.massFlowKgPerHr >= 100 ? 0 : 2,
                      )}
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="tc-grid-2">
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: '6px',
                  }}
                >
                  {copy.pathway.subteamsLabel}
                </div>
                <div className="tc-pill-list">
                  {selectedStage.primarySubteams.map((subteamId) => (
                    <span key={subteamId} className="badge badge--syngas">
                      {copy.subteams.areas[subteamId].name}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    marginBottom: '6px',
                  }}
                >
                  {copy.pathway.futureHooksLabel}
                </div>
                <div className="tc-pill-list">
                  {selectedStage.plannedModuleHooks.map((hookId) => (
                    <span key={hookId} className="badge">
                      <ChemText text={copy.overview.futureModules[hookId].title} />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        </section>
      )}

      {activeTumCarbonTab === 'simulator' && <TumCarbonSimulatorView />}

      {activeTumCarbonTab === 'thermodynamics' && <TumCarbonThermoView />}

      {activeTumCarbonTab === 'subteams' && (
        <section className="view-shell" data-testid="tum-carbon-subteams">
          <header className="view-shell__header">
            <div>
              <h1 className="view-shell__title">
                <ChemText text={copy.subteams.title} />
              </h1>
              <p className="view-shell__intro">
                <ChemText text={copy.subteams.subtitle} />
              </p>
            </div>
          </header>

          <div className="segmented-group" role="group" aria-label={copy.subteams.title}>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={subteamFilter === 'all'}
              data-testid="tum-carbon-subteam-filter-all"
              onClick={() => setSubteamFilter('all')}
            >
              {copy.subteams.filterAllLabel}
            </button>
            {model.subteams.map((area) => (
              <button
                key={area.id}
                type="button"
                className="segmented-btn"
                aria-pressed={subteamFilter === area.id}
                data-testid={`tum-carbon-subteam-filter-${area.id}`}
                onClick={() => setSubteamFilter(area.id)}
              >
                {copy.subteams.areas[area.id].shortName}
              </button>
            ))}
          </div>

          <div className="tc-grid-2">
            {visibleSubteams.map((area) => {
              const areaCopy = copy.subteams.areas[area.id];
              const mappedStages = getStagesForSubteam(area.id);
              return (
                <article
                  key={area.id}
                  className="tc-subteam-card"
                  data-testid={`tum-carbon-subteam-${area.id}`}
                >
                  <div className="tc-slot-card__top">
                    <span className="portal-card__code">{area.code}</span>
                    <span className="badge badge--thermal">{copy.subteams.statusBadge}</span>
                  </div>
                  <h2 className="portal-card__title" style={{ fontSize: '17px' }}>
                    <ChemText text={areaCopy.name} />
                  </h2>

                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                        marginBottom: '4px',
                      }}
                    >
                      {copy.subteams.focusLabel}
                    </div>
                    <p className="tc-slot-card__hint">
                      <ChemText text={areaCopy.focus} />
                    </p>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                        marginBottom: '6px',
                      }}
                    >
                      {copy.subteams.stagesLabel}
                    </div>
                    <div className="tc-pill-list">
                      {mappedStages.map((stage) => (
                        <span key={stage.id} className="badge">
                          <span className="mono">{stage.tag}</span> ·{' '}
                          <ChemText text={copy.pathway.stages[stage.id].shortName} />
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: 'var(--text-muted)',
                        marginBottom: '6px',
                      }}
                    >
                      {copy.subteams.placeholdersHeading}
                    </div>
                    <ul className="tc-subteam-card__list">
                      {areaCopy.placeholderItems.map((item) => (
                        <li key={item}>
                          <ChemText text={item} />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="tc-slot-card__meta">
                    <span>
                      <strong>{copy.subteams.integrationSlotLabel}:</strong>{' '}
                      <ChemText text={areaCopy.integrationSlot} />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
