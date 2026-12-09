import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  DEFAULT_ACTIVE_LAYERS,
  resolveValveStates,
} from '../components/plant3d/plant3dLayout';
import {
  buildSimulatorCsv,
  buildSimulatorCsvFilename,
  escapeCsvField,
} from '../domain/exportDatasheet';
import {
  deriveOperatingScenarioFromState,
  resolveOperatingScenarioTransition,
} from '../domain/operatingScenarios';
import { DEFAULT_SIMULATOR_INPUTS, simulatePlant } from '../domain/simulatorEngine';
import { evaluateThermoPoint } from '../domain/thermodynamicsEngine';
import {
  DEFAULT_REACTOR_TEMP_C,
  buildShareableBoschUrl,
  parseBoschUrlParams,
  serializeBoschUrlParams,
  stripBoschUrlParams,
} from '../state/urlConfig';

describe('Plant Lab Teil 2: Central State, URL Config, Operating Scenarios & Datasheet Export', () => {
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

  it('parses, validates, clamps, serializes, and strips Bosch URL parameters cleanly', () => {
    const parsedValid = parseBoschUrlParams(
      '?co2=25000&temp=720&mode=bosch&preset=steel&grid=eu-mix&price=110',
    );
    expect(parsedValid.hasAnyBoschParam).toBe(true);
    expect(parsedValid.inputs.annualCo2Tonnes).toBe(25000);
    expect(parsedValid.inputs.presetId).toBe('steel');
    expect(parsedValid.inputs.reactorMode).toBe('single-stage');
    expect(parsedValid.inputs.gridPresetId).toBe('eu-mix');
    expect(parsedValid.inputs.gridIntensityGCo2PerKwh).toBe(178.5);
    expect(parsedValid.inputs.electricityPriceEurPerMwh).toBe(110);
    expect(parsedValid.reactorTempC).toBe(720);
    expect(parsedValid.operatingScenario).toBe('hot-rwgs');

    const clampedHigh = parseBoschUrlParams('?co2=999999&temp=2000&price=999');
    expect(clampedHigh.inputs.annualCo2Tonnes).toBe(50000);
    expect(clampedHigh.reactorTempC).toBe(850);
    expect(clampedHigh.inputs.electricityPriceEurPerMwh).toBe(200);

    const clampedLow = parseBoschUrlParams('?co2=-50&temp=50&price=1');
    expect(clampedLow.inputs.annualCo2Tonnes).toBe(500);
    expect(clampedLow.reactorTempC).toBe(350);
    expect(clampedLow.inputs.electricityPriceEurPerMwh).toBe(10);

    const fallbackInvalid = parseBoschUrlParams(
      '?co2=abc&temp=NaN&mode=invalid&preset=mars&state=unknown&grid=nowhere&price=xyz',
    );
    expect(fallbackInvalid.inputs.annualCo2Tonnes).toBe(DEFAULT_SIMULATOR_INPUTS.annualCo2Tonnes);
    expect(fallbackInvalid.inputs.presetId).toBe(DEFAULT_SIMULATOR_INPUTS.presetId);
    expect(fallbackInvalid.inputs.reactorMode).toBe(DEFAULT_SIMULATOR_INPUTS.reactorMode);
    expect(fallbackInvalid.inputs.gridPresetId).toBe(DEFAULT_SIMULATOR_INPUTS.gridPresetId);
    expect(fallbackInvalid.inputs.electricityPriceEurPerMwh).toBe(
      DEFAULT_SIMULATOR_INPUTS.electricityPriceEurPerMwh,
    );
    expect(fallbackInvalid.reactorTempC).toBe(DEFAULT_REACTOR_TEMP_C);
    expect(fallbackInvalid.operatingScenario).toBe('optimal');
    expect(fallbackInvalid.isEmergencyShutdown).toBe(false);

    // Default state stays clean when includeDefaults is false, explicit when true
    const defaultSnapshot = {
      inputs: DEFAULT_SIMULATOR_INPUTS,
      reactorTempC: DEFAULT_REACTOR_TEMP_C,
      operatingScenario: 'optimal' as const,
      isEmergencyShutdown: false,
      isFlowRunning: true,
    };
    expect(serializeBoschUrlParams(defaultSnapshot).toString()).toBe('');
    expect(serializeBoschUrlParams(defaultSnapshot, { includeDefaults: true }).toString()).toBe(
      'co2=15000&temp=580&mode=sbosch&preset=cement',
    );

    const shareUrl = buildShareableBoschUrl(
      '/bosch/simulator',
      parsedValid,
      '?lang=en&theme=light&tab=simulator',
      'https://plantlab.example',
    );
    expect(shareUrl).toBe(
      'https://plantlab.example/bosch/simulator?lang=en&theme=light&co2=25000&temp=720&mode=bosch&preset=steel&state=hot-rwgs&grid=eu-mix&price=110',
    );

    expect(stripBoschUrlParams('?lang=en&theme=light&co2=25000&temp=720&state=optimal')).toBe(
      '?lang=en&theme=light',
    );
  });

  it('resolves all 4 operating scenario transitions and closes all 6 valves on emergency shutdown', () => {
    const optimal = resolveOperatingScenarioTransition('optimal', {
      reactorTempC: 780,
      reactorMode: 'single-stage',
    });
    expect(optimal).toEqual({
      operatingScenario: 'optimal',
      reactorTempC: 580,
      reactorMode: 's-bosch',
      isFlowRunning: true,
      isEmergencyShutdown: false,
    });

    const cold = resolveOperatingScenarioTransition('cold-sabatier', {
      reactorTempC: 580,
      reactorMode: 's-bosch',
    });
    expect(cold.reactorTempC).toBe(400);
    expect(
      deriveOperatingScenarioFromState({
        reactorTempC: cold.reactorTempC,
        isEmergencyShutdown: false,
      }),
    ).toBe('cold-sabatier');

    const hot = resolveOperatingScenarioTransition('hot-rwgs', {
      reactorTempC: 580,
      reactorMode: 's-bosch',
    });
    expect(hot.reactorTempC).toBe(800);
    expect(
      deriveOperatingScenarioFromState({
        reactorTempC: hot.reactorTempC,
        isEmergencyShutdown: false,
      }),
    ).toBe('hot-rwgs');

    const shutdown = resolveOperatingScenarioTransition('emergency-shutdown', {
      reactorTempC: 580,
      reactorMode: 's-bosch',
    });
    expect(shutdown.isEmergencyShutdown).toBe(true);
    expect(shutdown.isFlowRunning).toBe(false);
    expect(
      deriveOperatingScenarioFromState({
        reactorTempC: shutdown.reactorTempC,
        isEmergencyShutdown: true,
      }),
    ).toBe('emergency-shutdown');

    const valvesOptimal = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: true,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: evaluateThermoPoint(580, 1).regime,
      isEmergencyShutdown: false,
    });
    expect(valvesOptimal['v-201-co2']).toEqual({ state: 'open', openingPct: 100 });
    expect(valvesOptimal['v-601-carbon']).toEqual({ state: 'open', openingPct: 100 });

    const valvesCold = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: true,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: evaluateThermoPoint(400, 1).regime,
      isEmergencyShutdown: false,
    });
    expect(valvesCold['v-601-carbon']).toEqual({ state: 'throttled', openingPct: 25 });

    const valvesShutdown = resolveValveStates({
      reactorMode: 's-bosch',
      isPlaying: false,
      activeLayers: DEFAULT_ACTIVE_LAYERS,
      regime: evaluateThermoPoint(580, 1).regime,
      isEmergencyShutdown: true,
    });
    for (const key of Object.keys(valvesShutdown) as Array<keyof typeof valvesShutdown>) {
      expect(valvesShutdown[key]).toEqual({ state: 'closed', openingPct: 0 });
    }
  });

  it('builds localized RFC-4180 CSV datasheets with UTF-8 BOM and exact stoichiometry', () => {
    const inputs = { ...DEFAULT_SIMULATOR_INPUTS };
    const output = simulatePlant(inputs);

    expect(buildSimulatorCsvFilename(inputs)).toBe('carbolith-bosch-datasheet-cement-15000t.csv');

    const csvDe = buildSimulatorCsv({
      inputs,
      output,
      reactorTempC: 580,
      operatingScenario: 'optimal',
      lang: 'de',
      generatedAt: '2026-12-09T12:00:00Z',
    });
    expect(csvDe.startsWith('\uFEFF')).toBe(true);
    expect(csvDe).toContain('Kategorie;Parameter;Wert;Einheit;Hinweis');
    expect(csvDe).toContain(';1000,0;kg;');
    expect(csvDe).toContain(';91,6;kg;');
    expect(csvDe).toContain(';272,9;kg;');
    expect(csvDe).toContain(';818,7;kg;');
    expect(csvDe).toContain('CO₂');
    expect(csvDe).toContain('H₂O');
    expect(csvDe).toContain('C(s)');
    expect(csvDe).toContain('Referenzmodell');

    const csvEn = buildSimulatorCsv({
      inputs,
      output,
      reactorTempC: 580,
      operatingScenario: 'optimal',
      lang: 'en',
      generatedAt: '2026-12-09T12:00:00Z',
    });
    expect(csvEn.startsWith('\uFEFF')).toBe(true);
    expect(csvEn).toContain('Category,Parameter,Value,Unit,Note');
    expect(csvEn).toContain(',1000.0,kg,');
    expect(csvEn).toContain(',91.6,kg,');
    expect(csvEn).toContain(',272.9,kg,');
    expect(csvEn).toContain(',818.7,kg,');

    expect(escapeCsvField('Steel; "High" grade', ';')).toBe('"Steel; ""High"" grade"');
    expect(escapeCsvField('Line1\nLine2', ',')).toBe('"Line1\nLine2"');
  });

  it('syncs URL params across Simulator, Thermo, Portal navigation, Copy Link, and Export UI actions', async () => {
    window.history.replaceState(
      {},
      '',
      '/bosch/simulator?co2=25000&temp=720&mode=bosch&preset=steel&lang=de',
    );

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const createObjectUrl = vi.fn().mockReturnValue('blob:mock-csv-url');
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectUrl,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectUrl,
    });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(<App />);

    // 1. Initialized synchronously from URL parameters
    expect(screen.getByTestId('input-annual-co2')).toHaveValue('25000');
    expect(screen.getByTestId('preset-steel')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('header-reactor-pill')).toHaveTextContent('1-stufig');

    // Verify Thermodynamics matches URL temp=720
    fireEvent.click(screen.getByTestId('nav-thermodynamics'));
    expect(screen.getByTestId('input-thermo-temp')).toHaveValue('720');

    // Return to Simulator
    fireEvent.click(screen.getByTestId('nav-simulator'));

    // 2. Print datasheet block is rendered in DOM with stoichiometric formula & ΔH°₂₉₈
    const printSheet = screen.getByTestId('sim-print-datasheet');
    expect(printSheet).toHaveTextContent('CO₂');
    expect(printSheet).toHaveTextContent('ΔH°₂₉₈');
    expect(printSheet).toHaveTextContent('720 °C');

    // 3. Copy link button copies full shareable URL and shows visual confirmation
    const simCopyBtn = screen.getByTestId('sim-copy-link');
    await act(async () => {
      fireEvent.click(simCopyBtn);
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedUrl = writeText.mock.calls[0]?.[0] as string;
    expect(copiedUrl).toContain('/bosch/simulator');
    expect(copiedUrl).toContain('co2=25000');
    expect(copiedUrl).toContain('temp=720');
    expect(copiedUrl).toContain('mode=bosch');
    expect(copiedUrl).toContain('preset=steel');
    expect(simCopyBtn).toHaveAttribute('data-copied', 'true');
    expect(simCopyBtn).toHaveTextContent('Kopiert');

    // 4. CSV export creates Blob + triggers download + revokes URL
    fireEvent.click(screen.getByTestId('sim-export-csv'));
    expect(createObjectUrl).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:mock-csv-url');

    // 5. Print button invokes window.print()
    fireEvent.click(screen.getByTestId('sim-export-print'));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // 6. Navigating back to Plant Lab strips Bosch query params while preserving lang
    fireEvent.click(screen.getByTestId('nav-back-plant-lab'));
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('?lang=de');
  });

  it('reflects and recovers emergency shutdown state in Plant Explorer (P&ID)', () => {
    window.history.replaceState({}, '', '/bosch?state=emergency-shutdown');

    render(<App />);

    const banner = screen.getByTestId('pid-shutdown-banner');
    expect(banner).toBeInTheDocument();
    expect(screen.getByTestId('flow-animation-toggle')).toBeDisabled();
    expect(screen.getByTestId('flow-animation-toggle')).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(screen.getByTestId('pid-shutdown-reset'));
    expect(screen.queryByTestId('pid-shutdown-banner')).toBeNull();
    expect(screen.getByTestId('flow-animation-toggle')).not.toBeDisabled();
    expect(screen.getByTestId('flow-animation-toggle')).toHaveAttribute('aria-pressed', 'true');
    expect(window.location.search).toBe('');
  });
});
