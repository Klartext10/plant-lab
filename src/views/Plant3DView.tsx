import { Canvas } from '@react-three/fiber';
import { Camera, Eye, Layers, Thermometer } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PLANT_MODULES, buildPlantTopology } from '../domain/plantModel';
import { evaluateThermoPoint } from '../domain/thermodynamicsEngine';
import type { PlantModuleId, StreamId, Valve3DId } from '../domain/types';
import { formatInteger, formatMassTonnesYr } from '../i18n/formatters';
import { useSimulation } from '../state/SimulationContext';
import { useWorkbench } from '../state/WorkbenchContext';
import { ChemText } from '../components/common/ChemText';
import { MetricCard } from '../components/common/MetricCard';
import { FullscreenViewportStage } from '../components/shared/FullscreenViewportStage';
import { GlassSideDrawer } from '../components/shared/GlassSideDrawer';
import { SHARED_CANVAS_GL_CONFIG } from '../components/shared/pbrMaterials';
import {
  normalizeFlightKey,
  shouldIgnoreFlightKeyEvent,
  type CameraGoal,
} from '../components/shared/viewportMath';
import { Plant3DControls } from '../components/plant3d/Plant3DControls';
import { Plant3DBalanceHud, Plant3DRegimeHud } from '../components/plant3d/Plant3DHud';
import { Plant3DInspector } from '../components/plant3d/Plant3DInspector';
import { Plant3DScene } from '../components/plant3d/Plant3DScene';
import { Plant3DThermographyLegend } from '../components/plant3d/Plant3DThermographyLegend';
import { Plant3DTourOverlay } from '../components/plant3d/Plant3DTourOverlay';
import {
  CAMERA_PRESETS,
  DEFAULT_ACTIVE_LAYERS,
  GRAPHICS_QUALITY_PRESETS,
  buildValves3D,
  resolveValveStates,
  type CameraPresetId,
  type GraphicsQuality,
} from '../components/plant3d/plant3dLayout';
import {
  PROCESS_TOUR_STATIONS,
  TOUR_AUTOPLAY_INTERVAL_MS,
  getProcessTourStation,
} from '../components/plant3d/plant3dTour';
import { resolvePlant3DThemePalette } from '../components/plant3d/themePalette3d';
import {
  createPlant3DDisposableRegistry,
  detectWebGLSupport,
} from '../components/plant3d/webglLifecycle';
import '../components/shared/sharedViewport3d.css';
import '../components/plant3d/plant3d.css';

const CAMERA_PRESET_ORDER: readonly CameraPresetId[] = [
  'overview',
  'reactor',
  'electrolysis',
  'carbon',
];

export function Plant3DView() {
  const { lang, theme, t } = useWorkbench();
  const {
    inputs,
    output,
    reactorMode,
    reactorTempC,
    operatingScenario,
    isFlowRunning,
    isEmergencyShutdown,
    setReactorMode,
    setReactorTempC,
    setFlowRunning,
    applyOperatingScenario,
    resetFromShutdown,
    updateInput,
  } = useSimulation();
  const [webglSupport] = useState(() => detectWebGLSupport());

  const [selectedModuleId, setSelectedModuleId] = useState<PlantModuleId | null>(null);
  const [selectedValveId, setSelectedValveId] = useState<Valve3DId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [activeCameraGoal, setActiveCameraGoal] = useState<CameraGoal>(CAMERA_PRESETS.overview);
  const [cameraTrigger, setCameraTrigger] = useState(0);
  const [isXRay, setIsXRay] = useState(false);
  const [isThermography, setIsThermography] = useState(false);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('high');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isFsControlsOpen, setIsFsControlsOpen] = useState(true);
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [isTourAutoPlay, setIsTourAutoPlay] = useState(false);
  const [tourManualPaused, setTourManualPaused] = useState(false);
  const [activeLayers, setActiveLayers] = useState<Record<StreamId, boolean>>(() => ({
    ...DEFAULT_ACTIVE_LAYERS,
  }));

  const isPlaying = isFlowRunning && !isEmergencyShutdown;
  const activeTourStation = isTourActive ? getProcessTourStation(tourIndex) : null;
  const palette = useMemo(() => resolvePlant3DThemePalette(theme), [theme]);
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];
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
        isEmergencyShutdown,
      }),
    [reactorMode, isPlaying, activeLayers, thermoPoint.regime, isEmergencyShutdown],
  );

  const co2MassFlowKgPerHr =
    topology.streams.find((stream) => stream.id === 'co2_pure')?.massFlowKgPerHr ?? 0;

  useEffect(() => {
    const registry = createPlant3DDisposableRegistry();
    return () => {
      registry.disposeAll();
    };
  }, []);

  const handleCloseTour = useCallback(() => {
    setIsTourActive(false);
    setIsTourAutoPlay(false);
    setTourManualPaused(false);
  }, []);

  const handleToggleTour = useCallback(() => {
    if (isTourActive) {
      handleCloseTour();
      return;
    }
    const first = PROCESS_TOUR_STATIONS[0];
    setIsTourActive(true);
    setTourIndex(0);
    setIsTourAutoPlay(true);
    setTourManualPaused(false);
    setActiveCameraGoal(first.camera);
    setCameraTrigger((prev) => prev + 1);
  }, [handleCloseTour, isTourActive]);

  const handleTourStep = useCallback((nextIndex: number) => {
    const station = getProcessTourStation(nextIndex);
    setTourIndex(station.index);
    setTourManualPaused(false);
    setActiveCameraGoal(station.camera);
    setCameraTrigger((prev) => prev + 1);
  }, []);

  const handleCameraManualOverride = useCallback(() => {
    if (isTourActive && isTourAutoPlay) {
      setIsTourAutoPlay(false);
      setTourManualPaused(true);
    }
  }, [isTourActive, isTourAutoPlay]);

  useEffect(() => {
    if (!isTourActive || !isTourAutoPlay || typeof window === 'undefined') return;
    const timerId = window.setTimeout(() => {
      if (tourIndex >= PROCESS_TOUR_STATIONS.length - 1) {
        setIsTourAutoPlay(false);
        return;
      }
      const nextStation = getProcessTourStation(tourIndex + 1);
      setTourIndex(nextStation.index);
      setTourManualPaused(false);
      setActiveCameraGoal(nextStation.camera);
      setCameraTrigger((prev) => prev + 1);
    }, TOUR_AUTOPLAY_INTERVAL_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isTourActive, isTourAutoPlay, tourIndex]);

  useEffect(() => {
    if (!isTourActive || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isFullscreen) {
        handleCloseTour();
        return;
      }
      if (
        isTourAutoPlay &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !shouldIgnoreFlightKeyEvent(event.target) &&
        normalizeFlightKey(event.key, event.code)
      ) {
        handleCameraManualOverride();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleCameraManualOverride, handleCloseTour, isFullscreen, isTourActive, isTourAutoPlay]);

  const handleFullscreenChange = useCallback((active: boolean) => {
    setIsFullscreen(active);
    if (active) {
      setIsFsControlsOpen(true);
    }
  }, []);

  const handleSelectCameraPreset = useCallback(
    (id: CameraPresetId) => {
      if (isTourActive) {
        handleCloseTour();
      }
      setCameraPreset(id);
      setActiveCameraGoal(CAMERA_PRESETS[id]);
      setCameraTrigger((prev) => prev + 1);
    },
    [handleCloseTour, isTourActive],
  );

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

  const handleTogglePlay = useCallback(() => {
    if (isEmergencyShutdown) {
      resetFromShutdown();
      return;
    }
    setFlowRunning(!isFlowRunning);
  }, [isEmergencyShutdown, isFlowRunning, resetFromShutdown, setFlowRunning]);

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

              <button
                type="button"
                data-testid="plant3d-thermography-toggle"
                className="btn"
                aria-pressed={isThermography}
                onClick={() => setIsThermography((prev) => !prev)}
              >
                <Thermometer size={15} aria-hidden="true" />
                <span>
                  {isThermography
                    ? copy.controls.thermographyActiveLabel
                    : copy.controls.thermographyLabel}
                </span>
              </button>

              <div className="plant3d-control-group">
                <span className="plant3d-control-label">{copy.controls.qualityLabel}:</span>
                <div
                  className="segmented-group"
                  role="group"
                  aria-label={copy.controls.qualityLabel}
                >
                  <button
                    type="button"
                    data-testid="plant3d-quality-high"
                    className="segmented-btn"
                    aria-pressed={graphicsQuality === 'high'}
                    onClick={() => setGraphicsQuality('high')}
                  >
                    {copy.controls.qualityHigh}
                  </button>
                  <button
                    type="button"
                    data-testid="plant3d-quality-eco"
                    className="segmented-btn"
                    aria-pressed={graphicsQuality === 'eco'}
                    onClick={() => setGraphicsQuality('eco')}
                  >
                    {copy.controls.qualityEco}
                  </button>
                </div>
              </div>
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
              <FullscreenViewportStage
                className="plant3d-canvas-wrap"
                fullscreenClassName="plant3d-canvas-wrap--fullscreen"
                stageTestId="plant3d-canvas-wrap"
                toggleTestId="plant3d-fullscreen-toggle"
                enterLabel={copy.controls.fullscreenEnterLabel}
                exitLabel={copy.controls.fullscreenExitLabel}
                onFullscreenChange={handleFullscreenChange}
              >
                {({ isFullscreen: fsActive, containerRef }) => (
                  <>
                    {webglSupport.supported ? (
                      <Canvas
                        data-testid="plant3d-canvas"
                        className="plant3d-canvas"
                        aria-label={copy.stage.canvasAriaLabel}
                        dpr={qualityPreset.dpr}
                        shadows={qualityPreset.enableShadows}
                        gl={SHARED_CANVAS_GL_CONFIG}
                        camera={{ position: [...CAMERA_PRESETS.overview.position], fov: 45 }}
                      >
                        <Plant3DScene
                          reactorMode={reactorMode}
                          reactorTempC={reactorTempC}
                          regime={thermoPoint.regime}
                          annualCo2Tonnes={inputs.annualCo2Tonnes}
                          isPlaying={isPlaying}
                          isEmergencyShutdown={isEmergencyShutdown}
                          activeLayers={activeLayers}
                          valveStates={valveStates}
                          selectedModuleId={selectedModuleId}
                          tourModuleId={activeTourStation?.moduleId ?? null}
                          selectedValveId={selectedValveId}
                          onSelectModule={handleSelectModule}
                          onSelectValve={handleSelectValve}
                          cameraPreset={cameraPreset}
                          cameraGoal={activeCameraGoal}
                          cameraTrigger={cameraTrigger}
                          onCameraManualOverride={handleCameraManualOverride}
                          isXRay={isXRay}
                          isThermography={isThermography}
                          graphicsQuality={graphicsQuality}
                          theme={theme}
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
                      containerRef={containerRef}
                      reactorTempC={reactorTempC}
                      regime={thermoPoint.regime}
                      operatingScenario={operatingScenario}
                      isEmergencyShutdown={isEmergencyShutdown}
                      onResetFromShutdown={resetFromShutdown}
                      valves={valves}
                      valveStates={valveStates}
                      selectedValveId={selectedValveId}
                      onSelectValve={handleSelectValve}
                      lang={lang}
                      t={t}
                    />

                    {(activeTourStation || isThermography) && (
                      <div
                        className={`plant3d-bottom-dock${
                          fsActive && isFsControlsOpen ? ' plant3d-bottom-dock--drawer-open' : ''
                        }`}
                      >
                        {activeTourStation && (
                          <Plant3DTourOverlay
                            stationIndex={activeTourStation.index}
                            totalStations={PROCESS_TOUR_STATIONS.length}
                            station={activeTourStation}
                            isAutoPlay={isTourAutoPlay}
                            manualPaused={tourManualPaused}
                            onPrev={() => handleTourStep(activeTourStation.index - 1)}
                            onNext={() => handleTourStep(activeTourStation.index + 1)}
                            onSelectStep={handleTourStep}
                            onToggleAutoPlay={() => {
                              setTourManualPaused(false);
                              setIsTourAutoPlay((prev) => !prev);
                            }}
                            onClose={handleCloseTour}
                            t={t}
                          />
                        )}
                        {isThermography && (
                          <Plant3DThermographyLegend
                            reactorTempC={reactorTempC}
                            lang={lang}
                            t={t}
                          />
                        )}
                      </div>
                    )}

                    {/* Immersive Fullscreen Overlays inside the borderless 100vw x 100vh game stage */}
                    {fsActive && (
                      <>
                        <GlassSideDrawer
                          isOpen={isFsControlsOpen}
                          onOpen={() => setIsFsControlsOpen(true)}
                          onClose={() => setIsFsControlsOpen(false)}
                          title={copy.controls.fullscreenControlsTitle}
                          ariaLabel={copy.simulation.controlsAriaLabel}
                          closeLabel={copy.controls.fullscreenControlsCloseLabel}
                          openLabel={copy.controls.fullscreenControlsOpenLabel}
                          className="plant3d-sim-controls--fullscreen"
                          drawerTestId="plant3d-sim-controls"
                          closeTestId="plant3d-fs-controls-close"
                          reopenTestId="plant3d-fs-controls-reopen"
                        >
                          <Plant3DControls
                            isFullscreenOverlay
                            reactorMode={reactorMode}
                            onReactorModeChange={setReactorMode}
                            isXRay={isXRay}
                            onToggleXRay={() => setIsXRay((prev) => !prev)}
                            isThermography={isThermography}
                            onToggleThermography={() => setIsThermography((prev) => !prev)}
                            graphicsQuality={graphicsQuality}
                            onGraphicsQualityChange={setGraphicsQuality}
                            cameraPreset={cameraPreset}
                            onSelectCameraPreset={handleSelectCameraPreset}
                            annualCo2Tonnes={inputs.annualCo2Tonnes}
                            co2MassFlowKgPerHr={co2MassFlowKgPerHr}
                            onCo2Change={handleCo2Change}
                            reactorTempC={reactorTempC}
                            onTempChange={setReactorTempC}
                            isPlaying={isPlaying}
                            onTogglePlay={handleTogglePlay}
                            operatingScenario={operatingScenario}
                            onSelectScenario={applyOperatingScenario}
                            isTourActive={isTourActive}
                            onToggleTour={handleToggleTour}
                            activeLayers={activeLayers}
                            onToggleLayer={handleToggleLayer}
                            lang={lang}
                            t={t}
                          />
                        </GlassSideDrawer>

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
                  </>
                )}
              </FullscreenViewportStage>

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
              onTogglePlay={handleTogglePlay}
              operatingScenario={operatingScenario}
              onSelectScenario={applyOperatingScenario}
              isTourActive={isTourActive}
              onToggleTour={handleToggleTour}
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
