import { Canvas } from '@react-three/fiber';
import { Camera, Eye, Layers, Thermometer } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { ChemText } from '../../components/common/ChemText';
import { MetricCard } from '../../components/common/MetricCard';
import { Linde3DControls } from '../../components/linde3d/Linde3DControls';
import { Linde3DBalanceHud, Linde3DRegimeHud } from '../../components/linde3d/Linde3DHud';
import { Linde3DInspector } from '../../components/linde3d/Linde3DInspector';
import { Linde3DScene } from '../../components/linde3d/Linde3DScene';
import { Linde3DThermographyLegend } from '../../components/linde3d/Linde3DThermographyLegend';
import { Linde3DTourOverlay } from '../../components/linde3d/Linde3DTourOverlay';
import {
  DEFAULT_LINDE_ACTIVE_LAYERS,
  GRAPHICS_QUALITY_PRESETS,
  LINDE_CAMERA_PRESETS,
  resolveLindeValveStates,
  type GraphicsQuality,
  type LindeCameraPresetId,
  type LindeValve3DId,
} from '../../components/linde3d/linde3dLayout';
import {
  LINDE_TOUR_AUTOPLAY_INTERVAL_MS,
  LINDE_TOUR_STATIONS,
  getLindeTourStation,
} from '../../components/linde3d/linde3dTour';
import { resolvePlant3DThemePalette } from '../../components/plant3d/themePalette3d';
import {
  createPlant3DDisposableRegistry,
  detectWebGLSupport,
} from '../../components/plant3d/webglLifecycle';
import { FullscreenViewportStage } from '../../components/shared/FullscreenViewportStage';
import { GlassSideDrawer } from '../../components/shared/GlassSideDrawer';
import {
  normalizeFlightKey,
  shouldIgnoreFlightKeyEvent,
  type CameraGoal,
} from '../../components/shared/viewportMath';
import { useLindePlant } from '../../context/LindePlantContext';
import {
  buildLindeTopology,
  type LindeModuleId,
  type LindeStreamId,
} from '../../domain/lindePlantModel';
import {
  formatInteger,
  formatMassTonnesYr,
  formatPercent,
} from '../../i18n/formatters';
import { useWorkbench } from '../../state/WorkbenchContext';
import '../../components/shared/sharedViewport3d.css';
import '../../components/plant3d/plant3d.css';

const LINDE_CAMERA_ORDER: readonly LindeCameraPresetId[] = [
  'overview',
  'compressor',
  'coldbox',
  'cryotanks',
];

export function Linde3DView() {
  const { lang, theme, t } = useWorkbench();
  const {
    inputs,
    output,
    operatingScenario,
    isBlowdown,
    isFlowRunning,
    setProcessMode,
    setHighPressureBar,
    setPrecoolTempC,
    setAnnualAirTonnes,
    setFlowRunning,
    applyOperatingScenario,
    resetFromFault,
  } = useLindePlant();

  const [webglSupport] = useState(() => detectWebGLSupport());
  const [selectedModuleId, setSelectedModuleId] = useState<LindeModuleId | null>(null);
  const [selectedValveId, setSelectedValveId] = useState<LindeValve3DId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<LindeCameraPresetId>('overview');
  const [activeCameraGoal, setActiveCameraGoal] = useState<CameraGoal>(
    LINDE_CAMERA_PRESETS.overview,
  );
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
  const [activeLayers, setActiveLayers] = useState<Record<LindeStreamId, boolean>>(() => ({
    ...DEFAULT_LINDE_ACTIVE_LAYERS,
  }));

  const isPlaying = isFlowRunning && !isBlowdown;
  const activeTourStation = isTourActive ? getLindeTourStation(tourIndex) : null;
  const palette = useMemo(() => resolvePlant3DThemePalette(theme), [theme]);
  const qualityPreset = GRAPHICS_QUALITY_PRESETS[graphicsQuality];

  const topology = useMemo(
    () => buildLindeTopology(inputs, output, operatingScenario),
    [inputs, operatingScenario, output],
  );

  const valveStates = useMemo(
    () =>
      resolveLindeValveStates({
        mode: inputs.mode,
        operatingScenario,
        isPlaying,
        activeLayers,
      }),
    [activeLayers, inputs.mode, isPlaying, operatingScenario],
  );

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
    const first = LINDE_TOUR_STATIONS[0];
    setIsTourActive(true);
    setTourIndex(0);
    setIsTourAutoPlay(true);
    setTourManualPaused(false);
    setActiveCameraGoal(first.camera);
    setCameraTrigger((prev) => prev + 1);
  }, [handleCloseTour, isTourActive]);

  const handleTourStep = useCallback((nextIndex: number) => {
    const station = getLindeTourStation(nextIndex);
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
      if (tourIndex >= LINDE_TOUR_STATIONS.length - 1) {
        setIsTourAutoPlay(false);
        return;
      }
      const nextStation = getLindeTourStation(tourIndex + 1);
      setTourIndex(nextStation.index);
      setTourManualPaused(false);
      setActiveCameraGoal(nextStation.camera);
      setCameraTrigger((prev) => prev + 1);
    }, LINDE_TOUR_AUTOPLAY_INTERVAL_MS);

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
    (id: LindeCameraPresetId) => {
      if (isTourActive) {
        handleCloseTour();
      }
      setCameraPreset(id);
      setActiveCameraGoal(LINDE_CAMERA_PRESETS[id]);
      setCameraTrigger((prev) => prev + 1);
    },
    [handleCloseTour, isTourActive],
  );

  const handleSelectModule = useCallback((id: LindeModuleId) => {
    setSelectedModuleId(id);
    setSelectedValveId(null);
  }, []);

  const handleSelectValve = useCallback((id: LindeValve3DId) => {
    setSelectedValveId(id);
    setSelectedModuleId(null);
  }, []);

  const handleCloseInspector = useCallback(() => {
    setSelectedModuleId(null);
    setSelectedValveId(null);
  }, []);

  const handleToggleLayer = useCallback((streamId: LindeStreamId) => {
    setActiveLayers((prev) => ({
      ...prev,
      [streamId]: !prev[streamId],
    }));
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (isBlowdown) {
      resetFromFault();
      return;
    }
    setFlowRunning(!isFlowRunning);
  }, [isBlowdown, isFlowRunning, resetFromFault, setFlowRunning]);

  const copy = t.linde.plant3d;
  const explorerCopy = t.linde.explorer;
  const hasInspectorSelection = selectedModuleId !== null || selectedValveId !== null;

  return (
    <section
      className="plant3d-view"
      data-testid="linde3d-view"
      aria-labelledby="heading-linde-3d"
    >
      <div className="plant3d-view__header">
        <div>
          <h1 id="heading-linde-3d" className="plant3d-view__title">
            <ChemText text={copy.title} />
          </h1>
          <p className="plant3d-view__subtitle">
            <ChemText text={copy.subtitle} />
          </p>
        </div>
        <span className="reference-badge">{copy.badge}</span>
      </div>

      <div className="panel plant3d-stage-panel">
        {/* Top Controls Bar in Embedded Mode */}
        {!isFullscreen && (
          <div className="plant3d-controls-bar">
            <div className="plant3d-controls-row">
              <div className="plant3d-control-group">
                <span className="plant3d-control-label">{copy.controls.modeLabel}:</span>
                <div className="segmented-group" role="group" aria-label={copy.controls.modeLabel}>
                  <button
                    type="button"
                    data-testid="linde3d-mode-simple"
                    className="segmented-btn"
                    aria-pressed={inputs.mode === 'simple-linde'}
                    onClick={() => setProcessMode('simple-linde')}
                  >
                    <ChemText text={t.linde.header.simpleShort} />
                  </button>
                  <button
                    type="button"
                    data-testid="linde3d-mode-double"
                    className="segmented-btn"
                    aria-pressed={inputs.mode === 'double-linde'}
                    onClick={() => setProcessMode('double-linde')}
                  >
                    <ChemText text={t.linde.header.doubleShort} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                data-testid="linde3d-xray-toggle"
                className="btn"
                aria-pressed={isXRay}
                onClick={() => setIsXRay((prev) => !prev)}
              >
                {isXRay ? <Layers size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                <span>{isXRay ? copy.controls.xrayActiveLabel : copy.controls.xrayLabel}</span>
              </button>

              <button
                type="button"
                data-testid="linde3d-thermography-toggle"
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
                <div className="segmented-group" role="group" aria-label={copy.controls.qualityLabel}>
                  <button
                    type="button"
                    data-testid="linde3d-quality-high"
                    className="segmented-btn"
                    aria-pressed={graphicsQuality === 'high'}
                    onClick={() => setGraphicsQuality('high')}
                  >
                    {copy.controls.qualityHigh}
                  </button>
                  <button
                    type="button"
                    data-testid="linde3d-quality-eco"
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
                  <Camera
                    size={12}
                    aria-hidden="true"
                    style={{ verticalAlign: 'middle', marginRight: '4px' }}
                  />
                  {copy.controls.cameraPresetsLabel}:
                </span>
                <div
                  className="segmented-group"
                  role="group"
                  aria-label={copy.controls.cameraPresetsLabel}
                >
                  {LINDE_CAMERA_ORDER.map((presetId) => (
                    <button
                      key={presetId}
                      type="button"
                      data-testid={`linde3d-cam-${presetId}`}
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
                stageTestId="linde3d-canvas-wrap"
                toggleTestId="linde3d-fullscreen-toggle"
                enterLabel={copy.controls.fullscreenEnterLabel}
                exitLabel={copy.controls.fullscreenExitLabel}
                onFullscreenChange={handleFullscreenChange}
              >
                {({ isFullscreen: fsActive, containerRef }) => (
                  <>
                    {webglSupport.supported ? (
                      <Canvas
                        data-testid="linde3d-canvas"
                        className="plant3d-canvas"
                        aria-label={copy.stage.canvasAriaLabel}
                        dpr={qualityPreset.dpr}
                        shadows={qualityPreset.enableShadows}
                        gl={{
                          antialias: true,
                          toneMapping: THREE.ACESFilmicToneMapping,
                          toneMappingExposure: 1.18,
                        }}
                        camera={{
                          position: [...LINDE_CAMERA_PRESETS.overview.position],
                          fov: 45,
                        }}
                      >
                        <Linde3DScene
                          mode={inputs.mode}
                          annualAirTonnes={inputs.annualAirTonnes}
                          highPressureBar={inputs.highPressureBar}
                          precoolTempC={inputs.precoolTempC}
                          liquidYieldPct={output.thermodynamics.liquidYieldPct}
                          operatingScenario={operatingScenario}
                          isPlaying={isPlaying}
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
                        data-testid="linde3d-webgl-fallback"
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

                    <Linde3DRegimeHud
                      containerRef={containerRef}
                      mode={inputs.mode}
                      highPressureBar={inputs.highPressureBar}
                      precoolTempC={inputs.precoolTempC}
                      output={output}
                      operatingScenario={operatingScenario}
                      onResetFromShutdown={resetFromFault}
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
                          <Linde3DTourOverlay
                            stationIndex={activeTourStation.index}
                            totalStations={LINDE_TOUR_STATIONS.length}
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
                          <Linde3DThermographyLegend
                            highPressureBar={inputs.highPressureBar}
                            postThrottleTempC={output.thermodynamics.postThrottleTempC}
                            isBlowdown={isBlowdown}
                            lang={lang}
                            t={t}
                          />
                        )}
                      </div>
                    )}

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
                          drawerTestId="linde3d-sim-controls"
                          closeTestId="linde3d-fs-controls-close"
                          reopenTestId="linde3d-fs-controls-reopen"
                        >
                          <Linde3DControls
                            isFullscreenOverlay
                            mode={inputs.mode}
                            onModeChange={setProcessMode}
                            isXRay={isXRay}
                            onToggleXRay={() => setIsXRay((prev) => !prev)}
                            isThermography={isThermography}
                            onToggleThermography={() => setIsThermography((prev) => !prev)}
                            graphicsQuality={graphicsQuality}
                            onGraphicsQualityChange={setGraphicsQuality}
                            cameraPreset={cameraPreset}
                            onSelectCameraPreset={handleSelectCameraPreset}
                            annualAirTonnes={inputs.annualAirTonnes}
                            airFeedKgPerHr={output.annual.airFeedKgPerHr}
                            onAirChange={setAnnualAirTonnes}
                            highPressureBar={inputs.highPressureBar}
                            onPressureChange={setHighPressureBar}
                            precoolTempC={inputs.precoolTempC}
                            onPrecoolChange={setPrecoolTempC}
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
                            <Linde3DInspector
                              selectedModuleId={selectedModuleId}
                              selectedValveId={selectedValveId}
                              valveStates={valveStates}
                              topology={topology}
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
                <Linde3DInspector
                  selectedModuleId={selectedModuleId}
                  selectedValveId={selectedValveId}
                  valveStates={valveStates}
                  topology={topology}
                  onSelectModule={handleSelectModule}
                  onSelectValve={handleSelectValve}
                  onClose={handleCloseInspector}
                  lang={lang}
                  t={t}
                />
              )}
            </div>

            {!isFullscreen && (
              <Linde3DBalanceHud
                mode={inputs.mode}
                highPressureBar={inputs.highPressureBar}
                precoolTempC={inputs.precoolTempC}
                output={output}
                lang={lang}
                t={t}
              />
            )}
          </div>

          {!isFullscreen && (
            <Linde3DControls
              mode={inputs.mode}
              annualAirTonnes={inputs.annualAirTonnes}
              airFeedKgPerHr={output.annual.airFeedKgPerHr}
              onAirChange={setAnnualAirTonnes}
              highPressureBar={inputs.highPressureBar}
              onPressureChange={setHighPressureBar}
              precoolTempC={inputs.precoolTempC}
              onPrecoolChange={setPrecoolTempC}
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
            {topology.modules.map((mod) => {
              const modCopy = explorerCopy.modules[mod.id];
              return (
                <button
                  key={mod.id}
                  type="button"
                  data-testid={`linde3d-unit-btn-${mod.id}`}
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
      <div className="panel plant3d-summary" data-testid="linde3d-summary">
        <div className="plant3d-summary__header">
          <h2 className="plant3d-summary__title">
            <ChemText text={copy.summary.title} />
          </h2>
          <span className="badge badge--syngas" data-testid="linde3d-summary-mode">
            {copy.summary.modeLabel}: <ChemText text={t.linde.modes[inputs.mode]} />
          </span>
        </div>

        <div className="plant3d-meta-grid">
          <MetricCard
            label={copy.summary.airThroughputLabel}
            value={formatMassTonnesYr(output.annual.airFeedTonnesYr, lang, 0)}
            compact
          />
          <MetricCard
            label={copy.summary.liquidYieldLabel}
            value={formatPercent(output.thermodynamics.liquidYieldPct, lang, 1)}
            tone="positive"
            compact
          />
          <MetricCard
            label={copy.summary.cryoProductsLabel}
            value={
              inputs.mode === 'double-linde'
                ? `${formatInteger(output.annual.loxTonnesYr, lang)} / ${formatInteger(output.annual.linTonnesYr, lang)} t/a`
                : formatMassTonnesYr(output.annual.liquidAirTonnesYr, lang, 0)
            }
            compact
          />
          <MetricCard
            label={copy.summary.modulesLabel}
            value={`${formatInteger(output.sizing.totalPlantModules, lang)} ${t.linde.simulator.outputs.moduleUnit}`}
            compact
          />
        </div>

        <div className="plant3d-modules-grid" data-testid="linde3d-modules-overview">
          {topology.modules.map((mod) => {
            const modCopy = explorerCopy.modules[mod.id];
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
              </article>
            );
          })}
        </div>

        <p className="view-shell__meta">
          <strong>{copy.summary.footerLabel}:</strong> <ChemText text={copy.summary.footerNote} />
        </p>
      </div>
    </section>
  );
}

export default Linde3DView;
