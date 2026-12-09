import {
  Activity,
  AlertTriangle,
  Eye,
  Flame,
  Layers,
  Pause,
  Play,
  Route,
  Snowflake,
  Thermometer,
} from 'lucide-react';
import { OPERATING_SCENARIO_ORDER, type OperatingScenarioId } from '../../domain/operatingScenarios';
import type { Language, ReactorMode, StreamId } from '../../domain/types';
import { formatMassFlowKgH, formatMassTonnesYr, formatTemperatureC } from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import { ChemText } from '../common/ChemText';
import {
  STREAM_LAYER_ORDER,
  type CameraPresetId,
  type GraphicsQuality,
} from './plant3dLayout';

const CAMERA_PRESET_ORDER: readonly CameraPresetId[] = [
  'overview',
  'reactor',
  'electrolysis',
  'carbon',
];

function renderScenarioIcon(id: OperatingScenarioId) {
  switch (id) {
    case 'optimal':
      return <Activity size={13} aria-hidden="true" />;
    case 'cold-sabatier':
      return <Snowflake size={13} aria-hidden="true" />;
    case 'hot-rwgs':
      return <Flame size={13} aria-hidden="true" />;
    case 'emergency-shutdown':
      return <AlertTriangle size={13} aria-hidden="true" />;
  }
}

export interface Plant3DControlsProps {
  annualCo2Tonnes: number;
  co2MassFlowKgPerHr: number;
  onCo2Change: (tonnesPerYr: number) => void;
  reactorTempC: number;
  onTempChange: (tempC: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  operatingScenario: OperatingScenarioId;
  onSelectScenario: (id: OperatingScenarioId) => void;
  isTourActive: boolean;
  onToggleTour: () => void;
  activeLayers: Readonly<Record<StreamId, boolean>>;
  onToggleLayer: (streamId: StreamId) => void;
  isFullscreenOverlay?: boolean;
  reactorMode?: ReactorMode;
  onReactorModeChange?: (mode: ReactorMode) => void;
  isXRay?: boolean;
  onToggleXRay?: () => void;
  isThermography?: boolean;
  onToggleThermography?: () => void;
  cameraPreset?: CameraPresetId;
  onSelectCameraPreset?: (preset: CameraPresetId) => void;
  graphicsQuality?: GraphicsQuality;
  onGraphicsQualityChange?: (quality: GraphicsQuality) => void;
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
  operatingScenario,
  onSelectScenario,
  isTourActive,
  onToggleTour,
  activeLayers,
  onToggleLayer,
  isFullscreenOverlay = false,
  reactorMode,
  onReactorModeChange,
  isXRay = false,
  onToggleXRay,
  isThermography = false,
  onToggleThermography,
  cameraPreset,
  onSelectCameraPreset,
  graphicsQuality,
  onGraphicsQualityChange,
  lang,
  t,
}: Plant3DControlsProps) {
  const simCopy = t.plant3d.simulation;
  const ctrlCopy = t.plant3d.controls;
  const scenarioCopy = t.plant3d.scenarios;
  const toolbarCopy = t.plantSimulator.plantExplorer.toolbar;

  const content = (
    <>
      {/* Play / Pause Stream Simulation + Guided Process Tour */}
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

        <button
          type="button"
          data-testid="plant3d-tour-start"
          className="btn plant3d-tour-start-btn"
          aria-pressed={isTourActive}
          onClick={onToggleTour}
        >
          <Route size={15} aria-hidden="true" />
          <span>{isTourActive ? ctrlCopy.tourRunningLabel : ctrlCopy.tourStartLabel}</span>
        </button>
      </div>

      {/* Operating States & Fault Presets ("Was passiert, wenn...?") */}
      <div className="plant3d-sim-card">
        <span className="plant3d-control-label">{scenarioCopy.sectionLabel}</span>
        <div
          className="plant3d-scenario-grid"
          data-testid="plant3d-scenario-group"
          role="group"
          aria-label={scenarioCopy.sectionLabel}
        >
          {OPERATING_SCENARIO_ORDER.map((id) => {
            const item = scenarioCopy.items[id];
            const isDanger = id === 'emergency-shutdown';
            return (
              <button
                key={id}
                type="button"
                data-testid={`plant3d-scenario-${id}`}
                className={`plant3d-scenario-btn${isDanger ? ' is-danger' : ''}`}
                aria-pressed={operatingScenario === id}
                onClick={() => onSelectScenario(id)}
              >
                <span className="plant3d-scenario-btn__head">
                  {renderScenarioIcon(id)}
                  <span>{item.label}</span>
                </span>
                <span className="plant3d-scenario-btn__meta mono">{item.meta}</span>
              </button>
            );
          })}
        </div>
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

      {/* Reactor Mode, X-Ray, Graphics Quality & Camera Presets (docked inside fullscreen drawer) */}
      {isFullscreenOverlay && (
        <>
          {reactorMode && onReactorModeChange && (
            <div className="plant3d-sim-card">
              <span className="plant3d-control-label">{ctrlCopy.reactorTopologyLabel}</span>
              <div
                className="plant3d-fs-btn-grid"
                role="group"
                aria-label={ctrlCopy.reactorTopologyLabel}
              >
                <button
                  type="button"
                  data-testid="plant3d-reactor-single"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={reactorMode === 'single-stage'}
                  onClick={() => onReactorModeChange('single-stage')}
                >
                  <ChemText text={toolbarCopy.singleStageShort} />
                </button>
                <button
                  type="button"
                  data-testid="plant3d-reactor-sbosch"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={reactorMode === 's-bosch'}
                  onClick={() => onReactorModeChange('s-bosch')}
                >
                  <ChemText text={toolbarCopy.sBoschShort} />
                </button>
              </div>
              {onToggleXRay && (
                <button
                  type="button"
                  data-testid="plant3d-xray-toggle"
                  className="btn plant3d-fs-compact-btn plant3d-fs-xray-btn"
                  aria-pressed={isXRay}
                  onClick={onToggleXRay}
                >
                  {isXRay ? (
                    <Layers size={14} aria-hidden="true" />
                  ) : (
                    <Eye size={14} aria-hidden="true" />
                  )}
                  <span>{isXRay ? ctrlCopy.xrayActiveLabel : ctrlCopy.xrayLabel}</span>
                </button>
              )}
              {onToggleThermography && (
                <button
                  type="button"
                  data-testid="plant3d-thermography-toggle"
                  className="btn plant3d-fs-compact-btn plant3d-fs-xray-btn"
                  aria-pressed={isThermography}
                  onClick={onToggleThermography}
                >
                  <Thermometer size={14} aria-hidden="true" />
                  <span>
                    {isThermography ? ctrlCopy.thermographyActiveLabel : ctrlCopy.thermographyLabel}
                  </span>
                </button>
              )}
            </div>
          )}

          {graphicsQuality && onGraphicsQualityChange && (
            <div className="plant3d-sim-card">
              <span className="plant3d-control-label">{ctrlCopy.qualityLabel}</span>
              <div
                className="plant3d-fs-btn-grid"
                role="group"
                aria-label={ctrlCopy.qualityLabel}
              >
                <button
                  type="button"
                  data-testid="plant3d-quality-high"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={graphicsQuality === 'high'}
                  onClick={() => onGraphicsQualityChange('high')}
                >
                  {ctrlCopy.qualityHigh}
                </button>
                <button
                  type="button"
                  data-testid="plant3d-quality-eco"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={graphicsQuality === 'eco'}
                  onClick={() => onGraphicsQualityChange('eco')}
                >
                  {ctrlCopy.qualityEco}
                </button>
              </div>
            </div>
          )}

          {cameraPreset && onSelectCameraPreset && (
            <div className="plant3d-sim-card">
              <span className="plant3d-control-label">{ctrlCopy.cameraPresetsLabel}</span>
              <div
                className="plant3d-fs-btn-grid"
                role="group"
                aria-label={ctrlCopy.cameraPresetsLabel}
              >
                {CAMERA_PRESET_ORDER.map((presetId) => (
                  <button
                    key={presetId}
                    type="button"
                    data-testid={`plant3d-cam-${presetId}`}
                    className="segmented-btn plant3d-fs-compact-btn"
                    aria-pressed={cameraPreset === presetId}
                    onClick={() => onSelectCameraPreset(presetId)}
                  >
                    <ChemText text={t.plant3d.camera[presetId]} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </>
  );

  if (isFullscreenOverlay) {
    return <div className="plant3d-sim-controls__stack">{content}</div>;
  }

  return (
    <aside
      className="plant3d-sim-controls"
      data-testid="plant3d-sim-controls"
      data-fullscreen-drawer="false"
      aria-label={simCopy.controlsAriaLabel}
    >
      {content}
    </aside>
  );
}

