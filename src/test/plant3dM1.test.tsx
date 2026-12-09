import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { Plant3DErrorBoundary } from '../components/plant3d/Plant3DErrorBoundary';
import { resolvePlant3DThemePalette } from '../components/plant3d/themePalette3d';
import * as webglLifecycle from '../components/plant3d/webglLifecycle';
import { de } from '../i18n/de';
import { resolveInitialTab } from '../state/WorkbenchContext';

const disposeAllSpy = vi.fn();

vi.mock('../components/plant3d/webglLifecycle', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../components/plant3d/webglLifecycle')>();
  return {
    ...actual,
    createPlant3DDisposableRegistry: () => {
      const realRegistry = actual.createPlant3DDisposableRegistry();
      return {
        trackRaf: realRegistry.trackRaf,
        trackDisposable: realRegistry.trackDisposable,
        trackCleanup: realRegistry.trackCleanup,
        disposeAll: () => {
          disposeAllSpy();
          realRegistry.disposeAll();
        },
      };
    },
  };
});

describe('CARBOLITH R2-M1: Left Nav, Lazy 3D Route, Lifecycle & Deep-Linking', () => {
  beforeEach(() => {
    disposeAllSpy.mockClear();
    window.localStorage.clear();
    window.history.replaceState({}, '', '/bosch');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.style.cssText = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/bosch');
  });

  it('boots at /bosch on plant-explorer without mounting plant3d-view or any canvas element', () => {
    render(<App />);

    expect(screen.getByTestId('nav-plant-explorer')).toHaveAttribute('aria-selected', 'true');

    const nav3d = screen.getByTestId('nav-plant-3d');
    expect(nav3d).toBeInTheDocument();
    expect(nav3d).toHaveAttribute('aria-selected', 'false');
    expect(nav3d).toHaveAttribute('id', 'tab-plant-3d');
    expect(nav3d).toHaveAttribute('aria-controls', 'panel-plant-3d');

    expect(screen.getByTestId('plant-pid-svg')).toBeInTheDocument();
    expect(screen.queryByTestId('plant3d-view')).not.toBeInTheDocument();
    expect(screen.queryByTestId('plant3d-canvas')).not.toBeInTheDocument();
    expect(screen.queryByTestId('plant3d-webgl-fallback')).not.toBeInTheDocument();
    expect(document.querySelector('canvas')).toBeNull();
  });

  it('lazy-loads plant3d-view with jsdom WebGL fallback, synced SimulationContext values, DE/EN & Dark/Light toggles', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    render(<App />);

    // Adjust SimulationContext state in Simulator before opening 3D view
    fireEvent.click(screen.getByTestId('nav-simulator'));
    fireEvent.click(screen.getByTestId('preset-steel'));

    fireEvent.click(screen.getByTestId('nav-plant-3d'));

    const view = await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });
    expect(view).toBeInTheDocument();
    expect(screen.getByTestId('nav-plant-3d')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('nav-plant-explorer')).toHaveAttribute('aria-selected', 'false');
    expect(document.getElementById('panel-plant-3d')).toHaveAttribute(
      'aria-labelledby',
      'tab-plant-3d',
    );

    expect(screen.getByTestId('plant3d-canvas-wrap')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-webgl-fallback')).toBeInTheDocument();
    expect(document.querySelector('canvas')).toBeNull();

    // Synced SimulationContext values formatted for DE locale
    expect(screen.getByTestId('plant3d-summary-co2')).toHaveTextContent('25.000 t/a');
    expect(screen.getByTestId('plant3d-summary-carbon')).toHaveTextContent('6.823 t/a');
    expect(screen.getByTestId('plant3d-summary-h2o')).toHaveTextContent('20.467 t/a');
    expect(screen.getByTestId('plant3d-summary-containers')).toHaveTextContent('12 × 40 ft');
    expect(screen.getByTestId('plant3d-summary-reactor-mode')).toHaveTextContent('s-Bosch');

    // Toggle reactor mode from header pill -> synced inside Plant3DView
    fireEvent.click(screen.getByTestId('header-reactor-pill'));
    expect(screen.getByTestId('plant3d-summary-reactor-mode')).toHaveTextContent('1-stufig');

    // Verify Unicode chemistry rendering with ChemText and zero ASCII formula typos
    expect(view.querySelectorAll('.chem-token').length).toBeGreaterThan(0);
    const viewText = view.textContent ?? '';
    expect(viewText).toContain('CO₂');
    expect(viewText).toContain('H₂');
    expect(viewText).toContain('H₂O');
    expect(viewText).toContain('C(s)');
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|Fe3C)\b/.test(viewText)).toBe(false);

    // Switch DE -> EN
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(screen.getByTestId('plant3d-summary-co2')).toHaveTextContent('25,000 t/a');
    expect(screen.getByTestId('plant3d-summary-reactor-mode')).toHaveTextContent('1-Stage');
    expect(screen.getByTestId('plant3d-webgl-fallback')).toHaveTextContent(
      /WebGL rendering unavailable/i,
    );

    // Toggle Dark -> Light -> Dark without errors
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('dark');
  }, 15_000);

  it('unmounts plant3d-view cleanly on tab switch and verifies disposable registry, WebGL probe, palette & ErrorBoundary', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    render(<App />);
    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });
    expect(disposeAllSpy).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('nav-plant-explorer'));
    expect(screen.queryByTestId('plant3d-view')).not.toBeInTheDocument();
    expect(screen.queryByTestId('plant3d-webgl-fallback')).not.toBeInTheDocument();
    expect(disposeAllSpy).toHaveBeenCalledTimes(1);

    // Direct unit test: createPlant3DDisposableRegistry idempotency & rAF cancellation
    const cancelRafSpy = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
    const geometryDispose = vi.fn();
    const materialDispose = vi.fn();
    const cleanupHook = vi.fn();

    const registry = webglLifecycle.createPlant3DDisposableRegistry();
    registry.trackRaf(101);
    registry.trackRaf(202);
    registry.trackDisposable({ dispose: geometryDispose });
    registry.trackDisposable({ dispose: materialDispose });
    registry.trackCleanup(cleanupHook);

    registry.disposeAll();
    expect(cancelRafSpy).toHaveBeenCalledTimes(2);
    expect(cancelRafSpy).toHaveBeenNthCalledWith(1, 101);
    expect(cancelRafSpy).toHaveBeenNthCalledWith(2, 202);
    expect(geometryDispose).toHaveBeenCalledTimes(1);
    expect(materialDispose).toHaveBeenCalledTimes(1);
    expect(cleanupHook).toHaveBeenCalledTimes(1);

    // Second call (StrictMode double-cleanup) must be idempotent
    registry.disposeAll();
    expect(cancelRafSpy).toHaveBeenCalledTimes(2);
    expect(geometryDispose).toHaveBeenCalledTimes(1);
    expect(materialDispose).toHaveBeenCalledTimes(1);
    expect(cleanupHook).toHaveBeenCalledTimes(1);

    // Direct unit test: detectWebGLSupport() variants
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, 'getContext');
    getContextSpy.mockReturnValue(null);
    expect(webglLifecycle.detectWebGLSupport()).toEqual({
      supported: false,
      contextType: null,
      reason: expect.any(String),
    });

    getContextSpy.mockImplementation(() => {
      throw new Error('Blocked by GPU policy');
    });
    expect(webglLifecycle.detectWebGLSupport()).toEqual({
      supported: false,
      contextType: null,
      reason: 'Blocked by GPU policy',
    });

    getContextSpy.mockImplementation((type: string) =>
      type === 'webgl2' ? ({} as unknown as WebGL2RenderingContext) : null,
    );
    expect(webglLifecycle.detectWebGLSupport()).toEqual({
      supported: true,
      contextType: 'webgl2',
    });

    getContextSpy.mockImplementation((type: string) =>
      type === 'webgl' ? ({} as unknown as WebGLRenderingContext) : null,
    );
    expect(webglLifecycle.detectWebGLSupport()).toEqual({
      supported: true,
      contextType: 'webgl',
    });

    // Direct unit test: resolvePlant3DThemePalette() across Dark & Light + DOM theme guard
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.style.setProperty('--accent-syngas', '#14b8a6');

    const darkPalette = resolvePlant3DThemePalette('dark');
    expect(darkPalette.bgCanvas).toBe('#0b0f14');
    expect(darkPalette.accentSyngas).toBe('#14b8a6');

    // Requesting light while DOM still holds dark falls back cleanly to exact Light hex tokens
    const lightPaletteBeforeEffect = resolvePlant3DThemePalette('light');
    expect(lightPaletteBeforeEffect.bgCanvas).toBe('#f3f6f9');
    expect(lightPaletteBeforeEffect.accentSyngas).toBe('#0f766e');
    expect(lightPaletteBeforeEffect.accentSyngas).not.toMatch(/#8b5cf6|#a855f7|#9333ea/i);

    document.documentElement.style.removeProperty('--accent-syngas');
    expect(resolvePlant3DThemePalette('dark').accentSyngas).toBe('#2dd4bf');

    // Direct unit test: Plant3DErrorBoundary catches throw and recovers on retry
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    function MaybeBroken3DChild() {
      if (shouldThrow) {
        throw new Error('Simulated WebGL crash');
      }
      return <div data-testid="recovered-child">OK</div>;
    }

    render(
      <Plant3DErrorBoundary labels={de.plant3d.error}>
        <MaybeBroken3DChild />
      </Plant3DErrorBoundary>,
    );

    expect(screen.getByTestId('plant3d-error-boundary')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(de.plant3d.error.title);

    shouldThrow = false;
    fireEvent.click(screen.getByTestId('plant3d-error-retry'));
    expect(screen.getByTestId('recovered-child')).toBeInTheDocument();
    expect(screen.queryByTestId('plant3d-error-boundary')).not.toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  }, 15_000);

  it('resolves deep links cleanly without persisting activeTab in localStorage or mutating location.hash', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    expect(resolveInitialTab('/', '')).toBe('plant-explorer');
    expect(resolveInitialTab('/unknown', '')).toBe('plant-explorer');
    expect(resolveInitialTab('/bosch', '')).toBe('plant-explorer');
    expect(resolveInitialTab('/bosch/3d-simulation', '')).toBe('plant-3d');
    expect(resolveInitialTab('/bosch/simulator', '')).toBe('simulator');
    expect(resolveInitialTab('/3d-simulation', '')).toBe('plant-3d');
    expect(resolveInitialTab('/3d-simulation/', '')).toBe('plant-3d');
    expect(resolveInitialTab('/plant-3d', '')).toBe('plant-3d');
    expect(resolveInitialTab('/plant-3d/', '')).toBe('plant-3d');
    expect(resolveInitialTab('/', '?tab=plant-3d')).toBe('plant-3d');
    expect(resolveInitialTab('/', '?tab=3d-simulation')).toBe('plant-3d');
    expect(resolveInitialTab('/', '?tab=simulator')).toBe('simulator');
    expect(resolveInitialTab('/', '?tab=nonexistent')).toBe('plant-explorer');

    for (const deepUrl of [
      '/bosch/3d-simulation',
      '/3d-simulation',
      '/plant-3d',
      '/?tab=plant-3d',
      '/?tab=3d-simulation',
    ]) {
      window.localStorage.clear();
      window.history.replaceState({}, '', deepUrl);

      const { unmount } = render(<App />);

      expect(screen.getByTestId('nav-plant-3d')).toHaveAttribute('aria-selected', 'true');
      expect(
        await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 }),
      ).toBeInTheDocument();
      expect(window.location.hash).toBe('');
      expect(window.localStorage.getItem('carbolith.tab')).toBeNull();
      expect(window.localStorage.getItem('carbolith.activeTab')).toBeNull();

      unmount();
    }
  }, 15_000);
});
