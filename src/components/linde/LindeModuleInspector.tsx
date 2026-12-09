import type {
  LindeModuleSpec,
  LindeStreamFlowSpec,
  LindeStreamId,
} from '../../domain/lindePlantModel';
import type { Language } from '../../domain/types';
import { formatMassFlowKgH, formatMassTonnesYr } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import type { LindeProcessMode } from '../../utils/lindePhysics';
import { ChemText } from '../common/ChemText';
import { LINDE_STREAM_COLOR_VARS } from './LindePidSvg';

export interface LindeModuleInspectorProps {
  moduleSpec: LindeModuleSpec;
  streams: readonly LindeStreamFlowSpec[];
  mode: LindeProcessMode;
  highlightedStreamId: LindeStreamId | null;
  onToggleStreamHighlight: (id: LindeStreamId) => void;
  lang: Language;
  t: TranslationDictionary;
}

export function LindeModuleInspector({
  moduleSpec,
  streams,
  mode,
  highlightedStreamId,
  onToggleStreamHighlight,
  lang,
  t,
}: LindeModuleInspectorProps) {
  const explorerCopy = t.linde.explorer;
  const inspectorCopy = explorerCopy.inspector;
  const modCopy = explorerCopy.modules[moduleSpec.id];

  const fnText = lang === 'de' ? moduleSpec.operatingNoteDe : moduleSpec.operatingNoteEn;
  const materialsText = lang === 'de' ? moduleSpec.materialsDe : moduleSpec.materialsEn;
  const connectedStreams = streams.filter((s) => moduleSpec.connectedStreams.includes(s.id));

  return (
    <aside
      className="panel module-inspector"
      data-testid="linde-module-inspector"
      aria-label={inspectorCopy.title}
    >
      <div className="module-inspector__head">
        <div>
          <div className="module-inspector__eyebrow">
            <span className="module-inspector__tag">{moduleSpec.tag}</span>
            <span className="badge">
              {moduleSpec.isColdboxInternal
                ? inspectorCopy.coldboxInternalBadge
                : inspectorCopy.ambientUnitBadge}
            </span>
          </div>
          <h2 className="module-inspector__title">
            <ChemText text={modCopy.name} />
          </h2>
          <p className="module-inspector__summary">
            <ChemText text={modCopy.summary} />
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
          <span className="module-inspector__label">{t.linde.common.modeLabel}</span>
          <span className="module-inspector__value mono">
            {mode === 'double-linde' ? t.linde.header.doubleShort : t.linde.header.simpleShort}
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
        <span className="module-inspector__label">{inspectorCopy.materialsLabel}</span>
        <span className="module-inspector__value">
          <ChemText text={materialsText} />
        </span>
      </div>

      <div className="module-inspector__block">
        <span className="module-inspector__label">{inspectorCopy.connectedStreamsLabel}</span>
        <div className="module-inspector__streams">
          {connectedStreams.map((stream) => {
            const streamCopy = explorerCopy.streams[stream.id];
            const isHighlighted = highlightedStreamId === stream.id;
            const flowSummary = `${formatMassFlowKgH(stream.massFlowKgPerHr, lang, 0)} (${formatMassTonnesYr(stream.annualTonnesPerYr, lang, 0)})`;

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
                    style={{ backgroundColor: LINDE_STREAM_COLOR_VARS[stream.id] }}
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
    </aside>
  );
}
