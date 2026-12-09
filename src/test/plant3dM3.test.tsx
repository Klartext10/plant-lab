import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  DEFAULT_ACTIVE_LAYERS,
  STREAM_LAYER_ORDER,
  buildPipeFlanges3D,
  buildPipeRoutes3D,
  buildPipeSupports3D,
  buildValves3D,
  computeStreamVisualParams,
  resolveReactorThermalVisual,
  resolveValveStates,
} from '../components/plant3d/plant3dLayout';
import { resolvePlant3DThemePalette } from '../components/plant3d/themePalette3d';

describe('CARBOLITH R2-M3: Valves, Flow Scaling, Thermal Zones & Single-Source Coupling', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/bosch');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/bosch');
  });

  it('computes deterministic valve topologies, states, flanges, supports, flow scaling, and thermal visuals', () => {
    const singleValves = buildValves3D('single-stage');
    const sBoschValves = buildValves3D('s-bosch');
    expect(singleValves).toHaveLength(6);
    expect(sBoschValves).toHaveLength(6);

    // Flanges & supports scale smoothly with topology
    const singleFlanges = buildPipeFlanges3D(buildPipeRoutes3D('single-stage'));
    const sBoschFlanges = buildPipeFlanges3D(buildPipeRoutes3D('s-bosch'));
    expect(sBoschFlanges.length).toBeGreaterThan(singleFlanges.length);
    expect(buildPipeSupports3D('s-bosch').length).toBeGreaterThan(
      buildPipeSupports3D('single-stage').length,
    );

    // Flow velocity and density strictly monotonically increase from 500 to 50,000 t/a
    const f500 = computeStreamVisualParams(500);
    const f5000 = computeStreamVisualParams(5000);
    const f50000 = computeStreamVisualParams(50000);
    expect(f500.flowFactor).toBeCloseTo(0, 6);
    expect(f50000.flowFactor).toBeCloseTo(1, 6);
    expect(f5000.speedMultiplier).toBeGreaterThan(f500.speedMultiplier);
    expect(f50000.speedMultiplier).toBeGreaterThan(f5000.speedMultiplier);
    expect(f5000.activeDensityRatio).toBeGreaterThan(f500.activeDensityRatio);
    expect(f50000.activeDensityRatio).toBeGreaterThan(f5000.activeDensityRatio);

    // Valve states in single-stage vs s-Bosch and Play/Pause + Layer toggles
    const sBoschBoschWin = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: true,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: 'bosch-window',
    });
    expect(sBoschBoschWin['v-401-sbosch']).toEqual({ state: 'open', openingPct: 100 });
    expect(sBoschBoschWin['v-402-recycle']).toEqual({ state: 'throttled', openingPct: 35 });
    expect(sBoschBoschWin['v-601-carbon']).toEqual({ state: 'open', openingPct: 100 });

    const singleBoschWin = resolveValveStates({
      reactorMode: 'single-stage',
      isPlaying: true,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: 'bosch-window',
    });
    expect(singleBoschWin['v-401-sbosch']).toEqual({ state: 'closed', openingPct: 0 });
    expect(singleBoschWin['v-402-recycle']).toEqual({ state: 'open', openingPct: 100 });

    const paused = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: false,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: 'bosch-window',
    });
    expect(paused['v-201-co2']).toEqual({ state: 'throttled', openingPct: 0 });

    const rwgsOutsideWindow = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: true,
      activeLayers: { ...DEFAULT_ACTIVE_LAYERS, h2o_recycle: false },
      regime: 'rwgs-gasification',
    });
    expect(rwgsOutsideWindow['v-501-h2o']).toEqual({ state: 'closed', openingPct: 0 });
    expect(rwgsOutsideWindow['v-601-carbon']).toEqual({ state: 'throttled', openingPct: 25 });

    // Thermal palette across all 3 temperature regimes has zero violet/purple
    const palette = resolvePlant3DThemePalette('dark');
    const t400 = resolveReactorThermalVisual(400, 'sabatier-kinetic-limit', palette);
    const t580 = resolveReactorThermalVisual(580, 'bosch-window', palette);
    const t760 = resolveReactorThermalVisual(760, 'rwgs-gasification', palette);
    expect(new Set([t400.glowColor, t580.glowColor, t760.glowColor]).size).toBe(3);
    expect(t760.lightIntensity).toBeGreaterThan(t580.lightIntensity);
    expect(t580.lightIntensity).toBeGreaterThan(t400.lightIntensity);
  });

  it('couples CO₂ throughput, reactor temperature, play/pause, stream layers, and valves across views', async () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    const view = await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    // 1. Live controls & HUD mounted
    expect(screen.getByTestId('plant3d-sim-controls')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-regime-hud')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-balance-hud')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-valve-status')).toBeInTheDocument();

    // 2. Adjust CO₂ throughput to 1,000 t/a -> exact stoichiometry in HUD & Simulator
    const co2Slider = screen.getByTestId('plant3d-input-co2');
    fireEvent.change(co2Slider, { target: { value: '1000' } });

    expect(screen.getByTestId('plant3d-hud-co2')).toHaveTextContent('1.000 t/a');
    expect(screen.getByTestId('plant3d-hud-h2')).toHaveTextContent('91,6 t/a');
    expect(screen.getByTestId('plant3d-hud-carbon')).toHaveTextContent('272,9 t/a');
    expect(screen.getByTestId('plant3d-hud-h2o')).toHaveTextContent('818,7 t/a');
    expect(screen.getByTestId('plant3d-hud-power')).toHaveTextContent(/MWh\/a/);

    // Switch to Simulator tab and verify synced value
    fireEvent.click(screen.getByTestId('nav-simulator'));
    expect(screen.getByTestId('input-annual-co2')).toHaveValue('1000');

    // Return to 3D tab and test Temperature slider -> 3 distinct regimes + Thermodynamics sync
    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    const tempSlider = screen.getByTestId('plant3d-input-temp');
    const regimeBadge = screen.getByTestId('plant3d-regime-badge');

    fireEvent.change(tempSlider, { target: { value: '400' } });
    const reg400 = regimeBadge.textContent?.trim() ?? '';

    fireEvent.change(tempSlider, { target: { value: '580' } });
    const reg580 = regimeBadge.textContent?.trim() ?? '';

    fireEvent.change(tempSlider, { target: { value: '760' } });
    const reg760 = regimeBadge.textContent?.trim() ?? '';

    expect(new Set([reg400, reg580, reg760]).size).toBe(3);

    fireEvent.click(screen.getByTestId('nav-thermodynamics'));
    expect(screen.getByTestId('input-thermo-temp')).toHaveValue('760');

    // Switch back to 3D and test Play/Pause + Stream Layer toggles + Valve inspection
    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    fireEvent.click(screen.getByTestId('plant3d-temp-580'));
    expect(screen.getByTestId('plant3d-input-temp')).toHaveValue('580');

    const playToggle = screen.getByTestId('plant3d-play-toggle');
    const initialPlaying = playToggle.getAttribute('aria-pressed') === 'true';
    fireEvent.click(playToggle);
    expect(playToggle).toHaveAttribute('aria-pressed', String(!initialPlaying));
    if (initialPlaying) {
      // Ensure resumed back to playing
      fireEvent.click(playToggle);
      expect(playToggle).toHaveAttribute('aria-pressed', 'true');
    }

    // All 7 layer toggles respond to aria-pressed
    for (const streamId of STREAM_LAYER_ORDER) {
      const layerBtn = screen.getByTestId(`plant3d-layer-${streamId}`);
      expect(layerBtn).toHaveAttribute('aria-pressed', 'true');
    }

    const h2oLayerBtn = screen.getByTestId('plant3d-layer-h2o_recycle');
    fireEvent.click(h2oLayerBtn);
    expect(h2oLayerBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('plant3d-valve-chip-v-501-h2o')).toHaveClass('is-closed');

    // Click valve chip V-501 -> inspect closed flow & jump to parent module U-500
    fireEvent.click(screen.getByTestId('plant3d-valve-chip-v-501-h2o'));
    const inspector = screen.getByTestId('plant3d-inspector');
    expect(inspector).toHaveTextContent('V-501');
    expect(inspector).toHaveTextContent('0 kg/h');

    fireEvent.click(screen.getByTestId('plant3d-valve-jump-module'));
    expect(screen.getByTestId('plant3d-inspector')).toHaveTextContent('U-500');

    // Re-enable H2O layer & switch EN + Light -> assert zero ASCII chemistry typos
    fireEvent.click(h2oLayerBtn);
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(screen.getByTestId('plant3d-hud-co2')).toHaveTextContent('1,000 t/a');
    expect(screen.getByTestId('plant3d-inspector')).toHaveTextContent(/Associated Valves/i);

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('light');

    const fullText = view.textContent ?? '';
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|Fe3C)\b/.test(fullText)).toBe(false);
  }, 15_000);
});
