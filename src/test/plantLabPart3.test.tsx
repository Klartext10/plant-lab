import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  PROCESS_TOUR_STATIONS,
  getProcessTourStation,
} from '../components/plant3d/plant3dTour';
import {
  THERMOGRAPHY_MIN_C,
  resolveModuleTempC,
  resolvePipeTempC,
  resolveThermographyEmissiveIntensity,
  temperatureToThermalHex,
} from '../components/plant3d/thermography3d';

const ALL_VALVE_IDS = [
  'v-201-co2',
  'v-301-h2',
  'v-401-sbosch',
  'v-402-recycle',
  'v-501-h2o',
  'v-601-carbon',
] as const;

describe('Plant Lab Teil 3: 3D Process Tour, Fault Scenarios & Thermography Mode', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/bosch/3d-simulation');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/bosch');
  });

  it('defines deterministic 6-station process tour waypoints and thermal color mappings', () => {
    expect(PROCESS_TOUR_STATIONS).toHaveLength(6);
    expect(PROCESS_TOUR_STATIONS.map((s) => s.tag)).toEqual([
      'U-100',
      'U-200',
      'U-300',
      'U-400',
      'U-500',
      'U-600',
    ]);
    expect(getProcessTourStation(-5).index).toBe(0);
    expect(getProcessTourStation(99).index).toBe(5);
    expect(getProcessTourStation(Number.NaN).index).toBe(0);

    // Thermography color interpolation tracks cold water vs hot Bosch reactor accurately
    const h2oTemp = resolvePipeTempC('pipe-h2o-return', 'h2o_recycle', 580);
    const reactorColdTemp = resolveModuleTempC('bosch-reactor', 400);
    const reactorHotTemp = resolveModuleTempC('bosch-reactor', 800);
    const siloTemp = resolveModuleTempC('carbon-discharge', 800);

    expect(h2oTemp).toBe(40);
    expect(siloTemp).toBe(45);
    expect(reactorColdTemp).toBe(400);
    expect(reactorHotTemp).toBe(800);

    const coldHex = temperatureToThermalHex(h2oTemp);
    const warmHex = temperatureToThermalHex(reactorColdTemp);
    const hotHex = temperatureToThermalHex(reactorHotTemp);

    // Cold blue channel dominates red; hot red channel dominates blue (no violet)
    const coldR = Number.parseInt(coldHex.slice(1, 3), 16);
    const coldB = Number.parseInt(coldHex.slice(5, 7), 16);
    const hotR = Number.parseInt(hotHex.slice(1, 3), 16);
    const hotB = Number.parseInt(hotHex.slice(5, 7), 16);

    expect(coldB).toBeGreaterThan(coldR);
    expect(hotR).toBeGreaterThan(hotB);
    expect(hotHex).not.toBe(warmHex);
    expect(temperatureToThermalHex(THERMOGRAPHY_MIN_C)).toBe('#1d4ed8');
    expect(resolveThermographyEmissiveIntensity(800)).toBeGreaterThan(
      resolveThermographyEmissiveIntensity(40),
    );
  });

  it('supports guided 6-module process tour, manual flight auto-play pause, and Esc exit', async () => {
    render(<App />);
    await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    const tourStartBtn = screen.getByTestId('plant3d-tour-start');
    fireEvent.click(tourStartBtn);

    expect(tourStartBtn).toHaveAttribute('aria-pressed', 'true');
    const card = screen.getByTestId('plant3d-tour-card');
    expect(screen.getByTestId('plant3d-tour-step')).toHaveTextContent('Station 1/6');
    expect(card).toHaveTextContent('U-100');
    expect(screen.getByTestId('plant3d-tour-autoplay')).toHaveAttribute('aria-pressed', 'true');

    // Step forward and jump via station dot
    fireEvent.click(screen.getByTestId('plant3d-tour-next'));
    expect(screen.getByTestId('plant3d-tour-step')).toHaveTextContent('Station 2/6');
    expect(card).toHaveTextContent('U-200');

    fireEvent.click(screen.getByTestId('plant3d-tour-dot-3'));
    expect(screen.getByTestId('plant3d-tour-step')).toHaveTextContent('Station 4/6');
    expect(card).toHaveTextContent('U-400');

    // Arrow key intervention cleanly pauses Auto-Play without stopping the tour
    fireEvent.keyDown(window, { key: 'ArrowUp', code: 'ArrowUp' });
    expect(screen.getByTestId('plant3d-tour-autoplay')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('plant3d-tour-manual-hint')).toBeInTheDocument();

    // Pressing Escape exits the tour cleanly
    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(screen.queryByTestId('plant3d-tour-card')).toBeNull();
    expect(tourStartBtn).toHaveAttribute('aria-pressed', 'false');

    // Reopen and close via close button
    fireEvent.click(tourStartBtn);
    expect(screen.getByTestId('plant3d-tour-card')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('plant3d-tour-close'));
    expect(screen.queryByTestId('plant3d-tour-card')).toBeNull();
  }, 15_000);

  it('switches all 4 operating & fault presets, stops flows & closes 6 valves on Not-Aus, and resets cleanly', async () => {
    render(<App />);
    await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    // 1. Cold Sabatier drift
    fireEvent.click(screen.getByTestId('plant3d-scenario-cold-sabatier'));
    expect(screen.getByTestId('plant3d-input-temp')).toHaveValue('400');
    expect(screen.getByTestId('plant3d-scenario-warning')).toHaveTextContent(/CH₄/);
    expect(screen.getByTestId('plant3d-valve-chip-v-601-carbon')).toHaveClass('is-throttled');

    // 2. Hot RWGS dominance
    fireEvent.click(screen.getByTestId('plant3d-scenario-hot-rwgs'));
    expect(screen.getByTestId('plant3d-input-temp')).toHaveValue('800');
    expect(screen.getByTestId('plant3d-scenario-warning')).toHaveTextContent(/RWGS/);
    expect(screen.getByTestId('plant3d-valve-chip-v-601-carbon')).toHaveClass('is-throttled');

    // 3. Emergency shutdown: all 6 valves closed, flow halted, red HUD alert
    fireEvent.click(screen.getByTestId('plant3d-scenario-emergency-shutdown'));
    expect(screen.getByTestId('plant3d-play-toggle')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByTestId('plant3d-shutdown-alert')).toBeInTheDocument();
    for (const valveId of ALL_VALVE_IDS) {
      expect(screen.getByTestId(`plant3d-valve-chip-${valveId}`)).toHaveClass('is-closed');
    }
    expect(window.location.search).toContain('state=emergency-shutdown');

    // 4. Reset from shutdown restores optimal operation (580 °C, s-Bosch, active flow, open valves)
    fireEvent.click(screen.getByTestId('plant3d-shutdown-reset'));
    expect(screen.queryByTestId('plant3d-shutdown-alert')).toBeNull();
    expect(screen.getByTestId('plant3d-input-temp')).toHaveValue('580');
    expect(screen.getByTestId('plant3d-play-toggle')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('plant3d-valve-chip-v-201-co2')).toHaveClass('is-open');
    expect(screen.getByTestId('plant3d-valve-chip-v-601-carbon')).toHaveClass('is-open');
  }, 15_000);

  it('toggles Thermography heatmap legend alongside X-Ray and keeps clean Unicode chemistry in DE & EN', async () => {
    render(<App />);
    const view = await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    const thermoBtn = screen.getByTestId('plant3d-thermography-toggle');
    expect(thermoBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('plant3d-thermography-legend')).toBeNull();

    // Activate Thermography + X-Ray simultaneously
    fireEvent.click(thermoBtn);
    fireEvent.click(screen.getByTestId('plant3d-xray-toggle'));
    expect(thermoBtn).toHaveAttribute('aria-pressed', 'true');
    const legend = screen.getByTestId('plant3d-thermography-legend');
    expect(legend).toBeInTheDocument();
    expect(legend).toHaveTextContent('580 °C');
    expect(legend).toHaveTextContent('30 °C');
    expect(legend).toHaveTextContent('850 °C');

    // Switch to English & open Tour to verify EN translations + zero ASCII chemistry typos
    fireEvent.click(screen.getByTestId('lang-en'));
    fireEvent.click(screen.getByTestId('plant3d-tour-start'));
    expect(screen.getByTestId('plant3d-thermography-legend')).toHaveTextContent('Thermography Scale');
    expect(screen.getByTestId('plant3d-tour-card')).toHaveTextContent('Station 1/6');

    const fullText = view.textContent ?? '';
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|Fe3C)\b/.test(fullText)).toBe(false);

    // Disable thermography & X-Ray cleanly
    fireEvent.click(thermoBtn);
    fireEvent.click(screen.getByTestId('plant3d-xray-toggle'));
    expect(screen.queryByTestId('plant3d-thermography-legend')).toBeNull();
  }, 15_000);
});
