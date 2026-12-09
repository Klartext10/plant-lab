import {
  Activity,
  AlertTriangle,
  Eye,
  Gauge,
  Layers,
  Pause,
  Play,
  Route,
  Snowflake,
  Thermometer,
} from 'lucide-react';
import type { LindeStreamId } from '../../domain/lindePlantModel';
import type { Language } from '../../domain/types';
import {
  formatInteger,
  formatMassFlowKgH,
  formatMassTonnesYr,
  formatTemperatureC,
} from '../../i18n/formatters';
import type { TranslationDictionary } from '../../i18n/types';
import {
  LINDE_AIR_MAX,
  LINDE_AIR_MIN,
  LINDE_PRECOOL_MAX,
  LINDE_PRECOOL_MIN,
  LINDE_PRESSURE_MAX,
  LINDE_PRESSURE_MIN,
  type LindeOperatingScenarioId,
  type LindeProcessMode,
} from '../../utils/lindePhysics';
import { ChemText } from '../common/ChemText';
import {
  LINDE_STREAM_LAYER_ORDER,
  resolveLindeStreamColor,
  type GraphicsQuality,
  type LindeCameraPresetId,
} from './linde3dLayout';

const LINDE_SCENARIO_ORDER: readonly LindeOperatingScenarioId[] = [
  'optimal',
  'low-pressure',
  'molsieb-icing',
  'blowdown',
];

const LINDE_CAMERA_ORDER: readonly LindeCameraPresetId[] = [
  'overview',
  'compressor',
  'coldbox',
  'cryotanks',
];

function renderLindeScenarioIcon(id: LindeOperatingScenarioId) {
  switch (id) {
    case 'optimal':
      return <Activity size={13} aria-hidden="true" />;
    case 'low-pressure':
      return <Gauge size={13} aria-hidden="true" />;
    case 'molsieb-icing':
      return <Snowflake size={13} aria-hidden="true" />;
    case 'blowdown':
      return <AlertTriangle size={13} aria-hidden="true" />;
  }
}

export interface Linde3DControlsProps {
  annualAirTonnes: number;
  airFeedKgPerHr: number;
  onAirChange: (tonnesYr: number) => void;
  highPressureBar: number;
  onPressureChange: (bar: number) => void;
  precoolTempC: number;
  onPrecoolChange: (tempC: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  operatingScenario: LindeOperatingScenarioId;
  onSelectScenario: (id: LindeOperatingScenarioId) => void;
  isTourActive: boolean;
  onToggleTour: () => void;
  activeLayers: Readonly<Record<LindeStreamId, boolean>>;
  onToggleLayer: (streamId: LindeStreamId) => void;
  isFullscreenOverlay?: boolean;
  mode?: LindeProcessMode;
  onModeChange?: (mode: LindeProcessMode) => void;
  isXRay?: boolean;
  onToggleXRay?: () => void;
  isThermography?: boolean;
  onToggleThermography?: () => void;
  cameraPreset?: LindeCameraPresetId;
  onSelectCameraPreset?: (preset: LindeCameraPresetId) => void;
  graphicsQuality?: GraphicsQuality;
  onGraphicsQualityChange?: (quality: GraphicsQuality) => void;
  lang: Language;
  t: TranslationDictionary;
}

export function Linde3DControls({
  annualAirTonnes,
  airFeedKgPerHr,
  onAirChange,
  highPressureBar,
  onPressureChange,
  precoolTempC,
  onPrecoolChange,
  isPlaying,
  onTogglePlay,
  operatingScenario,
  onSelectScenario,
  isTourActive,
  onToggleTour,
  activeLayers,
  onToggleLayer,
  isFullscreenOverlay = false,
  mode,
  onModeChange,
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
}: Linde3DControlsProps) {
  const simCopy = t.linde.plant3d.simulation;
  const ctrlCopy = t.linde.plant3d.controls;
  const scenarioCopy = t.linde.plant3d.scenarios;

  const content = (
    <>
      <div className="plant3d-sim-card">
        <button
          type="button"
          data-testid="linde3d-play-toggle"
          className="btn plant3d-play-btn"
          aria-pressed={isPlaying}
          onClick={onTogglePlay}
        >
          {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
          <span>{isPlaying ? simCopy.pauseLabel : simCopy.playLabel}</span>
        </button>

        <button
          type="button"
          data-testid="linde3d-tour-start"
          className="btn plant3d-tour-start-btn"
          aria-pressed={isTourActive}
          onClick={onToggleTour}
        >
          <Route size={15} aria-hidden="true" />
          <span>{isTourActive ? ctrlCopy.tourRunningLabel : ctrlCopy.tourStartLabel}</span>
        </button>
      </div>

      {/* 4 Operating & Fault Presets */}
      <div className="plant3d-sim-card">
        <span className="plant3d-control-label">{scenarioCopy.sectionLabel}</span>
        <div
          className="plant3d-scenario-grid"
          data-testid="linde3d-scenario-group"
          role="group"
          aria-label={scenarioCopy.sectionLabel}
        >
          {LINDE_SCENARIO_ORDER.map((id) => {
            const item = scenarioCopy.items[id];
            const isDanger = id === 'blowdown' || id === 'molsieb-icing';
            return (
              <button
                key={id}
                type="button"
                data-testid={`linde3d-scenario-${id}`}
                className={`plant3d-scenario-btn${isDanger ? ' is-danger' : ''}`}
                aria-pressed={operatingScenario === id}
                onClick={() => onSelectScenario(id)}
              >
                <span className="plant3d-scenario-btn__head">
                  {renderLindeScenarioIcon(id)}
                  <span>
                    <ChemText text={item.label} />
                  </span>
                </span>
                <span className="plant3d-scenario-btn__meta mono">
                  <ChemText text={item.meta} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* High Pressure Slider */}
      <div className="plant3d-sim-card">
        <div className="plant3d-slider-head">
          <label htmlFor="linde3d-pressure-slider" className="plant3d-control-label">
            {simCopy.pressureLabel}
          </label>
          <span className="plant3d-slider-value mono tabular-nums">
            {formatInteger(highPressureBar, lang)} bar
          </span>
        </div>

        <input
          id="linde3d-pressure-slider"
          data-testid="linde3d-input-pressure"
          type="range"
          min={LINDE_PRESSURE_MIN}
          max={LINDE_PRESSURE_MAX}
          step={5}
          value={highPressureBar}
          onChange={(e) => onPressureChange(Number(e.target.value))}
        />

        <div className="plant3d-temp-jumps">
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={highPressureBar <= 90}
            onClick={() => onPressureChange(60)}
          >
            60 bar
          </button>
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={highPressureBar > 90 && highPressureBar < 185}
            onClick={() => onPressureChange(150)}
          >
            150 bar
          </button>
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={highPressureBar >= 185 && highPressureBar <= 225}
            onClick={() => onPressureChange(200)}
          >
            200 bar
          </button>
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={highPressureBar > 225}
            onClick={() => onPressureChange(250)}
          >
            250 bar
          </button>
        </div>
      </div>

      {/* Precooling Slider */}
      <div className="plant3d-sim-card">
        <div className="plant3d-slider-head">
          <label htmlFor="linde3d-precool-slider" className="plant3d-control-label">
            {simCopy.precoolLabel}
          </label>
          <span className="plant3d-slider-value mono tabular-nums">
            {formatTemperatureC(precoolTempC, lang, 0)}
          </span>
        </div>

        <input
          id="linde3d-precool-slider"
          data-testid="linde3d-input-precool"
          type="range"
          min={LINDE_PRECOOL_MIN}
          max={LINDE_PRECOOL_MAX}
          step={1}
          value={precoolTempC}
          onChange={(e) => onPrecoolChange(Number(e.target.value))}
        />

        <div className="plant3d-temp-jumps">
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={precoolTempC <= -40}
            onClick={() => onPrecoolChange(-50)}
          >
            -50 °C
          </button>
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={precoolTempC > -40 && precoolTempC <= 0}
            onClick={() => onPrecoolChange(-30)}
          >
            -30 °C
          </button>
          <button
            type="button"
            className="segmented-btn plant3d-jump-btn"
            aria-pressed={precoolTempC > 0}
            onClick={() => onPrecoolChange(20)}
          >
            +20 °C
          </button>
        </div>
      </div>

      {/* Air Throughput Slider */}
      <div className="plant3d-sim-card">
        <div className="plant3d-slider-head">
          <label htmlFor="linde3d-air-slider" className="plant3d-control-label">
            {simCopy.airLabel}
          </label>
          <span className="plant3d-slider-value mono tabular-nums">
            {formatMassTonnesYr(annualAirTonnes, lang, 0)}
          </span>
        </div>

        <input
          id="linde3d-air-slider"
          data-testid="linde3d-input-air"
          type="range"
          min={LINDE_AIR_MIN}
          max={LINDE_AIR_MAX}
          step={2000}
          value={annualAirTonnes}
          onChange={(e) => onAirChange(Number(e.target.value))}
        />

        <div className="plant3d-slider-sub mono tabular-nums">
          <span>8.000 t/a</span>
          <span>{formatMassFlowKgH(airFeedKgPerHr, lang, 0)}</span>
          <span>400.000 t/a</span>
        </div>
      </div>

      {/* Stream Layer Toggles */}
      <div className="plant3d-sim-card">
        <span className="plant3d-control-label">{simCopy.layersLabel}</span>
        <div className="plant3d-layers-list" role="group" aria-label={simCopy.layersLabel}>
          {LINDE_STREAM_LAYER_ORDER.map((streamId) => {
            if (mode === 'simple-linde' && streamId === 'lin_liquid') {
              return null;
            }
            const active = activeLayers[streamId];
            return (
              <button
                key={streamId}
                type="button"
                data-testid={`linde3d-layer-${streamId}`}
                className="plant3d-layer-btn"
                aria-pressed={active}
                onClick={() => onToggleLayer(streamId)}
              >
                <span
                  className="plant3d-layer-dot"
                  style={{ backgroundColor: resolveLindeStreamColor(streamId) }}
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

      {/* Docked Mode / X-Ray / Thermography / Quality / Camera Controls in Fullscreen Drawer */}
      {isFullscreenOverlay && (
        <>
          {mode && onModeChange && (
            <div className="plant3d-sim-card">
              <span className="plant3d-control-label">{ctrlCopy.modeLabel}</span>
              <div className="plant3d-fs-btn-grid" role="group" aria-label={ctrlCopy.modeLabel}>
                <button
                  type="button"
                  data-testid="linde3d-mode-simple"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={mode === 'simple-linde'}
                  onClick={() => onModeChange('simple-linde')}
                >
                  <ChemText text={t.linde.header.simpleShort} />
                </button>
                <button
                  type="button"
                  data-testid="linde3d-mode-double"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={mode === 'double-linde'}
                  onClick={() => onModeChange('double-linde')}
                >
                  <ChemText text={t.linde.header.doubleShort} />
                </button>
              </div>
              {onToggleXRay && (
                <button
                  type="button"
                  data-testid="linde3d-xray-toggle"
                  className="btn plant3d-fs-compact-btn plant3d-fs-xray-btn"
                  aria-pressed={isXRay}
                  onClick={onToggleXRay}
                >
                  {isXRay ? <Layers size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                  <span>{isXRay ? ctrlCopy.xrayActiveLabel : ctrlCopy.xrayLabel}</span>
                </button>
              )}
              {onToggleThermography && (
                <button
                  type="button"
                  data-testid="linde3d-thermography-toggle"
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
              <div className="plant3d-fs-btn-grid" role="group" aria-label={ctrlCopy.qualityLabel}>
                <button
                  type="button"
                  data-testid="linde3d-quality-high"
                  className="segmented-btn plant3d-fs-compact-btn"
                  aria-pressed={graphicsQuality === 'high'}
                  onClick={() => onGraphicsQualityChange('high')}
                >
                  {ctrlCopy.qualityHigh}
                </button>
                <button
                  type="button"
                  data-testid="linde3d-quality-eco"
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
                {LINDE_CAMERA_ORDER.map((presetId) => (
                  <button
                    key={presetId}
                    type="button"
                    data-testid={`linde3d-cam-${presetId}`}
                    className="segmented-btn plant3d-fs-compact-btn"
                    aria-pressed={cameraPreset === presetId}
                    onClick={() => onSelectCameraPreset(presetId)}
                  >
                    <ChemText text={t.linde.plant3d.camera[presetId]} />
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
      data-testid="linde3d-sim-controls"
      data-fullscreen-drawer="false"
      aria-label={simCopy.controlsAriaLabel}
    >
      {content}
    </aside>
  );
}
