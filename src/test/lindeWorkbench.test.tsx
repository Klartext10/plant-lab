import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  LINDE_CSV_FILENAME,
  buildLindeSimulatorCsv,
} from '../domain/exportLindeDatasheet';
import {
  buildShareableLindeUrl,
  parseLindeUrlParams,
  serializeLindeUrlParams,
  stripLindeUrlParams,
} from '../state/lindeUrlConfig';
import { buildLindeTabPath } from '../state/routing';
import { DEFAULT_LINDE_INPUTS, simulateLindePlant } from '../utils/lindePhysics';

describe('Plant Lab Linde Workbench (/linde): URL Sync, P&ID, Simulator, Thermo, Matrix & Export', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('parses, clamps, serializes, strips, and builds shareable /linde URLs cleanly', () => {
    const parsedValid = parseLindeUrlParams(
      '?air=100000&p=210&precool=-35&mode=simple-linde&preset=chemical-n2',
    );
    expect(parsedValid.hasAnyLindeParam).toBe(true);
    expect(parsedValid.inputs.annualAirTonnes).toBe(100000);
    expect(parsedValid.inputs.highPressureBar).toBe(210);
    expect(parsedValid.inputs.precoolTempC).toBe(-35);
    expect(parsedValid.inputs.mode).toBe('simple-linde');
    expect(parsedValid.inputs.presetId).toBe('custom'); // p/precool differ from preset defaults

    const clampedHigh = parseLindeUrlParams('?air=9999999&p=900&precool=200');
    expect(clampedHigh.inputs.annualAirTonnes).toBe(400000);
    expect(clampedHigh.inputs.highPressureBar).toBe(250);
    expect(clampedHigh.inputs.precoolTempC).toBe(35);

    const clampedLow = parseLindeUrlParams('?air=100&p=5&precool=-120');
    expect(clampedLow.inputs.annualAirTonnes).toBe(8000);
    expect(clampedLow.inputs.highPressureBar).toBe(50);
    expect(clampedLow.inputs.precoolTempC).toBe(-50);

    const invalidFallback = parseLindeUrlParams(
      '?air=abc&p=NaN&precool=bad&mode=mars&preset=unknown&state=invalid',
    );
    expect(invalidFallback.inputs).toEqual(DEFAULT_LINDE_INPUTS);
    expect(invalidFallback.operatingScenario).toBe('optimal');

    const defaultSnapshot = {
      inputs: DEFAULT_LINDE_INPUTS,
      operatingScenario: 'optimal' as const,
      isMolsiebIcing: false,
      isBlowdown: false,
      isFlowRunning: true,
    };
    expect(serializeLindeUrlParams(defaultSnapshot).toString()).toBe('');
    expect(serializeLindeUrlParams(defaultSnapshot, { includeDefaults: true }).toString()).toBe(
      'air=160000&p=200&precool=-30&mode=double-linde&preset=steel-oxyfuel',
    );

    const shareUrl = buildShareableLindeUrl(
      '/linde/simulator',
      parsedValid,
      '?lang=en&theme=light&tab=simulator',
      'https://plantlab.example',
    );
    expect(shareUrl).toBe(
      'https://plantlab.example/linde/simulator?lang=en&theme=light&air=100000&p=210&precool=-35&mode=simple-linde&preset=custom',
    );

    expect(
      stripLindeUrlParams('?lang=de&air=100000&p=210&precool=-35&mode=double-linde&preset=steel-oxyfuel&state=blowdown'),
    ).toBe('?lang=de');

    expect(buildLindeTabPath('plant-explorer')).toBe('/linde');
    expect(buildLindeTabPath('plant-3d')).toBe('/linde/3d-simulation');
    expect(buildLindeTabPath('simulator')).toBe('/linde/simulator');
    expect(buildLindeTabPath('thermodynamics')).toBe('/linde/thermodynamics');
    expect(buildLindeTabPath('comparison')).toBe('/linde/comparison');
  });

  it('builds localized Linde CSV datasheets with UTF-8 BOM and exact 1,000 kg dry-air split', () => {
    const out = simulateLindePlant(DEFAULT_LINDE_INPUTS);
    expect(LINDE_CSV_FILENAME).toBe('plant-lab-linde-auslegung.csv');

    const csvDe = buildLindeSimulatorCsv({
      inputs: DEFAULT_LINDE_INPUTS,
      output: out,
      operatingScenario: 'optimal',
      lang: 'de',
      generatedAt: '2026-12-09T12:00:00Z',
    });
    expect(csvDe.startsWith('\uFEFF')).toBe(true);
    expect(csvDe).toContain('Kategorie;Parameter;Wert;Einheit;Hinweis');
    expect(csvDe).toContain(';755,6;kg;');
    expect(csvDe).toContain(';231,6;kg;');
    expect(csvDe).toContain(';12,8;kg;');
    expect(csvDe).toContain(';1000,0;kg;');
    expect(csvDe).toContain('N₂');
    expect(csvDe).toContain('O₂');
  });

  it('navigates from Portal / to /linde, interacts across all Phase 1 tabs, exports CSV & Print, and strips params on back', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const createObjectUrl = vi.fn().mockReturnValue('blob:mock-linde-csv');
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectUrl });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectUrl });
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(<App />);

    // Open Linde from Portal
    fireEvent.click(screen.getByTestId('portal-open-linde'));
    expect(window.location.pathname).toBe('/linde');
    expect(screen.getByTestId('linde-workbench')).toBeInTheDocument();
    expect(screen.getByTestId('linde-pid-svg')).toBeInTheDocument();
    expect(screen.getByTestId('linde-kpi-header')).toBeInTheDocument();

    // 1. P&ID Explorer: click through modules & test fault preset (Blowdown) + reset
    fireEvent.click(screen.getByTestId('linde-pid-unit-L-300'));
    expect(screen.getByTestId('linde-module-inspector')).toHaveTextContent('Molsieb');

    fireEvent.click(screen.getByTestId('linde-pid-scenario-blowdown'));
    expect(screen.getByTestId('linde-pid-fault-banner')).toHaveTextContent('BLOWDOWN');
    expect(screen.getByTestId('linde-flow-toggle')).toBeDisabled();

    fireEvent.click(screen.getByTestId('linde-pid-fault-reset'));
    expect(screen.queryByTestId('linde-pid-fault-banner')).toBeNull();
    expect(screen.getByTestId('linde-flow-toggle')).not.toBeDisabled();

    // 2. Simulator: switch preset, change pressure slider, verify URL sync, CSV, Print & Copy Link
    fireEvent.click(screen.getByTestId('nav-simulator'));
    expect(window.location.pathname).toBe('/linde/simulator');

    fireEvent.click(screen.getByTestId('linde-preset-hospital-o2'));
    expect(screen.getByTestId('linde-input-air')).toHaveValue('24000');
    expect(window.location.search).toContain('air=24000');
    expect(window.location.search).toContain('preset=hospital-o2');

    fireEvent.change(screen.getByTestId('linde-input-pressure'), { target: { value: '160' } });
    expect(window.location.search).toContain('p=160');

    expect(screen.getByTestId('linde-mass-conservation')).toHaveTextContent('0,00 t/a');
    expect(screen.getByTestId('linde-print-datasheet')).toHaveTextContent('755,6 kg N₂');

    await act(async () => {
      fireEvent.click(screen.getByTestId('linde-sim-copy-link'));
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiedUrl = writeText.mock.calls[0]?.[0] as string;
    expect(copiedUrl).toContain('/linde/simulator');
    expect(copiedUrl).toContain('p=160');

    fireEvent.click(screen.getByTestId('linde-export-csv'));
    expect(createObjectUrl).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:mock-linde-csv');

    fireEvent.click(screen.getByTestId('linde-export-print'));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // 3. Thermodynamics: verify pressure sync & switch across all 3 SVG chart modes
    fireEvent.click(screen.getByTestId('nav-thermodynamics'));
    expect(window.location.pathname).toBe('/linde/thermodynamics');
    expect(screen.getByTestId('linde-thermo-input-pressure')).toHaveValue('160');
    expect(screen.getByTestId('linde-thermo-svg')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('linde-thermo-plot-inversion'));
    expect(screen.getByTestId('linde-thermo-svg')).toHaveTextContent('Inversionskurve');

    fireEvent.click(screen.getByTestId('linde-thermo-plot-boiling'));
    expect(screen.getByTestId('linde-thermo-svg')).toHaveTextContent('-195,8');
    expect(screen.getByTestId('linde-thermo-svg')).toHaveTextContent('-183,0');

    // 4. Comparison Matrix: filter categories & select scenario
    fireEvent.click(screen.getByTestId('nav-comparison'));
    expect(window.location.pathname).toBe('/linde/comparison');
    const matrix = screen.getByTestId('linde-comparison-matrix');
    expect(matrix).toHaveTextContent('Einfaches Linde');
    expect(matrix).toHaveTextContent('Claude');
    expect(matrix).toHaveTextContent('PSA / Membran');

    fireEvent.click(screen.getByTestId('linde-matrix-filter-energy'));
    expect(matrix).toHaveTextContent('Spezifischer Energiebedarf');

    // 5. Lazy 3D simulation tab (Phase 2 live view)
    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    expect(window.location.pathname).toBe('/linde/3d-simulation');
    const linde3dView = await screen.findByTestId('linde3d-view', undefined, {
      timeout: 12_000,
    });
    expect(linde3dView).toHaveTextContent('160 bar');
    expect(screen.getByTestId('linde3d-input-pressure')).toHaveValue('160');

    // Verify EN translation & zero ASCII chemistry typos
    fireEvent.click(screen.getByTestId('lang-en'));
    const workbenchText = screen.getByTestId('linde-workbench').textContent ?? '';
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|N2|Fe3C)\b/.test(workbenchText)).toBe(false);

    // 6. Navigate back to Plant Lab portal -> strips Linde params
    fireEvent.click(screen.getByTestId('nav-back-plant-lab'));
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('');
    expect(screen.getByTestId('plant-lab-portal')).toBeInTheDocument();
  }, 15_000);
});
