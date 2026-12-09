import { Pause, Play } from 'lucide-react';
import type { Language, StreamId } from '../../domain/types';
import { formatMassFlowKgH, formatMassTonnesYr, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import { STREAM_LAYER_ORDER } from './plant3dLayout';

export interface Plant3DControlsProps {
  annualCo2Tonnes: number;
  co2MassFlowKgPerHr: number;
  onCo2Change: (tonnesPerYr: number) => void;
  reactorTempC: number;
  onTempChange: (tempC: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  onToggleLayer: (streamId: StreamId) => void;
  lang: Language;
  t: TranslationDictionary;
}

const STREAM_COLOR_VARS: Record<StreamId, string> = {
  co2_pure: 'var(--accent-primary)',
  green_h2: 'var(--accent-hydrogen)',
  syngas: 'var(--accent-syngas)',
  h2o_recycle: 'var(--accent-h2o)',
  solid_carbon: 'var(--accent-carbon)',
  flue_gas: 'var(--accent-thermal)',
  waste_heat: 'var(--accent-heat)',
};

export function Plant3DControls({
  annualCo2Tonnes,
  co2MassFlowKgPerHr,
  onCo2Change,
  reactorTempC,
  onTempChange,
  isPlaying,
  onTogglePlay,
  activeLayers,
  onToggleLayer,
  lang,
  t,
}: Plant3DControlsProps) {
  const simCopy = t.plant3d.simulation;

  return (
    <aside
      className="plant3d-sim-controls"
      data-testid="plant3d-sim-controls"
      aria-label={simCopy.controlsAriaLabel}
    >
      {/* Play / Pause Stream Simulation */}
      <div className="plant3d-sim-card">
        <button
          type="button"
          data-testid="plant3d-play-toggle"
          className="btn plant3d-play-btn"
          aria-pressed={isPlaying}
          onClick={onTogglePlay}
        >
          {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{isPlaying ? simCopy.pauseLabel : simCopy.playLabel}</span>
        </button>
      </div>

      {/* CO₂ Throughput Slider */}
      <div className="plant3d-sim-card">
        <div className="plant3d-slider-head">
          <label htmlFor="plant3d-co2-slider" className="plant3d-control-label">
            <ChemText text={simCopy.co2Label} />
          </label>
          <span className="plant3d-slider-value mono tabular-nums">
            {formatMassTonnesYr(annualCo2Tonnes, lang, 0)}
          </span>
        </div>

        <input
          id="plant3d-co2-slider"
          data-testid="plant3d-input-co2"
          type="range"
          min={500}
          max={50000}
          step={500}
          value={annualCo2Tonnes}
          onChange={(e) => onCo2Change(Number(e.target.value))}
        />

        <div className="plant3d-slider-sub mono tabular-nums">
          <span>500 t/a</span>
          <span>{formatMassFlowKgH(co2MassFlowKgPerHr, lang, 0)}</span>
          <span>50.000 t/a</span>
        </div>
      </div>

      {/* Reactor Temperature Slider & Zone Jumps */}
      <div className="plant3d-sim-card">
        <div className="plant3d-slider-head">
          <label htmlFor="plant3d-temp-slider" className="plant3d-control-label">
            {simCopy.tempLabel}
          </label>
          <span className="plant3d-slider-value mono tabular-nums">
            {formatTemperatureC(reactorTempC, lang, 0)}
          </span>
        </div>

        <input
          id="plant3d-temp-slider"
          data-testid="plant3d-input-temp"
          type="range"
          min={350}
          max={850}
          step={10}
          value={reactorTempC}
          onChange={(e) => onTempChange(Number(e.target.value))}
        />

        <div className="plant3d-temp-bar" aria-hidden="true" />

        <div className="plant3d-temp-jumps">
          <button
            type="button"
            data-testid="plant3d-temp-400"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={reactorTempC < 490}
            onClick={() => onTempChange(400)}
          >
            {simCopy.jump400}
          </button>
          <button
            type="button"
            data-testid="plant3d-temp-580"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={reactorTempC >= 490 && reactorTempC <= 700}
            onClick={() => onTempChange(580)}
          >
            {simCopy.jump580}
          </button>
          <button
            type="button"
            data-testid="plant3d-temp-760"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={reactorTempC > 700}
            onClick={() => onTempChange(760)}
          >
            {simCopy.jump760}
          </button>
        </div>
      </div>

      {/* Stream Layer Toggles */}
      <div className="plant3d-sim-card">
        <span className="plant3d-control-label">{simCopy.layersLabel}</span>
        <div className="plant3d-layers-list" role="group" aria-label={simCopy.layersLabel}>
          {STREAM_LAYER_ORDER.map((streamId) => {
            const active = activeLayers[streamId];
            return (
              <button
                key={streamId}
                type="button"
                data-testid={`plant3d-layer-${streamId}`}
                className="plant3d-layer-btn"
                aria-pressed={active}
                onClick={() => onToggleLayer(streamId)}
              >
                <span
                  className="plant3d-layer-dot"
                  style={{ backgroundColor: STREAM_COLOR_VARS[streamId] }}
                  aria-hidden="true"
                />
                <span className="plant3d-layer-name">
                  <ChemText text={simCopy.streamShortLabels[streamId]} />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
