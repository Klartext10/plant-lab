import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  clampHudPosition,
  computeClampedFlightStep,
  normalizeFlightKey,
  shouldIgnoreFlightKeyEvent,
} from '../components/plant3d/plant3dLayout';
import { PLANTS } from '../data/plants';
import { buildBoschTabPath, resolveRouteFromLocation } from '../state/routing';

describe('Plant Lab Portal & Flexible Floating 3D HUD', () => {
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

  it('clamps floating HUD position strictly inside viewport bounds and validates plant registry', () => {
    expect(
      clampHudPosition(
        { x: -40, y: -25 },
        { containerWidth: 800, containerHeight: 540, panelWidth: 320, panelHeight: 120 },
      ),
    ).toEqual({ x: 8, y: 8 });

    expect(
      clampHudPosition(
        { x: 900, y: 700 },
        { containerWidth: 800, containerHeight: 540, panelWidth: 320, panelHeight: 120 },
      ),
    ).toEqual({ x: 472, y: 412 });

    // Narrow mobile container clamps cleanly without negative coordinates
    expect(
      clampHudPosition(
        { x: 150, y: 250 },
        { containerWidth: 315, containerHeight: 320, panelWidth: 299, panelHeight: 125 },
      ),
    ).toEqual({ x: 8, y: 187 });

    // Portal plant registry invariants & zero ASCII chemistry typos
    expect(PLANTS.map((p) => p.id)).toEqual(['bosch', 'linde']);
    expect(PLANTS[0].status).toBe('active');
    expect(PLANTS[0].routePath).toBe('/bosch');
    expect(PLANTS[1].status).toBe('planned');

    const asciiFormulaRe = /\b(CO2e?|H2O|H2S|H2|CH4|SO2|O2|N2|Fe3C)\b/;
    for (const plant of PLANTS) {
      const joined = [
        plant.formulaUnicode,
        plant.nameDe,
        plant.nameEn,
        plant.subtitleDe,
        plant.subtitleEn,
        plant.descriptionDe,
        plant.descriptionEn,
      ].join(' ');
      expect(asciiFormulaRe.test(joined)).toBe(false);
    }

    // SPA route resolver checks
    expect(resolveRouteFromLocation('/', '')).toEqual({
      route: 'portal',
      tab: 'plant-explorer',
    });
    expect(resolveRouteFromLocation('/linde', '')).toEqual({
      route: 'portal',
      tab: 'plant-explorer',
    });
    expect(resolveRouteFromLocation('/bosch', '')).toEqual({
      route: 'bosch',
      tab: 'plant-explorer',
    });
    expect(resolveRouteFromLocation('/bosch/3d-simulation', '')).toEqual({
      route: 'bosch',
      tab: 'plant-3d',
    });
    expect(buildBoschTabPath('plant-explorer')).toBe('/bosch');
    expect(buildBoschTabPath('plant-3d')).toBe('/bosch/3d-simulation');
    expect(buildBoschTabPath('simulator')).toBe('/bosch/simulator');
  });

  it('renders Plant Lab on / with Bosch active & Linde planned, navigates to /bosch and back to /', async () => {
    render(<App />);

    // Portal renders cleanly on / with title "Plant Lab" and zero 3D canvas
    const portal = screen.getByTestId('plant-lab-portal');
    expect(portal).toBeInTheDocument();
    expect(document.title).toBe('Plant Lab');
    expect(document.querySelector('canvas')).toBeNull();
    expect(screen.queryByTestId('plant-pid-svg')).not.toBeInTheDocument();

    expect(screen.getByTestId('portal-status-bosch')).toHaveTextContent('Aktiv');
    expect(screen.getByTestId('portal-status-linde')).toHaveTextContent('In Planung');
    expect(screen.getByTestId('portal-card-linde-cta')).toBeDisabled();

    // Language & Theme toggles work cleanly on the portal
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('portal-status-bosch')).toHaveTextContent('Active');
    expect(screen.getByTestId('portal-status-linde')).toHaveTextContent('Planned');

    fireEvent.click(screen.getByTestId('lang-de'));
    expect(document.documentElement.lang).toBe('de');

    // Navigate into Bosch workbench (/bosch)
    fireEvent.click(screen.getByTestId('portal-open-bosch'));
    expect(window.location.pathname).toBe('/bosch');
    expect(screen.getByTestId('plant-pid-svg')).toBeInTheDocument();
    expect(document.title).toContain('Plant Lab');

    // Navigate back via subtle "← Plant Lab" sidebar link
    const backLink = screen.getByTestId('nav-back-plant-lab');
    expect(backLink).toHaveTextContent('Plant Lab');
    fireEvent.click(backLink);
    expect(window.location.pathname).toBe('/');
    expect(screen.getByTestId('plant-lab-portal')).toBeInTheDocument();
  });

  it('supports dragging, minimizing/expanding, and closing/reopening the floating 3D HUD', async () => {
    window.history.replaceState({}, '', '/bosch/3d-simulation');
    render(<App />);

    await screen.findByTestId('plant3d-view', undefined, { timeout: 5000 });
    const hud = screen.getByTestId('plant3d-regime-hud');
    const dragHandle = screen.getByTestId('plant3d-hud-drag-handle');

    expect(hud).toHaveAttribute('data-minimized', 'false');
    expect(hud).toHaveStyle({ transform: 'translate3d(10px, 10px, 0)' });

    // Drag via pointer events on handle -> updates transform
    fireEvent.pointerDown(dragHandle, { pointerId: 1, clientX: 50, clientY: 50 });
    fireEvent.pointerMove(dragHandle, { pointerId: 1, clientX: 140, clientY: 110 });
    fireEvent.pointerUp(dragHandle, { pointerId: 1, clientX: 140, clientY: 110 });
    expect(hud).toHaveStyle({ transform: 'translate3d(100px, 70px, 0)' });

    // Minimize -> single-line summary visible, full valve chips collapsed
    fireEvent.click(screen.getByTestId('plant3d-hud-minimize'));
    expect(hud).toHaveAttribute('data-minimized', 'true');
    expect(screen.queryByTestId('plant3d-valve-status')).not.toBeInTheDocument();
    expect(hud).toHaveTextContent('580 °C');

    // Expand -> full regime & valve chips restored
    fireEvent.click(screen.getByTestId('plant3d-hud-minimize'));
    expect(hud).toHaveAttribute('data-minimized', 'false');
    expect(screen.getByTestId('plant3d-valve-status')).toBeInTheDocument();

    // Close -> HUD hidden, reopen button appears at top-left
    fireEvent.click(screen.getByTestId('plant3d-hud-close'));
    expect(screen.queryByTestId('plant3d-regime-hud')).not.toBeInTheDocument();
    const reopenBtn = screen.getByTestId('plant3d-hud-reopen');
    expect(reopenBtn).toHaveTextContent('Status & Ventile');

    // Reopen -> HUD restored
    fireEvent.click(reopenBtn);
    expect(screen.getByTestId('plant3d-regime-hud')).toBeInTheDocument();
  });

  it('validates free-fly clamping, input focus guards, fullscreen container toggle, and DE/EN fly hints', async () => {
    // 1. Key normalization & form-element focus guard
    expect(normalizeFlightKey('ArrowUp')).toBe('ArrowUp');
    expect(normalizeFlightKey('ArrowDown')).toBe('ArrowDown');
    expect(normalizeFlightKey('ArrowLeft')).toBe('ArrowLeft');
    expect(normalizeFlightKey('ArrowRight')).toBe('ArrowRight');
    expect(normalizeFlightKey('PageUp')).toBe('PageUp');
    expect(normalizeFlightKey('e', 'KeyE')).toBe('KeyE');
    expect(normalizeFlightKey('q', 'KeyQ')).toBe('KeyQ');
    expect(normalizeFlightKey('Enter')).toBeNull();

    const inputEl = document.createElement('input');
    const selectEl = document.createElement('select');
    const textareaEl = document.createElement('textarea');
    const divEl = document.createElement('div');
    expect(shouldIgnoreFlightKeyEvent(inputEl)).toBe(true);
    expect(shouldIgnoreFlightKeyEvent(selectEl)).toBe(true);
    expect(shouldIgnoreFlightKeyEvent(textareaEl)).toBe(true);
    expect(shouldIgnoreFlightKeyEvent(divEl)).toBe(false);

    // 2. Clamped step shifts both camera & target equally without sinking below plant floor
    const safeMove = computeClampedFlightStep([0, 5, 10], [0, 1, 0], [1, -0.5, -2]);
    expect(safeMove.appliedDelta).toEqual([1, -0.5, -2]);
    expect(safeMove.camera).toEqual([1, 4.5, 8]);
    expect(safeMove.target).toEqual([1, 0.5, -2]);

    const floorClamp = computeClampedFlightStep([0, 1.0, 10], [0, 1.0, 0], [0, -5, 0]);
    expect(floorClamp.camera[1]).toBe(0.75);
    expect(floorClamp.target[1]).toBe(0.75);

    // 3. Fullscreen container toggle & fly hint in /bosch/3d-simulation
    window.history.replaceState({}, '', '/bosch/3d-simulation');
    render(<App />);

    const view = await screen.findByTestId('plant3d-view', undefined, { timeout: 5000 });
    expect(view).toHaveTextContent(/Pfeiltasten: Fliegen/i);

    const stagePanel = view.querySelector('.plant3d-stage-panel') as HTMLDivElement;
    const canvasWrap = screen.getByTestId('plant3d-canvas-wrap') as HTMLDivElement;
    const stagePanelReqFs = vi.fn();
    stagePanel.requestFullscreen = stagePanelReqFs;

    const reqFs = vi.fn().mockImplementation(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: canvasWrap,
      });
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });
    const exitFs = vi.fn().mockImplementation(() => {
      Object.defineProperty(document, 'fullscreenElement', {
        configurable: true,
        value: null,
      });
      document.dispatchEvent(new Event('fullscreenchange'));
      return Promise.resolve();
    });

    canvasWrap.requestFullscreen = reqFs;
    Object.defineProperty(document, 'exitFullscreen', {
      configurable: true,
      value: exitFs,
    });

    const fsBtn = screen.getByTestId('plant3d-fullscreen-toggle');
    expect(fsBtn).toHaveAttribute('aria-pressed', 'false');
    expect(fsBtn).toHaveAttribute('title', 'Vollbild');

    fireEvent.click(fsBtn);
    expect(reqFs).toHaveBeenCalledTimes(1);
    expect(stagePanelReqFs).not.toHaveBeenCalled();
    expect(fsBtn).toHaveAttribute('aria-pressed', 'true');
    expect(fsBtn).toHaveAttribute('title', 'Vollbild beenden (Esc)');
    expect(canvasWrap).toHaveClass('plant3d-canvas-wrap--fullscreen');
    expect(document.activeElement).toBe(canvasWrap);

    // Docked glassmorphic controls drawer inside canvasWrap with reactor/xray/camera controls
    const fsDrawer = screen.getByTestId('plant3d-sim-controls');
    expect(fsDrawer).toHaveAttribute('data-fullscreen-drawer', 'true');
    expect(canvasWrap).toContainElement(fsDrawer);
    expect(screen.getByTestId('plant3d-reactor-single')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-reactor-sbosch')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-xray-toggle')).toBeInTheDocument();
    expect(screen.getByTestId('plant3d-cam-overview')).toBeInTheDocument();

    // Collapse controls drawer & close floating HUD for clear 100% 3D view
    fireEvent.click(screen.getByTestId('plant3d-fs-controls-close'));
    expect(screen.queryByTestId('plant3d-sim-controls')).not.toBeInTheDocument();
    const reopenControls = screen.getByTestId('plant3d-fs-controls-reopen');
    expect(reopenControls).toHaveTextContent('Steuerung');

    fireEvent.click(screen.getByTestId('plant3d-hud-close'));
    expect(screen.queryByTestId('plant3d-regime-hud')).not.toBeInTheDocument();
    expect(screen.getByTestId('plant3d-hud-reopen')).toBeInTheDocument();

    // Reopen drawer & check EN labels while still fullscreen
    fireEvent.click(reopenControls);
    expect(screen.getByTestId('plant3d-sim-controls')).toHaveAttribute('data-fullscreen-drawer', 'true');

    fireEvent.click(fsBtn);
    expect(exitFs).toHaveBeenCalledTimes(1);
    expect(fsBtn).toHaveAttribute('aria-pressed', 'false');
    expect(canvasWrap).not.toHaveClass('plant3d-canvas-wrap--fullscreen');

    // Embedded controls return outside fullscreen; check EN labels in both modes
    expect(screen.getByTestId('plant3d-sim-controls')).toHaveAttribute('data-fullscreen-drawer', 'false');
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(view).toHaveTextContent(/Arrow keys: Fly/i);
    expect(fsBtn).toHaveAttribute('title', 'Fullscreen');

    fireEvent.click(fsBtn);
    expect(fsBtn).toHaveAttribute('title', 'Exit fullscreen (Esc)');
    fireEvent.click(screen.getByTestId('plant3d-fs-controls-close'));
    expect(screen.getByTestId('plant3d-fs-controls-reopen')).toHaveTextContent('Controls');
    fireEvent.click(fsBtn);
  });
});

