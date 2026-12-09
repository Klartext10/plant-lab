import { Canvas } from '@react-three/fiber';
import {
  Camera,
  Eye,
  Layers,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PLANT_MODULES, buildPlantTopology } from '../domain/plantModel';
import { evaluateThermoPoint } from '../domain/thermodynamicsEngine';
import type { PlantModuleId, StreamId, Valve3DId } from '../domain/types';
import { formatInteger, formatMassTonnesYr } from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import { Plant3DControls } from '../components/plant3d/Plant3DControls';
import { Plant3DBalanceHud, Plant3DRegimeHud } from '../components/plant3d/Plant3DHud';
import { Plant3DInspector } from '../components/plant3d/Plant3DInspector';
import { Plant3DScene } from '../components/plant3d/Plant3DScene';
import {
  CAMERA_PRESETS,
  DEFAULT_ACTIVE_LAYERS,
  buildValves3D,
  resolveValveStates,
  type CameraPresetId,
} from '../components/plant3d/plant3dLayout';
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

type FullscreenHostElement = HTMLDivElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

function prefersReducedMotionInitial(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Plant3DView() {
  const { lang, theme, t } = useWorkbench();
  const { inputs, output, reactorMode, reactorTempC, setReactorMode, setReactorTempC, updateInput } =
    useSimulation();
  const [webglSupport] = useState(() => detectWebGLSupport());
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  const [selectedModuleId, setSelectedModuleId] = useState<PlantModuleId | null>(null);
  const [selectedValveId, setSelectedValveId] = useState<Valve3DId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [isXRay, setIsXRay] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFsControlsOpen, setIsFsControlsOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(() => !prefersReducedMotionInitial());
  const [activeLayers, setActiveLayers] = useState<Record<StreamId, boolean>>(() => ({
    ...DEFAULT_ACTIVE_LAYERS,
  }));

  const palette = useMemo(() => resolvePlant3DThemePalette(theme), [theme]);
  const thermoPoint = useMemo(() => evaluateThermoPoint(reactorTempC, 1), [reactorTempC]);
  const topology = useMemo(() => buildPlantTopology(inputs, output), [inputs, output]);
  const valves = useMemo(() => buildValves3D(reactorMode), [reactorMode]);
  const valveStates = useMemo(
    () =>
      resolveValveStates({
        reactorMode,
        isPlaying,
        activeLayers,
        regime: thermoPoint.regime,
      }),
    [reactorMode, isPlaying, activeLayers, thermoPoint.regime],
  );

  const co2MassFlowKgPerHr =
    topology.streams.find((stream) => stream.id === 'co2_pure')?.massFlowKgPerHr ?? 0;

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    return () => {
      registry.disposeAll();
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;

    const handleFullscreenChange = () => {
      const doc = document as FullscreenDocument;
      const fsElement = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
      const active = canvasWrapRef.current !== null && fsElement === canvasWrapRef.current;
      setIsFullscreen(active);

      if (active) {
        setIsFsControlsOpen(true);
        canvasWrapRef.current?.focus({ preventScroll: true });
      }

      if (typeof window !== 'undefined') {
        if (typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(() => {
            window.dispatchEvent(new Event('resize'));
          });
        }
        if (resizeTimeout !== null) {
          clearTimeout(resizeTimeout);
        }
        resizeTimeout = setTimeout(() => {
          window.dispatchEvent(new Event('resize'));
        }, 120);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      if (resizeTimeout !== null) {
        clearTimeout(resizeTimeout);
      }
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (typeof document === 'undefined') return;
    const doc = document as FullscreenDocument;
    const host = canvasWrapRef.current as FullscreenHostElement | null;
    if (!host) return;

    const fsElement = doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
    try {
      if (fsElement) {
        if (typeof doc.exitFullscreen === 'function') {
          void Promise.resolve(doc.exitFullscreen()).catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === 'function') {
          void Promise.resolve(doc.webkitExitFullscreen()).catch(() => {});
        }
        return;
      }
      if (typeof host.requestFullscreen === 'function') {
        void Promise.resolve(host.requestFullscreen()).catch(() => {});
      } else if (typeof host.webkitRequestFullscreen === 'function') {
        void Promise.resolve(host.webkitRequestFullscreen()).catch(() => {});
      }
    } catch {
      // Ignore fullscreen denial errors
    }
  }, []);

  const handleSelectCameraPreset = useCallback((id: CameraPresetId) => {
    setCameraPreset(id);
    setCameraTrigger((prev) => prev + 1);
  }, []);

  const handleSelectModule = useCallback((id: PlantModuleId) => {
    setSelectedModuleId(id);
    setSelectedValveId(null);
  }, []);

  const handleSelectValve = useCallback((id: Valve3DId) => {
    setSelectedValveId(id);
    setSelectedModuleId(null);
  }, []);

  const handleCloseInspector = useCallback(() => {
    setSelectedModuleId(null);
    setSelectedValveId(null);
  }, []);

  const handleToggleLayer = useCallback((streamId: StreamId) => {
    setActiveLayers((prev) => ({
      ...prev,
      [streamId]: !prev[streamId],
    }));
  }, []);

  const handleCo2Change = useCallback(
    (annualCo2Tonnes: number) => {
      updateInput({ annualCo2Tonnes });
    },
    [updateInput],
  );

  const copy = t.plant3d;
  const toolbarCopy = t.plantSimulator.plantExplorer.toolbar;
  const reactorShortLabel =
    reactorMode === 's-bosch' ? toolbarCopy.sBoschShort : toolbarCopy.singleStageShort;
  const reactorFullLabel =
    reactorMode === 's-bosch' ? toolbarCopy.sBoschLabel : toolbarCopy.singleStageLabel;

  const hasInspectorSelection = selectedModuleId !== null || selectedValveId !== null;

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
        {/* Top 3D Controls Bar in Embedded Mode (hidden in immersive Fullscreen) */}
        {!isFullscreen && (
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
        )}

        {/* 3D Canvas Stage + Edge Simulation Controls & Bounded Floating HUD */}
        <div className="plant3d-stage-layout">
          <div className="plant3d-stage-main">
            <div className="plant3d-stage-box">
              <div
                ref={canvasWrapRef}
                tabIndex={-1}
                className={`plant3d-canvas-wrap ${isFullscreen ? 'plant3d-canvas-wrap--fullscreen' : ''}`}
                data-testid="plant3d-canvas-wrap"
              >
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
                      reactorTempC={reactorTempC}
                      regime={thermoPoint.regime}
                      annualCo2Tonnes={inputs.annualCo2Tonnes}
                      isPlaying={isPlaying}
                      activeLayers={activeLayers}
                      valveStates={valveStates}
                      selectedModuleId={selectedModuleId}
                      selectedValveId={selectedValveId}
                      onSelectModule={handleSelectModule}
                      onSelectValve={handleSelectValve}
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

                <Plant3DRegimeHud
                  containerRef={canvasWrapRef}
                  reactorTempC={reactorTempC}
                  regime={thermoPoint.regime}
                  valves={valves}
                  valveStates={valveStates}
                  selectedValveId={selectedValveId}
                  onSelectValve={handleSelectValve}
                  lang={lang}
                  t={t}
                />

                <button
                  type="button"
                  className="plant3d-fullscreen-btn"
                  data-testid="plant3d-fullscreen-toggle"
                  aria-pressed={isFullscreen}
                  aria-label={
                    isFullscreen
                      ? copy.controls.fullscreenExitLabel
                      : copy.controls.fullscreenEnterLabel
                  }
                  title={
                    isFullscreen
                      ? copy.controls.fullscreenExitLabel
                      : copy.controls.fullscreenEnterLabel
                  }
                  onPointerDown={(e) => e.stopPropagation()}
                  onWheel={(e) => e.stopPropagation()}
                  onClick={handleToggleFullscreen}
                >
                  {isFullscreen ? (
                    <Minimize2 size={15} aria-hidden="true" />
                  ) : (
                    <Maximize2 size={15} aria-hidden="true" />
                  )}
                </button>

                {/* Immersive Fullscreen Overlays inside the borderless 100vw x 100vh game stage */}
                {isFullscreen && (
                  <>
                    {isFsControlsOpen ? (
                      <Plant3DControls
                        isFullscreenOverlay
                        onCloseDrawer={() => setIsFsControlsOpen(false)}
                        reactorMode={reactorMode}
                        onReactorModeChange={setReactorMode}
                        isXRay={isXRay}
                        onToggleXRay={() => setIsXRay((prev) => !prev)}
                        cameraPreset={cameraPreset}
                        onSelectCameraPreset={handleSelectCameraPreset}
                        annualCo2Tonnes={inputs.annualCo2Tonnes}
                        co2MassFlowKgPerHr={co2MassFlowKgPerHr}
                        onCo2Change={handleCo2Change}
                        reactorTempC={reactorTempC}
                        onTempChange={setReactorTempC}
                        isPlaying={isPlaying}
                        onTogglePlay={() => setIsPlaying((prev) => !prev)}
                        activeLayers={activeLayers}
                        onToggleLayer={handleToggleLayer}
                        lang={lang}
                        t={t}
                      />
                    ) : (
                      <button
                        type="button"
                        className="plant3d-fs-controls-reopen"
                        data-testid="plant3d-fs-controls-reopen"
                        aria-label={copy.controls.fullscreenControlsOpenLabel}
                        onPointerDown={(e) => e.stopPropagation()}
                        onWheel={(e) => e.stopPropagation()}
                        onClick={() => setIsFsControlsOpen(true)}
                      >
                        <SlidersHorizontal size={14} aria-hidden="true" />
                        <span>{copy.controls.fullscreenControlsOpenLabel}</span>
                      </button>
                    )}

                    {hasInspectorSelection && (
                      <div
                        className="plant3d-fs-inspector-wrap"
                        onPointerDown={(e) => e.stopPropagation()}
                        onPointerMove={(e) => e.stopPropagation()}
                        onWheel={(e) => e.stopPropagation()}
                        onTouchStart={(e) => e.stopPropagation()}
                      >
                        <Plant3DInspector
                          selectedModuleId={selectedModuleId}
                          selectedValveId={selectedValveId}
                          valves={valves}
                          valveStates={valveStates}
                          topology={topology}
                          reactorMode={reactorMode}
                          onSelectModule={handleSelectModule}
                          onSelectValve={handleSelectValve}
                          onClose={handleCloseInspector}
                          lang={lang}
                          t={t}
                        />
                      </div>
                    )}
                  </>
                )}
              </div>

              {!isFullscreen && hasInspectorSelection && (
                <Plant3DInspector
                  selectedModuleId={selectedModuleId}
                  selectedValveId={selectedValveId}
                  valves={valves}
                  valveStates={valveStates}
                  topology={topology}
                  reactorMode={reactorMode}
                  onSelectModule={handleSelectModule}
                  onSelectValve={handleSelectValve}
                  onClose={handleCloseInspector}
                  lang={lang}
                  t={t}
                />
              )}
            </div>

            {!isFullscreen && <Plant3DBalanceHud output={output} lang={lang} t={t} />}
          </div>

          {!isFullscreen && (
            <Plant3DControls
              annualCo2Tonnes={inputs.annualCo2Tonnes}
              co2MassFlowKgPerHr={co2MassFlowKgPerHr}
              onCo2Change={handleCo2Change}
              reactorTempC={reactorTempC}
              onTempChange={setReactorTempC}
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying((prev) => !prev)}
              activeLayers={activeLayers}
              onToggleLayer={handleToggleLayer}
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
                  onClick={() => handleSelectModule(mod.id)}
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
