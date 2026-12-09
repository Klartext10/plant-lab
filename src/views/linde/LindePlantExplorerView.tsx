import { useMemo, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';
import { useLindePlant } from '../../context/LindePlantContext';
import {
  buildLindeTopology,
  type LindeModuleId,
  type LindeStreamId,
} from '../../domain/lindePlantModel';
import { useWorkbench } from '../../state/WorkbenchContext';
import type { LindeOperatingScenarioId } from '../../utils/lindePhysics';
import { ChemText } from '../../components/common/ChemText';
import {
  LINDE_STREAM_COLOR_VARS,
  LindePidSvg,
} from '../../components/linde/LindePidSvg';
import { LindeModuleInspector } from '../../components/linde/LindeModuleInspector';
import '../../components/plant/plant.css';

const ALL_LINDE_STREAM_IDS: readonly LindeStreamId[] = [
  'ambient_air',
  'compressed_air',
  'purified_air',
  'cold_hp_air',
  'cold_return_gas',
  'lox_liquid',
  'lin_liquid',
];

const SCENARIO_IDS: readonly LindeOperatingScenarioId[] = [
  'optimal',
  'low-pressure',
  'molsieb-icing',
  'blowdown',
];

export function LindePlantExplorerView() {
  const { lang, t } = useWorkbench();
  const {
    inputs,
    output,
    operatingScenario,
    isBlowdown,
    isFlowRunning,
    setProcessMode,
    setFlowRunning,
    applyOperatingScenario,
    resetFromFault,
  } = useLindePlant();

  const [selectedModuleId, setSelectedModuleId] = useState<LindeModuleId>('jt-valve');
  const [highlightedStreamId, setHighlightedStreamId] = useState<LindeStreamId | null>(null);

  const effectiveFlowAnimated = isFlowRunning && !isBlowdown;
  const topology = useMemo(
    () => buildLindeTopology(inputs, output, operatingScenario),
    [inputs, operatingScenario, output],
  );
  const copy = t.linde.explorer;
  const scenarioMeta = t.linde.scenarios[operatingScenario];

  const selectedModule =
    topology.modules.find((mod) => mod.id === selectedModuleId) ?? topology.modules[0];

  const visibleStreams = ALL_LINDE_STREAM_IDS.filter((id) =>
    inputs.mode === 'simple-linde' ? id !== 'lin_liquid' : true,
  );

  const handleToggleStreamHighlight = (streamId: LindeStreamId) => {
    setHighlightedStreamId((prev) => (prev === streamId ? null : streamId));
  };

  return (
    <section className="plant-explorer" aria-labelledby="heading-linde-explorer">
      <div className="plant-explorer__header">
        <div>
          <h1 id="heading-linde-explorer" className="plant-explorer__title">
            <ChemText text={copy.title} />
          </h1>
          <p className="plant-explorer__subtitle">
            <ChemText text={copy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{copy.badge}</span>
      </div>

      {operatingScenario !== 'optimal' && (
        <div
          className="alert-banner plant-shutdown-banner"
          role="alert"
          data-testid="linde-pid-fault-banner"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
            }}
          >
            <div>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontWeight: 700,
                }}
              >
                <AlertTriangle size={16} aria-hidden="true" />
                <ChemText text={scenarioMeta.warningTitle} />
              </span>
              <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                <ChemText text={scenarioMeta.warningBody} />
              </p>
            </div>
            <button
              type="button"
              className="btn"
              data-testid="linde-pid-fault-reset"
              onClick={resetFromFault}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{copy.toolbar.faultResetLabel}</span>
            </button>
          </div>
        </div>
      )}

      <div className="panel plant-toolbar">
        <div className="plant-toolbar__top">
          <div className="plant-toolbar__group">
            <span className="plant-toolbar__label">{copy.toolbar.modeLabel}:</span>
            <div
              className="segmented-group"
              role="group"
              aria-label={copy.toolbar.modeLabel}
            >
              <button
                type="button"
                data-testid="linde-mode-simple"
                className="segmented-btn"
                aria-pressed={inputs.mode === 'simple-linde'}
                onClick={() => setProcessMode('simple-linde')}
              >
                <ChemText text={copy.toolbar.simpleLabel} />
              </button>
              <button
                type="button"
                data-testid="linde-mode-double"
                className="segmented-btn"
                aria-pressed={inputs.mode === 'double-linde'}
                onClick={() => setProcessMode('double-linde')}
              >
                <ChemText text={copy.toolbar.doubleLabel} />
              </button>
            </div>
          </div>

          <div className="plant-toolbar__group">
            <span className="plant-toolbar__label">{copy.toolbar.scenarioLabel}:</span>
            <div className="segmented-group" role="group" aria-label={copy.toolbar.scenarioLabel}>
              {SCENARIO_IDS.map((scId) => (
                <button
                  key={scId}
                  type="button"
                  data-testid={`linde-pid-scenario-${scId}`}
                  className="segmented-btn"
                  aria-pressed={operatingScenario === scId}
                  onClick={() => applyOperatingScenario(scId)}
                >
                  <ChemText text={t.linde.scenarios[scId].shortLabel} />
                </button>
              ))}
            </div>
          </div>

          <div className="plant-toolbar__group">
            <button
              type="button"
              data-testid="linde-flow-toggle"
              className="btn"
              aria-pressed={effectiveFlowAnimated}
              disabled={isBlowdown}
              onClick={() => setFlowRunning(!isFlowRunning)}
            >
              {effectiveFlowAnimated ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
              <span>
                {effectiveFlowAnimated
                  ? copy.toolbar.flowPauseLabel
                  : copy.toolbar.flowPlayLabel}
              </span>
            </button>

            {highlightedStreamId && (
              <button
                type="button"
                className="btn"
                onClick={() => setHighlightedStreamId(null)}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>{copy.toolbar.allStreamsLabel}</span>
              </button>
            )}
          </div>
        </div>

        <div
          className="plant-streams-bar"
          role="group"
          aria-label={copy.toolbar.streamsFilterLabel}
        >
          <span className="plant-toolbar__label">{copy.toolbar.streamsFilterLabel}:</span>
          {visibleStreams.map((streamId) => {
            const streamCopy = copy.streams[streamId];
            return (
              <button
                key={streamId}
                type="button"
                data-testid={`linde-stream-chip-${streamId}`}
                className="stream-chip"
                aria-pressed={highlightedStreamId === streamId}
                onClick={() => handleToggleStreamHighlight(streamId)}
              >
                <span
                  className="stream-chip__swatch"
                  style={{ backgroundColor: LINDE_STREAM_COLOR_VARS[streamId] }}
                  aria-hidden="true"
                />
                <ChemText text={streamCopy.shortLabel} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-Select Strip */}
      <div className="plant-quick-strip">
        <span className="plant-quick-strip__label">{copy.schematic.quickSelectTitle}</span>
        <div className="plant-quick-strip__buttons">
          {topology.modules.map((mod) => {
            const modCopy = copy.modules[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                data-testid={`linde-pid-quick-${mod.id}`}
                className="plant-quick-btn"
                aria-pressed={selectedModuleId === mod.id}
                onClick={() => setSelectedModuleId(mod.id)}
              >
                <span className="plant-quick-btn__tag">{mod.tag}</span>
                <span className="plant-quick-btn__name">
                  <ChemText text={modCopy.shortName} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="plant-workspace">
        <div className="panel plant-diagram-card">
          <LindePidSvg
            topology={topology}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            highlightedStreamId={highlightedStreamId}
            onToggleStreamHighlight={handleToggleStreamHighlight}
            isFlowAnimated={effectiveFlowAnimated}
            lang={lang}
            t={t}
          />
        </div>

        <LindeModuleInspector
          moduleSpec={selectedModule}
          streams={topology.streams}
          mode={inputs.mode}
          highlightedStreamId={highlightedStreamId}
          onToggleStreamHighlight={handleToggleStreamHighlight}
          lang={lang}
          t={t}
        />
      </div>
    </section>
  );
}
