import { useState } from 'react';
import type {
  Language,
  PlantModuleSpec,
  ReactorMode,
  StreamFlowSpec,
  StreamId,
} from '../../domain/types';
import {
  formatMassFlowKgH,
  formatMassTonnesYr,
  formatPowerMw,
} from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';

const STREAM_COLOR_VARS: Record<StreamId, string> = {
  flue_gas: 'var(--accent-thermal)',
  co2_pure: 'var(--accent-primary)',
  green_h2: 'var(--accent-hydrogen)',
  syngas: 'var(--accent-syngas)',
  h2o_recycle: 'var(--accent-h2o)',
  solid_carbon: 'var(--accent-carbon)',
  waste_heat: 'var(--accent-heat)',
};

export interface ModuleInspectorProps {
  moduleSpec: PlantModuleSpec;
  streams: readonly StreamFlowSpec[];
  reactorMode: ReactorMode;
  highlightedStreamId: StreamId | null;
  onToggleStreamHighlight: (id: StreamId) => void;
  lang: Language;
  t: TranslationDictionary;
}

export function ModuleInspector({
  moduleSpec,
  streams,
  reactorMode,
  highlightedStreamId,
  onToggleStreamHighlight,
  lang,
  t,
}: ModuleInspectorProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(0);

  const explorerCopy = t.plantSimulator.plantExplorer;
  const inspectorCopy = explorerCopy.inspector;
  const moduleCopy = explorerCopy.modules[moduleSpec.id];

  const fnText = lang === 'de' ? moduleSpec.functionDe : moduleSpec.functionEn;
  const catalystsText =
    lang === 'de' ? moduleSpec.catalystsMaterialsDe : moduleSpec.catalystsMaterialsEn;
  const engineeringText =
    lang === 'de' ? moduleSpec.engineeringNotesDe : moduleSpec.engineeringNotesEn;

  const connectedStreams = streams.filter((stream) =>
    moduleSpec.connectedStreams.includes(stream.id),
  );

  const stageTabLabels = [
    inspectorCopy.stageTabs.rwgs,
    inspectorCopy.stageTabs.knockout,
    inspectorCopy.stageTabs.cfr,
  ];

  const sboschStages = moduleSpec.sboschStages ?? [];
  const activeStage = sboschStages[Math.min(activeStageIdx, Math.max(0, sboschStages.length - 1))];

  return (
    <aside
      className="panel module-inspector"
      data-testid="module-inspector"
      aria-label={inspectorCopy.title}
    >
      <div className="module-inspector__head">
        <div>
          <div className="module-inspector__eyebrow">
            <span className="module-inspector__tag">{moduleSpec.tag}</span>
            <span className="badge">{inspectorCopy.title}</span>
          </div>
          <h2 className="module-inspector__title">
            <ChemText text={moduleCopy.name} />
          </h2>
          <p className="module-inspector__summary">
            <ChemText text={moduleCopy.summary} />
          </p>
        </div>
      </div>

      <div className="module-inspector__grid">
        <div className="module-inspector__block">
          <span className="module-inspector__label">{inspectorCopy.operatingRangeLabel}</span>
          <span className="module-inspector__value mono tabular-nums">
            <ChemText text={`${moduleSpec.tempRange} · ${moduleSpec.pressureRange}`} />
          </span>
        </div>

        <div className="module-inspector__block">
          <span className="module-inspector__label">{t.shell.common.reactorModeLabel}</span>
          <span className="module-inspector__value mono">
            {reactorMode === 's-bosch'
              ? t.shell.common.sBoschTwoStage
              : t.shell.common.singleStage}
          </span>
        </div>
      </div>

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.functionLabel}</span>
        <span className="module-inspector__value">
          <ChemText text={fnText} />
        </span>
      </div>

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.reactionLabel}</span>
        <span className="module-inspector__equation">
          <ChemText text={moduleCopy.reactionEquation} />
        </span>
      </div>

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.catalystsLabel}</span>
        <span className="module-inspector__value">
          <ChemText text={catalystsText} />
        </span>
      </div>

      {moduleSpec.id === 'bosch-reactor' && reactorMode === 's-bosch' && activeStage && (
        <div className="module-inspector__block">
          <span className="module-inspector__label">{inspectorCopy.sBoschDetailLabel}</span>
          <div className="segmented-group" role="tablist" aria-label={inspectorCopy.sBoschDetailLabel}>
            {sboschStages.map((stage, idx) => (
              <button
                key={stage.tag}
                type="button"
                role="tab"
                aria-selected={activeStageIdx === idx}
                aria-pressed={activeStageIdx === idx}
                className="segmented-btn"
                onClick={() => setActiveStageIdx(idx)}
              >
                <ChemText text={stageTabLabels[idx] ?? stage.tag} />
              </button>
            ))}
          </div>
          <div className="sbosch-stage-panel">
            <div className="sbosch-stage-box">
              <div className="sbosch-stage-box__title">
                {activeStage.tag} ·{' '}
                <ChemText text={lang === 'de' ? activeStage.nameDe : activeStage.nameEn} />
              </div>
              <div className="sbosch-stage-box__meta">
                {activeStage.tempRange} · {activeStage.pressureRange}
              </div>
              <p className="sbosch-stage-box__note">
                <ChemText text={lang === 'de' ? activeStage.noteDe : activeStage.noteEn} />
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.connectedStreamsLabel}</span>
        <div className="module-inspector__streams">
          {connectedStreams.map((stream) => {
            const streamCopy = explorerCopy.streams[stream.id];
            const isHighlighted = highlightedStreamId === stream.id;
            const flowSummary =
              stream.thermalPowerMw !== null
                ? `${formatPowerMw(stream.thermalPowerMw, lang, 2)} th`
                : stream.massFlowKgPerHr !== null && stream.annualTonnesPerYr !== null
                  ? `${formatMassFlowKgH(stream.massFlowKgPerHr, lang, 0)} (${formatMassTonnesYr(stream.annualTonnesPerYr, lang, 0)})`
                  : inspectorCopy.noFlowLabel;

            return (
              <button
                key={stream.id}
                type="button"
                className="inspector-stream-row"
                aria-pressed={isHighlighted}
                onClick={() => onToggleStreamHighlight(stream.id)}
              >
                <span className="inspector-stream-row__name">
                  <span
                    className="stream-chip__swatch"
                    style={{ backgroundColor: STREAM_COLOR_VARS[stream.id] }}
                    aria-hidden="true"
                  />
                  <ChemText text={streamCopy.name} />
                </span>
                <span className="inspector-stream-row__flow tabular-nums">
                  <ChemText text={flowSummary} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.engineeringRealityLabel}</span>
        <span className="module-inspector__value">
          <ChemText text={engineeringText} />
        </span>
        {reactorMode === 's-bosch' && (
          <span className="module-inspector__value" style={{ color: 'var(--accent-syngas)' }}>
            <ChemText text={moduleCopy.sBoschStageNotes} />
          </span>
        )}
      </div>
    </aside>
  );
}
