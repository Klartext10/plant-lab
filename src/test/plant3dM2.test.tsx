import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  CAMERA_PRESETS,
  MODULE_3D_LAYOUT,
  ORBIT_LIMITS,
  buildPipeRoutes3D,
  type CameraPresetId,
} from '../components/plant3d/plant3dLayout';
import { PLANT_MODULES } from '../domain/plantModel';

describe('CARBOLITH R2-M2: 3D Layout, Camera Presets, X-Ray & Click Inspection', () => {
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

  it('defines all 6 module 3D layouts, bounded camera presets, and dynamic single-stage vs s-Bosch pipe routes', () => {
    expect(Object.keys(MODULE_3D_LAYOUT).sort()).toEqual(
      PLANT_MODULES.map((m) => m.id).sort(),
    );

    const presetIds: readonly CameraPresetId[] = ['overview', 'reactor', 'electrolysis', 'carbon'];
    for (const id of presetIds) {
      const p = CAMERA_PRESETS[id];
      const dx = p.position[0] - p.target[0];
      const dy = p.position[1] - p.target[1];
      const dz = p.position[2] - p.target[2];
      const dist = Math.hypot(dx, dy, dz);
      expect(dist).toBeGreaterThanOrEqual(ORBIT_LIMITS.minDistance);
      expect(dist).toBeLessThanOrEqual(ORBIT_LIMITS.maxDistance);
    }

    const singleRoutes = buildPipeRoutes3D('single-stage');
    const sBoschRoutes = buildPipeRoutes3D('s-bosch');
    expect(singleRoutes.some((r) => r.id.includes('sbosch'))).toBe(false);
    expect(sBoschRoutes.some((r) => r.id === 'pipe-sbosch-rwgs-to-ko')).toBe(true);
    expect(sBoschRoutes.some((r) => r.id === 'pipe-sbosch-ko-to-cfr')).toBe(true);
    expect(sBoschRoutes.some((r) => r.id === 'pipe-sbosch-ko-drain')).toBe(true);
  });

  it('supports reactor toggle, camera presets, X-Ray toggle, and clicking all 6 modules + inspector close', async () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('nav-plant-3d'));
    const view = await screen.findByTestId('plant3d-view', undefined, { timeout: 12_000 });

    // Initially inspector is closed
    expect(screen.queryByTestId('plant3d-inspector')).not.toBeInTheDocument();

    // Reactor topology toggle synced with header pill
    const singleBtn = screen.getByTestId('plant3d-reactor-single');
    const sboschBtn = screen.getByTestId('plant3d-reactor-sbosch');
    expect(sboschBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(singleBtn);
    expect(singleBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('plant3d-summary-reactor-mode')).toHaveTextContent('1-stufig');

    fireEvent.click(sboschBtn);
    expect(sboschBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('plant3d-summary-reactor-mode')).toHaveTextContent('s-Bosch');

    // Camera presets
    const camIds: readonly CameraPresetId[] = ['overview', 'reactor', 'electrolysis', 'carbon'];
    for (const id of camIds) {
      const btn = screen.getByTestId(`plant3d-cam-${id}`);
      fireEvent.click(btn);
      expect(btn).toHaveAttribute('aria-pressed', 'true');
    }

    // X-Ray toggle
    const xrayBtn = screen.getByTestId('plant3d-xray-toggle');
    expect(xrayBtn).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(xrayBtn);
    expect(xrayBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(xrayBtn);
    expect(xrayBtn).toHaveAttribute('aria-pressed', 'false');

    // All 6 module buttons open inspector with tag, °C, bar, reaction, and s-Bosch stages on U-400
    for (const mod of PLANT_MODULES) {
      const unitBtn = screen.getByTestId(`plant3d-unit-btn-${mod.id}`);
      fireEvent.click(unitBtn);
      expect(unitBtn).toHaveAttribute('aria-pressed', 'true');

      const inspector = screen.getByTestId('plant3d-inspector');
      expect(inspector).toBeInTheDocument();
      expect(inspector).toHaveTextContent(mod.tag);
      expect(inspector).toHaveTextContent(/°C/);
      expect(inspector).toHaveTextContent(/bar/i);
      if (mod.id === 'bosch-reactor') {
        expect(inspector).toHaveTextContent('U-400A');
        expect(inspector).toHaveTextContent('U-400K');
        expect(inspector).toHaveTextContent('U-400B');
      }
    }

    // Close inspector
    fireEvent.click(screen.getByTestId('plant3d-inspector-close'));
    expect(screen.queryByTestId('plant3d-inspector')).not.toBeInTheDocument();

    // Switch DE -> EN & Dark -> Light and ensure zero plaintext chemistry typos
    fireEvent.click(screen.getByTestId('plant3d-unit-btn-bosch-reactor'));
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(screen.getByTestId('plant3d-inspector')).toHaveTextContent(/Temperature & Pressure/i);

    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('light');

    const viewText = view.textContent ?? '';
    expect(/\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|Fe3C)\b/.test(viewText)).toBe(false);
  }, 15_000);
});
