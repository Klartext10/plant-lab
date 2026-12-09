import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '../App';

describe('CARBOLITH Workbench Integration Smoke Tests', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/bosch');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'dark';
  });

  it('boots in DE Dark Mode directly in Plant Explorer, supports DE/EN and Dark/Light switching, and s-Bosch toggle', () => {
    render(<App />);

    expect(document.documentElement.lang).toBe('de');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByTestId('nav-plant-explorer')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('plant-pid-svg')).toBeInTheDocument();
    expect(screen.getByTestId('module-inspector')).toHaveTextContent('U-400');

    // Toggle to single-stage and back to s-Bosch
    fireEvent.click(screen.getByTestId('reactor-mode-single'));
    expect(screen.getByTestId('plant-pid-svg')).not.toHaveTextContent('U-400A');

    fireEvent.click(screen.getByTestId('reactor-mode-sbosch'));
    expect(screen.getByTestId('plant-pid-svg')).toHaveTextContent('U-400A');
    expect(screen.getByTestId('plant-pid-svg')).toHaveTextContent('U-400K');
    expect(screen.getByTestId('plant-pid-svg')).toHaveTextContent('U-400B');

    // Switch language DE -> EN -> DE
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('nav-plant-explorer')).toHaveTextContent(/Plant Explorer/i);

    fireEvent.click(screen.getByTestId('lang-de'));
    expect(document.documentElement.lang).toBe('de');

    // Switch theme Dark -> Light -> Dark
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('light');
    fireEvent.click(screen.getByTestId('theme-toggle'));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('synchronizes Simulator presets, mass conservation, Net-CO2 warning, and LiveKpiHeader across tabs', () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('nav-simulator'));
    expect(screen.getByTestId('nav-simulator')).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByTestId('preset-steel'));
    expect(screen.getByTestId('kpi-co2')).toHaveTextContent('25.000');
    expect(screen.getByTestId('sim-mass-conservation')).toHaveTextContent(/0,00/);

    // Trigger Net-CO2 break-even warning
    fireEvent.change(screen.getByTestId('input-grid-intensity'), { target: { value: '600' } });
    expect(screen.getByTestId('net-co2-warning')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('input-grid-intensity'), { target: { value: '0' } });
    expect(screen.queryByTestId('net-co2-warning')).not.toBeInTheDocument();

    // Toggle reference corridor
    expect(screen.getByTestId('sim-corridor-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('toggle-reference-corridor'));
    expect(screen.queryByTestId('sim-corridor-panel')).not.toBeInTheDocument();
  });

  it('switches Thermodynamics regimes, Comparison filters, and Briefing audience tabs', () => {
    render(<App />);

    // Thermodynamics
    fireEvent.click(screen.getByTestId('nav-thermodynamics'));
    fireEvent.click(screen.getByTestId('thermo-jump-400'));
    const r400 = screen.getByTestId('thermo-regime-badge').textContent;
    fireEvent.click(screen.getByTestId('thermo-jump-580'));
    const r580 = screen.getByTestId('thermo-regime-badge').textContent;
    fireEvent.click(screen.getByTestId('thermo-jump-760'));
    const r760 = screen.getByTestId('thermo-regime-badge').textContent;
    expect(new Set([r400, r580, r760]).size).toBe(3);

    fireEvent.click(screen.getByTestId('thermo-mode-subreactions'));
    expect(document.body.textContent).toContain('+41,2');
    fireEvent.click(screen.getByTestId('thermo-plot-gibbs'));
    expect(screen.getByTestId('thermo-chart-svg').textContent).toContain('ΔG°');

    // Comparison Matrix
    fireEvent.click(screen.getByTestId('nav-comparison'));
    const fullLen = screen.getByTestId('comparison-matrix').textContent?.length ?? 0;
    fireEvent.click(screen.getByTestId('matrix-filter-permanence'));
    const filteredLen = screen.getByTestId('comparison-matrix').textContent?.length ?? 0;
    expect(filteredLen).toBeLessThan(fullLen);

    // Concept Briefing
    fireEvent.click(screen.getByTestId('nav-briefing'));
    expect(screen.getByTestId('reference-disclaimer')).toHaveTextContent(/Referenz/i);
    fireEvent.click(screen.getByTestId('briefing-tab-engineers'));
    expect(screen.getByTestId('briefing-tab-engineers')).toHaveAttribute('aria-selected', 'true');
  });
});
