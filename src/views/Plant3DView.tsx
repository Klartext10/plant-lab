import { Canvas } from '@react-three/fiber';
import { Camera, Eye, Layers } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PLANT_MODULES } from '../domain/plantModel';
import type { PlantModuleId } from '../domain/types';
import { formatInteger, formatMassTonnesYr } from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import { Plant3DInspector } from '../components/plant3d/Plant3DInspector';
import { Plant3DScene } from '../components/plant3d/Plant3DScene';
import { CAMERA_PRESETS, type CameraPresetId } from '../components/plant3d/plant3dLayout';
import { resolvePlant3DThemePalette } from '../components/plant3d/themePalette3d';
import {
  createPlant3DDisposableRegistry,
  detectWebGLSupport,
} from '../components/plant3d/webglLifecycle';
import '../components/plant3d/plant3d.css';

const CAMERA_PRESET_ORDER: readonly CameraPresetId[] = [
  'overview',
  'reactor',
  'electrolysis',
  'carbon',
];

export function Plant3DView() {
  const { lang, theme, t } = useWorkbench();
  const { inputs, output, reactorMode, setReactorMode } = useSimulation();
  const [webglSupport] = useState(() => detectWebGLSupport());

  const [selectedModuleId, setSelectedModuleId] = useState<PlantModuleId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [isXRay, setIsXRay] = useState(false);

  const palette = useMemo(() => resolvePlant3DThemePalette(theme), [theme]);

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    return () => {
      registry.disposeAll();
    };
  }, []);

  const handleSelectCameraPreset = useCallback((id: CameraPresetId) => {
    setCameraPreset(id);
    setCameraTrigger((prev) => prev + 1);
  }, []);

  const copy = t.plant3d;
  const toolbarCopy = t.plantSimulator.plantExplorer.toolbar;
  const reactorShortLabel =
    reactorMode === 's-bosch' ? toolbarCopy.sBoschShort : toolbarCopy.singleStageShort;
  const reactorFullLabel =
    reactorMode === 's-bosch' ? toolbarCopy.sBoschLabel : toolbarCopy.singleStageLabel;

  return (
    <section
      className="plant3d-view"
      data-testid="plant3d-view"
      aria-labelledby="heading-plant-3d"
    >
      <div className="plant3d-view__header">
        <div>
          <h1 id="heading-plant-3d" className="plant3d-view__title">
            <ChemText text={copy.title} />
          </h1>
          <p className="plant3d-view__subtitle">
            <ChemText text={copy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{copy.badge}</span>
      </div>

      <div className="panel plant3d-stage-panel">
        {/* Top 3D Controls Bar: Reactor Mode, Camera Presets, X-Ray Toggle */}
        <div className="plant3d-controls-bar">
          <div className="plant3d-controls-row">
            <div className="plant3d-control-group">
              <span className="plant3d-control-label">{copy.controls.reactorTopologyLabel}:</span>
              <div
                className="segmented-group"
                role="group"
                aria-label={copy.controls.reactorTopologyLabel}
              >
                <button
                  type="button"
                  data-testid="plant3d-reactor-single"
                  className="segmented-btn"
                  aria-pressed={reactorMode === 'single-stage'}
                  onClick={() => setReactorMode('single-stage')}
                >
                  <ChemText text={toolbarCopy.singleStageShort} />
                </button>
                <button
                  type="button"
                  data-testid="plant3d-reactor-sbosch"
                  className="segmented-btn"
                  aria-pressed={reactorMode === 's-bosch'}
                  onClick={() => setReactorMode('s-bosch')}
                >
                  <ChemText text={toolbarCopy.sBoschShort} />
                </button>
              </div>
            </div>

            <button
              type="button"
              data-testid="plant3d-xray-toggle"
              className="btn"
              aria-pressed={isXRay}
              onClick={() => setIsXRay((prev) => !prev)}
            >
              {isXRay ? <Layers size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
              <span>{isXRay ? copy.controls.xrayActiveLabel : copy.controls.xrayLabel}</span>
            </button>
          </div>

          <div className="plant3d-controls-row">
            <div className="plant3d-control-group">
              <span className="plant3d-control-label">
                <Camera size={12} aria-hidden="true" style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {copy.controls.cameraPresetsLabel}:
              </span>
              <div
                className="segmented-group"
                role="group"
                aria-label={copy.controls.cameraPresetsLabel}
              >
                {CAMERA_PRESET_ORDER.map((presetId) => (
                  <button
                    key={presetId}
                    type="button"
                    data-testid={`plant3d-cam-${presetId}`}
                    className="segmented-btn"
                    aria-pressed={cameraPreset === presetId}
                    onClick={() => handleSelectCameraPreset(presetId)}
                  >
                    <ChemText text={copy.camera[presetId]} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3D Canvas Stage + Positioned Inspector Overlay */}
        <div className="plant3d-stage-box">
          <div className="plant3d-canvas-wrap" data-testid="plant3d-canvas-wrap">
            {webglSupport.supported ? (
              <Canvas
                data-testid="plant3d-canvas"
                className="plant3d-canvas"
                aria-label={copy.stage.canvasAriaLabel}
                dpr={[1, 2]}
                camera={{ position: [...CAMERA_PRESETS.overview.position], fov: 45 }}
              >
                <Plant3DScene
                  reactorMode={reactorMode}
                  selectedModuleId={selectedModuleId}
                  onSelectModule={setSelectedModuleId}
                  cameraPreset={cameraPreset}
                  cameraTrigger={cameraTrigger}
                  isXRay={isXRay}
                  palette={palette}
                />
              </Canvas>
            ) : (
              <div
                className="plant3d-fallback plant3d-webgl-fallback"
                data-testid="plant3d-webgl-fallback"
                role="status"
              >
                <h2 className="plant3d-fallback__title">
                  <ChemText text={copy.stage.fallbackTitle} />
                </h2>
                <p className="plant3d-fallback__body">
                  <ChemText text={copy.stage.fallbackBody} />
                </p>
                <p className="plant3d-fallback__note">
                  <ChemText text={copy.stage.disposalNote} />
                </p>
              </div>
            )}
          </div>

          {selectedModuleId && (
            <Plant3DInspector
              selectedModuleId={selectedModuleId}
              reactorMode={reactorMode}
              onClose={() => setSelectedModuleId(null)}
              lang={lang}
              t={t}
            />
          )}
        </div>

        {/* Accessible 6-Module Quick Select Strip */}
        <div className="plant3d-unit-bar">
          <span className="plant3d-control-label">{copy.controls.modulesBarLabel}</span>
          <div className="plant3d-unit-bar__grid">
            {PLANT_MODULES.map((mod) => {
              const modCopy = t.plantSimulator.plantExplorer.modules[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  data-testid={`plant3d-unit-btn-${mod.id}`}
                  className="plant3d-unit-btn"
                  aria-pressed={selectedModuleId === mod.id}
                  onClick={() => setSelectedModuleId(mod.id)}
                >
                  <span className="plant3d-unit-btn__tag">{mod.tag}</span>
                  <span className="plant3d-unit-btn__name">
                    <ChemText text={modCopy.shortName} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="plant3d-stage-footer">
          <div className="plant3d-stage-footer__copy">
            <h2 className="plant3d-stage-footer__title">
              <ChemText text={copy.stage.readyTitle} />
            </h2>
            <p className="plant3d-stage-footer__body">
              <ChemText text={`${copy.controls.orbitHint} — ${copy.stage.readyBody}`} />
            </p>
          </div>
          {webglSupport.supported && (
            <span className="badge badge--syngas">
              {copy.stage.webglReadyBadge}
              {webglSupport.contextType ? ` (${webglSupport.contextType.toUpperCase()})` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Synchronized Live State & 6-Module Reference Grid */}
      <div className="panel plant3d-summary" data-testid="plant3d-summary">
        <div className="plant3d-summary__header">
          <h2 className="plant3d-summary__title">
            <ChemText text={copy.summary.title} />
          </h2>
          <span
            className="badge badge--syngas"
            data-testid="plant3d-summary-reactor-mode"
          >
            {copy.summary.reactorModeLabel}: {reactorShortLabel} ·{' '}
            <ChemText text={reactorFullLabel} />
          </span>
        </div>

        <div className="plant3d-meta-grid">
          <MetricCard
            testId="plant3d-summary-co2"
            label={copy.summary.co2ThroughputLabel}
            value={formatMassTonnesYr(inputs.annualCo2Tonnes, lang, 0)}
            compact
          />
          <MetricCard
            testId="plant3d-summary-carbon"
            label={copy.summary.carbonYieldLabel}
            value={formatMassTonnesYr(output.annual.carbonOutputTonnes, lang, 0)}
            tone="positive"
            compact
          />
          <MetricCard
            testId="plant3d-summary-h2o"
            label={copy.summary.h2oLoopLabel}
            value={formatMassTonnesYr(output.annual.h2oLoopTonnes, lang, 0)}
            compact
          />
          <MetricCard
            testId="plant3d-summary-containers"
            label={copy.summary.containersLabel}
            value={`${formatInteger(output.sizing.totalContainers40Ft, lang)} × 40 ft`}
            subtext={t.shell.common.containersUnit}
            compact
          />
        </div>

        <div className="plant3d-modules-grid" data-testid="plant3d-modules-overview">
          {PLANT_MODULES.map((mod) => {
            const modCopy = t.plantSimulator.plantExplorer.modules[mod.id];
            return (
              <article key={mod.id} className="plant3d-module-card">
                <div className="plant3d-module-card__head">
                  <h3 className="plant3d-module-card__title">
                    <span className="mono">{mod.tag}</span> · <ChemText text={modCopy.name} />
                  </h3>
                </div>
                <span className="plant3d-module-card__meta">
                  <ChemText text={`${mod.tempRange} · ${mod.pressureRange}`} />
                </span>
                <p className="view-shell__meta">
                  <ChemText text={modCopy.summary} />
                </p>
                <span className="plant3d-module-card__eq">
                  <ChemText text={modCopy.reactionEquation} />
                </span>
                {mod.id === 'bosch-reactor' && mod.sboschStages && (
                  <span className="plant3d-module-card__meta">
                    s-Bosch: {mod.sboschStages.map((s) => s.tag).join(' → ')}
                  </span>
                )}
              </article>
            );
          })}
        </div>

        <p className="view-shell__meta">
          <strong>{copy.summary.nextMilestoneLabel}:</strong>{' '}
          <ChemText text={copy.summary.nextMilestoneNote} />
        </p>
      </div>
    </section>
  );
}

export default Plant3DView;
