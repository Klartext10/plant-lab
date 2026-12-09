import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  DEFAULT_LINDE_ACTIVE_LAYERS,
  LINDE_VALVES_3D,
  buildLindePipeRoutes3D,
  resolveLindeMaterialPalette,
  resolveLindeValveStates,
} from '../components/linde3d/linde3dLayout';
import {
  LINDE_TOUR_STATIONS,
  getLindeTourStation,
} from '../components/linde3d/linde3dTour';
import {
  LINDE_THERMO_MAX_C,
  LINDE_THERMO_MIN_C,
  lindeTempToThermalHex,
  resolveLindeCompressorTempC,
  resolveLindeModuleTempC,
  resolveLindePipeTempC,
  resolveLindeThermalEmissiveIntensity,
} from '../components/linde3d/lindeThermography3d';

const ALL_LINDE_VALVE_IDS = [
  'v-101-intake',
  'v-201-hp',
  'v-301-molsieb',
  'v-501-jt',
  'v-502-blowdown',
  'v-601-cryo',
] as const;

describe('Plant Lab Linde Phase 2: 3D Cryo Plant, Tour, Fault Presets & Thermography', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/linde/3d-simulation');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('defines deterministic 6-station Linde tour, valve states across presets, and cryo thermography colors', () => {
    expect(LINDE_TOUR_STATIONS).toHaveLength(6);
    expect(LINDE_TOUR_STATIONS.map((s) => s.tag)).toEqual([
      'L-100',
      'L-200',
      'L-300',
      'L-400',
      'L-500',
      'L-600',
    ]);
    expect(getLindeTourStation(-5).index).toBe(0);
    expect(getLindeTourStation(99).index).toBe(5);
    expect(getLindeTourStation(Number.NaN).index).toBe(0);

    expect(LINDE_VALVES_3D.map((v) => v.id)).toEqual([...ALL_LINDE_VALVE_IDS]);
    expect(buildLindePipeRoutes3D('simple-linde')).toHaveLength(7);
    const doubleRoutes = buildLindePipeRoutes3D('double-linde');
    expect(doubleRoutes).toHaveLength(8);
    const returnPipe = doubleRoutes.find((r) => r.id === 'pipe-cold-return-gas');
    expect(returnPipe?.points[returnPipe.points.length - 1]).toEqual([-0.32, 1.52, 1.15]);

    const darkMat = resolveLindeMaterialPalette('dark');
    expect(darkMat.coldboxCladding).toBe('#7c8fa6');
    expect(darkMat.steelHousing).toBe('#64748b');
    expect(darkMat.padBase).toBe('#263244');

    const optimalValves = resolveLindeValveStates({
      mode: 'double-linde',
      operatingScenario: 'optimal',
      isPlaying: true,
      activeLayers: DEFAULT_LINDE_ACTIVE_LAYERS,
    });
    expect(optimalValves['v-501-jt']).toEqual({ state: 'open', openingPct: 100 });
    expect(optimalValves['v-502-blowdown']).toEqual({ state: 'closed', openingPct: 0 });

    const icingValves = resolveLindeValveStates({
      mode: 'double-linde',
      operatingScenario: 'molsieb-icing',
      isPlaying: true,
      activeLayers: DEFAULT_LINDE_ACTIVE_LAYERS,
    });
    expect(icingValves['v-301-molsieb']).toEqual({ state: 'throttled', openingPct: 35 });

    const blowdownValves = resolveLindeValveStates({
      mode: 'double-linde',
      operatingScenario: 'blowdown',
      isPlaying: false,
      activeLayers: DEFAULT_LINDE_ACTIVE_LAYERS,
    });
    expect(blowdownValves['v-101-intake']).toEqual({ state: 'closed', openingPct: 0 });
    expect(blowdownValves['v-201-hp']).toEqual({ state: 'closed', openingPct: 0 });
    expect(blowdownValves['v-501-jt']).toEqual({ state: 'closed', openingPct: 0 });
    expect(blowdownValves['v-502-blowdown']).toEqual({ state: 'open', openingPct: 100 });

    // Thermography color gradient spans -196 °C (deep blue) to +120 °C (red)
    expect(resolveLindeCompressorTempC(250, false)).toBe(120);
    expect(resolveLindeModuleTempC('rectification-tanks', 200, -30, false)).toBe(-195);
    expect(resolveLindePipeTempC('pipe-lin-out', 200, -30, false)).toBe(-196);

    const coldHex = lindeTempToThermalHex(LINDE_THERMO_MIN_C);
    const hotHex = lindeTempToThermalHex(LINDE_THERMO_MAX_C);
    expect(coldHex).toBe('#1e3a8a');
    expect(hotHex).toBe('#ef4444');
    expect(resolveLindeThermalEmissiveIntensity(120)).toBeGreaterThan(
      resolveLindeThermalEmissiveIntensity(20),
    );
  });

  it('supports floating HUD drag/minimize/close, fullscreen drawer, X-Ray, quality toggle, and Thermography legend', async () => {
    render(<App />);
    const view = await screen.findByTestId('linde3d-view', undefined, { timeout: 12_000 });

    expect(screen.getByTestId('linde3d-webgl-fallback')).toBeInTheDocument();

    // Floating HUD drag, minimize, close, reopen
    const hud = screen.getByTestId('linde3d-regime-hud');
    const dragHandle = screen.getByTestId('linde3d-hud-drag-handle');
    fireEvent.pointerDown(dragHandle, { pointerId: 1, clientX: 40, clientY: 40 });
    fireEvent.pointerMove(dragHandle, { pointerId: 1, clientX: 110, clientY: 90 });
    fireEvent.pointerUp(dragHandle, { pointerId: 1, clientX: 110, clientY: 90 });
    expect(hud).toHaveStyle({ transform: 'translate3d(80px, 60px, 0)' });

    fireEvent.click(screen.getByTestId('linde3d-hud-minimize'));
    expect(hud).toHaveAttribute('data-minimized', 'true');
    fireEvent.click(screen.getByTestId('linde3d-hud-minimize'));
    expect(hud).toHaveAttribute('data-minimized', 'false');

    fireEvent.click(screen.getByTestId('linde3d-hud-close'));
    expect(screen.queryByTestId('linde3d-regime-hud')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('linde3d-hud-reopen'));
    expect(screen.getByTestId('linde3d-regime-hud')).toBeInTheDocument();

    // X-Ray & Thermography toggle + legend
    const xrayBtn = screen.getByTestId('linde3d-xray-toggle');
    const thermoBtn = screen.getByTestId('linde3d-thermography-toggle');
    fireEvent.click(xrayBtn);
    fireEvent.click(thermoBtn);
    expect(xrayBtn).toHaveAttribute('aria-pressed', 'true');
    expect(thermoBtn).toHaveAttribute('aria-pressed', 'true');

    const legend = screen.getByTestId('linde3d-thermography-legend');
    expect(legend).toHaveTextContent('-196 °C');
    expect(legend).toHaveTextContent('+120 °C');

    // Eco quality toggle
    fireEvent.click(screen.getByTestId('linde3d-quality-eco'));
    expect(screen.getByTestId('linde3d-quality-eco')).toHaveAttribute('aria-pressed', 'true');

    // Fullscreen + GlassSideDrawer close/reopen
    const canvasWrap = screen.getByTestId('linde3d-canvas-wrap') as HTMLDivElement;
    canvasWrap.requestFullscreen = vi.fn().mockImplementation(() => {
      Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: canvasWrap });
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: vi.fn().mockImplementation(() => {
        Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: null });
        document.dispatchEvent(new Event('fullscreenchange'));
        return Promise.resolve();
      }),
    });

    const fsBtn = screen.getByTestId('linde3d-fullscreen-toggle');
    fireEvent.click(fsBtn);
    expect(screen.getByTestId('linde3d-sim-controls')).toHaveAttribute(
      'data-fullscreen-drawer',
      'true',
    );
    fireEvent.click(screen.getByTestId('linde3d-fs-controls-close'));
    expect(screen.queryByTestId('linde3d-sim-controls')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('linde3d-fs-controls-reopen'));
    expect(screen.getByTestId('linde3d-sim-controls')).toBeInTheDocument();
    fireEvent.click(fsBtn);

    // Module & Valve click inspection
    fireEvent.click(screen.getByTestId('linde3d-unit-btn-heat-exchanger'));
    expect(screen.getByTestId('linde3d-inspector')).toHaveTextContent('L-400');
    fireEvent.click(screen.getByTestId('linde3d-valve-chip-v-501-jt'));
    expect(screen.getByTestId('linde3d-inspector')).toHaveTextContent('V-501');
    fireEvent.click(screen.getByTestId('linde3d-inspector-close'));
    expect(screen.queryByTestId('linde3d-inspector')).toBeNull();

    // Verify EN labels & zero ASCII chemistry typos
    fireEvent.click(screen.getByTestId('lang-en'));
    const fullText = view.textContent ?? '';
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|N2|Fe3C)\b/.test(fullText)).toBe(false);
  }, 15_000);

  it('supports guided 6-station tour with manual flight auto-play pause, Esc exit, and all 4 fault presets', async () => {
    render(<App />);
    await screen.findByTestId('linde3d-view', undefined, { timeout: 12_000 });

    // 1. Guided 6-station Tour
    const tourBtn = screen.getByTestId('linde3d-tour-start');
    fireEvent.click(tourBtn);
    expect(screen.getByTestId('linde3d-tour-step')).toHaveTextContent('Station 1/6');
    expect(screen.getByTestId('linde3d-tour-card')).toHaveTextContent('L-100');

    fireEvent.click(screen.getByTestId('linde3d-tour-next'));
    expect(screen.getByTestId('linde3d-tour-step')).toHaveTextContent('Station 2/6');
    expect(screen.getByTestId('linde3d-tour-card')).toHaveTextContent('L-200');

    fireEvent.click(screen.getByTestId('linde3d-tour-dot-4'));
    expect(screen.getByTestId('linde3d-tour-step')).toHaveTextContent('Station 5/6');
    expect(screen.getByTestId('linde3d-tour-card')).toHaveTextContent('L-500');

    fireEvent.keyDown(window, { key: 'ArrowUp', code: 'ArrowUp' });
    expect(screen.getByTestId('linde3d-tour-autoplay')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('linde3d-tour-manual-hint')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByTestId('linde3d-tour-card')).toBeNull();

    // 2. Operating & Fault Presets
    fireEvent.click(screen.getByTestId('linde3d-scenario-low-pressure'));
    expect(screen.getByTestId('linde3d-input-pressure')).toHaveValue('60');
    expect(screen.getByTestId('linde3d-scenario-warning')).toHaveTextContent('60 bar');

    fireEvent.click(screen.getByTestId('linde3d-scenario-molsieb-icing'));
    expect(screen.getByTestId('linde3d-scenario-warning')).toHaveTextContent('Vereisung');
    expect(screen.getByTestId('linde3d-valve-chip-v-301-molsieb')).toHaveClass('is-throttled');

    fireEvent.click(screen.getByTestId('linde3d-scenario-blowdown'));
    expect(screen.getByTestId('linde3d-play-toggle')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('linde3d-shutdown-alert')).toBeInTheDocument();
    expect(screen.getByTestId('linde3d-valve-chip-v-101-intake')).toHaveClass('is-closed');
    expect(screen.getByTestId('linde3d-valve-chip-v-501-jt')).toHaveClass('is-closed');
    expect(screen.getByTestId('linde3d-valve-chip-v-502-blowdown')).toHaveClass('is-open');

    // Reset from Blowdown restores optimal 200 bar, -30 °C, active stream
    fireEvent.click(screen.getByTestId('linde3d-shutdown-reset'));
    expect(screen.queryByTestId('linde3d-shutdown-alert')).toBeNull();
    expect(screen.getByTestId('linde3d-input-pressure')).toHaveValue('200');
    expect(screen.getByTestId('linde3d-input-precool')).toHaveValue('-30');
    expect(screen.getByTestId('linde3d-play-toggle')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('linde3d-valve-chip-v-501-jt')).toHaveClass('is-open');
    expect(screen.getByTestId('linde3d-valve-chip-v-502-blowdown')).toHaveClass('is-closed');
  }, 15_000);
});
