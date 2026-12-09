import { useMemo, useState } from 'react';
import { AlertTriangle, Pause, Play, RotateCcw } from 'lucide-react';
import { buildPlantTopology } from '../domain/plantModel';
import type { PlantModuleId, StreamId } from '../domain/types';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { ModuleInspector } from '../components/plant/ModuleInspector';
import { PlantPidSvg } from '../components/plant/PlantPidSvg';
import '../components/plant/plant.css';

const STREAM_COLOR_VARS: Record<StreamId, string> = {
  flue_gas: 'var(--accent-thermal)',
  co2_pure: 'var(--accent-primary)',
  green_h2: 'var(--accent-hydrogen)',
  syngas: 'var(--accent-syngas)',
  h2o_recycle: 'var(--accent-h2o)',
  solid_carbon: 'var(--accent-carbon)',
  waste_heat: 'var(--accent-heat)',
};

const ALL_STREAM_IDS: readonly StreamId[] = [
  'flue_gas',
  'co2_pure',
  'green_h2',
  'syngas',
  'h2o_recycle',
  'solid_carbon',
  'waste_heat',
];

export function PlantExplorerView() {
  const { lang, t } = useWorkbench();
  const {
    inputs,
    output,
    reactorMode,
    setReactorMode,
    isFlowRunning,
    setFlowRunning,
    isEmergencyShutdown,
    resetFromShutdown,
  } = useSimulation();

  const [selectedModuleId, setSelectedModuleId] = useState<PlantModuleId>('bosch-reactor');
  const [highlightedStreamId, setHighlightedStreamId] = useState<StreamId | null>(null);

  const effectiveFlowAnimated = isFlowRunning && !isEmergencyShutdown;
  const topology = useMemo(() => buildPlantTopology(inputs, output), [inputs, output]);
  const copy = t.plantSimulator.plantExplorer;

  const selectedModule =
    topology.modules.find((mod) => mod.id === selectedModuleId) ?? topology.modules[0];

  const handleToggleStreamHighlight = (streamId: StreamId) => {
    setHighlightedStreamId((prev) => (prev === streamId ? null : streamId));
  };

  return (
    <section className="plant-explorer" aria-labelledby="heading-plant-explorer">
      <div className="plant-explorer__header">
        <div>
          <h1 id="heading-plant-explorer" className="plant-explorer__title">
            <ChemText text={copy.title} />
          </h1>
          <p className="plant-explorer__subtitle">
            <ChemText text={copy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{copy.badge}</span>
      </div>

      {isEmergencyShutdown && (
        <div
          className="alert-banner plant-shutdown-banner"
          role="alert"
          data-testid="pid-shutdown-banner"
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <AlertTriangle size={16} aria-hidden="true" />
              <ChemText text={copy.toolbar.shutdownBannerTitle} />
            </span>
            <button
              type="button"
              className="btn"
              data-testid="pid-shutdown-reset"
              onClick={resetFromShutdown}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{copy.toolbar.shutdownResetLabel}</span>
            </button>
          </div>
        </div>
      )}

      {/* Control Toolbar + Stream Filter Legend */}
      <div className="panel plant-toolbar">
        <div className="plant-toolbar__top">
          <div className="plant-toolbar__group">
            <span className="plant-toolbar__label">{copy.toolbar.reactorModeLabel}:</span>
            <div
              className="segmented-group"
              role="group"
              aria-label={copy.toolbar.reactorModeLabel}
            >
              <button
                type="button"
                data-testid="reactor-mode-single"
                className="segmented-btn"
                aria-pressed={reactorMode === 'single-stage'}
                onClick={() => setReactorMode('single-stage')}
              >
                <ChemText text={copy.toolbar.singleStageLabel} />
              </button>
              <button
                type="button"
                data-testid="reactor-mode-sbosch"
                className="segmented-btn"
                aria-pressed={reactorMode === 's-bosch'}
                onClick={() => setReactorMode('s-bosch')}
              >
                <ChemText text={copy.toolbar.sBoschLabel} />
              </button>
            </div>
          </div>

          <div className="plant-toolbar__group">
            <button
              type="button"
              data-testid="flow-animation-toggle"
              className="btn"
              aria-pressed={effectiveFlowAnimated}
              disabled={isEmergencyShutdown}
              onClick={() => setFlowRunning(!isFlowRunning)}
            >
              {effectiveFlowAnimated ? (
                <Pause size={15} aria-hidden="true" />
              ) : (
                <Play size={15} aria-hidden="true" />
              )}
              <span>
                {effectiveFlowAnimated ? copy.toolbar.flowPauseLabel : copy.toolbar.flowPlayLabel}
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
          {ALL_STREAM_IDS.map((streamId) => {
            const streamCopy = copy.streams[streamId];
            return (
              <button
                key={streamId}
                type="button"
                data-testid={`stream-chip-${streamId}`}
                className="stream-chip"
                aria-pressed={highlightedStreamId === streamId}
                onClick={() => handleToggleStreamHighlight(streamId)}
              >
                <span
                  className="stream-chip__swatch"
                  style={{ backgroundColor: STREAM_COLOR_VARS[streamId] }}
                  aria-hidden="true"
                />
                <ChemText text={streamCopy.shortLabel} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick-Select Strip for Mobile & Keyboard */}
      <div className="plant-quick-strip">
        <span className="plant-quick-strip__label">{copy.schematic.quickSelectTitle}</span>
        <div className="plant-quick-strip__buttons">
          {topology.modules.map((mod) => {
            const modCopy = copy.modules[mod.id];
            return (
              <button
                key={mod.id}
                type="button"
                data-testid={`pid-quick-${mod.id}`}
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

      {/* P&ID Schematic + Sticky Module Inspector */}
      <div className="plant-workspace">
        <div className="panel plant-diagram-card">
          <PlantPidSvg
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

        <ModuleInspector
          moduleSpec={selectedModule}
          streams={topology.streams}
          reactorMode={reactorMode}
          highlightedStreamId={highlightedStreamId}
          onToggleStreamHighlight={handleToggleStreamHighlight}
          lang={lang}
          t={t}
        />
      </div>
    </section>
  );
}
