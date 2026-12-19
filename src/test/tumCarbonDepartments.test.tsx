import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import {
  TUM_CARBON_TEAMS,
  TUM_CARBON_TEAM_IDS,
  TUM_CARBON_TOTAL_LISTED_MEMBERS,
  getTumCarbonTeamById,
  isTumCarbonTeamId,
} from '../domain/tumCarbonTeams';
import {
  buildTumCarbonHubPath,
  buildTumCarbonTeamPath,
  resolveRouteFromLocation,
} from '../state/routing';

describe('TUM Carbon Department Hub & Tailored Team Workspaces', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/');
    document.documentElement.lang = 'de';
    document.documentElement.dataset.theme = 'light';
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.replaceState({}, '', '/');
  });

  it('registers exactly the 6 official tumcarbon.com departments with consistent member counts', () => {
    expect(TUM_CARBON_TEAMS).toHaveLength(6);
    expect(TUM_CARBON_TEAMS.map((team) => team.officialName)).toEqual([
      'Management Board',
      'Operations Team',
      'Sorbent Development',
      'Process Team',
      'Storage Team',
      'Electronics Team',
    ]);
    expect(TUM_CARBON_TOTAL_LISTED_MEMBERS).toBe(32);
    expect(isTumCarbonTeamId('process-team')).toBe(true);
    expect(isTumCarbonTeamId('marketing-fake')).toBe(false);
    expect(getTumCarbonTeamById('electronics-team').code).toBe('TC-ELC');
    expect(buildTumCarbonHubPath()).toBe('/tum-carbon');
    expect(buildTumCarbonTeamPath('storage-team')).toBe('/tum-carbon/storage-team');
  });

  it('opens the Department Hub from Plant Lab portal and routes into each of the 6 unique team pages', () => {
    render(<App />);

    fireEvent.click(screen.getByTestId('portal-open-tum-carbon'));
    expect(window.location.pathname).toBe('/tum-carbon');
    expect(screen.getByTestId('tum-carbon-department-hub')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-hub-source-note')).toBeInTheDocument();

    for (const teamId of TUM_CARBON_TEAM_IDS) {
      expect(screen.getByTestId(`tum-carbon-team-card-${teamId}`)).toBeInTheDocument();
    }

    // Visit every team workspace and verify unique tailored content + header switch back to Hub
    for (const teamId of TUM_CARBON_TEAM_IDS) {
      fireEvent.click(screen.getByTestId(`tum-carbon-enter-${teamId}`));
      expect(window.location.pathname).toBe(`/tum-carbon/${teamId}`);
      expect(screen.getByTestId(`tum-carbon-team-page-${teamId}`)).toBeInTheDocument();
      expect(screen.getByTestId(`tum-carbon-workspace-${teamId}`)).toBeInTheDocument();
      expect(screen.getByTestId('tum-carbon-active-team-badge')).toHaveTextContent(
        getTumCarbonTeamById(teamId).officialName,
      );

      // Switch back to Hub via header button
      fireEvent.click(screen.getByTestId('tum-carbon-switch-team'));
      expect(window.location.pathname).toBe('/tum-carbon');
      expect(screen.getByTestId('tum-carbon-department-hub')).toBeInTheDocument();
    }
  });

  it('verifies task-specific interactive tools across teams and DE/EN language toggle', () => {
    window.history.replaceState({}, '', '/tum-carbon/electronics-team');
    render(<App />);

    expect(screen.getByTestId('tum-carbon-workspace-electronics-team')).toBeInTheDocument();
    expect(screen.getByTestId('tc-elc-sensor-table')).toHaveTextContent('AI-101');
    expect(screen.getByTestId('tc-elc-sensor-table')).toHaveTextContent('WI-401');

    // Switch via left nav to Storage Team -> embedded CO₂ phase diagram
    fireEvent.click(screen.getByTestId('tum-carbon-nav-team-storage-team'));
    expect(window.location.pathname).toBe('/tum-carbon/storage-team');
    expect(screen.getByTestId('tum-carbon-workspace-storage-team')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-thermo')).toBeInTheDocument();

    // Switch to Process Team -> embedded P&ID and Simulator
    fireEvent.click(screen.getByTestId('tum-carbon-nav-team-process-team'));
    expect(window.location.pathname).toBe('/tum-carbon/process-team');
    expect(screen.getByTestId('tum-carbon-pid-svg')).toBeInTheDocument();
    expect(screen.getByTestId('tum-carbon-simulator')).toBeInTheDocument();

    // Switch to Sorbent Development -> direct adsorption sliders
    fireEvent.click(screen.getByTestId('tum-carbon-nav-team-sorbent-development'));
    expect(window.location.pathname).toBe('/tum-carbon/sorbent-development');
    expect(screen.getByTestId('tc-srb-ambient-co2')).toBeInTheDocument();
    fireEvent.change(screen.getByTestId('tc-srb-rh'), { target: { value: '80' } });

    // Switch to Management Board -> copyable executive summary
    fireEvent.click(screen.getByTestId('tum-carbon-nav-team-management-board'));
    expect(window.location.pathname).toBe('/tum-carbon/management-board');
    expect(screen.getByTestId('tc-mb-export-preview')).toHaveTextContent('250 ppm CO₂');

    // Switch to Operations Team -> preset buttons update live metrics
    fireEvent.click(screen.getByTestId('tum-carbon-nav-team-operations-team'));
    expect(window.location.pathname).toBe('/tum-carbon/operations-team');
    fireEvent.click(screen.getByTestId('tc-ops-preset-modular-pilot-ref'));
    expect(screen.getByTestId('kpi-tc-capture')).toHaveTextContent('25,00');

    // Toggle DE -> EN and verify formatting + labels update
    fireEvent.click(screen.getByTestId('lang-en'));
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByTestId('tum-carbon-switch-team')).toHaveTextContent('Switch team');
    expect(screen.getByTestId('kpi-tc-capture')).toHaveTextContent('25.00');
  });

  it('falls back cleanly to Department Hub for unknown /tum-carbon/<slug> deep links', () => {
    expect(resolveRouteFromLocation('/tum-carbon/non-existent-team', '')).toEqual({
      route: 'tum-carbon',
      tab: 'plant-explorer',
      tumCarbonTab: 'hub',
      tumCarbonTeam: null,
    });

    window.history.replaceState({}, '', '/tum-carbon/non-existent-team');
    render(<App />);
    expect(screen.getByTestId('tum-carbon-department-hub')).toBeInTheDocument();
  });
});
