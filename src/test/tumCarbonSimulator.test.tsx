import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';

describe('TUM Carbon Interactive P&ID, Simulator & CO₂ Thermodynamics', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/tum-carbon/pathway');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('renders interactive P&ID SVG, toggles flow & stream filters, and syncs Simulator & Thermo views', () => {
    render(<App />);

    // P&ID Flowsheet view on /tum-carbon/pathway
    const pidSvg = screen.getByTestId('tum-carbon-pid-svg');
    expect(pidSvg).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('tum-carbon-pid-unit-TC-300'));
    const inspector = screen.getByTestId('tum-carbon-stage-inspector');
    expect(inspector).toHaveTextContent('TC-300');
    expect(inspector).toHaveTextContent('-78,5 °C');

    // Toggle flow animation pause/play and stream filter chips
    const flowToggle = screen.getByTestId('tum-carbon-flow-toggle');
    expect(flowToggle).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(flowToggle);
    expect(flowToggle).toHaveAttribute('aria-pressed', 'false');
    expect(pidSvg.getAttribute('class')).toContain('plant-pid-svg--paused');

    fireEvent.click(screen.getByTestId('tum-carbon-stream-filter-co2_dry_ice'));
    expect(screen.getByTestId('tum-carbon-stream-filter-co2_dry_ice')).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByTestId('tum-carbon-stream-filter-all'));
    expect(screen.getByTestId('tum-carbon-stream-filter-all')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Switch to Simulator tab (/tum-carbon/simulator)
    fireEvent.click(screen.getByTestId('tum-carbon-nav-simulator'));
    expect(window.location.pathname).toBe('/tum-carbon/simulator');
    expect(screen.getByTestId('tum-carbon-simulator')).toBeInTheDocument();
    expect(screen.getByTestId('tc-mass-conservation')).toHaveTextContent(/0,00/);

    // Apply Pilot preset and verify Live KPI Header updates
    fireEvent.click(screen.getByTestId('tc-preset-modular-pilot-ref'));
    expect(screen.getByTestId('kpi-tc-capture')).toHaveTextContent('25,00');

    // Trigger Net-CO2 warning at high grid carbon intensity (850 g CO₂e/kWh)
    fireEvent.change(screen.getByTestId('tc-input-grid-intensity'), {
      target: { value: '850' },
    });
    expect(screen.getByTestId('tc-net-co2-warning')).toBeInTheDocument();

    // Reset clears warning and restores Demonstrator reference
    fireEvent.click(screen.getByTestId('tc-sim-reset'));
    expect(screen.queryByTestId('tc-net-co2-warning')).not.toBeInTheDocument();
    expect(screen.getByTestId('kpi-tc-capture')).toHaveTextContent('1,00');

    // Switch to Thermodynamics tab (/tum-carbon/thermodynamics)
    fireEvent.click(screen.getByTestId('tum-carbon-nav-thermodynamics'));
    expect(window.location.pathname).toBe('/tum-carbon/thermodynamics');
    expect(screen.getByTestId('tum-carbon-thermo')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-thermo-svg').textContent).toContain('CO₂');

    // Quick jumps change regime badge across solid -> gas -> liquid
    fireEvent.click(screen.getByTestId('tc-thermo-jump-demo-ref'));
    const solidText = screen.getByTestId('tc-thermo-regime-badge').textContent;
    fireEvent.click(screen.getByTestId('tc-thermo-jump-sublimation-1atm'));
    const gasText = screen.getByTestId('tc-thermo-regime-badge').textContent;
    fireEvent.click(screen.getByTestId('tc-thermo-jump-liquid-pressurized'));
    const liquidText = screen.getByTestId('tc-thermo-regime-badge').textContent;
    expect(new Set([solidText, gasText, liquidText]).size).toBe(3);

    // Switch plot mode to Desublimation Yield & toggle DE -> EN
    fireEvent.click(screen.getByTestId('tc-thermo-plot-yield'));
    expect(screen.getByTestId('tum-carbon-thermo-svg')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('lang-en'));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('tum-carbon-nav-simulator')).toHaveTextContent(
      'Process & Balance Simulator',
    );
    expect(screen.getByTestId('kpi-tc-capture')).toHaveTextContent('1.00');
  });
});
